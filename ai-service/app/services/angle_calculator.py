import numpy as np

def calculate_angle(a, b, c):
    """
    Calculate the angle between three points (a, b, c).
    b is the vertex (middle point).
    """
    a = np.array(a) # First
    b = np.array(b) # Mid (Vertex)
    c = np.array(c) # End
    
    # Calculate radians using arctan2
    radians = np.arctan2(c[1]-b[1], c[0]-b[0]) - np.arctan2(a[1]-b[1], a[0]-b[0])
    angle = np.abs(radians * 180.0 / np.pi)
    
    # Keep angle within 180 degrees
    if angle > 180.0:
        angle = 360.0 - angle
        
    return angle

def get_posture_angles(landmarks):
    """
    Extracts key body landmarks and calculates angles for full-body posture analysis.
    Supports both Front (Coronal) and Side (Sagittal) views with automatic detection.
    Optimized to dynamically choose left/right side based on landmark visibility
    to support facing left/right in side views, and uses robust multi-factor orientation detection.
    """
    # MediaPipe Landmark IDs
    LEFT_EAR = 7
    RIGHT_EAR = 8
    LEFT_SHOULDER = 11
    RIGHT_SHOULDER = 12
    LEFT_HIP = 23
    RIGHT_HIP = 24
    LEFT_KNEE = 25
    RIGHT_KNEE = 26
    LEFT_ANKLE = 27
    RIGHT_ANKLE = 28
    
    # 1. Orientation Detection (Front vs Side)
    # A side view typically has one side of the body occluded (low visibility on the far side ear/shoulder)
    # and a narrow horizontal distance between left and right shoulders.
    left_side_vis = (landmarks[LEFT_EAR].visibility + landmarks[LEFT_SHOULDER].visibility) / 2.0
    right_side_vis = (landmarks[RIGHT_EAR].visibility + landmarks[RIGHT_SHOULDER].visibility) / 2.0
    
    shoulder_width = abs(landmarks[LEFT_SHOULDER].x - landmarks[RIGHT_SHOULDER].x)
    
    # If one side has very low visibility, or shoulders are close horizontally, it's a side view.
    if shoulder_width < 0.12 or left_side_vis < 0.5 or right_side_vis < 0.5:
        orientation = "side"
    else:
        orientation = "front"
    
    # 2. Extract coordinates [X, Y] for Sagittal (Side View) calculations
    # Compare average visibility to determine which side of the body is facing the camera.
    left_side_avg_vis = (
        landmarks[LEFT_EAR].visibility +
        landmarks[LEFT_SHOULDER].visibility +
        landmarks[LEFT_HIP].visibility +
        landmarks[LEFT_KNEE].visibility +
        landmarks[LEFT_ANKLE].visibility
    ) / 5.0
    
    right_side_avg_vis = (
        landmarks[RIGHT_EAR].visibility +
        landmarks[RIGHT_SHOULDER].visibility +
        landmarks[RIGHT_HIP].visibility +
        landmarks[RIGHT_KNEE].visibility +
        landmarks[RIGHT_ANKLE].visibility
    ) / 5.0
    
    if right_side_avg_vis > left_side_avg_vis:
        # User is facing Left (Right side is visible and facing the camera)
        ear = [landmarks[RIGHT_EAR].x, landmarks[RIGHT_EAR].y]
        shoulder = [landmarks[RIGHT_SHOULDER].x, landmarks[RIGHT_SHOULDER].y]
        hip = [landmarks[RIGHT_HIP].x, landmarks[RIGHT_HIP].y]
        knee = [landmarks[RIGHT_KNEE].x, landmarks[RIGHT_KNEE].y]
        ankle = [landmarks[RIGHT_ANKLE].x, landmarks[RIGHT_ANKLE].y]
    else:
        # User is facing Right (Left side is visible and facing the camera)
        ear = [landmarks[LEFT_EAR].x, landmarks[LEFT_EAR].y]
        shoulder = [landmarks[LEFT_SHOULDER].x, landmarks[LEFT_SHOULDER].y]
        hip = [landmarks[LEFT_HIP].x, landmarks[LEFT_HIP].y]
        knee = [landmarks[LEFT_KNEE].x, landmarks[LEFT_KNEE].y]
        ankle = [landmarks[LEFT_ANKLE].x, landmarks[LEFT_ANKLE].y]
    
    # Plumb line vertical reference points straight up from shoulder/hip
    shoulder_vertical = [shoulder[0], 0]
    hip_vertical = [hip[0], 0]
    
    # Sagittal angles
    neck_angle = calculate_angle(ear, shoulder, shoulder_vertical)
    trunk_angle = calculate_angle(shoulder, hip, hip_vertical)
    hip_angle = calculate_angle(shoulder, hip, knee)
    knee_angle = calculate_angle(hip, knee, ankle)
    
    # 3. Coronal (Front View) calculations
    left_shoulder_pt = [landmarks[LEFT_SHOULDER].x, landmarks[LEFT_SHOULDER].y]
    right_shoulder_pt = [landmarks[RIGHT_SHOULDER].x, landmarks[RIGHT_SHOULDER].y]
    left_hip_pt = [landmarks[LEFT_HIP].x, landmarks[LEFT_HIP].y]
    right_hip_pt = [landmarks[RIGHT_HIP].x, landmarks[RIGHT_HIP].y]
    
    # Shoulder Tilt (Horizontal Reference)
    dy_shoulder = right_shoulder_pt[1] - left_shoulder_pt[1]
    dx_shoulder = right_shoulder_pt[0] - left_shoulder_pt[0]
    shoulder_tilt = abs(np.arctan2(dy_shoulder, dx_shoulder) * 180.0 / np.pi)
    if shoulder_tilt > 180.0:
        shoulder_tilt = 360.0 - shoulder_tilt
    if shoulder_tilt > 90.0:
        shoulder_tilt = 180.0 - shoulder_tilt
        
    # Hip Tilt (Horizontal Reference)
    dy_hip = right_hip_pt[1] - left_hip_pt[1]
    dx_hip = right_hip_pt[0] - left_hip_pt[0]
    hip_tilt = abs(np.arctan2(dy_hip, dx_hip) * 180.0 / np.pi)
    if hip_tilt > 180.0:
        hip_tilt = 360.0 - hip_tilt
    if hip_tilt > 90.0:
        hip_tilt = 180.0 - hip_tilt
        
    # Spine Tilt (Spine line from mid-hip to mid-shoulder compared to Vertical Line)
    mid_shoulder = [(left_shoulder_pt[0] + right_shoulder_pt[0]) / 2.0, (left_shoulder_pt[1] + right_shoulder_pt[1]) / 2.0]
    mid_hip = [(left_hip_pt[0] + right_hip_pt[0]) / 2.0, (left_hip_pt[1] + right_hip_pt[1]) / 2.0]
    mid_hip_vertical = [mid_hip[0], 0]
    spine_tilt = calculate_angle(mid_shoulder, mid_hip, mid_hip_vertical)
    
    # Return all calculations
    return {
        "orientation": orientation,
        "neck_angle": round(neck_angle, 2),
        "trunk_angle": round(trunk_angle, 2),
        "hip_angle": round(hip_angle, 2),
        "knee_angle": round(knee_angle, 2),
        "shoulder_tilt": round(shoulder_tilt, 2),
        "hip_tilt": round(hip_tilt, 2),
        "spine_tilt": round(spine_tilt, 2)
    }