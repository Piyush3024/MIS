


import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useEnrollmentStore } from "../stores/useEnrolledStore";
import { Book, CheckCircle, Clock, AlertCircle, Home } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import LoadingSpinner from "../components/LoadingSpinner";

const EnrollmentStatusPage = () => {
  const navigate = useNavigate();
  const { 
    enrollmentStatus, 
    fetchEnrollmentStatus, 
    loading,
    withdrawEnrollment
  } = useEnrollmentStore();

  const [isWithdrawing, setIsWithdrawing] = useState(false);

  useEffect(() => {
    // Refresh enrollment status when page loads
    fetchEnrollmentStatus();
    
    // You would typically fetch course details here if needed
    if (enrollmentStatus.courseId) {
      // fetchCourseDetails(enrollmentStatus.courseId);
    }
  }, [fetchEnrollmentStatus, enrollmentStatus.courseId]);

  const handleWithdraw = async () => {
    if (window.confirm("Are you sure you want to withdraw your enrollment? This action cannot be undone.")) {
      setIsWithdrawing(true);
      try {
        await withdrawEnrollment();
        toast.success("Enrollment successfully withdrawn");
        navigate("/");
      } catch (error) {
        toast.error("Failed to withdraw enrollment");
      } finally {
        setIsWithdrawing(false);
      }
    }
  };

  // New function for handling "Browse Courses" when application is rejected
  const handleBrowseCoursesAfterRejection = async () => {
    // If enrollment is rejected, withdraw it first before browsing courses
    if (enrollmentStatus.enrolled && enrollmentStatus.status === 3) {
      setIsWithdrawing(true);
      try {
        await withdrawEnrollment();
        toast.success("Your previous application has been cleared. You can now apply for a new course.");
        navigate("/");
      } catch (error) {
        toast.error("Failed to clear previous application. Please try again.");
      } finally {
        setIsWithdrawing(false);
      }
    } else {
      // Just navigate to home if not in rejected state
      navigate("/");
    }
  };

  const handleGoHome = () => {
    navigate("/");
  };

  const getStatusUI = () => {
    if (!enrollmentStatus.enrolled) {
      return (
        <div className="bg-emerald-50 rounded-xl shadow-2xl border border-gray-200 p-8 text-center transform hover:scale-[1.02] transition-all duration-300">
          <AlertCircle size={64} className="text-gray-600 mb-4 mx-auto" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Not Enrolled</h2>
          <p className="text-gray-700 mb-6">You are not currently enrolled in any course.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={handleGoHome}
              className="px-6 py-3 bg-gradient-to-r from-purple-500 to-emerald-500 text-gray-800 rounded-lg hover:from-purple-600 hover:to-emerald-600 transition-all flex items-center justify-center"
            >
              <Book className="mr-2" size={18} />
              Browse Courses
            </button>
            <button
              onClick={handleGoHome}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all flex items-center justify-center"
            >
              <Home className="mr-2" size={18} />
              Go Home
            </button>
          </div>
        </div>
      );
    }

    if (enrollmentStatus.status === 1) {
      return (
        <div className="bg-emerald-50 rounded-xl shadow-2xl border border-gray-200 p-8 text-center transform hover:scale-[1.02] transition-all duration-300">
          <Clock size={64} className="text-yellow-500 mb-4 mx-auto" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Enrollment Pending</h2>
          <p className="text-gray-700 mb-6">
            Your enrollment request is currently under review. We&apos;ll notify you once it&apos;s approved.
          </p>
          
          <div className="w-full max-w-md mx-auto bg-emerald-50 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold text-blue-400 mb-2">Enrollment Details</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Course ID:</span>
                <span className="text-gray-800">{enrollmentStatus.courseId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Course Name:</span>
                <span className="text-gray-800">{enrollmentStatus.courseName || "Loading..."}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Status:</span>
                <span className="text-yellow-500 font-medium">Pending Approval</span>
              </div>
            </div>
          </div>

          {/* Progress indicator */}
          <div className="mb-6 w-full max-w-md mx-auto">
            <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
              <span>Application Progress</span>
              <span>Under Review</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div className="bg-gradient-to-r from-yellow-500 to-orange-500 h-2 rounded-full w-2/3 animate-pulse"></div>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={handleWithdraw}
              disabled={isWithdrawing}
              className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isWithdrawing ? (
                <>
                  <div className="relative w-4 h-4 mr-2">
                    <div className="w-4 h-4 border-white border-2 rounded-full opacity-30"></div>
                    <div className="w-4 h-4 border-white border-t-2 animate-spin rounded-full absolute left-0 top-0"></div>
                  </div>
                  Processing...
                </>
              ) : (
                "Withdraw Application"
              )}
            </button>
            <button
              onClick={handleGoHome}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all flex items-center justify-center"
            >
              <Home className="mr-2" size={18} />
              Go Home
            </button>
          </div>
        </div>
      );
    }

    if (enrollmentStatus.status === 2) {
      return (
        <div className="bg-emerald-50 rounded-xl shadow-2xl border border-gray-200 p-8 text-center transform hover:scale-[1.02] transition-all duration-300">
          <CheckCircle size={64} className="text-emerald-500 mb-4 mx-auto" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Successfully Enrolled</h2>
          <p className="text-gray-700 mb-6">
            Your enrollment has been approved. You can now access all course materials.
          </p>
          
          <div className="w-full max-w-md mx-auto bg-emerald-50 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold text-blue-400 mb-2">Enrollment Details</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Course ID:</span>
                <span className="text-gray-800">{enrollmentStatus.courseId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Course Name:</span>
                <span className="text-gray-800">{enrollmentStatus.courseName || "Loading..."}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Status:</span>
                <span className="text-emerald-500 font-medium">Approved</span>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate(`/course/${enrollmentStatus.courseId}`)}
              className="px-6 py-3 bg-gradient-to-r from-purple-500 to-emerald-500 text-gray-800 rounded-lg hover:from-purple-600 hover:to-emerald-600 transition-all flex items-center justify-center"
            >
              <Book className="mr-2" size={18} />
              Go to Course Dashboard
            </button>
            
            <button
              onClick={handleWithdraw}
              disabled={isWithdrawing}
              className="px-6 py-3 bg-red-600 text-gray-800 rounded-lg hover:bg-red-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isWithdrawing ? (
                <>
                  <div className="relative w-4 h-4 mr-2">
                    <div className="w-4 h-4 border-white border-2 rounded-full opacity-30"></div>
                    <div className="w-4 h-4 border-white border-t-2 animate-spin rounded-full absolute left-0 top-0"></div>
                  </div>
                  Processing...
                </>
              ) : (
                "Withdraw Enrollment"
              )}
            </button>

            <button
              onClick={handleGoHome}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all flex items-center justify-center"
            >
              <Home className="mr-2" size={18} />
              Go Home
            </button>
          </div>
        </div>
      );
    }

    if (enrollmentStatus.status === 3) {
      return (
        <div className="bg-emerald-50 rounded-xl shadow-2xl border border-gray-200 p-8 text-center transform hover:scale-[1.02] transition-all duration-300">
          <AlertCircle size={64} className="text-red-500 mb-4 mx-auto" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Enrollment Rejected</h2>
          <p className="text-gray-700 mb-6">
            Unfortunately, your enrollment request for <span className="font-semibold text-red-300">{enrollmentStatus.courseName || "this course"}</span> was not approved. You may contact the administration for more information.
          </p>
          
          <div className="w-full max-w-md mx-auto bg-gray-700 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold text-red-400 mb-2">Rejection Details</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Course ID:</span>
                <span className="text-gray-800">{enrollmentStatus.courseId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Course Name:</span>
                <span className="text-gray-800">{enrollmentStatus.courseName || "Loading..."}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Status:</span>
                <span className="text-red-500 font-medium">Rejected</span>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={handleBrowseCoursesAfterRejection}
              disabled={isWithdrawing}
              className="px-6 py-3 bg-gradient-to-r from-purple-500 to-emerald-500 text-gray-800 rounded-lg hover:from-purple-600 hover:to-emerald-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isWithdrawing ? (
                <>
                  <div className="relative w-4 h-4 mr-2">
                    <div className="w-4 h-4 border-white border-2 rounded-full opacity-30"></div>
                    <div className="w-4 h-4 border-white border-t-2 animate-spin rounded-full absolute left-0 top-0"></div>
                  </div>
                  Processing...
                </>
              ) : (
                "Browse Other Courses"
              )}
            </button>
            
            <button
              onClick={handleWithdraw}
              disabled={isWithdrawing}
              className="px-6 py-3 bg-red-600 text-gray-800 rounded-lg hover:bg-red-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isWithdrawing ? (
                <>
                  <div className="relative w-4 h-4 mr-2">
                    <div className="w-4 h-4 border-white border-2 rounded-full opacity-30"></div>
                    <div className="w-4 h-4 border-white border-t-2 animate-spin rounded-full absolute left-0 top-0"></div>
                  </div>
                  Processing...
                </>
              ) : (
                "Clear Rejection"
              )}
            </button>

            <button
              onClick={handleGoHome}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all flex items-center justify-center"
            >
              <Home className="mr-2" size={18} />
              Go Home
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="bg-emerald-50 rounded-xl shadow-2xl border border-gray-200 p-8 text-center transform hover:scale-[1.02] transition-all duration-300">
        <AlertCircle size={64} className="text-orange-500 mb-4 mx-auto" />
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Unable to Load Status</h2>
        <p className="text-gray-700 mb-6">
          We&apos;re having trouble loading your enrollment status. This might be a temporary issue.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => fetchEnrollmentStatus()}
            className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-gray-800 rounded-lg hover:from-blue-600 hover:to-purple-600 transition-all"
          >
            Try Again
          </button>
          <button
            onClick={handleGoHome}
            className="px-6 py-3 bg-blue-600 text-gray-800 rounded-lg hover:bg-blue-700 transition-all flex items-center justify-center"
          >
            <Home className="mr-2" size={18} />
            Go Home
          </button>
        </div>
      </div>
    );
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-blue-400 mb-8 text-center">Enrollment Status</h1>
      <div className="max-w-2xl mx-auto">
        {getStatusUI()}
      </div>
      
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#374151',
            color: '#fff',
          },
        }}
      />
    </div>
  );
};

export default EnrollmentStatusPage;