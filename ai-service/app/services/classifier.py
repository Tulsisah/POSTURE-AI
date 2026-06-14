import os
import joblib

MODELS_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "models")
SIDE_MODEL_PATH = os.path.join(MODELS_DIR, "posture_classifier_side.joblib")
FRONT_MODEL_PATH = os.path.join(MODELS_DIR, "posture_classifier_front.joblib")

# Cache models in memory to prevent slow disk reads on every request
_cached_models = {
    "side": None,
    "front": None
}

def load_model(view_type: str):
    """
    Loads and returns the cached classifier for the specified view type ('side' or 'front').
    Returns None if the model file does not exist.
    """
    global _cached_models
    
    path = SIDE_MODEL_PATH if view_type == "side" else FRONT_MODEL_PATH
    
    # Check if cached
    if _cached_models[view_type] is not None:
        return _cached_models[view_type]
        
    # Check if file exists, then load and cache
    if os.path.exists(path):
        try:
            model = joblib.load(path)
            _cached_models[view_type] = model
            print(f"Loaded ML Posture Classifier for {view_type} view.")
            return model
        except Exception as e:
            print(f"Error loading ML model at {path}: {e}")
            return None
    return None

def clear_model_cache():
    """
    Clears the cached models, forcing them to reload on the next prediction.
    Useful after running training.
    """
    global _cached_models
    _cached_models["side"] = None
    _cached_models["front"] = None
    print("In-memory ML model cache cleared.")

def predict_posture(angles: dict):
    """
    Runs the ML model for the calculated angles based on the orientation.
    Returns:
        dict with { "confidence": float, "class": int (0=bad, 1=good), "engine": "ML" }
        or None if no model is trained yet.
    """
    orientation = angles.get("orientation", "side")
    model = load_model(orientation)
    
    if model is None:
        return None  # Trigger rule-based fallback
        
    try:
        # Prepare feature vector based on orientation
        if orientation == "side":
            # Features: [neck_angle, trunk_angle, hip_angle, knee_angle]
            features = [[
                angles.get("neck_angle", 0.0),
                angles.get("margin_neck_angle", angles.get("neck_angle", 0.0)), # backward compatibility
                angles.get("trunk_angle", 0.0),
                angles.get("hip_angle", 0.0),
                angles.get("knee_angle", 0.0)
            ]]
            # Adjust features to exactly match the trained model's feature names/count
            # Our trained model takes [neck_angle, trunk_angle, hip_angle, knee_angle] (4 features)
            features = [[
                angles.get("neck_angle", 0.0),
                angles.get("trunk_angle", 0.0),
                angles.get("hip_angle", 0.0),
                angles.get("knee_angle", 0.0)
            ]]
        else:
            # Features: [shoulder_tilt, hip_tilt, spine_tilt]
            features = [[
                angles.get("shoulder_tilt", 0.0),
                angles.get("hip_tilt", 0.0),
                angles.get("spine_tilt", 0.0)
            ]]
            
        # Predict probability of classes: [probability_bad (0), probability_good (1)]
        probs = model.predict_proba(features)[0]
        prob_good = float(probs[1])
        prediction = int(model.predict(features)[0])
        
        return {
            "confidence": round(prob_good * 100, 2),
            "predictedClass": "Good" if prediction == 1 else "Bad",
            "isGood": prediction == 1
        }
    except Exception as e:
        print(f"ML Prediction failed: {e}")
        return None
