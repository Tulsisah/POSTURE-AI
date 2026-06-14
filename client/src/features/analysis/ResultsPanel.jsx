import { Link } from "react-router-dom";
import SkeletonOverlay from "./SkeletonOverlay";
import { useState } from "react";

// --- Educational Info on Metrics ---
const METRIC_INFO = {
  neck_angle: {
    title: "Craniovertebral Angle (CVA)",
    description: "Measures neck protrusion. Normal standing CVA is >65° (deviation <25°). A lower CVA indicates Forward Head Posture (FHP), which significantly increases the mechanical strain on the cervical spine.",
  },
  trunk_angle: {
    title: "Trunk Alignment (Back / Kyphosis)",
    description: "Measures upper back lean. Normal standing is <15° and seated is <12°. Higher angles indicate thoracic slouching, leading to muscle fatigue and back pain.",
  },
  hip_angle: {
    title: "Hip Extension (Pelvic Tilt / Sitting Hip Bend)",
    description: "In standing, measures pelvic tilt (APT). Normal is >165°. In sitting, measures the seated hip bend. Normal is 80° to 105° (maintaining ~90° prevents lower back strain).",
  },
  knee_angle: {
    title: "Knee Extension (Bent Knee / Seated Leg)",
    description: "In standing, measures knee extension. Normal is >170° (fully extended legs). In sitting, tracks if knees are kept at a healthy 90° for optimal blood circulation.",
  },
  shoulder_tilt: {
    title: "Shoulder Alignment (Tilt)",
    description: "Measures if shoulders are level. Normal is <3°. Asymmetries above 3° suggest uneven shoulders, which causes uneven loading of the neck and back muscles.",
  },
  hip_tilt: {
    title: "Pelvic Alignment (Hip Height)",
    description: "Measures horizontal pelvic level. Normal is <2.5°. A higher discrepancy suggests lateral pelvic tilt, which can cause uneven weight distribution.",
  },
  spine_tilt: {
    title: "Spine Lateral Lean (Scoliosis Screening)",
    description: "Measures lateral bend of the spine from hip to shoulder. Normal is <4°. High values suggest lateral spinal lean, indicating potential scoliosis risk.",
  }
};

// --- Sagittal (Side View) Status Helpers ---
const getNeckStatus = (val, profile = "standing") => {
  const cva = Math.round(90 - val);
  if (cva > 65) return { status: "Ideal", badgeClass: "bg-green-50 text-green-700 border border-green-200", barColor: "bg-green-500", text: "Healthy alignment. Head is positioned properly over shoulders." };
  if (cva >= 50) return { status: "Mild FHP", badgeClass: "bg-yellow-50 text-yellow-700 border border-yellow-200", barColor: "bg-yellow-500", text: "Mild Forward Head Posture. Head is slightly protruding forward." };
  return { status: "Severe FHP", badgeClass: "bg-red-50 text-red-700 border border-red-200", barColor: "bg-red-500", text: "Severe Forward Head Posture. Places heavy stress on cervical spine." };
};

const getTrunkStatus = (val, profile = "standing") => {
  const normalLimit = profile === "sitting" ? 12 : 15;
  const warnLimit = profile === "sitting" ? 20 : 25;
  if (val < normalLimit) return { status: "Ideal", badgeClass: "bg-green-50 text-green-700 border border-green-200", barColor: "bg-green-500", text: "Neutral trunk alignment. Spine is erect and centered." };
  if (val <= warnLimit) return { status: profile === "sitting" ? "Mild Slouch" : "Mild Lean", badgeClass: "bg-yellow-50 text-yellow-700 border border-yellow-200", barColor: "bg-yellow-500", text: "Slight slouching or bending forward detected." };
  return { status: profile === "sitting" ? "Severe Slouch" : "Severe Lean", badgeClass: "bg-red-50 text-red-700 border border-red-200", barColor: "bg-red-500", text: "High trunk slouching/hunching. Increases risk of back fatigue." };
};

