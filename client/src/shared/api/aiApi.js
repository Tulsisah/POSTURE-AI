import axios from "axios";

const AI_API_URL = import.meta.env.VITE_AI_API_URL || "http://localhost:8000";

export const aiApi = axios.create({
  baseURL: AI_API_URL,
  // Python API ko mostly image files jayengi, toh default headers restrict nahi karte
});

// Optional interceptor for AI-specific error handling
aiApi.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("AI Service Error:", error);
    return Promise.reject(error);
  },
);
