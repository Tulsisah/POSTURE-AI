import cv2
import numpy as np
import mediapipe as mp

# Standard MediaPipe initialization
mp_pose = mp.solutions.pose
pose = mp_pose.Pose(static_image_mode=True, min_detection_confidence=0.5)

def extract_landmarks(image_bytes: bytes):
    # Convert image bytes to OpenCV format
    nparr = np.frombuffer(image_bytes, np.uint8)
    image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    
    if image is None:
        raise ValueError("Invalid image format.")

    # MediaPipe requires RGB format
    image_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
    
    # Process the image to find posture landmarks
    results = pose.process(image_rgb)
    
    if not results.pose_landmarks:
        raise ValueError("No person detected in the image. Please ensure your full upper body is visible.")
        
    return results.pose_landmarks.landmark