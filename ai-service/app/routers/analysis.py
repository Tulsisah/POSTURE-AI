import os

from fastapi import APIRouter, UploadFile, File, HTTPException

from app.models.schemas import AnalysisResponse
from app.services.landmark_extractor import extract_landmarks
from app.services.angle_calculator import get_posture_angles
from app.services.issue_detector import detect_issues
from app.services.scorer import calculate_score
from app.services.classifier import predict_posture

router = APIRouter(
    prefix="/analyze",
    tags=["Posture Analysis"]
)

# Reject uploads larger than this to prevent memory-exhaustion abuse.
MAX_UPLOAD_BYTES = int(os.getenv("MAX_UPLOAD_MB", "8")) * 1024 * 1024


@router.post("", response_model=AnalysisResponse)
async def analyze_posture(file: UploadFile = File(...), profile: str = "standing"):
    try:
        # Step 1: Read incoming image in chunks (size-limited to avoid memory abuse from giant files)
        image_bytes_acc = bytearray()
        chunk_size = 1024 * 1024  # 1MB chunk size
        while chunk := await file.read(chunk_size):
            image_bytes_acc.extend(chunk)
            if len(image_bytes_acc) > MAX_UPLOAD_BYTES:
                raise HTTPException(
                    status_code=413,
                    detail=f"Image too large. Max allowed size is {MAX_UPLOAD_BYTES // (1024 * 1024)}MB.",
                )
        
        image_bytes = bytes(image_bytes_acc)

        # Step 2: Extract landmarks via MediaPipe
        landmarks = extract_landmarks(image_bytes)

        # Step 3: Compute posture angles
        angles = get_posture_angles(landmarks)

        # Step 4: Run Machine Learning Predictor
        ml_result = predict_posture(angles)

        # Step 5: Heuristic detection & scoring
        issues, recommendations = detect_issues(angles, profile=profile)
        rule_score = calculate_score(issues)

        # Step 6: Blend or Fallback logic based on higher confidence
        if ml_result is not None:
            # ML Prediction details
            ml_class = ml_result["predictedClass"]
            # ML confidence is prob_good if good, else prob_bad (100 - prob_good)
            ml_conf = ml_result["confidence"] if ml_result["isGood"] else (100.0 - ml_result["confidence"])

            # Rule-based prediction details
            rule_class = "Bad" if len(issues) > 0 else "Good"
            rule_conf = (sum(issue["confidenceScore"] for issue in issues) / len(issues) * 100) if len(issues) > 0 else 95.0

            # Select engine with higher confidence
            if ml_conf >= rule_conf:
                engine = "ML"
                # If ML detects Good posture
                if ml_result["isGood"]:
                    score = round(ml_result["confidence"])  # e.g. 85-95
                    # Clear issues and recommendations because ML detected perfect posture
                    issues = []
                    recommendations = [{
                        "type": "Yoga",
                        "name": "Mountain Pose (Tadasana)",
                        "duration": "3 mins",
                        "sets": "Maintain perfect posture"
                    }]
                else:
                    # ML detects Bad posture
                    score = round(ml_result["confidence"])  # e.g. 10-30
                    # If rules didn't detect any issues, add a generic one
                    if len(issues) == 0:
                        issues.append({
                            "issueName": "Posture Deviation (ML Detected)",
                            "severity": "Medium",
                            "confidenceScore": round(ml_conf / 100.0, 2)
                        })
                        recommendations = [{
                            "type": "Exercise",
                            "name": "Thoracic Extension & Shoulder Retraction",
                            "duration": "3 mins",
                            "sets": "2 sets of 10 reps"
                        }]
            else:
                engine = "rules"
                score = rule_score
                # Keep the rule-based issues and recommendations

            ml_confidence = ml_result["confidence"]
        else:
            score = rule_score
            engine = "rules"
            ml_confidence = None

        # Convert landmarks to JSON serializable list
        landmarks_data = []
        if landmarks:
            for lm in landmarks:
                landmarks_data.append({
                    "x": lm.x,
                    "y": lm.y,
                    "z": lm.z,
                    "visibility": lm.visibility
                })

        return {
            "overallScore": score,
            "detectedIssues": issues,
            "recommendations": recommendations,
            "angles": angles,
            "landmarks": landmarks_data,
            "engine": engine,
            "mlConfidence": ml_confidence
        }

    except HTTPException:
        raise
    except ValueError as ve:
        print(f"Validation Error: {ve}")
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        print(f"Error during analysis: {e}")
        raise HTTPException(status_code=500, detail="Failed to process image")