const getHipStatus = (val, profile = "standing") => {
  if (profile === "sitting") {
    if (val >= 80 && val <= 105) return { status: "Ideal", badgeClass: "bg-green-50 text-green-700 border border-green-200", barColor: "bg-green-500", text: "Healthy seated hip angle (~90°). Good pelvic support." };
    if (val > 105) return { status: "Sacral Sitting", badgeClass: "bg-yellow-50 text-yellow-700 border border-yellow-200", barColor: "bg-yellow-500", text: "Sliding forward in chair. Puts extra pressure on spine and coccyx." };
    return { status: "Leaning Forward", badgeClass: "bg-yellow-50 text-yellow-700 border border-yellow-200", barColor: "bg-yellow-500", text: "Hunching forward. Can lead to compressed hip flexors." };
  }
  if (val > 165) return { status: "Ideal", badgeClass: "bg-green-50 text-green-700 border border-green-200", barColor: "bg-green-500", text: "Neutral hip alignment. Pelvis is in a balanced standing position." };
  if (val >= 150) return { status: "Mild Tilt", badgeClass: "bg-yellow-50 text-yellow-700 border border-yellow-200", barColor: "bg-yellow-500", text: "Mild Pelvic Tilt. Pelvis is slightly tilted forward." };
  return { status: "Severe Tilt", badgeClass: "bg-red-50 text-red-700 border border-red-200", barColor: "bg-red-500", text: "Severe Anterior Pelvic Tilt. Associated with tight hip flexors." };
};

const getKneeStatus = (val, profile = "standing") => {
  if (profile === "sitting") {
    if (val >= 80 && val <= 110) return { status: "Ideal", badgeClass: "bg-green-50 text-green-700 border border-green-200", barColor: "bg-green-500", text: "Correct seated knee extension (~90°). Good leg circulation." };
    return { status: "Poor Leg Angle", badgeClass: "bg-yellow-50 text-yellow-700 border border-yellow-200", barColor: "bg-yellow-500", text: "Legs bent too far back or extended straight out. Change position." };
  }
  if (val > 170) return { status: "Ideal", badgeClass: "bg-green-50 text-green-700 border border-green-200", barColor: "bg-green-500", text: "Knees are fully extended and aligned correctly." };
  if (val >= 160) return { status: "Mild Flexion", badgeClass: "bg-yellow-50 text-yellow-700 border border-yellow-200", barColor: "bg-yellow-500", text: "Mild Knee Flexion. Slight bend in the knees while standing." };
  return { status: "Severe Flexion", badgeClass: "bg-red-50 text-red-700 border border-red-200", barColor: "bg-red-500", text: "Severe Bent Knees. Indicates high muscle tension or joint strain." };
};

// --- Coronal (Front View) Status Helpers ---
const getShoulderStatus = (val) => {
  if (val < 3) return { status: "Ideal", badgeClass: "bg-green-50 text-green-700 border border-green-200", barColor: "bg-green-500", text: "Healthy alignment. Your shoulders are level." };
  if (val <= 6) return { status: "Mild Tilt", badgeClass: "bg-yellow-50 text-yellow-700 border border-yellow-200", barColor: "bg-yellow-500", text: "Mild shoulder tilt. One shoulder is slightly higher." };
  return { status: "Severe Tilt", badgeClass: "bg-red-50 text-red-700 border border-red-200", barColor: "bg-red-500", text: "Severe shoulder asymmetry. High risk of uneven loading." };
};

