import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader, CheckCircle, XCircle } from 'lucide-react';
import axios from '../lib/axios';
import { toast } from 'react-hot-toast';

const EmailVerificationHandler = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [verifying, setVerifying] = useState(true);
  const [error, setError] = useState(null);
  const [isAlreadyVerified, setIsAlreadyVerified] = useState(false);

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        const response = await axios.get(`/auth/verify/${token}`);
        if (response.data.success) {
          if (response.data.message.includes('already verified')) {
            setIsAlreadyVerified(true);
            toast.success('Email already verified!');
          } else {
            toast.success(response.data.message);
          }
          // Redirect to login page after a short delay
          setTimeout(() => {
            navigate('/login');
          }, 2000);
        }
      } catch (error) {
        setError(error.response?.data?.message || 'Verification failed');
        toast.error(error.response?.data?.message || 'Verification failed');
      } finally {
        setVerifying(false);
      }
    };

    verifyEmail();
  }, [token, navigate]);

  return (
    <div className="flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <motion.div
        className="sm:mx-auto sm:w-full sm:max-w-md"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h2 className="mt-6 text-center text-3xl font-extrabold text-blue-400">
          Email Verification
        </h2>
      </motion.div>

      <motion.div
        className="mt-8 sm:mx-auto sm:w-full sm:max-w-md"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2 }}
      >
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <div className="text-center">
            {verifying ? (
              <div className="flex flex-col items-center">
                <Loader className="h-12 w-12 text-blue-400 animate-spin mb-4" />
                <p className="text-gray-700">Verifying your email...</p>
              </div>
            ) : error ? (
              <div className="flex flex-col items-center">
                <XCircle className="h-12 w-12 text-red-500 mb-4" />
                <p className="text-gray-700">{error}</p>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <CheckCircle className="h-12 w-12 text-blue-400 mb-4" />
                <p className="text-gray-700">
                  {isAlreadyVerified 
                    ? 'Email already verified!' 
                    : 'Email verified successfully!'}
                </p>
                <p className="text-gray-600 text-sm mt-2">Redirecting to login page...</p>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default EmailVerificationHandler; 