import os

from fastapi import APIRouter, UploadFile, File, HTTPException, Header
from typing import Optional
from starlette.concurrency import run_in_threadpool

import joblib

from app.services.classifier import clear_model_cache
from app.services.trainer import train_hybrid_model, SIDE_MODEL_PATH, FRONT_MODEL_PATH

router = APIRouter(
    prefix="/analyze",
    tags=["Posture Model Training (Protected)"]
)

TRAIN_API_TOKEN = os.getenv("TRAIN_API_TOKEN", "")
MAX_TRAIN_IMAGES = int(os.getenv("MAX_TRAIN_IMAGES", "500"))


def _require_train_token(x_train_token: Optional[str]):
    """
    Simple shared-secret check. The /analyze/train* endpoints retrain
    and overwrite the SHARED posture classifier used by every /analyze
    request, so they must never be reachable by anonymous users.
    """
    if not TRAIN_API_TOKEN:
        raise HTTPException(
            status_code=503,
            detail="Training API is enabled but TRAIN_API_TOKEN is not configured on the server.",
        )
    if not x_train_token or x_train_token != TRAIN_API_TOKEN:
        raise HTTPException(status_code=401, detail="Invalid or missing X-Train-Token header.")


@router.post("/train")
async def train_model_endpoint(
    file: Optional[UploadFile] = File(None),
    x_train_token: Optional[str] = Header(default=None),
):
    _require_train_token(x_train_token)

    try:
        zip_bytes = None
        if file is not None:
            zip_bytes = await file.read()

        # Run Random Forest training off the event loop so this
        # CPU-bound work doesn't block other /analyze requests.
        results = await run_in_threadpool(
            train_hybrid_model, zip_bytes, MAX_TRAIN_IMAGES
        )

        # Invalidate in-memory model cache to load the newly trained model files
        clear_model_cache()

        return results
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        print(f"Error during training: {e}")
        raise HTTPException(status_code=500, detail=f"Model training failed: {str(e)}")


@router.get("/train/status")
async def get_train_status(x_train_token: Optional[str] = Header(default=None)):
    _require_train_token(x_train_token)

    side_exists = os.path.exists(SIDE_MODEL_PATH)
    front_exists = os.path.exists(FRONT_MODEL_PATH)

    status_info = {
        "sideModelTrained": side_exists,
        "frontModelTrained": front_exists,
        "activeEngine": "Hybrid ML" if (side_exists or front_exists) else "Rule-based Fallback",
        "sideModelDetails": None,
        "frontModelDetails": None
    }

    if side_exists:
        try:
            model = joblib.load(SIDE_MODEL_PATH)
            status_info["sideModelDetails"] = {
                "n_estimators": getattr(model, "n_estimators", 100),
                "max_depth": getattr(model, "max_depth", None),
                "n_features": getattr(model, "n_features_in_", 4),
            }
        except Exception as e:
            print(f"Error reading side model metadata: {e}")

    if front_exists:
        try:
            model = joblib.load(FRONT_MODEL_PATH)
            status_info["frontModelDetails"] = {
                "n_estimators": getattr(model, "n_estimators", 100),
                "max_depth": getattr(model, "max_depth", None),
                "n_features": getattr(model, "n_features_in_", 3),
            }
        except Exception as e:
            print(f"Error reading front model metadata: {e}")

    return status_info