const getHipTiltStatus = (val) => {
  if (val < 2.5) return { status: "Ideal", badgeClass: "bg-green-50 text-green-700 border border-green-200", barColor: "bg-green-500", text: "Level hips. Pelvis is aligned horizontally." };
  if (val <= 5) return { status: "Mild Tilt", badgeClass: "bg-yellow-50 text-yellow-700 border border-yellow-200", barColor: "bg-yellow-500", text: "Mild lateral pelvic tilt. Slight hip height discrepancy." };
  return { status: "Severe Tilt", badgeClass: "bg-red-50 text-red-700 border border-red-200", barColor: "bg-red-500", text: "Severe lateral pelvic tilt. Can lead to leg length discrepancies." };
};

const getSpineTiltStatus = (val) => {
  if (val < 4) return { status: "Ideal", badgeClass: "bg-green-50 text-green-700 border border-green-200", barColor: "bg-green-500", text: "Straight vertical spine axis. Good lateral alignment." };
  if (val <= 7) return { status: "Mild Lean", badgeClass: "bg-yellow-50 text-yellow-700 border border-yellow-200", barColor: "bg-yellow-500", text: "Mild lateral spinal lean. Spine is tilting slightly." };
  return { status: "Severe Lean", badgeClass: "bg-red-50 text-red-700 border border-red-200", barColor: "bg-red-500", text: "Severe lateral spinal lean. High risk of spinal curvature asymmetry." };
};

export default function ResultsPanel({ report, originalImage }) {
  const [activeInfo, setActiveInfo] = useState(null);

  if (!report) return null;

  const orientation = report.angles?.orientation || "side";
  const profile = report.angles?.profile || "standing";

  const handlePrint = () => {
    const newWin = window.open("", "_blank");
    newWin.document.write(`
      <html>
        <head>
          <title>Posture AI Report</title>
          <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">
        </head>
        <body class="p-8 bg-white text-gray-900 font-sans" onload="window.print(); window.close();">
          <div class="max-w-2xl mx-auto border border-gray-200 p-6 rounded-xl">
            <h1 class="text-3xl font-extrabold text-blue-600 mb-2 border-b pb-2">Posture AI Report</h1>
            <div class="flex justify-between items-center text-sm text-gray-500 mb-6">
              <span>Date: ${new Date().toLocaleDateString()}</span>
              <span class="capitalize">Mode: ${profile} (${orientation} view)</span>
            </div>
            
            <div class="flex justify-between items-center bg-blue-50 p-4 rounded-xl mb-6 border border-blue-100">
              <span class="text-xl font-bold text-blue-900">Posture Score:</span>
              <span class="text-3xl font-extrabold text-blue-600">${report.overallScore}/100</span>
            </div>
            
            <div class="mb-6">
              <h3 class="text-lg font-semibold border-b pb-1 mb-3">Detected Issues</h3>
              <ul class="list-disc pl-5 space-y-1">
                ${report.detectedIssues?.map(i => `<li class="font-medium">${i.issueName} (${i.severity} Severity)</li>`).join("") || "<li>No postural issues detected! Excellent posture.</li>"}
              </ul>
            </div>
            
            <div class="mb-6">
              <h3 class="text-lg font-semibold border-b pb-1 mb-3">Anatomical Measurements</h3>
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="bg-gray-50"><th class="p-2 border-b">Metric</th><th class="p-2 border-b">Measured Value</th></tr>
                </thead>
                <tbody>
                  ${Object.entries(report.angles || {})
                    .filter(([k]) => k !== "orientation" && k !== "profile")
                    .map(([k, v]) => `
                      <tr class="border-b">
                        <td class="p-2 capitalize">${k.replace("_", " ")}</td>
                        <td class="p-2 font-bold">${v}°</td>
                      </tr>
                    `).join("")}
                </tbody>
              </table>
            </div>
            
            <div>
              <h3 class="text-lg font-semibold border-b pb-1 mb-3">Corrective Actions</h3>
              <div class="grid grid-cols-2 gap-4">
                ${report.recommendations?.map(r => `
                  <div class="border border-blue-100 p-3 rounded-lg bg-blue-50/20">
                    <span class="text-xs font-bold text-blue-500 uppercase">${r.type}</span>
                    <h4 class="font-bold">${r.name}</h4>
                    <p class="text-xs text-gray-500">Duration: ${r.duration} | ${r.sets}</p>
                  </div>
                `).join("") || "Maintain current alignment."}
              </div>
            </div>
          </div>
        </body>
      </html>
    `);
    newWin.document.close();
  };

  return (
    <div className="space-y-6 w-full max-w-2xl mx-auto mt-8 animate-fade-in-up">
      {/* Uploaded Image & Overlay skeleton */}
      {originalImage && (
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex justify-center">
          <div className="relative inline-block max-h-64 overflow-hidden rounded-lg">
            <img 
              src={originalImage} 
              alt="Analyzed posture" 
              className="max-h-64 object-contain"
            />
            {report.landmarks && (
              <SkeletonOverlay 
                landmarks={report.landmarks} 
                orientation={orientation} 
                angles={report.angles} 
              />
            )}
          </div>
        </div>
      )}

      {/* Score Card */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Posture Score</h2>
          <p className="text-gray-500 text-sm capitalize">
            Based on AI anatomical analysis ({profile} - {orientation === "front" ? "Frontal View" : "Side View"})
          </p>
          {report.engine && (
            <div className="mt-2 flex items-center gap-2">
              <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                report.engine === "ML"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-blue-50 text-blue-700 border-blue-200"
              }`}>
                {report.engine === "ML" ? "🤖 Hybrid ML Engine Active" : "📐 Rule Heuristics Engine"}
              </span>
              {report.mlConfidence !== undefined && report.mlConfidence !== null && (
                <span className="text-xs text-gray-400 font-bold">
                  (ML Confidence: {Math.round(report.mlConfidence)}%)
                </span>
              )}
            </div>
          )}
        </div>
        <div className="flex items-center gap-4">
          <div
            className={`text-4xl font-extrabold ${report.overallScore > 75 ? "text-green-500" : report.overallScore > 50 ? "text-yellow-500" : "text-red-500"}`}
          >
            {report.overallScore}/100
          </div>
          <button
            onClick={handlePrint}
            title="Download PDF Report"
            className="p-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors border border-blue-100"
          >
            📄 PDF
          </button>
        </div>
      </div>

      {/* Detected Issues */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Detected Issues
        </h3>
        <ul className="space-y-3">
          {report.detectedIssues?.map((issue, idx) => (
            <li
              key={idx}
              className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
            >
              <span className="font-medium text-gray-700">
                {issue.issueName}
              </span>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  issue.severity === "High"
                    ? "bg-red-100 text-red-700"
                    : issue.severity === "Medium"
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-green-100 text-green-700"
                }`}
              >
                {issue.severity} Severity
              </span>
            </li>
          ))}
          {!report.detectedIssues || report.detectedIssues.length === 0 ? (
            <li className="text-gray-500 text-sm text-center py-2">No postural issues detected! Keep it up.</li>
          ) : null}
        </ul>
      </div>

      {/* Anatomical Angle Analysis */}
      {report.angles && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-6">
          <div>
            <h3 className="text-lg font-bold text-gray-800">
              Anatomical Angle Analysis
            </h3>
            <p className="text-gray-500 text-sm mt-0.5">
              Detailed measurements compared against clinical orthopedic standards
            </p>
          </div>

          <div className="space-y-5">
            {/* SIDE PROFILE VIEW */}
            {orientation === "side" ? (
              <>
                {/* Neck / CVA */}
                {report.angles.neck_angle !== undefined && (() => {
                  const val = report.angles.neck_angle;
                  const cva = Math.round(90 - val);
                  const info = getNeckStatus(val, profile);
                  const pct = Math.min(100, Math.max(0, (val / 60) * 100));
                  return (
                    <div className="border border-gray-100 p-4 rounded-xl space-y-2 hover:border-blue-100 transition-colors">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h4 className="font-semibold text-gray-800">
                              {profile === "sitting" ? "Seated Neck Angle" : "Craniovertebral Angle (Neck)"}
                            </h4>
                            <button
                              onClick={() => setActiveInfo("neck_angle")}
                              className="text-xs text-gray-400 hover:text-blue-600 transition-colors"
                            >
                              ℹ️
                            </button>
                          </div>
                          <div className="text-sm text-gray-500 flex flex-wrap gap-2 items-center mt-0.5">
                            <span>CVA: <strong>{cva}°</strong></span>
                            <span className="text-gray-300">|</span>
                            <span>Deviation: <strong>{val}°</strong></span>
                            <span className="text-gray-300">|</span>
                            <span>Normal: &gt;65°</span>
                          </div>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${info.badgeClass}`}>
                          {info.status}
                        </span>
                      </div>
                      <div className="relative w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className={`h-full ${info.barColor} transition-all duration-500`} style={{ width: `${pct}%` }} />
                      </div>
                      <p className="text-xs text-gray-500 leading-relaxed">{info.text}</p>
                    </div>
                  );
                })()}

                {/* Trunk Lean */}
                {report.angles.trunk_angle !== undefined && (() => {
                  const val = report.angles.trunk_angle;
                  const info = getTrunkStatus(val, profile);
                  const pct = Math.min(100, Math.max(0, (val / 45) * 100));
                  return (
                    <div className="border border-gray-100 p-4 rounded-xl space-y-2 hover:border-blue-100 transition-colors">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h4 className="font-semibold text-gray-800">Trunk Alignment (Back / Slouch)</h4>
                            <button
                              onClick={() => setActiveInfo("trunk_angle")}
                              className="text-xs text-gray-400 hover:text-blue-600 transition-colors"
                            >
                              ℹ️
                            </button>
                          </div>
                          <div className="text-sm text-gray-500 flex flex-wrap gap-2 items-center mt-0.5">
                            <span>Lean: <strong>{val}°</strong></span>
                            <span className="text-gray-300">|</span>
                            <span>Normal: &lt;{profile === "sitting" ? "12°" : "15°"}</span>
                          </div>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${info.badgeClass}`}>
                          {info.status}
                        </span>
                      </div>
                      <div className="relative w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className={`h-full ${info.barColor} transition-all duration-500`} style={{ width: `${pct}%` }} />
                      </div>
                      <p className="text-xs text-gray-500 leading-relaxed">{info.text}</p>
                    </div>
                  );
                })()}

                {/* Hip Angle / Pelvic Tilt */}
                {report.angles.hip_angle !== undefined && (() => {
                  const val = report.angles.hip_angle;
                  const info = getHipStatus(val, profile);
                  const pct = profile === "sitting" 
                    ? Math.min(100, Math.max(0, ((val - 60) / 60) * 100))
                    : Math.min(100, Math.max(0, ((val - 120) / 60) * 100));
                  return (
                    <div className="border border-gray-100 p-4 rounded-xl space-y-2 hover:border-blue-100 transition-colors">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h4 className="font-semibold text-gray-800">
                              {profile === "sitting" ? "Seated Hip Bend Angle" : "Hip Extension (Pelvic Tilt)"}
                            </h4>
                            <button
                              onClick={() => setActiveInfo("hip_angle")}
                              className="text-xs text-gray-400 hover:text-blue-600 transition-colors"
                            >
                              ℹ️
                            </button>
                          </div>
                          <div className="text-sm text-gray-500 flex flex-wrap gap-2 items-center mt-0.5">
                            <span>Angle: <strong>{val}°</strong></span>
                            <span className="text-gray-300">|</span>
                            <span>Normal: {profile === "sitting" ? "80° - 105°" : ">165°"}</span>
                          </div>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${info.badgeClass}`}>
                          {info.status}
                        </span>
                      </div>
                      <div className="relative w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className={`h-full ${info.barColor} transition-all duration-500`} style={{ width: `${pct}%` }} />
                      </div>
                      <p className="text-xs text-gray-500 leading-relaxed">{info.text}</p>
                    </div>
                  );
                })()}

                {/* Knee Angle */}
                {report.angles.knee_angle !== undefined && (() => {
                  const val = report.angles.knee_angle;
                  const info = getKneeStatus(val, profile);
                  const pct = Math.min(100, Math.max(0, ((val - 60) / 120) * 100));
                  return (
                    <div className="border border-gray-100 p-4 rounded-xl space-y-2 hover:border-blue-100 transition-colors">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h4 className="font-semibold text-gray-800">
                              {profile === "sitting" ? "Seated Leg / Knee Angle" : "Knee Extension (Bent Knee)"}
                            </h4>
                            <button
                              onClick={() => setActiveInfo("knee_angle")}
                              className="text-xs text-gray-400 hover:text-blue-600 transition-colors"
                            >
                              ℹ️
                            </button>
                          </div>
                          <div className="text-sm text-gray-500 flex flex-wrap gap-2 items-center mt-0.5">
                            <span>Angle: <strong>{val}°</strong></span>
                            <span className="text-gray-300">|</span>
                            <span>Normal: {profile === "sitting" ? "80° - 110°" : ">170°"}</span>
                          </div>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${info.badgeClass}`}>
                          {info.status}
                        </span>
                      </div>
                      <div className="relative w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className={`h-full ${info.barColor} transition-all duration-500`} style={{ width: `${pct}%` }} />
                      </div>
                      <p className="text-xs text-gray-500 leading-relaxed">{info.text}</p>
                    </div>
                  );
                })()}
              </>
            ) : (
              // FRONT PROFILE VIEW
              <>
                {/* Shoulder Tilt */}
                {report.angles.shoulder_tilt !== undefined && (() => {
                  const val = report.angles.shoulder_tilt;
                  const info = getShoulderStatus(val);
                  const pct = Math.min(100, Math.max(0, (val / 12) * 100));
                  return (
                    <div className="border border-gray-100 p-4 rounded-xl space-y-2 hover:border-blue-100 transition-colors">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h4 className="font-semibold text-gray-800">Shoulder Alignment (Level)</h4>
                            <button
                              onClick={() => setActiveInfo("shoulder_tilt")}
                              className="text-xs text-gray-400 hover:text-blue-600 transition-colors"
                            >
                              ℹ️
                            </button>
                          </div>
                          <div className="text-sm text-gray-500 flex flex-wrap gap-2 items-center mt-0.5">
                            <span>Tilt Angle: <strong>{val}°</strong></span>
                            <span className="text-gray-300">|</span>
                            <span>Normal: &lt;3°</span>
                          </div>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${info.badgeClass}`}>
                          {info.status}
                        </span>
                      </div>
                      <div className="relative w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className={`h-full ${info.barColor} transition-all duration-500`} style={{ width: `${pct}%` }} />
                      </div>
                      <p className="text-xs text-gray-500 leading-relaxed">{info.text}</p>
                    </div>
                  );
                })()}

                {/* Hip Tilt */}
                {report.angles.hip_tilt !== undefined && (() => {
                  const val = report.angles.hip_tilt;
                  const info = getHipTiltStatus(val);
                  const pct = Math.min(100, Math.max(0, (val / 10) * 100));
                  return (
                    <div className="border border-gray-100 p-4 rounded-xl space-y-2 hover:border-blue-100 transition-colors">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h4 className="font-semibold text-gray-800">Pelvic Alignment (Hip Height)</h4>
                            <button
                              onClick={() => setActiveInfo("hip_tilt")}
                              className="text-xs text-gray-400 hover:text-blue-600 transition-colors"
                            >
                              ℹ️
                            </button>
                          </div>
                          <div className="text-sm text-gray-500 flex flex-wrap gap-2 items-center mt-0.5">
                            <span>Tilt Angle: <strong>{val}°</strong></span>
                            <span className="text-gray-300">|</span>
                            <span>Normal: &lt;2.5°</span>
                          </div>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${info.badgeClass}`}>
                          {info.status}
                        </span>
                      </div>
                      <div className="relative w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className={`h-full ${info.barColor} transition-all duration-500`} style={{ width: `${pct}%` }} />
                      </div>
                      <p className="text-xs text-gray-500 leading-relaxed">{info.text}</p>
                    </div>
                  );
                })()}

                {/* Spine Tilt */}
                {report.angles.spine_tilt !== undefined && (() => {
                  const val = report.angles.spine_tilt;
                  const info = getSpineTiltStatus(val);
                  const pct = Math.min(100, Math.max(0, (val / 15) * 100));
                  return (
                    <div className="border border-gray-100 p-4 rounded-xl space-y-2 hover:border-blue-100 transition-colors">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h4 className="font-semibold text-gray-800">Lateral Spine Lean (Scoliosis)</h4>
                            <button
                              onClick={() => setActiveInfo("spine_tilt")}
                              className="text-xs text-gray-400 hover:text-blue-600 transition-colors"
                            >
                              ℹ️
                            </button>
                          </div>
                          <div className="text-sm text-gray-500 flex flex-wrap gap-2 items-center mt-0.5">
                            <span>Lean Angle: <strong>{val}°</strong></span>
                            <span className="text-gray-300">|</span>
                            <span>Normal: &lt;4°</span>
                          </div>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${info.badgeClass}`}>
                          {info.status}
                        </span>
                      </div>
                      <div className="relative w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className={`h-full ${info.barColor} transition-all duration-500`} style={{ width: `${pct}%` }} />
                      </div>
                      <p className="text-xs text-gray-500 leading-relaxed">{info.text}</p>
                    </div>
                  );
                })()}

                {/* Side View Reminder Tip */}
                <div className="bg-blue-50/70 border border-blue-100 p-4 rounded-xl flex items-start gap-3">
                  <span className="text-xl">💡</span>
                  <div className="text-xs text-blue-800 leading-relaxed">
                    <strong>Tip:</strong> Front view posture analysis is optimal for symmetry evaluation. For FHP, Rounded Shoulders, Kyphosis, and Pelvic Tilt, please switch to a **Side Profile (Sagittal)** photo.
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Recommendations */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Corrective Action Plan
        </h3>
        <div className="grid gap-4 md:grid-cols-2">
          {report.recommendations?.map((rec, idx) => (
            <Link
              key={idx}
              to={`/library?category=${rec.type}&open=${encodeURIComponent(rec.name)}`}
              target="exercise_library"
              className="block border border-blue-100 bg-blue-50/50 p-4 rounded-xl hover:bg-blue-100 transition-colors cursor-pointer group"
            >
              <div className="flex justify-between items-start mb-1">
                <div className="text-xs font-bold text-blue-600 uppercase">
                  {rec.type}
                </div>
                <span className="text-blue-400 group-hover:text-blue-600 transition-colors">➔</span>
              </div>
              <h4 className="font-semibold text-gray-800 mb-2 group-hover:text-blue-800">{rec.name}</h4>
              <div className="flex gap-4 text-sm text-gray-600">
                <span>⏱️ {rec.duration}</span>
                <span>🔄 {rec.sets}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Educational info Modal */}
      {activeInfo && METRIC_INFO[activeInfo] && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl relative border border-gray-100">
            <h3 className="text-xl font-bold text-gray-900 mb-2">{METRIC_INFO[activeInfo].title}</h3>
            <p className="text-gray-600 text-sm leading-relaxed mb-6">
              {METRIC_INFO[activeInfo].description}
            </p>
            <button
              onClick={() => setActiveInfo(null)}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-all"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
