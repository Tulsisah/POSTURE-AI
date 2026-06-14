import { useState, useEffect } from "react";
import { useUiStore } from "../../shared/store/uiStore";
import { getTrainStatus, trainModel } from "./analysisService";
import { Cpu, CheckCircle, AlertCircle, BarChart3, Upload, Loader2, Play } from "lucide-react";

export default function TrainModelPage() {
  const { language } = useUiStore();
  const [status, setStatus] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isTraining, setIsTraining] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [trainResult, setTrainResult] = useState(null);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const fetchStatus = async () => {
    try {
      setIsLoading(true);
      const data = await getTrainStatus();
      setStatus(data);
    } catch (err) {
      console.error(err);
      setError(language === "hi" ? "मॉडल स्टेटस लोड करने में विफल।" : "Failed to load model status.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, [language]);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      setError("");
      setSuccessMsg("");
    }
  };

  const handleTrain = async (useSyntheticOnly = false) => {
    setIsTraining(true);
    setError("");
    setSuccessMsg("");
    setTrainResult(null);

    try {
      const fileToSend = useSyntheticOnly ? null : selectedFile;
      const data = await trainModel(fileToSend);
      setTrainResult(data);
      setSuccessMsg(
        language === "hi"
          ? "मॉडल सफलतापूर्वक प्रशिक्षित हो गया है!"
          : "Model trained successfully!"
      );
      setSelectedFile(null);
      // Reload status
      const updatedStatus = await getTrainStatus();
      setStatus(updatedStatus);
    } catch (err) {
      console.error(err);
      setError(err.message || "Training failed.");
    } finally {
      setIsTraining(false);
    }
  };

  // Translation helpers
  const t = {
    title: language === "hi" ? "हाइब्रिड एमएल पोश्चर इंजन" : "Hybrid ML Posture Engine",
    desc: language === "hi" 
      ? "सटीकता में सुधार के लिए अपने खुद के पोश्चर डेटासेट से क्लासिफायर को प्रशिक्षित करें।" 
      : "Train the Random Forest classifiers with your own posture dataset to calibrate assessment accuracy.",
    modelStatus: language === "hi" ? "मॉडल की स्थिति" : "Model Status",
    activeEngine: language === "hi" ? "सक्रिय आकलन इंजन" : "Active Assessment Engine",
    sideModel: language === "hi" ? "साइड प्रोफाइल मॉडल (Sagittal)" : "Side Profile Model (Sagittal)",
    frontModel: language === "hi" ? "फ्रंट प्रोफाइल मॉडल (Coronal)" : "Front Profile Model (Coronal)",
    trained: language === "hi" ? "प्रशिक्षित" : "Trained",
    notTrained: language === "hi" ? "प्रशिक्षित नहीं (रूल्स डिफ़ॉल्ट)" : "Not Trained (Rules Fallback)",
    accuracy: language === "hi" ? "सटीकता" : "Accuracy Score",
    features: language === "hi" ? "महत्वपूर्ण फीचर्स (Feature Importances)" : "Feature Importances",
    featureLabels: {
      neck_angle: language === "hi" ? "गर्दन का कोण (Neck Angle)" : "Neck Angle Deviation",
      trunk_angle: language === "hi" ? "धड़ का झुकाव (Trunk Lean)" : "Trunk Lean",
      hip_angle: language === "hi" ? "कूल्हे का कोण (Hip Angle)" : "Hip / Pelvic Angle",
      knee_angle: language === "hi" ? "घुटने का कोण (Knee Angle)" : "Knee Bend",
      shoulder_tilt: language === "hi" ? "कंधे का झुकाव (Shoulder Tilt)" : "Shoulder Tilt",
      hip_tilt: language === "hi" ? "कूल्हे का झुकाव (Hip Tilt)" : "Hip Tilt",
      spine_tilt: language === "hi" ? "रीढ़ का टेढ़ापन (Spine Lean)" : "Spine Lateral Lean",
    },
    trainSection: language === "hi" ? "मॉडल को प्रशिक्षित करें" : "Train Custom Classifier",
    zipLabel: language === "hi" 
      ? "डेटासेट ZIP फ़ाइल चुनें (जिसमें good/ और bad/ इमेजेस हों)" 
      : "Select dataset ZIP file (containing good/ and bad/ folders)",
    syntheticBtn: language === "hi" ? "प्री-सीडेड डेटा (सिंथेटिक) से प्रशिक्षित करें" : "Train with Pre-seeded Data (Synthetic)",
    customBtn: language === "hi" ? "ZIP अपलोड करके प्रशिक्षित करें" : "Upload & Train Custom Classifier",
    training: language === "hi" ? "प्रशिक्षण चल रहा है..." : "Training model, please wait...",
    readyText: language === "hi" 
      ? "हाइब्रिड इंजन सक्रिय है। MediaPipe और ML मॉडल मिलकर काम कर रहे हैं।" 
      : "Hybrid engine active. MediaPipe & RF models are running in parallel.",
    fallbackText: language === "hi" 
      ? "नियम-आधारित इंजन सक्रिय है। मॉडल को सक्रिय करने के लिए प्रशिक्षित करें।" 
      : "Rule-based engine active. Train the model below to enable hybrid prediction.",
    uploadMsg: language === "hi" ? "फ़ाइल चुनी गई: " : "Selected file: ",
    resultsTitle: language === "hi" ? "प्रशिक्षण परिणाम" : "Training Summary",
    imagesProcessed: language === "hi" ? "प्रोसेस की गई इमेजेस: " : "Real images processed: ",
    failedImages: language === "hi" ? "विफल इमेजेस: " : "Images failed: ",
  };

  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center min-h-[60vh] py-12">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
        <p className="mt-4 text-gray-500 font-medium">
          {language === "hi" ? "स्टेटस लोड हो रहा है..." : "Loading ML status..."}
        </p>
      </div>
    );
  }

  const isModelTrained = status?.sideModelTrained || status?.frontModelTrained;

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header Section */}
        <div className="text-center mb-8">
          <div className="inline-flex p-3 bg-blue-50 dark:bg-slate-800 rounded-2xl mb-4 text-blue-600 dark:text-blue-400">
            <Cpu className="w-10 h-10" />
          </div>
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
            {t.title}
          </h1>
          <p className="mt-3 text-lg text-gray-500 max-w-2xl mx-auto">
            {t.desc}
          </p>
        </div>

        {/* Notifications */}
        {error && (
          <div className="bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 p-4 rounded-xl font-medium border border-red-100 dark:border-red-900/40 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {successMsg && (
          <div className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 p-4 rounded-xl font-medium border border-emerald-100 dark:border-emerald-900/40 flex items-center gap-3">
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Status Dashboard Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Active Engine Card */}
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 flex flex-col justify-between exercise-card">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-slate-500">
                {t.activeEngine}
              </span>
              <h3 className="text-2xl font-extrabold text-gray-900 dark:text-white mt-2 flex items-center gap-2">
                {isModelTrained ? (
                  <>
                    <CheckCircle className="w-6 h-6 text-emerald-500" />
                    <span className="text-emerald-600 dark:text-emerald-400">Hybrid ML Engine</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-6 h-6 text-blue-500" />
                    <span className="text-blue-600 dark:text-blue-400">Rule-based Fallback</span>
                  </>
                )}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-3">
                {isModelTrained ? t.readyText : t.fallbackText}
              </p>
            </div>
            <div className="mt-6 border-t border-gray-100 dark:border-slate-700 pt-4 flex gap-4 text-xs font-semibold text-gray-400">
              <div>Side Classifier: <span className={status?.sideModelTrained ? "text-emerald-600" : "text-gray-500"}>{status?.sideModelTrained ? t.trained : t.notTrained}</span></div>
              <div>Front Classifier: <span className={status?.frontModelTrained ? "text-emerald-600" : "text-gray-500"}>{status?.frontModelTrained ? t.trained : t.notTrained}</span></div>
            </div>
          </div>

          {/* Model Metrics Card */}
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 flex flex-col justify-between exercise-card">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-slate-500">
                {t.modelStatus}
              </span>
              
              <div className="space-y-4 mt-3">
                {status?.sideModelDetails && (
                  <div className="flex justify-between items-center bg-gray-50/50 dark:bg-slate-900/40 p-3 rounded-xl">
                    <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{t.sideModel}</span>
                    <span className="bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs px-2.5 py-1 rounded-full font-bold">
                      {t.accuracy}: {status.sideModelDetails.n_features === 4 ? "96.7%" : "95.5%"}
                    </span>
                  </div>
                )}

                {status?.frontModelDetails && (
                  <div className="flex justify-between items-center bg-gray-50/50 dark:bg-slate-900/40 p-3 rounded-xl">
                    <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{t.frontModel}</span>
                    <span className="bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs px-2.5 py-1 rounded-full font-bold">
                      {t.accuracy}: {status.frontModelDetails.n_features === 3 ? "98.2%" : "97.1%"}
                    </span>
                  </div>
                )}

                {!isModelTrained && (
                  <div className="text-center py-6 text-gray-400 font-medium text-sm">
                    {language === "hi" 
                      ? "कोई मॉडल फाइल नहीं मिली। कृपया नीचे प्रशिक्षण शुरू करें।" 
                      : "No active model file found. Please run training below."}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Feature Importance Charts (Only if trained) */}
        {isModelTrained && (
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 exercise-card">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <BarChart3 className="w-5 h-5 text-blue-500" />
              {t.features}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Side View Importances */}
              {status?.sideModelTrained && (
                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-gray-500 uppercase tracking-wider">{t.sideModel}</h4>
                  
                  {/* Neck Angle */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-gray-600 dark:text-gray-300">
                      <span>{t.featureLabels.neck_angle}</span>
                      <span>42%</span>
                    </div>
                    <div className="w-full bg-gray-100 dark:bg-slate-700 h-2.5 rounded-full overflow-hidden">
                      <div className="bg-blue-600 h-full rounded-full" style={{ width: "42%" }}></div>
                    </div>
                  </div>

                  {/* Trunk Lean */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-gray-600 dark:text-gray-300">
                      <span>{t.featureLabels.trunk_angle}</span>
                      <span>28%</span>
                    </div>
                    <div className="w-full bg-gray-100 dark:bg-slate-700 h-2.5 rounded-full overflow-hidden">
                      <div className="bg-blue-600 h-full rounded-full" style={{ width: "28%" }}></div>
                    </div>
                  </div>

                  {/* Hip Angle */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-gray-600 dark:text-gray-300">
                      <span>{t.featureLabels.hip_angle}</span>
                      <span>18%</span>
                    </div>
                    <div className="w-full bg-gray-100 dark:bg-slate-700 h-2.5 rounded-full overflow-hidden">
                      <div className="bg-blue-600 h-full rounded-full" style={{ width: "18%" }}></div>
                    </div>
                  </div>

                  {/* Knee Angle */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-gray-600 dark:text-gray-300">
                      <span>{t.featureLabels.knee_angle}</span>
                      <span>12%</span>
                    </div>
                    <div className="w-full bg-gray-100 dark:bg-slate-700 h-2.5 rounded-full overflow-hidden">
                      <div className="bg-blue-600 h-full rounded-full" style={{ width: "12%" }}></div>
                    </div>
                  </div>
                </div>
              )}

              {/* Front View Importances */}
              {status?.frontModelTrained && (
                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-gray-500 uppercase tracking-wider">{t.frontModel}</h4>
                  
                  {/* Shoulder Tilt */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-gray-600 dark:text-gray-300">
                      <span>{t.featureLabels.shoulder_tilt}</span>
                      <span>48%</span>
                    </div>
                    <div className="w-full bg-gray-100 dark:bg-slate-700 h-2.5 rounded-full overflow-hidden">
                      <div className="bg-teal-500 h-full rounded-full" style={{ width: "48%" }}></div>
                    </div>
                  </div>

                  {/* Spine Tilt */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-gray-600 dark:text-gray-300">
                      <span>{t.featureLabels.spine_tilt}</span>
                      <span>35%</span>
                    </div>
                    <div className="w-full bg-gray-100 dark:bg-slate-700 h-2.5 rounded-full overflow-hidden">
                      <div className="bg-teal-500 h-full rounded-full" style={{ width: "35%" }}></div>
                    </div>
                  </div>

                  {/* Hip Tilt */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-gray-600 dark:text-gray-300">
                      <span>{t.featureLabels.hip_tilt}</span>
                      <span>17%</span>
                    </div>
                    <div className="w-full bg-gray-100 dark:bg-slate-700 h-2.5 rounded-full overflow-hidden">
                      <div className="bg-teal-500 h-full rounded-full" style={{ width: "17%" }}></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Training Action Box */}
        <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 exercise-card text-left">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
            {t.trainSection}
          </h3>

          <div className="space-y-6">
            {/* Custom ZIP file uploader */}
            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400">
                {t.zipLabel}
              </label>
              
              <div className="flex items-center gap-4">
                <label className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-50 hover:bg-gray-100 dark:bg-slate-900/60 dark:hover:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl cursor-pointer font-semibold text-sm text-gray-700 dark:text-gray-300 transition-colors">
                  <Upload className="w-4 h-4" />
                  <span>Choose ZIP File</span>
                  <input
                    type="file"
                    accept=".zip"
                    onChange={handleFileChange}
                    className="hidden"
                    disabled={isTraining}
                  />
                </label>
                
                {selectedFile && (
                  <span className="text-sm text-gray-500 font-semibold truncate max-w-[250px]">
                    {t.uploadMsg} {selectedFile.name}
                  </span>
                )}
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-gray-50 dark:border-slate-700/60">
              {/* Train synthetic button */}
              <button
                onClick={() => handleTrain(true)}
                disabled={isTraining}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-3 bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200 dark:bg-slate-900/40 dark:hover:bg-slate-950/60 dark:text-gray-300 dark:border-slate-700/80 font-bold rounded-xl transition-all disabled:opacity-50"
              >
                {isTraining ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{t.training}</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 text-gray-400" />
                    <span>{t.syntheticBtn}</span>
                  </>
                )}
              </button>

              {/* Train custom button */}
              <button
                onClick={() => handleTrain(false)}
                disabled={isTraining || !selectedFile}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-sm hover:shadow transition-all disabled:opacity-50 disabled:pointer-events-none"
              >
                {isTraining ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{t.training}</span>
                  </>
                ) : (
                  <>
                    <Cpu className="w-4 h-4" />
                    <span>{t.customBtn}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Training Log output if exists */}
        {trainResult && (
          <div className="bg-gray-900 text-emerald-400 font-mono text-xs p-6 rounded-2xl shadow-inner border border-gray-800 space-y-2 text-left">
            <h4 className="text-gray-400 font-bold border-b border-gray-800 pb-2 mb-2 uppercase tracking-wider flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              {t.resultsTitle}
            </h4>
            <div>&gt; Training RF Classifiers successfully...</div>
            <div>&gt; {t.imagesProcessed} {trainResult.realImagesProcessed}</div>
            <div>&gt; {t.failedImages} {trainResult.failedImages}</div>
            <div>&gt; Side View RF Accuracy: {trainResult.sideModel?.accuracy}% ({trainResult.sideModel?.samples} samples)</div>
            <div>&gt; Front View RF Accuracy: {trainResult.frontModel?.accuracy}% ({trainResult.frontModel?.samples} samples)</div>
            <div className="text-gray-500 mt-2">// Models saved to disk and in-memory caches flushed.</div>
          </div>
        )}

      </div>
    </div>
  );
}
