import { useAnalysisStore } from "../store/analysisStore";
import { aiApi } from "../api/aiApi";
import { useUiStore } from "../store/uiStore";

export const useAnalysis = () => {
  const {
    currentReport,
    isAnalyzing,
    error,
    setReport,
    setAnalyzing,
    setError,
    clearAnalysis,
  } = useAnalysisStore();
  const showToast = useUiStore((state) => state.showToast);

  const performAnalysis = async (imageFile) => {
    setAnalyzing(true);
    setError(null);

    const formData = new FormData();
    formData.append("file", imageFile);

    try {
      const response = await aiApi.post("/analyze", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setReport(response.data);
      showToast("Analysis completed successfully!", "success");
      return response.data;
    } catch (err) {
      const errorMsg =
        err.response?.data?.message ||
        "Failed to analyze image. Please try again.";
      setError(errorMsg);
      showToast(errorMsg, "error");
      throw err;
    } finally {
      setAnalyzing(false);
    }
  };

  return { currentReport, isAnalyzing, error, performAnalysis, clearAnalysis };
};
