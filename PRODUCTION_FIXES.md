# Posture Guide — Production Readiness Fixes

This document summarizes every bug and security issue found in this codebase
and the fix applied. Organized by service.

---

## 🔴 Critical — Security

### 1. OTP value leaked in API response (`server/src/features/auth/auth.controller.js`)
**Problem:** `POST /api/auth/send-otp` returned the generated 6-digit OTP
directly in the JSON response, and `RegisterPage.jsx` displayed it on screen
as "🔧 Dev OTP: ...". Anyone could request an OTP for **any** phone number and
read it straight from the API response — completely bypassing phone
verification.

**Fix:**
- The `otp` field is now only included in the response when
  `NODE_ENV !== "production"`.
- The frontend additionally gates the dev-OTP display behind
  `import.meta.env.DEV`, so a production build never renders it even if
  pointed at a misconfigured backend.
- **Action required:** make sure your deployed server sets `NODE_ENV=production`
  (see `server/.env.example`). Wire up a real SMS provider (Twilio, MSG91,
  etc.) in `auth.service.js` `sendOtp()` before going live with phone signup.

### 2. Public, unauthenticated ML model-retraining endpoints (`ai-service`)
**Problem:** `POST /analyze/train` and `GET /analyze/train/status` had **no
authentication** and were reachable via a public `/train` page in the React
app. These endpoints:
- Overwrite the **shared** posture classifier used by every `/analyze`
  request for every user (model-poisoning risk via mislabeled uploads).
- Run an expensive CPU-bound training job synchronously inside an `async`
  route, blocking the entire event loop for every other request
  (denial-of-service).
- Had no cap on how many images from an uploaded ZIP were processed
  (zip-bomb / unbounded CPU risk).

**Fix:**
- Training endpoints moved to a new router (`ai-service/app/routers/training.py`)
  that is **only mounted if `ENABLE_TRAIN_API=true`** (off by default — see
  `ai-service/.env.example`).
- When enabled, both endpoints require a shared-secret `X-Train-Token` header
  matching `TRAIN_API_TOKEN`.
- Training now runs via `run_in_threadpool` so it no longer blocks other
  requests.
- `train_hybrid_model()` now accepts `max_images` (default 500, via
  `MAX_TRAIN_IMAGES`) and stops processing the ZIP once that cap is hit.
- The `/train` React route is excluded from production builds
  (`import.meta.env.DEV` check in `App.jsx`).

### 3. FastAPI CORS misconfiguration (`ai-service/app/main.py`)
**Problem:** `allow_origin_regex="https?://.*"` combined with
`allow_credentials=True` allows **any website on the internet** to make
credentialed cross-origin requests to the AI service.

**Fix:** The AI service doesn't use cookies/auth headers at all, so
`allow_credentials` is now `False` and `allow_origins=["*"]` is used instead.
This removes the misconfiguration (wildcard + credentials is what triggers it)
while keeping local-network/mobile PWA testing working.

---

## 🔴 Critical — Functional Bugs

### 4. Phone/OTP registration was completely broken (`server/src/features/auth/auth.controller.js`)
**Problem:** The `register` controller required `name`, `email`, **and**
`password` — but `RegisterPage.jsx`'s phone+OTP signup flow sends `phone`
instead of `email`. Every phone-based registration was rejected at the
controller with *"Please provide all required fields (name, email, password)"*
before ever reaching the OTP-verification logic in `auth.service.js`.

**Fix:** Controller now requires `name` + `password` + **(`email` OR
`phone`)**, matching what `authService.registerUser()` actually supports.

### 5. Login/Register 404 in any real deployment (`client/src/features/auth/authService.js`)
**Problem:** `client/.env.example` documents
`VITE_CORE_API_URL=https://your-backend.com/api`. But `authService.js` used
that value directly and appended `/register`, `/login`, `/send-otp` —
producing `https://your-backend.com/api/register`, while the Express app
actually mounts these routes at `/api/auth/register`, etc. Every deployment
that followed the documented env-var convention would get **404s on
login/register/OTP**. (It only "worked" via the hardcoded localhost fallback,
which happened to already include `/api/auth`.)

**Fix:** `authService.js` now derives the base URL the same way
`coreApi.js` does (`VITE_CORE_API_URL` or `http://<host>:5000/api`) and
appends `/auth` itself — so it's correct regardless of how
`VITE_CORE_API_URL` is set.

Also removed: dead `localStorage.setItem("token"/"user")` writes and an
unused `logout()` export — auth state lives solely in the Zustand
`authStore` (persisted under `posture-auth-storage`); the old writes were
leftover from an earlier implementation and were not read by anything.

