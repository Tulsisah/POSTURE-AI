import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { register, sendOtp } from "./authService";
import { useAuth } from "../../shared/hooks/useAuth";

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: "",
    emailOrPhone: "",
    password: "",
    otp: "",
  });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [devOtp, setDevOtp] = useState("");
  
  const navigate = useNavigate();
  const { login } = useAuth();

  // Detect if the user is typing a phone number
  const isPhone = /^\+?[0-9]{10,15}$/.test(formData.emailOrPhone.trim());

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const nextData = { ...prev, [name]: value };
      // Reset OTP states if they edit the phone number or switch to email
      if (name === "emailOrPhone") {
        setOtpSent(false);
        setDevOtp("");
        nextData.otp = "";
      }
      return nextData;
    });
  };

  const handleSendOtp = async () => {
    if (!formData.emailOrPhone) {
      setError("Please enter your mobile number first.");
      return;
    }
    setIsSendingOtp(true);
    setError("");
    setDevOtp("");
    try {
      const response = await sendOtp(formData.emailOrPhone.trim());
      setOtpSent(true);
      // The dev-mode OTP echo is only ever sent by the backend when
      // NODE_ENV !== "production" (see auth.controller.js). Gating it
      // here too means a production build never renders this field
      // even if pointed at a misconfigured backend.
      if (import.meta.env.DEV && response.otp) {
        setDevOtp(response.otp);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      // Build payload based on dynamic detection
      const payload = {
        name: formData.name,
        password: formData.password,
        ...(isPhone 
          ? { phone: formData.emailOrPhone.trim(), otp: formData.otp } 
          : { email: formData.emailOrPhone.trim().toLowerCase() }
        )
      };

      const result = await register(payload);
      
      // Update the Zustand auth store to sign the user in
      login(result.user, result.token);
      alert("Registration Successful!");
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-950 py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
      <div className="max-w-md w-full space-y-8 bg-white dark:bg-slate-900 p-10 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-800">
        <div>
          <h2 className="mt-2 text-center text-3xl font-extrabold text-gray-900 dark:text-slate-100">
            Create Account
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600 dark:text-slate-400">
            Start your journey to better posture with Posture AI
          </p>
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 text-sm p-3 rounded-lg text-center font-medium">
            {error}
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
                Full Name
              </label>
              <input
                name="name"
                type="text"
                required
                className="appearance-none block w-full px-4 py-3 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-gray-900 dark:text-slate-100"
                placeholder="John Doe"
                value={formData.name}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
                Email Address or Mobile Number
              </label>
              <div className="flex gap-2">
                <input
                  name="emailOrPhone"
                  type="text"
                  required
                  className="appearance-none block flex-grow px-4 py-3 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-gray-900 dark:text-slate-100"
                  placeholder="you@example.com or 9876543210"
                  value={formData.emailOrPhone}
                  onChange={handleChange}
                  disabled={otpSent}
                />
                {isPhone && (
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={isSendingOtp || !formData.emailOrPhone || otpSent}
                    className="px-4 py-3 bg-blue-50 hover:bg-blue-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-blue-700 dark:text-blue-300 text-sm font-semibold rounded-lg border border-blue-100 dark:border-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap animate-fade-in"
                  >
                    {isSendingOtp ? "Sending..." : otpSent ? "Sent ✓" : "Get OTP"}
                  </button>
                )}
              </div>
            </div>

            {isPhone && otpSent && (
              <div className="animate-fade-in space-y-1">
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
                  Enter 6-Digit OTP
                </label>
                <input
                  name="otp"
                  type="text"
                  maxLength="6"
                  required
                  className="appearance-none block w-full px-4 py-3 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-gray-900 dark:text-slate-100 text-center tracking-widest font-bold text-lg"
                  placeholder="123456"
                  value={formData.otp}
                  onChange={handleChange}
                />
                <div className="flex justify-between items-center mt-1">
                  {devOtp ? (
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                      🔧 Dev OTP: <span className="bg-emerald-50 dark:bg-slate-800 px-1.5 py-0.5 rounded border border-emerald-100 dark:border-slate-700">{devOtp}</span>
                    </p>
                  ) : <div />}
                  <button
                    type="button"
                    onClick={() => {
                      setOtpSent(false);
                      setDevOtp("");
                      setFormData((prev) => ({ ...prev, otp: "" }));
                    }}
                    className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-semibold"
                  >
                    Change Number
                  </button>
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
                Password
              </label>
              <input
                name="password"
                type="password"
                required
                minLength="6"
                className="appearance-none block w-full px-4 py-3 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-gray-900 dark:text-slate-100"
                placeholder="Min 6 characters"
                value={formData.password}
                onChange={handleChange}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading || (isPhone && !otpSent)}
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? "Creating Account..." : "Sign Up"}
          </button>
        </form>

        <div className="text-center text-sm">
          <span className="text-gray-600 dark:text-slate-400">Already have an account? </span>
          <a
            href="/login"
            className="font-medium text-blue-600 hover:text-blue-500"
          >
            Sign in
          </a>
        </div>
      </div>
    </div>
  );
}
