

import  { useEffect, useState, useCallback, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useSemesterStore } from "../../stores/useSemesterStore.js";
import { useAuthStore } from "../../stores/useAuthStore.js";
import { useEnrollmentStore } from "../../stores/useEnrolledStore.js";
import { toast } from "react-hot-toast";
import { 
  BookOpenText, 
  ArrowLeft, 
  AlertTriangle, 
  RefreshCw, 
  Home, 
  ChevronRight,
  WifiOff
} from "lucide-react";
import SemesterCard from "../../components/semester/SemesterCard.jsx";

// Breadcrumb Component
const Breadcrumb = ({ items = [] }) => (
  <nav aria-label="Breadcrumb navigation" className="mb-6">
    <ol className="flex items-center space-x-2 text-sm">
      <li>
        <Link
          to ="/"
          className="flex items-center text-gray-600 hover:text-blue-600 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
          aria-label="Navigate to homepage"
        >
          <Home size={16} className="mr-1" />
          <span>Home</span>
        </Link>
      </li>
      {items.map((item, index) => (
        <li key={index} className="flex items-center">
          <ChevronRight size={16} className="text-gray-600 mx-2" aria-hidden="true" />
          {item.href ? (
            <Link
              to={item.href}
              className="text-gray-600 hover:text-blue-600 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
            >
              {item.label}
            </Link>
          ) : (
            <span 
              className="text-gray-800 font-medium" 
              aria-current="page"
            >
              {item.label}
            </span>
          )}
        </li>
      ))}
    </ol>
  </nav>
);

