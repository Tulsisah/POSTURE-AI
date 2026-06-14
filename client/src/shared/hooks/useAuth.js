import { useAuthStore } from "../store/authStore";
import { useEffect, useState } from "react";

export const useAuth = () => {
  const { user, token, isAuthenticated, login, logout } = useAuthStore();
  const [isMounted, setIsMounted] = useState(false);

  // Fix for React hydration issues with Zustand persist
  useEffect(() => {
    setIsMounted(true);
  }, []);

  return {
    user: isMounted ? user : null,
    token: isMounted ? token : null,
    isAuthenticated: isMounted ? isAuthenticated : false,
    login,
    logout,
  };
};
