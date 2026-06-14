import React from "react";

export default function SkeletonOverlay({ landmarks, orientation, angles }) {
  if (!landmarks || landmarks.length === 0) return null;

  // MediaPipe Landmark IDs
  const LEFT_EAR = 7;
  const LEFT_SHOULDER = 11;
  const RIGHT_SHOULDER = 12;
  const LEFT_HIP = 23;
  const RIGHT_HIP = 24;
  const LEFT_KNEE = 25;
  const LEFT_ANKLE = 27;

  // Get point coordinates as percentage (0-100)
  const getPt = (id) => {
    const lm = landmarks[id];
    if (!lm) return { x: 0, y: 0, visible: false };
    return {
      x: lm.x * 100,
      y: lm.y * 100,
      visible: lm.visibility > 0.5,
    };
  };

  const ear = getPt(LEFT_EAR);
  const lShoulder = getPt(LEFT_SHOULDER);
  const rShoulder = getPt(RIGHT_SHOULDER);
  const lHip = getPt(LEFT_HIP);
  const rHip = getPt(RIGHT_HIP);
  const lKnee = getPt(LEFT_KNEE);
  const lAnkle = getPt(LEFT_ANKLE);

  // Helper to get color based on severity
  const getColor = (value, warnLimit, severeLimit, isLowerBetter = true) => {
    if (isLowerBetter) {
      if (value > severeLimit) return "#ef4444"; // Red
      if (value > warnLimit) return "#f59e0b"; // Yellow
      return "#10b981"; // Green
    } else {
      if (value < severeLimit) return "#ef4444"; // Red
      if (value < warnLimit) return "#f59e0b"; // Yellow
      return "#10b981"; // Green
    }
  };

  // Determine line colors
  let neckColor = "#3b82f6";
  let trunkColor = "#3b82f6";
  let hipColor = "#3b82f6";
  let kneeColor = "#3b82f6";
  let shoulderColor = "#3b82f6";
  let hipTiltColor = "#3b82f6";
  let spineColor = "#3b82f6";

  if (angles) {
    if (orientation === "side") {
      neckColor = getColor(angles.neck_angle || 0, 25, 40);
      trunkColor = getColor(angles.trunk_angle || 0, 15, 25);
      hipColor = getColor(angles.hip_angle || 180, 165, 150, false);
      kneeColor = getColor(angles.knee_angle || 180, 170, 160, false);
    } else {
      shoulderColor = getColor(angles.shoulder_tilt || 0, 3, 6);
      hipTiltColor = getColor(angles.hip_tilt || 0, 2.5, 5);
      spineColor = getColor(angles.spine_tilt || 0, 4, 7);
    }
  }

  // Midpoint calculations for Coronal Spine
  const midShoulder = {
    x: (lShoulder.x + rShoulder.x) / 2,
    y: (lShoulder.y + rShoulder.y) / 2,
  };
  const midHip = {
    x: (lHip.x + rHip.x) / 2,
    y: (lHip.y + rHip.y) / 2,
  };

  return (
    <svg
      className="absolute top-0 left-0 w-full h-full pointer-events-none select-none"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
    >
      {/* Definitions for glowing effects */}
      <defs>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {orientation === "side" ? (
        <>
          {/* 1. Neck Line (Ear to Shoulder) */}
          {ear.visible && lShoulder.visible && (
            <>
              <line
                x1={ear.x}
                y1={ear.y}
                x2={lShoulder.x}
                y2={lShoulder.y}
                stroke={neckColor}
                strokeWidth="1.2"
                filter="url(#glow)"
              />
              {/* Neck Vertical Reference (Plumb line) */}
              <line
                x1={lShoulder.x}
                y1={lShoulder.y}
                x2={lShoulder.x}
                y2={lShoulder.y - 15}
                stroke="#6b7280"
                strokeWidth="0.6"
                strokeDasharray="1,1"
              />
            </>
          )}

          {/* 2. Trunk Line (Shoulder to Hip) */}
          {lShoulder.visible && lHip.visible && (
            <>
              <line
                x1={lShoulder.x}
                y1={lShoulder.y}
                x2={lHip.x}
                y2={lHip.y}
                stroke={trunkColor}
                strokeWidth="1.2"
                filter="url(#glow)"
              />
              {/* Hip Vertical Reference */}
              <line
                x1={lHip.x}
                y1={lHip.y}
                x2={lHip.x}
                y2={lHip.y - 25}
                stroke="#6b7280"
                strokeWidth="0.6"
                strokeDasharray="1,1"
              />
            </>
          )}

          {/* 3. Hip to Knee Line */}
          {lHip.visible && lKnee.visible && (
            <line
              x1={lHip.x}
              y1={lHip.y}
              x2={lKnee.x}
              y2={lKnee.y}
              stroke={hipColor}
              strokeWidth="1.2"
              filter="url(#glow)"
            />
          )}

          {/* 4. Knee to Ankle Line */}
          {lKnee.visible && lAnkle.visible && (
            <line
              x1={lKnee.x}
              y1={lKnee.y}
              x2={lAnkle.x}
              y2={lAnkle.y}
              stroke={kneeColor}
              strokeWidth="1.2"
              filter="url(#glow)"
            />
          )}

          {/* Draw Joint Dots */}
          {ear.visible && <circle cx={ear.x} cy={ear.y} r="1.5" fill={neckColor} stroke="#fff" strokeWidth="0.4" />}
          {lShoulder.visible && <circle cx={lShoulder.x} cy={lShoulder.y} r="1.5" fill={trunkColor} stroke="#fff" strokeWidth="0.4" />}
          {lHip.visible && <circle cx={lHip.x} cy={lHip.y} r="1.5" fill={hipColor} stroke="#fff" strokeWidth="0.4" />}
          {lKnee.visible && <circle cx={lKnee.x} cy={lKnee.y} r="1.5" fill={kneeColor} stroke="#fff" strokeWidth="0.4" />}
          {lAnkle.visible && <circle cx={lAnkle.x} cy={lAnkle.y} r="1.5" fill={kneeColor} stroke="#fff" strokeWidth="0.4" />}
        </>
      ) : (
        <>
          {/* Front Profile view */}
          {/* 1. Shoulder Line (Left to Right Shoulder) */}
          {lShoulder.visible && rShoulder.visible && (
            <line
              x1={lShoulder.x}
              y1={lShoulder.y}
              x2={rShoulder.x}
              y2={rShoulder.y}
              stroke={shoulderColor}
              strokeWidth="1.2"
              filter="url(#glow)"
            />
          )}

          {/* 2. Hip Line (Left to Right Hip) */}
          {lHip.visible && rHip.visible && (
            <line
              x1={lHip.x}
              y1={lHip.y}
              x2={rHip.x}
              y2={rHip.y}
              stroke={hipTiltColor}
              strokeWidth="1.2"
              filter="url(#glow)"
            />
          )}

          {/* 3. Spine Line (Mid-Shoulder to Mid-Hip) */}
          {lShoulder.visible && rShoulder.visible && lHip.visible && rHip.visible && (
            <>
              <line
                x1={midShoulder.x}
                y1={midShoulder.y}
                x2={midHip.x}
                y2={midHip.y}
                stroke={spineColor}
                strokeWidth="1.2"
                filter="url(#glow)"
              />
              {/* Vertical Reference at Mid-Hip */}
              <line
                x1={midHip.x}
                y1={midHip.y}
                x2={midHip.x}
                y2={midHip.y - 35}
                stroke="#6b7280"
                strokeWidth="0.6"
                strokeDasharray="1,1"
              />
            </>
          )}

          {/* Draw Joint Dots */}
          {lShoulder.visible && <circle cx={lShoulder.x} cy={lShoulder.y} r="1.5" fill={shoulderColor} stroke="#fff" strokeWidth="0.4" />}
          {rShoulder.visible && <circle cx={rShoulder.x} cy={rShoulder.y} r="1.5" fill={shoulderColor} stroke="#fff" strokeWidth="0.4" />}
          {lHip.visible && <circle cx={lHip.x} cy={lHip.y} r="1.5" fill={hipTiltColor} stroke="#fff" strokeWidth="0.4" />}
          {rHip.visible && <circle cx={rHip.x} cy={rHip.y} r="1.5" fill={hipTiltColor} stroke="#fff" strokeWidth="0.4" />}
        </>
      )}
    </svg>
  );
}
