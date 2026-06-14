import { useRef, useCallback, useState } from "react";
import Webcam from "react-webcam";

export default function WebcamCapture({ onImageCapture }) {
  const webcamRef = useRef(null);
  const [guideType, setGuideType] = useState("side"); // 'side' | 'front' | 'none'

  // Helper to convert base64 to File object
  const dataURLtoFile = (dataurl, filename) => {
    let arr = dataurl.split(","),
      mime = arr[0].match(/:(.*?);/)[1],
      bstr = atob(arr[1]),
      n = bstr.length,
      u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, { type: mime });
  };

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current.getScreenshot();
    if (imageSrc) {
      const file = dataURLtoFile(imageSrc, "webcam-snapshot.jpg");
      onImageCapture(file);
    }
  }, [webcamRef, onImageCapture]);

  return (
    <div className="flex flex-col items-center space-y-4">
      {/* Guide Type Selectors */}
      <div className="flex gap-2 mb-2">
        <button
          onClick={() => setGuideType("side")}
          className={`px-3 py-1 text-xs font-semibold rounded-full border transition-all ${
            guideType === "side"
              ? "bg-blue-100 text-blue-700 border-blue-200"
              : "bg-white text-gray-500 border-gray-200 hover:bg-gray-50"
          }`}
        >
          🚶 Side Guide
        </button>
        <button
          onClick={() => setGuideType("front")}
          className={`px-3 py-1 text-xs font-semibold rounded-full border transition-all ${
            guideType === "front"
              ? "bg-blue-100 text-blue-700"
              : "bg-white text-gray-500 border-gray-200 hover:bg-gray-50"
          }`}
        >
          🧍 Front Guide
        </button>
        <button
          onClick={() => setGuideType("none")}
          className={`px-3 py-1 text-xs font-semibold rounded-full border transition-all ${
            guideType === "none"
              ? "bg-gray-200 text-gray-700"
              : "bg-white text-gray-500 border-gray-200 hover:bg-gray-50"
          }`}
        >
          No Guide
        </button>
      </div>

      {/* Webcam View and Overlay */}
      <div className="relative overflow-hidden rounded-xl border-4 border-gray-100 shadow-sm w-full max-w-md aspect-[4/3] bg-black">
        <Webcam
          audio={false}
          ref={webcamRef}
          screenshotFormat="image/jpeg"
          videoConstraints={{ facingMode: "user" }}
          className="w-full h-full object-cover rounded-lg"
        />

        {/* Translucent Guide Overlays */}
        {guideType === "side" && (
          <svg className="absolute inset-0 w-full h-full text-blue-400/60 pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
            {/* Side silhouette outline */}
            <circle cx="50" cy="22" r="7" fill="none" stroke="currentColor" strokeWidth="0.8" strokeDasharray="2 2" />
            <path d="M 50 29 Q 47 34 43 40 T 43 55 T 46 70 T 46 95" fill="none" stroke="currentColor" strokeWidth="0.8" strokeDasharray="2 2" />
            {/* Plumb line vertical marker */}
            <line x1="50" y1="5" x2="50" y2="95" stroke="currentColor" strokeWidth="0.4" strokeDasharray="1 1" />
            <rect x="15" y="85" width="70" height="10" rx="2" fill="black" fillOpacity="0.4" />
            <text x="50" y="91" textAnchor="middle" fill="white" fontSize="3.5" className="font-semibold tracking-wider">
              ALIGN SIDE PROFILE (EAR-SHOULDER) ON VERTICAL LINE
            </text>
          </svg>
        )}

        {guideType === "front" && (
          <svg className="absolute inset-0 w-full h-full text-blue-400/60 pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
            {/* Front silhouette outline */}
            <circle cx="50" cy="22" r="7" fill="none" stroke="currentColor" strokeWidth="0.8" strokeDasharray="2 2" />
            <line x1="28" y1="32" x2="72" y2="32" stroke="currentColor" strokeWidth="0.8" strokeDasharray="2 2" />
            <line x1="32" y1="60" x2="68" y2="60" stroke="currentColor" strokeWidth="0.8" strokeDasharray="2 2" />
            <line x1="50" y1="29" x2="50" y2="95" stroke="currentColor" strokeWidth="0.4" strokeDasharray="1 1" />
            <rect x="15" y="85" width="70" height="10" rx="2" fill="black" fillOpacity="0.4" />
            <text x="50" y="91" textAnchor="middle" fill="white" fontSize="3.5" className="font-semibold tracking-wider">
              ALIGN FRONT BODY SYMMETRICALLY AROUND CENTER LINE
            </text>
          </svg>
        )}
      </div>

      <button
        onClick={capture}
        className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-full shadow-md transition-transform active:scale-95"
      >
        📸 Capture Snapshot
      </button>
    </div>
  );
}
