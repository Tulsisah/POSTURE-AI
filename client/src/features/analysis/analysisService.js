import axios from "axios";

const getAiApiUrl = () => {
  if (import.meta.env.VITE_AI_API_URL) return import.meta.env.VITE_AI_API_URL;
  const host = window.location.hostname;
  return `http://${host}:8000`;
};

// Python FastAPI endpoint (AI Engine)
const AI_API_URL = getAiApiUrl();

export const analyzePosture = async (imageFile, profile = "standing") => {
  const formData = new FormData();
  formData.append("file", imageFile);

  try {
    const response = await axios.post(`${AI_API_URL}/analyze?profile=${profile}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data; // JSON containing score, issues, and recommendations
  } catch (error) {
    console.error("AI Analysis failed:", error);
    throw new Error("Failed to analyze posture. Please try again.");
  }
};

export const trainModel = async (zipFile = null) => {
  const formData = new FormData();
  if (zipFile) {
    formData.append("file", zipFile);
  }

  try {
    const response = await axios.post(`${AI_API_URL}/analyze/train`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  } catch (error) {
    console.error("AI Training failed:", error);
    throw new Error(error.response?.data?.detail || "Failed to train ML model. Please try again.");
  }
};

export const getTrainStatus = async () => {
  try {
    const response = await axios.get(`${AI_API_URL}/analyze/train/status`);
    return response.data;
  } catch (error) {
    console.error("Failed to fetch training status:", error);
    throw new Error("Failed to load model details.");
  }
};

