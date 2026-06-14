import os
import io
import zipfile
import numpy as np
import joblib
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from app.services.landmark_extractor import extract_landmarks
from app.services.angle_calculator import get_posture_angles

MODELS_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "models")
os.makedirs(MODELS_DIR, exist_ok=True)

SIDE_MODEL_PATH = os.path.join(MODELS_DIR, "posture_classifier_side.joblib")
FRONT_MODEL_PATH = os.path.join(MODELS_DIR, "posture_classifier_front.joblib")

def generate_synthetic_side_data(num_samples=300):
    """
    Generates realistic synthetic side view posture angles.
    Features: [neck_angle, trunk_angle, hip_angle, knee_angle]
    Label: 1 (Good), 0 (Bad)
    """
    X = []
    y = []
    
    half_samples = num_samples // 2
    
    # 1. Good Posture (Label 1)
    # Neck: 0-25 deg (mean=15, std=5)
    # Trunk: 0-12 deg (mean=6, std=3)
    # Hip: 165-180 deg (mean=173, std=4)
    # Knee: 168-180 deg (mean=175, std=3)
    for _ in range(half_samples):
        neck = np.clip(np.random.normal(15, 5), 0, 24.9)
        trunk = np.clip(np.random.normal(6, 3), 0, 11.9)
        hip = np.clip(np.random.normal(173, 4), 165, 180)
        knee = np.clip(np.random.normal(175, 3), 168, 180)
        X.append([neck, trunk, hip, knee])
        y.append(1)
        
    # 2. Bad Posture (Label 0)
    # Generate various types of posture defects
    for i in range(num_samples - half_samples):
        defect_type = i % 4
        if defect_type == 0:
            # Forward Head Posture (FHP)
            neck = np.clip(np.random.normal(35, 7), 25.1, 70)
            trunk = np.clip(np.random.normal(6, 3), 0, 12)
            hip = np.clip(np.random.normal(173, 4), 165, 180)
            knee = np.clip(np.random.normal(175, 3), 168, 180)
        elif defect_type == 1:
            # Slouching / Trunk Lean
            neck = np.clip(np.random.normal(15, 5), 0, 25)
            trunk = np.clip(np.random.normal(22, 6), 12.1, 45)
            hip = np.clip(np.random.normal(173, 4), 165, 180)
            knee = np.clip(np.random.normal(175, 3), 168, 180)
        elif defect_type == 2:
            # Anterior Pelvic Tilt / Flat Back (Hip Angle issues)
            neck = np.clip(np.random.normal(15, 5), 0, 25)
            trunk = np.clip(np.random.normal(6, 3), 0, 12)
            hip = np.clip(np.random.normal(145, 8), 100, 164.9)
            knee = np.clip(np.random.normal(175, 3), 168, 180)
        else:
            # Bent Knees / Knee Flexion
            neck = np.clip(np.random.normal(15, 5), 0, 25)
            trunk = np.clip(np.random.normal(6, 3), 0, 12)
            hip = np.clip(np.random.normal(173, 4), 165, 180)
            knee = np.clip(np.random.normal(150, 8), 100, 167.9)
            
        X.append([neck, trunk, hip, knee])
        y.append(0)
        
    return np.array(X), np.array(y)

def generate_synthetic_front_data(num_samples=300):
    """
    Generates realistic synthetic front view posture angles.
    Features: [shoulder_tilt, hip_tilt, spine_tilt]
    Label: 1 (Good), 0 (Bad)
    """
    X = []
    y = []
    
    half_samples = num_samples // 2
    
    # 1. Good Posture (Label 1)
    # Shoulder Tilt: 0-3 deg (mean=1.2, std=0.8)
    # Hip Tilt: 0-3 deg (mean=1.0, std=0.8)
    # Spine Tilt: 0-4.5 deg (mean=2.0, std=1.0)
    for _ in range(half_samples):
        shoulder = np.clip(np.random.normal(1.2, 0.8), 0, 2.9)
        hip = np.clip(np.random.normal(1.0, 0.8), 0, 2.9)
        spine = np.clip(np.random.normal(2.0, 1.0), 0, 4.4)
        X.append([shoulder, hip, spine])
        y.append(1)
        
    # 2. Bad Posture (Label 0)
    # Generate uneven shoulder/hip or scoliosis risk
    for i in range(num_samples - half_samples):
        defect_type = i % 3
        if defect_type == 0:
            # Uneven shoulders
            shoulder = np.clip(np.random.normal(6.5, 2.0), 3.1, 15)
            hip = np.clip(np.random.normal(1.0, 0.8), 0, 3.0)
            spine = np.clip(np.random.normal(2.0, 1.0), 0, 4.5)
        elif defect_type == 1:
            # Hip tilt
            shoulder = np.clip(np.random.normal(1.2, 0.8), 0, 3.0)
            hip = np.clip(np.random.normal(6.0, 1.8), 3.1, 12)
            spine = np.clip(np.random.normal(2.0, 1.0), 0, 4.5)
        else:
            # Lateral Spine Lean / Scoliosis Risk
            shoulder = np.clip(np.random.normal(4.5, 1.5), 3.0, 10)
            hip = np.clip(np.random.normal(1.0, 0.8), 0, 3.0)
            spine = np.clip(np.random.normal(7.5, 2.2), 4.6, 20)
            
        X.append([shoulder, hip, spine])
        y.append(0)
        
    return np.array(X), np.array(y)

def train_hybrid_model(zip_file_bytes: bytes = None, max_images: int = 500):
    """
    Trains two Random Forest classifiers.
    Optionally extracts additional labeled data from an uploaded zip file of images.

    `max_images` caps how many images from the ZIP are processed. This
    bounds the CPU/memory cost of a single training request and guards
    against zip-bomb style uploads.
    """
    # 1. Initialize custom datasets
    real_side_X = []
    real_side_y = []
    real_front_X = []
    real_front_y = []
    
    real_count = 0
    error_count = 0
    
    # 2. If user uploaded custom image ZIP, extract landmarks and calculate features
    if zip_file_bytes:
        try:
            with zipfile.ZipFile(io.BytesIO(zip_file_bytes)) as z:
                for file_info in z.infolist():
                    if real_count + error_count >= max_images:
                        print(f"Reached max_images limit ({max_images}); skipping remaining files.")
                        break

                    # Check if it's an image file
                    ext = os.path.splitext(file_info.filename.lower())[1]
                    if ext not in ['.jpg', '.jpeg', '.png', '.webp']:
                        continue
                    
                    # Determine label (good posture = 1, bad posture = 0)
                    # We check if folder structure or filename contains 'good' vs 'bad'
                    normalized_path = file_info.filename.lower()
                    if 'good' in normalized_path:
                        label = 1
                    elif 'bad' in normalized_path:
                        label = 0
                    else:
                        continue # Skip if we can't determine label
                        
                    # Read image bytes
                    try:
                        image_data = z.read(file_info)
                        landmarks = extract_landmarks(image_data)
                        angles = get_posture_angles(landmarks)
                        
                        orientation = angles.get("orientation", "side")
                        if orientation == "side":
                            real_side_X.append([
                                angles["neck_angle"],
                                angles["trunk_angle"],
                                angles["hip_angle"],
                                angles["knee_angle"]
                            ])
                            real_side_y.append(label)
                        else: # front
                            real_front_X.append([
                                angles["shoulder_tilt"],
                                angles["hip_tilt"],
                                angles["spine_tilt"]
                            ])
                            real_front_y.append(label)
                        real_count += 1
                    except Exception as img_err:
                        print(f"Skipping {file_info.filename} due to error: {img_err}")
                        error_count += 1
        except Exception as zip_err:
            print(f"Error reading zip file: {zip_err}")
            raise ValueError(f"Failed to process dataset ZIP file: {zip_err}")

    # 3. Generate synthetic data
    synth_side_X, synth_side_y = generate_synthetic_side_data(300)
    synth_front_X, synth_front_y = generate_synthetic_front_data(300)
    
    # 4. Combine synthetic and user-uploaded data
    if real_side_X:
        # Give higher weight to real samples by duplicating them (x5 weight)
        weighted_real_X = real_side_X * 5
        weighted_real_y = real_side_y * 5
        side_X = np.vstack([synth_side_X, np.array(weighted_real_X)])
        side_y = np.concatenate([synth_side_y, np.array(weighted_real_y)])
    else:
        side_X, side_y = synth_side_X, synth_side_y
        
    if real_front_X:
        weighted_real_X = real_front_X * 5
        weighted_real_y = real_front_y * 5
        front_X = np.vstack([synth_front_X, np.array(weighted_real_X)])
        front_y = np.concatenate([synth_front_y, np.array(weighted_real_y)])
    else:
        front_X, front_y = synth_front_X, synth_front_y
        
    # 5. Train SIDE model
    X_train_s, X_test_s, y_train_s, y_test_s = train_test_split(side_X, side_y, test_size=0.2, random_state=42)
    side_clf = RandomForestClassifier(n_estimators=100, max_depth=6, random_state=42)
    side_clf.fit(X_train_s, y_train_s)
    side_accuracy = float(side_clf.score(X_test_s, y_test_s))
    
    # 6. Train FRONT model
    X_train_f, X_test_f, y_train_f, y_test_f = train_test_split(front_X, front_y, test_size=0.2, random_state=42)
    front_clf = RandomForestClassifier(n_estimators=100, max_depth=5, random_state=42)
    front_clf.fit(X_train_f, y_train_f)
    front_accuracy = float(front_clf.score(X_test_f, y_test_f))
    
    # 7. Save models to disk
    joblib.dump(side_clf, SIDE_MODEL_PATH)
    joblib.dump(front_clf, FRONT_MODEL_PATH)
    
    return {
        "status": "success",
        "realImagesProcessed": real_count,
        "failedImages": error_count,
        "sideModel": {
            "accuracy": round(side_accuracy * 100, 2),
            "samples": len(side_y),
            "features": ["neck_angle", "trunk_angle", "hip_angle", "knee_angle"],
            "importances": [round(float(imp), 4) for imp in side_clf.feature_importances_]
        },
        "frontModel": {
            "accuracy": round(front_accuracy * 100, 2),
            "samples": len(front_y),
            "features": ["shoulder_tilt", "hip_tilt", "spine_tilt"],
            "importances": [round(float(imp), 4) for imp in front_clf.feature_importances_]
        }
    }
