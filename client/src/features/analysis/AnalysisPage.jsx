import { coreApi } from "../../shared/api/coreApi";
import { useState } from "react";
import { useAuth } from "../../shared/hooks/useAuth";
import ImageUploader from "./ImageUploader";
import WebcamCapture from "./WebcamCapture";
import ResultsPanel from "./ResultsPanel";
import { analyzePosture } from "./analysisService";

// Helper to convert File to Base64
const getBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });
};

// Client-side image compression helper to improve mobile speed & reduce network payload
const compressImage = (file, maxWidth = 600, maxHeight = 600) => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            const compressedFile = new File([blob], file.name, {
              type: "image/jpeg",
              lastModified: Date.now(),
            });
            resolve(compressedFile);
          },
          "image/jpeg",
          0.5 // 50% quality reduces size to 30-50KB for rapid Wi-Fi upload & model processing
        );
      };
    };
  });
};

export default function AnalysisPage() {
  const { isAuthenticated } = useAuth();
  const [inputMethod, setInputMethod] = useState("upload"); // 'upload' | 'camera'
  const [profile, setProfile] = useState("standing"); // 'standing' | 'sitting'
  const [isLoading, setIsLoading] = useState(false);
  const [report, setReport] = useState(() => {
    const saved = sessionStorage.getItem("postureReport");
    return saved ? JSON.parse(saved) : null;
  });
  const [error, setError] = useState("");
  const [originalImage, setOriginalImage] = useState(() => {
    return sessionStorage.getItem("postureImage") || null;
  });

  const handleImageSubmit = async (imageFile) => {
    setIsLoading(true);
    setError("");

    try {
      // Compress the image before uploading to speed up Wi-Fi transfer and AI analysis
      const compressedFile = await compressImage(imageFile);

      // 1. Convert image file to base64
      const base64Img = await getBase64(compressedFile);
      setOriginalImage(base64Img);
      sessionStorage.setItem("postureImage", base64Img);

      // 2. Get result from AI Service
      const result = await analyzePosture(compressedFile, profile);
      setReport(result);
      sessionStorage.setItem("postureReport", JSON.stringify(result));

      // 3. Save result to Node.js backend (MongoDB) if user is logged in
      if (isAuthenticated) {
        // Embed the profile mode inside angles dictionary for DB saving
        const anglesWithProfile = { ...result.angles, profile };

        await coreApi
          .post("/reports", {
            overallScore: result.overallScore,
            detectedIssues: result.detectedIssues,
            recommendations: result.recommendations,
            snapshotUrl: base64Img,
            landmarks: result.landmarks,
            angles: anglesWithProfile,
          })
          .catch((err) => {
            console.error("Failed to save report in background:", err.message);
          });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const resetAnalysis = () => {
    setReport(null);
    setOriginalImage(null);
    sessionStorage.removeItem("postureReport");
    sessionStorage.removeItem("postureImage");
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-gray-900 dark:text-slate-100 tracking-tight">
            Free AI Posture Checker & Slouching Analysis
          </h1>
          <p className="mt-4 text-lg text-gray-600 dark:text-slate-400 max-w-2xl mx-auto">
            Fix slouching online. Upload a photo or use your live camera to instantly detect forward head posture, text neck, and pelvic tilt deviations using clinical AI skeleton mapping.
          </p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 text-red-600 p-4 rounded-lg text-center font-medium border border-red-100">
            {error}
          </div>
        )}

        {!report && !isLoading && (
          <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-800 max-w-2xl mx-auto">
            {/* Standing vs Sitting Profile Tabs */}
            <div className="flex flex-col items-center mb-6 border-b border-gray-100 dark:border-slate-800 pb-6">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Select Mode</span>
              <div className="flex gap-2 bg-gray-50 dark:bg-slate-950 p-1 rounded-xl border border-gray-100 dark:border-slate-800">
                <button
                  onClick={() => setProfile("standing")}
                  className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
                    profile === "standing"
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-gray-600 dark:text-slate-400 hover:text-blue-600 hover:bg-gray-100 dark:hover:bg-slate-800"
                  }`}
                >
                  🚶 Standing
                </button>
                <button
                  onClick={() => setProfile("sitting")}
                  className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
                    profile === "sitting"
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-gray-600 dark:text-slate-400 hover:text-blue-600 hover:bg-gray-100 dark:hover:bg-slate-800"
                  }`}
                >
                  🪑 Sitting (Desk)
                </button>
              </div>
            </div>

            <div className="flex justify-center space-x-4 mb-8">
              <button
                onClick={() => setInputMethod("upload")}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  inputMethod === "upload"
                    ? "bg-blue-50 dark:bg-slate-800 text-blue-700 dark:text-blue-300 font-semibold"
                    : "text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800"
                }`}
              >
                📁 Upload Photo
              </button>
              <button
                onClick={() => setInputMethod("camera")}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  inputMethod === "camera"
                    ? "bg-blue-50 dark:bg-slate-800 text-blue-700 dark:text-blue-300 font-semibold"
                    : "text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800"
                }`}
              >
                📷 Live Camera
              </button>
            </div>

            {inputMethod === "upload" ? (
              <ImageUploader onImageSelect={handleImageSubmit} />
            ) : (
              <WebcamCapture onImageCapture={handleImageSubmit} />
            )}
          </div>
        )}

        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
            <p className="mt-6 text-gray-600 dark:text-slate-400 font-medium">
              Running MediaPipe ML Models...
            </p>
          </div>
        )}

        {report && !isLoading && (
          <div className="space-y-6">
            <div className="flex justify-center">
              <button
                onClick={resetAnalysis}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-all shadow-sm hover:shadow-md flex items-center gap-2 hover:-translate-y-0.5 transform duration-200"
              >
                🔄 Analyze Another Image
              </button>
            </div>
            <ResultsPanel report={report} originalImage={originalImage} />
          </div>
        )}

        {/* SEO Educational Guide Section */}
        {!report && !isLoading && (
          <div className="mt-16 border-t border-gray-200 dark:border-slate-800 pt-12 text-left space-y-8">
            <h2 className="text-3xl font-extrabold text-gray-900 dark:text-slate-100 text-center">
              How to Fix Slouching Online with AI Posture Analysis
            </h2>
            <p className="text-gray-600 dark:text-slate-400 text-center max-w-2xl mx-auto leading-relaxed">
              Poor ergonomics from office desk setups, heavy phone usage, and general inactivity often leads to chronic neck pain and rounded shoulders. Our <strong>Free AI Posture Checker</strong> uses advanced machine learning to identify deviations from correct posture, providing you with targeted stretches and exercises to fix slouching online.
            </p>

            <div className="grid gap-8 md:grid-cols-3 mt-8">
              <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-gray-100 dark:border-slate-800 shadow-sm">
                <span className="text-3xl mb-3 block">📸</span>
                <h3 className="text-xl font-bold text-gray-900 dark:text-slate-100 mb-2">1. Snap a Photo</h3>
                <p className="text-sm text-gray-600 dark:text-slate-400 leading-relaxed">
                  Take a quick side-profile or front-view photo using your phone camera or webcam. Ensure your full body is visible for clinical skeleton mapping.
                </p>
              </div>

              <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-gray-100 dark:border-slate-800 shadow-sm">
                <span className="text-3xl mb-3 block">📐</span>
                <h3 className="text-xl font-bold text-gray-900 dark:text-slate-100 mb-2">2. Analyze Instantly</h3>
                <p className="text-sm text-gray-600 dark:text-slate-400 leading-relaxed">
                  Our algorithm processes your joint positions using MediaPipe to calculate your Craniovertebral Angle (CVA), trunk lean, and pelvic tilt deviations.
                </p>
              </div>

              <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-gray-100 dark:border-slate-800 shadow-sm">
                <span className="text-3xl mb-3 block">🧘</span>
                <h3 className="text-xl font-bold text-gray-900 dark:text-slate-100 mb-2">3. Correct Your Posture</h3>
                <p className="text-sm text-gray-600 dark:text-slate-400 leading-relaxed">
                  Follow a customized Corrective Action Plan. Perform physiotherapist-approved exercises and stretches directly within the app to fix slouching.
                </p>
              </div>
            </div>

            <div className="bg-blue-50/50 dark:bg-slate-900/50 border border-blue-100 dark:border-slate-800 p-8 rounded-2xl mt-8">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">
                Common Postural Issues Diagnosed by Our AI Detector
              </h3>
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <h4 className="font-bold text-blue-700 dark:text-blue-400 mb-1">Forward Head Posture (Text Neck)</h4>
                  <p className="text-sm text-gray-600 dark:text-slate-400 leading-relaxed">
                    Caused by staring down at computer monitors or mobile screens. Leads to neck stiffness, shoulder tension, and tension headaches.
                  </p>
                </div>
                <div>
                  <h4 className="font-bold text-blue-700 dark:text-blue-400 mb-1">Thoracic Kyphosis (Hunched Back)</h4>
                  <p className="text-sm text-gray-600 dark:text-slate-400 leading-relaxed">
                    Excessive curvature of the upper back. Usually associated with rounded shoulders and weak thoracic extensor muscles.
                  </p>
                </div>
                <div>
                  <h4 className="font-bold text-blue-700 dark:text-blue-400 mb-1">Anterior Pelvic Tilt (APT)</h4>
                  <p className="text-sm text-gray-600 dark:text-slate-400 leading-relaxed">
                    A tilt of the pelvis forward, which creates an exaggerated arch in the lower back. Frequently seen in individuals sitting for prolonged periods.
                  </p>
                </div>
                <div>
                  <h4 className="font-bold text-blue-700 dark:text-blue-400 mb-1">Uneven Shoulder Height (Lateral Tilt)</h4>
                  <p className="text-sm text-gray-600 dark:text-slate-400 leading-relaxed">
                    One shoulder sitting higher than the other. Can indicate muscle imbalances, scoliosis tendencies, or uneven loading of weight.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
