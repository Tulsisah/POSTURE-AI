import axios from "axios";

// Build the auth API base URL from the same convention as coreApi.js
// (VITE_CORE_API_URL, e.g. "https://your-node-backend-url.com/api"),
// then append "/auth".
//
// Previously this defaulted to "http://localhost:5000/api/auth" but
// used VITE_CORE_API_URL *as-is* when set (e.g. ".../api"), producing
// requests to ".../api/register" instead of ".../api/auth/register".
// That 404'd in any deployment that followed client/.env.example.
const getAuthApiUrl = () => {
  const base =
    import.meta.env.VITE_CORE_API_URL ||
    `http://${window.location.hostname}:5000/api`;
  return `${base.replace(/\/$/, "")}/auth`;
};

const AUTH_API_URL = getAuthApiUrl();

export const register = async (userData) => {
  try {
    const response = await axios.post(`${AUTH_API_URL}/register`, userData);
    return response.data;
  } catch (error) {
    const message =
      error.response?.data?.message || "Registration failed. Please try again.";
    throw new Error(message);
  }
};

export const login = async (userData) => {
  try {
    const response = await axios.post(`${AUTH_API_URL}/login`, userData);
    return response.data;
  } catch (error) {
    const message =
      error.response?.data?.message || "Invalid email or password.";
    throw new Error(message);
  }
};

export const sendOtp = async (phone) => {
  try {
    const response = await axios.post(`${AUTH_API_URL}/send-otp`, { phone });
    return response.data;
  } catch (error) {
    const message =
      error.response?.data?.message || "Failed to send OTP. Please try again.";
    throw new Error(message);
  }
};
