import { Routes, Route, Navigate, Link, useLocation } from "react-router-dom";
import { useAuth } from "./shared/hooks/useAuth";
import { useTheme } from "./shared/hooks/useTheme";
import { useUiStore } from "./shared/store/uiStore";
import { useState, useRef, useEffect } from "react";
import { Sun, Moon, Laptop, ChevronDown, Menu, X, User, LogOut } from "lucide-react";

// Feature Pages Imports
import AnalysisPage from "./features/analysis/AnalysisPage";
import LoginPage from "./features/auth/LoginPage";
import RegisterPage from "./features/auth/RegisterPage";
import DashboardPage from "./features/dashboard/DashboardPage";
import LibraryPage from "./features/library/LibraryPage";
import TrainModelPage from "./features/analysis/TrainModelPage";
import Exercises from "./features/library/Exercises";

// ---------------------------------------------------------
// Theme Switcher Component
// ---------------------------------------------------------
const ThemeSwitcher = () => {
  const [theme, setTheme] = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const { language } = useUiStore();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const themeIcons = {
    light: <Sun className="w-4 h-4 text-amber-500" />,
    dark: <Moon className="w-4 h-4 text-blue-400" />,
    system: <Laptop className="w-4 h-4 text-gray-500 dark:text-gray-400" />,
  };

  const themeLabels = {
    light: language === "hi" ? "लाइट" : "Light",
    dark: language === "hi" ? "डार्क" : "Dark",
    system: language === "hi" ? "सिस्टम" : "System",
  };

  return (
    <div className="relative flex flex-col items-center" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 p-2 rounded-lg bg-gray-50 hover:bg-gray-100 dark:bg-slate-800 dark:hover:bg-slate-700 dark:border dark:border-slate-700 transition-colors"
        aria-label="Select theme"
      >
        {themeIcons[theme] || themeIcons.system}
        <ChevronDown className="w-3.5 h-3.5 text-gray-500 dark:text-gray-400" />
      </button>
      
      <span className="text-[10px] font-bold text-gray-400 dark:text-slate-500 mt-1 uppercase tracking-wider">
        {language === "hi" ? "थीम" : "Theme"}
      </span>

      {isOpen && (
        <div className="absolute right-0 top-12 mt-1 w-32 rounded-xl bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 shadow-lg py-1 z-50 animate-fade-in">
          {["light", "dark", "system"].map((t) => (
            <button
              key={t}
              onClick={() => {
                setTheme(t);
                setIsOpen(false);
              }}
              className={`w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors ${
                theme === t
                  ? "text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-slate-700/50"
                  : "text-gray-600 dark:text-gray-300"
              }`}
            >
              {themeIcons[t]}
              {themeLabels[t]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

// ---------------------------------------------------------
// Language Switcher Component
// ---------------------------------------------------------
const LanguageSwitcher = () => {
  const { language, setLanguage } = useUiStore();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative flex flex-col items-center" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 p-2 rounded-lg bg-gray-50 hover:bg-gray-100 dark:bg-slate-800 dark:hover:bg-slate-700 dark:border dark:border-slate-700 transition-colors text-xs font-bold text-gray-700 dark:text-gray-300"
        aria-label="Select language"
      >
        🌐 {language === "hi" ? "हिन्दी" : "EN"}
        <ChevronDown className="w-3.5 h-3.5 text-gray-500 dark:text-gray-400" />
      </button>

      <span className="text-[10px] font-bold text-gray-400 dark:text-slate-500 mt-1 uppercase tracking-wider">
        {language === "hi" ? "भाषा" : "Lang"}
      </span>

      {isOpen && (
        <div className="absolute right-0 top-12 mt-1 w-32 rounded-xl bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 shadow-lg py-1 z-50 animate-fade-in">
          <button
            onClick={() => {
              setLanguage("en");
              setIsOpen(false);
            }}
            className={`w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors ${
              language === "en"
                ? "text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-slate-700/50"
                : "text-gray-600 dark:text-gray-300"
            }`}
          >
            English
          </button>
          <button
            onClick={() => {
              setLanguage("hi");
              setIsOpen(false);
            }}
            className={`w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors ${
              language === "hi"
                ? "text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-slate-700/50"
                : "text-gray-600 dark:text-gray-300"
            }`}
          >
            हिन्दी (Hindi)
          </button>
        </div>
      )}
    </div>
  );
};

// ---------------------------------------------------------
// Profile Dropdown Component
// ---------------------------------------------------------
const ProfileDropdown = () => {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const { language } = useUiStore();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!user) return null;

  const initials = user?.name ? user.name.charAt(0).toUpperCase() : "U";

  return (
    <div className="relative flex flex-col items-center" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 p-1 rounded-full bg-gray-50 hover:bg-gray-100 dark:bg-slate-800 dark:hover:bg-slate-700 dark:border dark:border-slate-700 transition-colors"
        aria-label="User profile"
      >
        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">
          {initials}
        </div>
        <ChevronDown className="w-3.5 h-3.5 text-gray-500 dark:text-gray-400 mr-1" />
      </button>

      <span className="text-[10px] font-bold text-gray-400 dark:text-slate-500 mt-1 uppercase tracking-wider">
        {language === "hi" ? "प्रोफ़ाइल" : "Profile"}
      </span>

      {isOpen && (
        <div className="absolute right-0 top-12 mt-1 w-60 rounded-2xl bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 shadow-xl py-2 z-50 animate-fade-in text-left">
          {/* User Details */}
          <div className="px-4 py-3 border-b border-gray-100 dark:border-slate-700">
            <p className="text-[10px] text-gray-400 dark:text-slate-500 font-bold uppercase tracking-wider mb-2">
              {language === "hi" ? "यूज़र विवरण" : "User Details"}
            </p>
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-slate-700 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
                <User className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-gray-800 dark:text-white truncate">
                  {user.name}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                  {user.email || user.mobile || (language === "hi" ? "विवरण उपलब्ध नहीं" : "No contact details")}
                </p>
              </div>
            </div>
          </div>
          
          {/* Actions */}
          <div className="px-1 pt-1">
            <button
              onClick={() => {
                logout();
                setIsOpen(false);
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-colors text-left"
            >
              <LogOut className="w-4 h-4" />
              <span>{language === "hi" ? "लॉग आउट" : "Logout"}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// ---------------------------------------------------------
// Navigation Bar Component (Internal to App for simplicity,
// can be moved to shared/components later if it grows)
// ---------------------------------------------------------
const Navbar = () => {
  const { isAuthenticated, logout, user } = useAuth();
  const location = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { language } = useUiStore();

  // Helper function to highlight active links
  const isActive = (path, category) => {
    const searchParams = new URLSearchParams(location.search);
    const currentCategory = searchParams.get("category");
    
    if (category) {
      return location.pathname === path && currentCategory === category
        ? "text-blue-600 dark:text-blue-400 font-bold border-b-2 border-blue-600 dark:border-blue-400 pb-1"
        : "text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 font-medium transition-colors";
    }
    
    return location.pathname === path && !currentCategory
      ? "text-blue-600 dark:text-blue-400 font-bold border-b-2 border-blue-600 dark:border-blue-400 pb-1"
      : "text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 font-medium transition-colors";
  };

  const handleHomeClick = () => {
    sessionStorage.removeItem("postureReport");
    sessionStorage.removeItem("postureImage");
    if (location.pathname === "/") {
      window.location.reload();
    }
  };

  return (
    <nav className="app-navbar bg-white dark:bg-slate-900 border-b border-gray-100 dark:border-slate-800 sticky top-0 z-50 shadow-sm transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Mobile Menu Button + Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileOpen(!isMobileOpen)}
              className="md:hidden p-2 rounded-lg text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Toggle mobile menu"
            >
              {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <Link
              to="/"
              onClick={handleHomeClick}
              className="text-xl sm:text-2xl font-extrabold text-blue-600 dark:text-blue-400 tracking-tighter"
            >
              Posture AI.
            </Link>
            
            {/* Desktop Navigation Links */}
            <div className="hidden md:flex gap-6 mt-1 ml-6">
              <Link to="/" className={isActive("/")} onClick={handleHomeClick}>
                {language === "hi" ? "विश्लेषण" : "Analyze"}
              </Link>
              <Link to="/library?category=Exercise" className={isActive("/library", "Exercise")}>
                {language === "hi" ? "व्यायाम" : "Exercise"}
              </Link>
              <Link to="/library?category=Yoga" className={isActive("/library", "Yoga")}>
                {language === "hi" ? "योग" : "Yoga"}
              </Link>
              <Link to="/library?category=Stretch" className={isActive("/library", "Stretch")}>
                {language === "hi" ? "स्ट्रेच" : "Stretch"}
              </Link>
              <Link to="/exercises" className={isActive("/exercises")}>
                {language === "hi" ? "गाइड" : "Guide"}
              </Link>

            </div>
          </div>

          {/* Switchers & Desktop Auth Actions */}
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="flex gap-2 sm:gap-4 items-center">
              <ThemeSwitcher />
              <LanguageSwitcher />
            </div>
            
            {/* Desktop Auth Section (hidden on mobile) */}
            <div className="h-8 w-[1px] bg-gray-200 dark:bg-slate-700 hidden md:block"></div>
            <div className="hidden md:flex items-center gap-4">
              {isAuthenticated ? (
                <ProfileDropdown />
              ) : (
                <>
                  <Link
                    to="/login"
                    className="text-sm font-semibold text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/register"
                    className="text-sm font-semibold bg-blue-600 dark:bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors shadow-sm"
                  >
                    Sign up
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileOpen && (
        <div className="md:hidden border-t border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 py-4 px-4 space-y-3 shadow-md animate-fade-in text-left">
          <div className="flex flex-col gap-2">
            <Link
              to="/"
              onClick={() => {
                setIsMobileOpen(false);
                handleHomeClick();
              }}
              className="px-3 py-2 rounded-lg font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-800"
            >
              {language === "hi" ? "🔍 विश्लेषण (Analyze)" : "🔍 Analyze"}
            </Link>
            <Link
              to="/library?category=Exercise"
              onClick={() => setIsMobileOpen(false)}
              className="px-3 py-2 rounded-lg font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-800"
            >
              {language === "hi" ? "💪 व्यायाम (Exercise)" : "💪 Exercise"}
            </Link>
            <Link
              to="/library?category=Yoga"
              onClick={() => setIsMobileOpen(false)}
              className="px-3 py-2 rounded-lg font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-800"
            >
              {language === "hi" ? "🧘 योग (Yoga)" : "🧘 Yoga"}
            </Link>
            <Link
              to="/library?category=Stretch"
              onClick={() => setIsMobileOpen(false)}
              className="px-3 py-2 rounded-lg font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-800"
            >
              {language === "hi" ? "🤸 स्ट्रेच (Stretch)" : "🤸 Stretch"}
            </Link>
            <Link
              to="/exercises"
              onClick={() => setIsMobileOpen(false)}
              className="px-3 py-2 rounded-lg font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-800"
            >
              {language === "hi" ? "📚 गाइड (Guide)" : "📚 Guide"}
            </Link>

          </div>
          <div className="border-t border-gray-100 dark:border-slate-800 pt-3">
            {isAuthenticated ? (
              <div className="px-3 py-3 bg-gray-50 dark:bg-slate-800/50 rounded-xl border border-gray-100 dark:border-slate-800/80">
                <p className="text-[10px] text-gray-400 dark:text-slate-500 font-bold uppercase tracking-wider mb-2">
                  {language === "hi" ? "प्रोफ़ाइल" : "Profile"}
                </p>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">
                    {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-gray-800 dark:text-white truncate">
                      {user?.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                      {user?.email || user?.mobile || (language === "hi" ? "विवरण उपलब्ध नहीं" : "No contact details")}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setIsMobileOpen(false);
                    logout();
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2 px-4 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-950/40 rounded-lg transition-colors border border-red-100/50 dark:border-red-900/20"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{language === "hi" ? "लॉग आउट" : "Logout"}</span>
                </button>
              </div>
            ) : (
              <div className="flex gap-3 px-3">
                <Link
                  to="/login"
                  onClick={() => setIsMobileOpen(false)}
                  className="flex-1 py-2 text-center text-sm font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700"
                >
                  {language === "hi" ? "लॉग इन" : "Log in"}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setIsMobileOpen(false)}
                  className="flex-1 py-2 text-center text-sm font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-sm"
                >
                  {language === "hi" ? "साइन अप" : "Sign up"}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

// ---------------------------------------------------------
// Route Guard for Authenticated Pages
// ---------------------------------------------------------
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// ---------------------------------------------------------
// Main App Component
// ---------------------------------------------------------
export default function App() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 font-sans text-gray-900 dark:text-slate-100 flex flex-col transition-colors duration-200">
      <Navbar />

      {/* Main Content Area */}
      <main className="flex-grow">
        <Routes>
          {/* Public Routes (Accessible to everyone) */}
          <Route path="/" element={<AnalysisPage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/exercises" element={<Exercises />} />
          {/*
            /train is a developer-only console for retraining the shared
            ML posture classifiers. It is excluded from production builds
            (and the corresponding AI-service /analyze/train* endpoints
            are disabled unless ENABLE_TRAIN_API=true — see ai-service/.env.example).
          */}
          {import.meta.env.DEV && (
            <Route path="/train" element={<TrainModelPage />} />
          )}

          {/* Auth Routes (Login/Signup) */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected Routes (Requires JWT Token/Login) */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />

          {/* 404 Fallback - Redirect unknown routes to home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
