def detect_issues(angles, profile="standing"):
    issues = []
    recommendations = []
    
    # Extract orientation (default to side if not present)
    orientation = angles.get("orientation", "side")
    
    # ---------------------------------------------------------
    # PROFILE: SITTING
    # ---------------------------------------------------------
    if profile == "sitting":
        if orientation == "side":
            neck_angle = angles.get("neck_angle", 0)
            trunk_angle = angles.get("trunk_angle", 0)
            hip_angle = angles.get("hip_angle", 90)
            knee_angle = angles.get("knee_angle", 90)
            
            # A. Seated Forward Head Posture (FHP)
            if neck_angle > 40:
                issues.append({
                    "issueName": "Severe Seated Forward Head Posture",
                    "severity": "High",
                    "confidenceScore": 0.92
                })
                recommendations.append({
                    "type": "Exercise",
                    "name": "Chin Tucks",
                    "duration": "5 mins",
                    "sets": "3 sets of 10 reps"
                })
            elif neck_angle > 25:
                issues.append({
                    "issueName": "Mild Seated Forward Head Posture",
                    "severity": "Medium",
                    "confidenceScore": 0.85
                })
                recommendations.append({
                    "type": "Stretch",
                    "name": "Upper Trapezius Stretch",
                    "duration": "2 mins",
                    "sets": "2 sets on each side"
                })
                
            # B. Seated Rounded Shoulders
            if neck_angle > 28:
                issues.append({
                    "issueName": "Seated Rounded Shoulders",
                    "severity": "Medium",
                    "confidenceScore": 0.84
                })
                recommendations.append({
                    "type": "Stretch",
                    "name": "Doorway Pec Stretch",
                    "duration": "2 mins",
                    "sets": "3 sets of 30 seconds"
                })

            # C. Seated Slouching / Hunching
            if trunk_angle > 20:
                issues.append({
                    "issueName": "Severe Seated Slouching", 
                    "severity": "High",   
                    "confidenceScore": 0.88
                })
                recommendations.append({
                    "type": "Exercise", 
                    "name": "Thoracic Extension",        
                    "duration": "3 mins", 
                    "sets": "3x12"
                })
            elif trunk_angle > 12:
                issues.append({
                    "issueName": "Mild Seated Slouching", 
                    "severity": "Medium", 
                    "confidenceScore": 0.80
                })
                recommendations.append({
                    "type": "Yoga",  
                    "name": "Cobra Pose",
                    "duration": "2 mins", 
                    "sets": "3x30s"
                })

            # D. Sacral Sitting / Chair Sliding
            if hip_angle > 110:
                issues.append({
                    "issueName": "Sacral Sitting (Sliding Forward)", 
                    "severity": "High",   
                    "confidenceScore": 0.85
                })
                recommendations.append({
                    "type": "Exercise", 
                    "name": "Glute Bridges",  
                    "duration": "3 mins", 
                    "sets": "3 sets of 12 reps"
                })
            elif hip_angle < 80:
                issues.append({
                    "issueName": "Tight Hips (Forward Seated Lean)", 
                    "severity": "Medium", 
                    "confidenceScore": 0.75
                })
                recommendations.append({
                    "type": "Stretch",     
                    "name": "Hip Flexor Stretch",           
                    "duration": "2 mins", 
                    "sets": "3x30s"
                })

            # E. Poor Seated Knee Angle
            if knee_angle < 80 or knee_angle > 110:
                issues.append({
                    "issueName": "Improper Seated Leg Angle", 
                    "severity": "Low",   
                    "confidenceScore": 0.70
                })
                recommendations.append({
                    "type": "Stretch", 
                    "name": "Hamstring Stretch",
                    "duration": "2 mins",
                    "sets": "2x30s"
                })
                
        else: # Front profile seated
            shoulder_tilt = angles.get("shoulder_tilt", 0)
            spine_tilt = angles.get("spine_tilt", 0)
            
            if shoulder_tilt > 5:
                issues.append({
                    "issueName": "Uneven Seated Shoulders",
                    "severity": "Medium",
                    "confidenceScore": 0.88
                })
                recommendations.append({
                    "type": "Exercise",
                    "name": "Single-Arm Shoulder Shrugs",
                    "duration": "3 mins",
                    "sets": "3 sets of 12 reps"
                })
            if spine_tilt > 5:
                issues.append({
                    "issueName": "Lateral Spine Lean (Seated)",
                    "severity": "Medium",
                    "confidenceScore": 0.80
                })
                recommendations.append({
                    "type": "Yoga",
                    "name": "Cat-Cow Pose (Marjaryasana)",
                    "duration": "5 mins",
                    "sets": "2 sets of 10 cycles"
                })

    # ---------------------------------------------------------
    # PROFILE: STANDING (DEFAULT)
    # ---------------------------------------------------------
    else:
        if orientation == "side":
            neck_angle = angles.get("neck_angle", 0)
            trunk_angle = angles.get("trunk_angle", 0)
            hip_angle = angles.get("hip_angle", 180)
            knee_angle = angles.get("knee_angle", 180)
            
            # A. Forward Head Posture (FHP)
            if neck_angle > 40:
                issues.append({
                    "issueName": "Severe Forward Head Posture",
                    "severity": "High",
                    "confidenceScore": 0.92
                })
                recommendations.append({
                    "type": "Exercise",
                    "name": "Chin Tucks",
                    "duration": "5 mins",
                    "sets": "3 sets of 10 reps"
                })
            elif neck_angle > 25:
                issues.append({
                    "issueName": "Mild Forward Head Posture",
                    "severity": "Medium",
                    "confidenceScore": 0.85
                })
                recommendations.append({
                    "type": "Stretch",
                    "name": "Upper Trapezius Stretch",
                    "duration": "2 mins",
                    "sets": "2 sets on each side"
                })
                
            # B. Rounded Shoulders (FHP Associated)
            if neck_angle > 28:
                issues.append({
                    "issueName": "Rounded Shoulders",
                    "severity": "Medium",
                    "confidenceScore": 0.84
                })
                recommendations.append({
                    "type": "Stretch",
                    "name": "Doorway Pec Stretch",
                    "duration": "2 mins",
                    "sets": "3 sets of 30 seconds"
                })

            # C. Trunk Lean / Hunching (Kyphosis)
            if trunk_angle > 25:
                issues.append({
                    "issueName": "Severe Trunk Lean (Hunching)", 
                    "severity": "High",   
                    "confidenceScore": 0.88
                })
                recommendations.append({
                    "type": "Exercise", 
                    "name": "Thoracic Extension",        
                    "duration": "3 mins", 
                    "sets": "3x12"
                })
            elif trunk_angle > 15:
                issues.append({
                    "issueName": "Mild Trunk Lean", 
                    "severity": "Medium", 
                    "confidenceScore": 0.80
                })
                recommendations.append({
                    "type": "Yoga",  
                    "name": "Cobra Pose",
                    "duration": "2 mins", 
                    "sets": "3x30s"
                })

            # D. Pelvic Tilt (Hip Alignment / APT)
            if hip_angle < 150:
                issues.append({
                    "issueName": "Severe Anterior Pelvic Tilt", 
                    "severity": "High",   
                    "confidenceScore": 0.85
                })
                recommendations.append({
                    "type": "Stretch", 
                    "name": "Hip Flexor Stretch",  
                    "duration": "3 mins", 
                    "sets": "3x30s"
                })
            elif hip_angle < 165:
                issues.append({
                    "issueName": "Mild Pelvic Tilt", 
                    "severity": "Medium", 
                    "confidenceScore": 0.75
                })
                recommendations.append({
                    "type": "Exercise",     
                    "name": "Glute Bridges",           
                    "duration": "2 mins", 
                    "sets": "3x15"
                })
                
            # E. Lumbar Lordosis (Associated with APT/Pelvic Tilt)
            if hip_angle < 155:
                issues.append({
                    "issueName": "Lumbar Lordosis",
                    "severity": "High",
                    "confidenceScore": 0.82
                })
                recommendations.append({
                    "type": "Exercise",
                    "name": "Pelvic Tilts & Plank",
                    "duration": "4 mins",
                    "sets": "3 sets of 15s hold"
                })

            # F. Knee Alignment (Bent Knees)
            if knee_angle < 160:
                issues.append({
                    "issueName": "Severe Bent Knees", 
                    "severity": "High",   
                    "confidenceScore": 0.82
                })
                recommendations.append({
                    "type": "Stretch", 
                    "name": "Hamstring Stretch",
                    "duration": "3 mins",
                    "sets": "3x30s"
                })
            elif knee_angle < 170:
                issues.append({
                    "issueName": "Mild Bent Knees", 
                    "severity": "Medium",   
                    "confidenceScore": 0.75
                })
                recommendations.append({
                    "type": "Exercise", 
                    "name": "Terminal Knee Extension",
                    "duration": "2 mins",
                    "sets": "3x10"
                })
                
        # FRONT PROFILE (CORONAL PLANE ANALYSIS)
        else:
            shoulder_tilt = angles.get("shoulder_tilt", 0)
            hip_tilt = angles.get("hip_tilt", 0)
            spine_tilt = angles.get("spine_tilt", 0)
            
            # A. Uneven Shoulders
            if shoulder_tilt > 6:
                issues.append({
                    "issueName": "Severe Uneven Shoulders",
                    "severity": "High",
                    "confidenceScore": 0.90
                })
                recommendations.append({
                    "type": "Exercise",
                    "name": "Single-Arm Shoulder Shrugs",
                    "duration": "3 mins",
                    "sets": "3 sets of 12 reps"
                })
            elif shoulder_tilt > 3:
                issues.append({
                    "issueName": "Mild Uneven Shoulders",
                    "severity": "Medium",
                    "confidenceScore": 0.80
                })
                recommendations.append({
                    "type": "Stretch",
                    "name": "Levator Scapulae Stretch",
                    "duration": "2 mins",
                    "sets": "2 sets of 30s on tilted side"
                })
                
            # B. Scoliosis (Basic Screening Only)
            if (shoulder_tilt > 4 and spine_tilt > 5) or shoulder_tilt > 7 or spine_tilt > 7:
                issues.append({
                    "issueName": "Scoliosis Risk (Basic Screening)",
                    "severity": "High",
                    "confidenceScore": 0.85
                })
                recommendations.append({
                    "type": "Yoga",
                    "name": "Cat-Cow Pose (Marjaryasana)",
                    "duration": "5 mins",
                    "sets": "2 sets of 10 cycles"
                })
                recommendations.append({
                    "type": "Medical Reference",
                    "name": "Orthopedic Consultation",
                    "duration": "Once",
                    "sets": "Schedule expert screening"
                })
                
    # ---------------------------------------------------------
    # 3. PERFECT POSTURE (No issues detected)
    # ---------------------------------------------------------
    if not issues:
        recommendations.append({
            "type": "Yoga",
            "name": "Mountain Pose (Tadasana)",
            "duration": "3 mins",
            "sets": "Maintain perfect posture"
        })
        
    return issues, recommendations