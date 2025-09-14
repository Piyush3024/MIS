
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import {
  LogIn,
  Mail,
  Lock,
  ArrowRight,
  Loader,
  Github,
  Chrome,
  X,
  CheckCircle,
  AlertCircle,
  Eye,
  EyeOff,
} from "lucide-react";
import { useAuthStore } from "../stores/useAuthStore.js";
import { toast } from "react-hot-toast";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [forgotEmailError, setForgotEmailError] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const navigate = useNavigate();
  const { login, loading, forgotPassword } = useAuthStore();

  // Email validation function
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleEmailChange = (e) => {
    const value = e.target.value;
    setEmail(value);
    if (value && !validateEmail(value)) {
      setEmailError("Please enter a valid email address");
    } else {
      setEmailError("");
    }
  };

  const handleForgotEmailChange = (e) => {
    const value = e.target.value;
    setForgotEmail(value);
    if (value && !validateEmail(value)) {
      setForgotEmailError("Please enter a valid email address");
    } else {
      setForgotEmailError("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateEmail(email)) {
      setEmailError("Please enter a valid email address");
      return;
    }

    try {
      const userData = await login(email, password);
      if (userData) {
        toast.success("Welcome back! Login successful!", {
          duration: 3000,
          style: {
            background: "#3B82F6",
            color: "#fff",
          },
        });

        // Enhanced navigation logic
        if (userData.role?.name === "Admin") {
          navigate("/secret-dashboard");
        } else {
          navigate("/", { state: { userData }, replace: true });
        }
      }
    } catch (error) {
      console.error("Login failed:", error);
      toast.error(
        error.response?.data?.message ||
        "Invalid credentials. Please try again.",
        {
          duration: 4000,
          style: {
            background: "#EF4444",
            color: "#fff",
          },
        }
      );
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();

    if (!validateEmail(forgotEmail)) {
      setForgotEmailError("Please enter a valid email address");
      return;
    }

    setForgotLoading(true);

    try {
      await forgotPassword(forgotEmail);

      // Simulate API call for now
      await new Promise((resolve) => setTimeout(resolve, 2000));

      toast.success("Password reset link sent to your email!", {
        duration: 5000,
        style: {
          background: "#10B981",
          color: "#fff",
        },
      });

      setShowForgotModal(false);
      setForgotEmail("");
      setForgotEmailError("");
    } catch (error) {
      console.error("Forgot password failed:", error);
      toast.error("Failed to send reset email. Please try again.", {
        duration: 4000,
        style: {
          background: "#EF4444",
          color: "#fff",
        },
      });
    } finally {
      setForgotLoading(false);
    }
  };

  const handleOAuthLogin = (provider) => {
    toast.loading(`Connecting to ${provider}...`, {
      duration: 2000,
    });

    setTimeout(() => {
      window.location.href = `${import.meta.env.VITE_API_URL
        }/api/auth/${provider}`;
    }, 500);
  };

  const closeForgotModal = () => {
    setShowForgotModal(false);
    setForgotEmail("");
    setForgotEmailError("");
  };

  return (
    <div className="min-h-screen bg-emerald-50 py-8 -mt-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-md mx-auto">
          {/* Header */}
          <div className="text-center mb-4 flex items-center justify-center gap-4 py-4">

            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Welcome Back
              </h1>
              <p className="text-gray-600">
                Sign in to your account to continue
              </p>
            </div>
            <div className="inline-flex items-center justify-center w-14 h-14 bg-white rounded-2xl shadow-md border border-gray-200">
              <LogIn className="w-10 h-10 text-blue-500" />
            </div>

          </div>

          {/* Login Form */}
          <div className="bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
            <div className="p-6 sm:p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Account Information */}
                <div className="space-y-4">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Account Information
                  </h2>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email Address
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Mail className="h-5 w-5 text-gray-600" />
                      </div>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={handleEmailChange}
                        className={`w-full pl-10 pr-4 py-2 bg-gray-50 border rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white ${emailError ? "border-red-500" : "border-gray-300"
                          }`}
                        placeholder="Enter your email"
                      />
                    </div>
                    {emailError && (
                      <p className="mt-1 text-sm text-red-500 flex items-center">
                        <AlertCircle className="h-4 w-4 mr-1" />
                        {emailError}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Lock className="h-5 w-5 text-gray-600" />
                      </div>
                      <input
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-10 pr-12 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                        placeholder="Enter your password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-600 hover:text-gray-600"
                      >
                        {showPassword ? (
                          <EyeOff className="w-5 h-5" />
                        ) : (
                          <Eye className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Remember Me & Forgot Password */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <input
                      id="remember-me"
                      name="remember-me"
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 text-blue-600 bg-gray-50 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <label
                      htmlFor="remember-me"
                      className="ml-2 block text-sm text-gray-600"
                    >
                      Remember me
                    </label>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowForgotModal(true)}
                    className="text-sm text-blue-600 hover:text-blue-500 font-medium"
                  >
                    Forgot password?
                  </button>
                </div>

                {/* Submit Button */}
                <div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-md"
                  >
                    {loading ? (
                      <div className="flex items-center">
                        <Loader className="animate-spin h-5 w-5 mr-2" />
                        Signing in...
                      </div>
                    ) : (
                      <>
                        Sign in
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* Divider */}
              <div className="mt-6">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500">
                      Or continue with
                    </span>
                  </div>
                </div>

                {/* OAuth Buttons */}
                <div className="mt-6 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleOAuthLogin("google")}
                    className="w-full inline-flex justify-center py-2 px-4 border border-gray-300 rounded-lg shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    <Chrome className="h-5 w-5" />
                    <span className="ml-2">Google</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOAuthLogin("github")}
                    className="w-full inline-flex justify-center py-2 px-4 border border-gray-300 rounded-lg shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    <Github className="h-5 w-5" />
                    <span className="ml-2">GitHub</span>
                  </button>
                </div>
              </div>

              {/* Sign Up Link */}
              <div className="mt-6 text-center">
                <p className="text-gray-600">
                  Don&apos;t have an account?{" "}
                  <Link
                    to="/signup"
                    className="text-blue-600 hover:text-blue-500 font-medium"
                  >
                    Create an account
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Forgot Password Modal */}
      <AnimatePresence>
        {showForgotModal && (
          <motion.div
            className="fixed inset-0 z-50 overflow-y-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
              <motion.div
                className="fixed inset-0 bg-black/30 backdrop-blur-sm transition-opacity"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={closeForgotModal}
              />

              <span
                className="hidden sm:inline-block sm:align-middle sm:h-screen"
                aria-hidden="true"
              >
                &#8203;
              </span>

              <motion.div
                className="inline-block align-bottom bg-white backdrop-blur-xl rounded-xl px-6 pt-5 pb-4 text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-8 border border-gray-200"
                initial={{ opacity: 0, scale: 0.9, y: 50 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 50 }}
                transition={{ duration: 0.3, type: "spring", stiffness: 300 }}
              >
                <div className="absolute top-0 right-0 pt-6 pr-6">
                  <motion.button
                    type="button"
                    className="bg-gray-100 rounded-full p-2 text-gray-600 hover:text-gray-600 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
                    onClick={closeForgotModal}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <X className="h-5 w-5" />
                  </motion.button>
                </div>

                <div className="sm:flex sm:items-start">
                  <motion.div
                    className="mx-auto flex-shrink-0 flex items-center justify-center h-16 w-16 rounded-xl bg-blue-600 sm:mx-0 sm:h-12 sm:w-12"
                    whileHover={{ rotate: 10, scale: 1.1 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <Mail className="h-6 w-6 text-gray-800" />
                  </motion.div>
                  <div className="mt-3 text-center sm:mt-0 sm:ml-6 sm:text-left w-full">
                    <h3 className="text-2xl leading-6 font-bold text-gray-900 mb-2">
                      Reset Password
                    </h3>
                    <p className="text-sm text-gray-600">
                      Enter your email address and we&apos;ll send you a secure link
                      to reset your password.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleForgotPassword} className="mt-6">
                  <div>
                    <label
                      htmlFor="forgot-email"
                      className="block text-sm font-semibold text-gray-700 mb-2"
                    >
                      Email Address
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Mail
                          className={`h-5 w-5 transition-colors duration-200 ${forgotEmail ? "text-blue-500" : "text-gray-600"
                            }`}
                        />
                      </div>
                      <input
                        id="forgot-email"
                        type="email"
                        required
                        value={forgotEmail}
                        onChange={handleForgotEmailChange}
                        className={`block w-full px-4 py-3 pl-12 bg-gray-50 border-2 rounded-lg shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white sm:text-sm transition-all duration-300 ${forgotEmailError
                            ? "border-red-400 focus:ring-red-400"
                            : "border-gray-300 hover:border-gray-400"
                          }`}
                        placeholder="Enter your email"
                      />
                      {forgotEmailError && (
                        <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                          <AlertCircle className="h-5 w-5 text-red-400" />
                        </div>
                      )}
                    </div>

                    <AnimatePresence>
                      {forgotEmailError && (
                        <motion.p
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="mt-2 text-sm text-red-500 flex items-center"
                        >
                          <AlertCircle className="h-4 w-4 mr-1" />
                          {forgotEmailError}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="mt-8 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
                    <motion.button
                      type="submit"
                      className="w-full inline-flex justify-center rounded-lg border border-transparent shadow-sm px-6 py-3 bg-blue-600 text-base font-semibold text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:col-start-2 sm:text-sm transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                      disabled={forgotLoading || forgotEmailError}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {forgotLoading ? (
                        <>
                          <Loader className="mr-2 h-4 w-4 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Send Reset Link
                        </>
                      )}
                    </motion.button>

                    <motion.button
                      type="button"
                      className="mt-3 w-full inline-flex justify-center rounded-lg  shadow-sm px-6 py-3 bg-white text-base font-medium text-red-500 border border-red-500  hover:bg-red-500 hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:col-start-1 sm:text-sm transition-all duration-300"
                      onClick={closeForgotModal}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Cancel
                    </motion.button>
                  </div>
                </form>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LoginPage;