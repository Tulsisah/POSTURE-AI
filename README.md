# Posture AI 🤖📐

Posture AI is a full-stack, AI-powered health application designed to analyze, track, and improve user posture. By leveraging computer vision and machine learning, the app identifies common postural issues (such as Forward Head Posture, Slouching, Pelvic Tilt, and Shoulder/Hip misalignment) from webcam captures or uploaded photos, offers a health score, and provides a tailored list of corrective exercises.

The project is structured as a monorepo consisting of a React client, a Node.js Express server, and a FastAPI AI microservice.

---

## 🚀 Features

- **AI Posture Analysis:** Real-time webcam capture or image upload evaluated using MediaPipe landmarks and a trained Random Forest classifier.
- **Biomechanical Angle Calculations:** Computes exact anatomical metrics like the Craniovertebral Angle (CVA), shoulder tilt, trunk lean, hip extension, and spine lateral lean.
- **Detailed Progress Dashboard:** Interactive analytics trends, scan history tracking, and scoring trends powered by Recharts.
- **Custom Exercise Guides:** Custom library of categorized Yoga, Stretches, and Exercises dynamically tailored to target specific postural deviations.
- **Secure Authentication:** Multi-option registration and login using either Email or Phone Number with OTP verification.
- **Production Hardened:** Built-in rate limiting, CSRF protections, CORS validation, payload size validation (to prevent memory leaks), and secure stateless JWT session management.

---

## 📂 Project Structure

```text
posture-ai/
├── client/          # React + Vite Frontend Web App
├── server/          # Express.js + Mongoose/MongoDB Backend Server
├── ai-service/      # FastAPI + MediaPipe + Scikit-Learn Python ML Microservice
├── .gitignore       # Root level repository ignore configurations
└── README.md        # Documentation and Setup Guide
```

---

## 🛠️ Technology Stack

- **Frontend:** React, TailwindCSS, Zustand (State Management), React Router, Recharts, Axios, Lucide Icons.
- **Backend Server:** Node.js, Express, MongoDB (Mongoose ODM), JWT, express-rate-limit, Helmet.
- **AI Service:** Python, FastAPI, MediaPipe (Pose Landmark Detection), Scikit-Learn (Random Forest model), Joblib.

---

## ⚙️ Local Installation & Setup

### Prerequisites
Make sure you have the following installed on your machine:
- **Node.js** (v18+)
- **Python** (v3.9+)
- **MongoDB** (Local instance or MongoDB Atlas Cloud Account)

---

### Step 1: MongoDB Database Setup
The server is pre-configured to connect to MongoDB.
1. Create a MongoDB Atlas cluster or start your local MongoDB server on `mongodb://127.0.0.1:27017/posture-guide`.
2. Save your connection string (e.g. `mongodb+srv://<user>:<password>@cluster0...mongodb.net/posture-guide`).

---

### Step 2: Configure and Run Backend Server (Express)
1. Navigate to the `server/` directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `server` directory by copying `.env.example` and update the variables:
   ```env
   PORT=5000
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_secret_key_minimum_32_chars
   CLIENT_URL=http://localhost:3000
   NODE_ENV=development
   ```
4. Start the server in development mode:
   ```bash
   npm run dev
   ```
   *The server runs on **http://localhost:5000**.*

---

### Step 3: Configure and Run AI Service (FastAPI)
1. Navigate to the `ai-service/` directory:
   ```bash
   cd ai-service
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   # On Windows (PowerShell):
   .\venv\Scripts\Activate.ps1
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install required packages:
   ```bash
   pip install -r requirements.txt
   ```
4. Create a `.env` file in the `ai-service` directory and add:
   ```env
   MAX_UPLOAD_MB=8
   ENABLE_TRAIN_API=false
   TRAIN_API_TOKEN=your_secret_admin_token
   MAX_TRAIN_IMAGES=500
   ```
5. Start the FastAPI development server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   *The AI service runs on **http://localhost:8000**.*

---

### Step 4: Configure and Run Frontend Client (React)
1. Navigate to the `client/` directory:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `client` directory (or use default fallbacks):
   ```env
   VITE_CORE_API_URL=http://localhost:5000/api
   VITE_AI_API_URL=http://localhost:8000
   ```
4. Start the React frontend application:
   ```bash
   npm run dev
   ```
   *The frontend runs on **http://localhost:3000**.*

---

## 🔒 Production Security Checklist

When preparing to deploy this project to production (e.g. Vercel, Render, Heroku, or AWS):

1. **Express Server:**
   - Set `NODE_ENV=production`.
   - Update `CLIENT_URL` to point to your live frontend domains (comma-separated if multiple).
   - Generate a strong, cryptographically secure `JWT_SECRET` key.
   - Do **NOT** push `.env` files to git (they are blocked by `.gitignore`). Configure them in your hosting provider's dashboard.

2. **AI Service:**
   - Keep `ENABLE_TRAIN_API` set to `false` unless explicitly required in a secure, isolated admin environment.
   - Maintain the `MAX_UPLOAD_MB` upload limit to mitigate memory exhaustion denial of service attacks.

3. **Database Rules:**
   - In MongoDB Atlas **Network Access**, whitelist `0.0.0.0/0` (access from anywhere) or specify your backend hosting provider's static outbound IP addresses.
