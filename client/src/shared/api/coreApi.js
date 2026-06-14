import axios from "axios";
import { useAuthStore } from "../store/authStore";

const getCoreApiUrl = () => {
  if (import.meta.env.VITE_CORE_API_URL) return import.meta.env.VITE_CORE_API_URL;
  const host = window.location.hostname;
  return `http://${host}:5000/api`;
};

const CORE_API_URL = getCoreApiUrl();

export const coreApi = axios.create({
  baseURL: CORE_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request Interceptor: Attach Token
coreApi.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response Interceptor: Handle Global Errors (like Expired Token)
coreApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      useAuthStore.getState().logout();
      window.location.href = "/login"; // Force redirect to login
    }
    return Promise.reject(error);
  },
);
