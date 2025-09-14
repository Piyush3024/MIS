
import { useState } from 'react';
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Mail, LogIn, RefreshCw, ArrowRight, Loader } from "lucide-react";
import { useAuthStore } from "../stores/useAuthStore.js";
import { useLocation } from "react-router-dom";
import { toast } from "react-hot-toast";
import axios from "../lib/axios.js";

const EmailVerificationPage = () => {
  const location = useLocation();
  const [resending, setResending] = useState(false);
  const { user } = useAuthStore();

  const createdUserEmail = location.state?.email || null;
  const emailToShow = createdUserEmail || user?.email || "your email address";

  const handleResendVerification = async () => {
    setResending(true);
    try {
      const response = await axios.post("/auth/resend-verification", { email: emailToShow });
      if (response.data.success) {
        toast.success("Verification email sent successfully!");
      } else {
        toast.error(response.data.message || "Failed to resend verification email");
      }
    } catch (error) {
      console.error("Failed to resend verification email:", error);
      toast.error(error.response?.data?.message || "Failed to resend verification email");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className='flex flex-col justify-center py-12 sm:px-6 lg:px-8'>
      <motion.div
        className='sm:mx-auto sm:w-full sm:max-w-md'
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h2 className='mt-6 text-center text-3xl font-extrabold text-blue-400'>Email Verification</h2>
      </motion.div>

      <motion.div
        className='mt-8 sm:mx-auto sm:w-full sm:max-w-md'
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2 }}
      >
        <div className='bg-white py-8 px-4 shadow border border-blue-300 sm:rounded-lg sm:px-10'>
          <div className='text-center mb-6'>
            <div className='mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 mb-4'>
              <Mail className='h-6 w-6 text-blue-600' />
            </div>
            <h3 className='text-lg font-medium text-gray-100'>Verify your email</h3>
            <p className='mt-2 text-sm text-gray-600'>
              We&apos;ve sent a verification email to{' '}
              <span className='font-medium text-blue-400'>{emailToShow}</span>.
              Please check your inbox and verify your email before logging in.
            </p>
          </div>

          <div className='space-y-4'>
            <button
              onClick={handleResendVerification}
              className='w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-150 ease-in-out disabled:opacity-50'
              disabled={resending}
            >
              {resending ? (
                <>
                  <Loader className='mr-2 h-5 w-5 animate-spin' aria-hidden='true' />
                  Sending...
                </>
              ) : (
                <>
                  <RefreshCw className='mr-2 h-5 w-5' aria-hidden='true' />
                  Resend Verification Email
                </>
              )}
            </button>

            <Link
              to='/login'
              className='w-full flex justify-center py-2 px-4 border border-blue-500 rounded-md shadow-sm text-sm font-medium text-blue-400 bg-transparent hover:bg-blue-600 hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-150 ease-in-out'
            >
              <LogIn className='mr-2 h-5 w-5' aria-hidden='true' />
              Continue to Login
            </Link>
          </div>

          <div className='mt-6 border-t border-gray-200 pt-6'>
            <p className='text-center text-sm text-gray-600'>
              Didn&apos;t receive the email? Check your spam folder or try using a different email address.
            </p>
          </div>

          <p className='mt-8 text-center text-sm text-gray-600'>
            Don&apos;t have an account?{" "}
            <Link to='/signup' className='font-medium text-blue-400 hover:text-blue-300'>
              Sign up now <ArrowRight className='inline h-4 w-4' />
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default EmailVerificationPage;