// Enhanced Error Display Component
const ErrorDisplay = ({ error, onRetry, onGoBack }) => {
  const getErrorConfig = (error) => {
    const errorString = error.toLowerCase();
    
    if (errorString.includes('404') || errorString.includes('not found')) {
      return {
        title: 'Course Not Found',
        message: 'The course you are looking for might have been removed or moved.',
        icon: <AlertTriangle size={48} className="text-yellow-500" />,
        canRetry: false
      };
    }
    
    if (errorString.includes('403') || errorString.includes('forbidden')) {
      return {
        title: 'Access Denied',
        message: 'You do not have permission to view this course.',
        icon: <AlertTriangle size={48} className="text-red-500" />,
        canRetry: false
      };
    }
    
    if (errorString.includes('network') || errorString.includes('fetch')) {
      return {
        title: 'Connection Error',
        message: 'Please check your internet connection and try again.',
        icon: <WifiOff size={48} className="text-orange-500" />,
        canRetry: true
      };
    }
    
    return {
      title: 'Something Went Wrong',
      message: 'An unexpected error occurred. Please try again or contact support.',
      icon: <AlertTriangle size={48} className="text-red-500" />,
      canRetry: true
    };
  };

  const errorConfig = getErrorConfig(error);

  return (
    <div className="min-h-screen bg-emerald-50 flex justify-center items-center p-4">
      <div className="text-center bg-white rounded-xl p-8 border border-gray-200 shadow-lg max-w-md w-full animate-fade-in">
        <div className="mb-4" aria-hidden="true">
          {errorConfig.icon}
        </div>
        <h2 className="text-xl font-semibold text-gray-800 mb-2">
          {errorConfig.title}
        </h2>
        <p className="text-gray-600 mb-6">
          {errorConfig.message}
        </p>
        <div className="flex gap-3 justify-center">
          {errorConfig.canRetry && (
            <button
              className="flex items-center bg-blue-500 hover:bg-blue-600 text-gray-800 font-medium py-2 px-4 rounded-lg transition-all duration-300 focus:ring-2 focus:ring-blue-400"
              onClick={onRetry}
              aria-label="Retry loading the course"
            >
              <RefreshCw size={16} className="mr-2" />
              Retry
            </button>
          )}
          <button
            className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-2 px-4 rounded-lg transition-all duration-300 focus:ring-2 focus:ring-gray-400"
            onClick={onGoBack}
            aria-label="Go back to previous page"
          >
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
};

// Skeleton Loading Components
const SkeletonCard = () => (
  <div className="h-[400px] bg-white rounded-xl border border-gray-200 shadow-sm animate-pulse" aria-hidden="true">
    <div className="h-40 bg-gray-200 rounded-t-xl mb-4"></div>
    <div className="p-6 space-y-4">
      <div className="h-6 w-3/4 bg-gray-200 rounded"></div>
      <div className="h-4 w-full bg-gray-200 rounded"></div>
      <div className="h-4 w-2/3 bg-gray-200 rounded"></div>
      <div className="flex gap-3 mt-6">
        <div className="h-10 flex-1 bg-gray-200 rounded-lg"></div>
        <div className="h-10 flex-1 bg-gray-200 rounded-lg"></div>
      </div>
    </div>
  </div>
);

const SkeletonHeader = () => (
  <div className="animate-pulse bg-white rounded-xl p-6 border border-gray-200 shadow-sm mb-8" aria-hidden="true">
    <div className="flex flex-col lg:flex-row gap-6">
      <div className="flex-1">
        <div className="h-10 w-3/4 bg-gray-200 rounded mb-4"></div>
        <div className="space-y-2">
          <div className="h-4 w-full bg-gray-200 rounded"></div>
          <div className="h-4 w-5/6 bg-gray-200 rounded"></div>
        </div>
      </div>
      <div className="lg:w-80">
        <div className="h-20 bg-gray-200 rounded-lg"></div>
      </div>
    </div>
  </div>
);

// Enhanced Course Header Component
const CourseHeader = ({ course, enrollmentStatus, courseId }) => {
  if (!course) return null;

  const isEnrolledInThisCourse = enrollmentStatus?.enrolled && 
    enrollmentStatus.courseId === parseInt(courseId);

  return (
    <header className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-gray-200 shadow-lg animate-fade-in">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
        <div className="flex-1">
          <h1 className="text-3xl sm:text-4xl font-bold text-blue-600 mb-4">
            {course.course_name}
          </h1>
          <p className="text-gray-700 text-base sm:text-lg leading-relaxed">
            {course.description || "No description available for this course."}
          </p>
        </div>
        
        {isEnrolledInThisCourse && (
          <div className="lg:w-80">
            <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-gray-700">
                  Your Progress
                </span>
                <span className="text-sm text-blue-600 font-medium">
                  {enrollmentStatus.progress || 0}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${enrollmentStatus.progress || 0}%` }}
                  role="progressbar"
                  aria-valuenow={enrollmentStatus.progress || 0}
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-label={`Course progress: ${enrollmentStatus.progress || 0} percent`}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

// Custom Hook for Course Data Management
const useCourseData = (courseId, user, fetchSemesters, fetchEnrollmentStatus) => {
  const [course, setCourse] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadCourseData = useCallback(async () => {
    try {
      const response = await fetch(`/api/courses/${courseId}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch course details (${response.status})`);
      }
      const data = await response.json();
      return data.data;
    } catch (error) {
      throw new Error(error.message || "Failed to load course details");
    }
  }, [courseId]);

  const loadAllData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Load data in parallel for better performance
      const promises = [
        fetchSemesters(courseId),
        loadCourseData()
      ];
      
      if (user) {
        promises.push(fetchEnrollmentStatus());
      }
      
      const results = await Promise.allSettled(promises);
      
      // Handle course data result
      const courseResult = results[1];
      if (courseResult.status === 'fulfilled') {
        setCourse(courseResult.value);
      } else {
        throw new Error(courseResult.reason);
      }
      
      // Check for any critical failures
      const semesterResult = results[0];
      if (semesterResult.status === 'rejected') {
        console.warn('Failed to load semesters:', semesterResult.reason);
      }
      
    } catch (error) {
      setError(error.message);
      toast.error(error.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  }, [courseId, user, fetchSemesters, fetchEnrollmentStatus, loadCourseData]);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  return {
    course,
    loading,
    error,
    retry: loadAllData
  };
};

// Main Component
const CourseDetailPage = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { semesters, fetchSemesters, loading: semestersLoading } = useSemesterStore();
  const { user } = useAuthStore();
  const { enrollmentStatus, fetchEnrollmentStatus } = useEnrollmentStore();
  
  const { course, loading, error, retry } = useCourseData(
    courseId, user, fetchSemesters, fetchEnrollmentStatus
  );

  // Memoized breadcrumb items
  const breadcrumbItems = useMemo(() => {
    const items = [
      { label: 'Courses', href: '/courses' }
    ];
    
    if (course) {
      items.push({ label: course.course_code });
    }
    
    return items;
  }, [course]);

  // Enhanced enrollment handler with better error handling
  const handleEnroll = useCallback((semester) => {
    if (!user) {
      toast.error("Please login to enroll in courses");
      navigate("/login", { 
        state: { 
          from: `/courses/${courseId}`,
          message: "Please login to enroll in this course" 
        }
      });
      return;
    }

    const currentCourseId = parseInt(courseId);
    
    if (enrollmentStatus?.enrolled && enrollmentStatus.courseId === currentCourseId) {
      navigate("/enrollment-status");
      return;
    }

    if (enrollmentStatus?.enrolled) {
      toast.error("You are already enrolled in another course. Please complete or withdraw from your current course first.");
      return;
    }

    navigate("/self-enroll", {
      state: { 
        courseId: currentCourseId, 
        semesterId: semester.semester_id,
        courseName: course?.course_name,
        semesterName: semester.semester_name
      },
    });
  }, [user, courseId, enrollmentStatus, navigate, course]);

  const handleView = useCallback((semester) => {
    navigate(`/semesters/${semester.semester_id}`, {
      state: { 
        courseName: course?.course_name,
        semesterName: semester.semester_name
      }
    });
  }, [navigate, course]);

  const handleStatus = useCallback(() => {
    navigate("/enrollment-status", {
      state: { 
        course, 
        enrollmentStatus,
        fromCourse: true
      },
    });
  }, [navigate, course, enrollmentStatus]);

  const handleGoBack = useCallback(() => {
    navigate(-1);
  }, [navigate]);

  // Error state
  if (error) {
    return (
      <ErrorDisplay 
        error={error} 
        onRetry={retry} 
        onGoBack={handleGoBack}
      />
    );
  }

  // Loading state
  if (loading || semestersLoading) {
    return (
      <div className="min-h-screen bg-emerald-50 text-gray-800 p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse mb-6">
            <div className="h-4 w-48 bg-gray-200 rounded"></div>
          </div>
          
          <div className="mb-8">
            <div className="flex items-center mb-6">
              <div className="h-6 w-32 bg-gray-200 rounded"></div>
            </div>
            <SkeletonHeader />
          </div>

          <div className="mb-6">
            <div className="h-8 w-64 bg-gray-200 rounded mb-2"></div>
            <div className="h-4 w-96 bg-gray-200 rounded"></div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }, (_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-emerald-50 text-gray-800 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Breadcrumb Navigation */}
        <Breadcrumb items={breadcrumbItems} />
        
        <div className="mb-8">
          {/* Back Button */}
          <button
            className="flex items-center cursor-pointer group mb-6 text-gray-700 hover:text-blue-600 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
            onClick={handleGoBack}
            aria-label="Go back to previous page"
          >
            <ArrowLeft
              size={20}
              className="mr-2 group-hover:-translate-x-1 transition-transform duration-200"
            />
            <span className="text-lg font-medium">Back to Courses</span>
          </button>

          {/* Course Header */}
          <CourseHeader 
            course={course} 
            enrollmentStatus={enrollmentStatus} 
            courseId={courseId} 
          />
        </div>

        {/* Semesters Section */}
        <section aria-labelledby="semesters-heading" className="mb-6">
          <h2 id="semesters-heading" className="text-2xl font-bold text-blue-600 mb-2">
            Available Semesters/Years
          </h2>
          <p className="text-gray-600">
            Choose a semester to enroll or view details
          </p>
        </section>

        {/* Semesters Grid */}
        {semesters.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {semesters.map((semester) => (
              <SemesterCard
                key={semester.semester_id}
                semester={semester}
                onEnroll={handleEnroll}
                onView={handleView}
                onStatus={handleStatus}
                isEnrolled={
                  enrollmentStatus?.enrolled &&
                  enrollmentStatus.courseId === parseInt(courseId)
                }
                isEnrolledInAnyCourse={enrollmentStatus?.enrolled}
                enrollmentStatus={enrollmentStatus?.status}
                currentSemesterId={enrollmentStatus?.currentSemesterId}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16" role="status" aria-live="polite">
            <div className="bg-white rounded-xl p-8 border border-gray-200 shadow-sm max-w-md mx-auto">
              <BookOpenText size={48} className="text-gray-600 mx-auto mb-4" aria-hidden="true" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                No Semesters Available
              </h3>
              <p className="text-gray-600">
                No semesters have been created for this course yet. Please check back later.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseDetailPage;