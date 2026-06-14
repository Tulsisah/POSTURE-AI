import os
from dotenv import load_dotenv

load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import analysis  # <-- Router import kiya

app = FastAPI(
    title="Posture Guide AI Service",
    version="1.0.0"
)

# ---------------------------------------------------------------------
# CORS Setup
# ---------------------------------------------------------------------
# This service is stateless and does not use cookies or auth headers,
# so we do NOT need `allow_credentials=True`. Combining a wildcard /
# regex origin with credentials enabled (the previous configuration)
# is a known CORS misconfiguration that lets ANY website make
# credentialed cross-origin requests. Since no credentials are used
# here, allowing all origins without credentials is safe and keeps
# local network / mobile (PWA) testing working.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Router ko app me include karna
app.include_router(analysis.router)

# ---------------------------------------------------------------------
# Hybrid ML Training API — disabled unless explicitly enabled.
# See .env.example for ENABLE_TRAIN_API / TRAIN_API_TOKEN.
# ---------------------------------------------------------------------
if os.getenv("ENABLE_TRAIN_API", "false").lower() == "true":
    from app.routers import training
    app.include_router(training.router)


@app.get("/")
async def root():
    return {"message": "AI Service is active and ready to analyze! 🤖"}


@app.get("/health")
async def health_check():
    return {"status": "ok", "model": "mediapipe", "version": "1.0.0"}