### 6. `Report` save fails for "Scoliosis Risk" results (`server/src/shared/models/Report.model.js`)
**Problem:** The AI service can return a recommendation with
`type: "Medical Reference"` (for the Scoliosis-risk screening result), but
`Report.model.js`'s `recommendationSchema.type` enum was
`["Exercise", "Yoga", "Stretch"]`. Saving such a report threw a Mongoose
validation error — silently swallowed by the `.catch()` in
`AnalysisPage.jsx`, so logged-in users with this result never got their scan
saved to their history.

**Fix:** Added `"Medical Reference"` to the enum.

### 7. `/analyze` endpoint mismatch could break CORS via redirect (`ai-service/app/routers/analysis.py`)
**Problem:** The router was defined with `prefix="/analyze"` and a route of
`"/"`, registering the path as `/analyze/`. The client calls
`POST /analyze?profile=standing` (no trailing slash). FastAPI's default
`redirect_slashes=True` turns this into a 307 redirect to `/analyze/` —
redirect responses don't reliably carry CORS headers, which can cause the
browser to block the (redirected) response entirely in some configurations.

**Fix:** Route changed to `@router.post("")`, so it registers as exactly
`/analyze` — matching the client call with no redirect involved.

### 8. "Hybrid ML Engine" badge never appeared (`client/src/features/analysis/ResultsPanel.jsx`)
**Problem:** The AI service returns `engine: "ML"` or `engine: "rules"`, but
`ResultsPanel.jsx` checked `report.engine === "hybrid"` — a value the backend
never sends. The "🤖 Hybrid ML Engine Active" badge and the ML-confidence
readout were permanently dead code; users always saw "📐 Rule Heuristics
Engine" even when the ML model produced the result.

**Fix:** Condition changed to `report.engine === "ML"`, and the ML-confidence
readout now shows whenever `mlConfidence` is present (regardless of which
engine ultimately won), since the AI service computes it any time a trained
model exists.

---

## 🟡 Hardening / Production Readiness

### 9. Unbounded image upload size (`ai-service/app/routers/analysis.py`)
Added a configurable `MAX_UPLOAD_MB` (default 8MB) check on `/analyze` —
oversized uploads now get a clean `413` instead of consuming arbitrary
memory.

### 10. JWT lifetime reduced 30d → 7d (`server/src/features/auth/auth.service.js`)
With no refresh-token mechanism and a stateless JWT (no revocation list), a
30-day token gives a leaked token a month of valid access. Reduced to 7 days
as a safer default. *(A proper refresh-token flow is recommended as a future
improvement — see API spec.)*

### 11. `NODE_ENV` now explicit and defaulted (`server/src/shared/config/env.js`, `server/.env`)
`app.js`'s CORS logic and the error handler both branch on
`NODE_ENV === "production"`. If unset, the app silently fell into the
permissive "allow any origin" + "show stack traces" dev behavior — even in a
real deployment that forgot to set it. `env.js` now defaults
`process.env.NODE_ENV` to `"development"` so the mode is always explicit, and
`.env`/`.env.example` document that **production deployments must set
`NODE_ENV=production`**.

### 12. `GET /api/reports` pagination (`server/src/features/reports/*`)
Previously fetched **all** of a user's reports (each containing a base64
`snapshotUrl` image + 33 landmarks) with no limit — this would eventually
become a multi-megabyte response per request. Now supports
`?page=&limit=` (default 10, max 50) and returns `{ total, page, pages, ... }`.

### 13. `vite.config.js` dev proxy pointed at the wrong port
The `/api` proxy targeted `http://localhost:5001`, but the Express server
(per `server/.env`) runs on `5000`. Fixed to `5000` for anyone relying on the
relative-path dev proxy.

---

## Deployment checklist

- [ ] Set `NODE_ENV=production` on the Node server.
- [ ] Set a fresh `JWT_SECRET` (32+ random chars) — do **not** reuse the one
      committed in `server/.env`.
- [ ] Set `CLIENT_URL` to your real frontend origin(s) (comma-separated for
      multiple).
- [ ] Set `VITE_CORE_API_URL` and `VITE_AI_API_URL` for the client build.
- [ ] Leave `ENABLE_TRAIN_API` unset/`false` on the AI service unless you
      specifically need to retrain models from a trusted admin environment —
      and if you do, set a strong `TRAIN_API_TOKEN`.
- [ ] Wire up a real SMS provider for `sendOtp()` before enabling phone
      registration in production — it currently only logs the OTP to the
      server console.
- [ ] Never commit real `.env` files — `.gitignore` already excludes them,
      but double-check before pushing.
