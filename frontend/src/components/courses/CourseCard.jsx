
import { BookOpenText,  AlertCircle, Eye, Clock,  Star, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEnrollmentStore } from "../../stores/useEnrolledStore";
import { useAuthStore } from "../../stores/useAuthStore";
import { toast } from "react-hot-toast";

const CourseCard = ({ course, onClick }) => {
  const navigate = useNavigate();
  const { enrollmentStatus, loading } = useEnrollmentStore();
  const { user } = useAuthStore();

  const handleEnroll = () => {
    if (!user) {
      toast.error("Please login to enroll in a course");
      return;
    }
    navigate("/self-enroll", {
      state: { courseId: course.course_id },
    });
  };

  const handleViewCourse = () => {
    // Navigate to course details page - works for both authenticated and non-authenticated users
    navigate(`/courses/${course.course_id}`);
  };

  const handleStatusClick = () => {
    navigate("/enrollment-status", {
      state: {
        course: course,
        enrollmentStatus: enrollmentStatus,
      },
    });
  };

  const handleDashboard = () => {
    navigate("/dashboard");
  };

  // // Fallback image when course.image is null
  // const courseImage = course.image_url || "/coursedefault.jpeg";

  // Determine button state based on enrollment status
  const getEnrollmentButton = () => {
    if (loading) {
      return (
        <button
          className="w-full flex items-center justify-center rounded-xl bg-slate-300 px-6 py-3 text-center font-semibold text-gray-700 cursor-wait"
          disabled
        >
          <div className="animate-pulse">Loading...</div>
        </button>
      );
    }

    // User is enrolled in this specific course
    if (
      enrollmentStatus.enrolled &&
      enrollmentStatus.courseId === course.course_id
    ) {
      // Application is pending approval
      if (enrollmentStatus.status === 1) {
        return (
          <button
            className="w-full flex items-center justify-center rounded-xl bg-amber-500 hover:bg-amber-600 px-6 py-3 text-center font-semibold text-gray-900 transition-all duration-200 shadow-lg shadow-amber-500/25"
            onClick={(e) => {
              e.stopPropagation();
              handleStatusClick();
            }}
          >
            <Clock size={18} className="mr-2" />
            Check Status
          </button>
        );
      }
      // Enrollment is approved
      else if (enrollmentStatus.status === 2) {
        return (
          <button
            className="w-full flex items-center justify-center rounded-xl bg-emerald-500 hover:bg-emerald-600 px-6 py-3 text-center font-semibold text-gray-900 transition-all duration-200 shadow-lg shadow-emerald-500/25"
            onClick={(e) => {
              e.stopPropagation();
              handleDashboard();
            }}
          >
            <BookOpenText size={18} className="mr-2" />
            Go to Dashboard
          </button>
        );
      }
      // Enrollment is rejected
      else if (enrollmentStatus.status === 3) {
        return (
          <button
            className="w-full flex items-center justify-center rounded-xl bg-red-500 hover:bg-red-600 px-6 py-3 text-center font-semibold text-gray-900 transition-all duration-200 shadow-lg shadow-red-500/25"
            onClick={(e) => {
              e.stopPropagation();
              handleStatusClick();
            }}
          >
            <AlertCircle size={18} className="mr-2" />
            View Status
          </button>
        );
      }
    }

    // User is enrolled but in a different course - Don't show enroll button
    else if (
      enrollmentStatus.enrolled &&
      enrollmentStatus.courseId !== course.course_id
    ) {
      return null; // Don't render any enrollment button
    }
    // User is not enrolled in any course OR user is not authenticated
    else {
      return (
        <button
          className="w-full flex items-center justify-center rounded-xl bg-blue-700 hover:bg-blue-800 px-6 py-3 text-center font-semibold text-white transition-all duration-200 shadow-lg shadow-slate-800/25"
          onClick={(e) => {
            e.stopPropagation();
            handleEnroll();
          }}
        >
          <BookOpenText size={18} className="mr-2" />
          Enroll Now
        </button>
      );
    }
  };



  return (
    <div
      onClick={onClick}
      className="group relative bg-emerald-50 border border-gray-300 rounded-2xl overflow-hidden shadow-lg shadow-slate-200/50 hover:shadow-xl hover:shadow-slate-300/50 transition-all duration-300 cursor-pointer"
    >
      {/* Course Image */}
      <div className="relative h-52 overflow-hidden">
        <img
          src={course.image_url || "/course-placeholder.jpg"}
          alt={course.course_name}
          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-slate-900/20 to-transparent"></div>
        
        {/* Course Code Badge */}
        <div className="absolute top-4 left-4">
          <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold bg-white text-gray-900 backdrop-blur-sm">
            {course.course_code}
          </span>
        </div>

        {/* Rating Badge */}
        <div className="absolute top-4 right-4">
          <div className="flex items-center gap-1 bg-white backdrop-blur-sm px-2 py-1 rounded-full">
            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
            <span className="text-xs font-semibold text-gray-900">4.8</span>
          </div>
        </div>

        {/* Overlay for enrolled courses */}
        {enrollmentStatus.enrolled && enrollmentStatus.courseId === course.course_id && (
          <div className="absolute inset-0 bg-slate-900/80 flex items-center justify-center">
            <div className="text-center">
              <div className="w-12 h-12 bg-gray-700 rounded-full flex items-center justify-center mb-2 mx-auto">
                {enrollmentStatus.status === 1 && <Clock className="w-6 h-6 text-amber-500" />}
                {enrollmentStatus.status === 2 && <BookOpenText className="w-6 h-6 text-emerald-500" />}
                {enrollmentStatus.status === 3 && <AlertCircle className="w-6 h-6 text-red-500" />}
              </div>
              <p className="text-gray-900 text-sm font-medium">
                {enrollmentStatus.status === 1 && "Pending"}
                {enrollmentStatus.status === 2 && "Enrolled"}
                {enrollmentStatus.status === 3 && "Rejected"}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Course Content */}
      <div className="p-6">
        <div className="mb-4">
          <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-slate-700 transition-colors">
            {course.course_name}
          </h3>
          
          <p className="text-gray-700 text-sm line-clamp-2 leading-relaxed">
            {course.description || "Comprehensive course designed to enhance your skills and knowledge in this field."}
          </p>
        </div>

      
        {/* Action Buttons */}
        <div className="space-y-3">
          {/* Primary Action Button */}
         {user?.role?.name !== 'Teacher' && getEnrollmentButton()}
          
          {/* Secondary Action - View Course Details */}
          <button 
            className="w-full flex items-center justify-center rounded-xl bg-white hover:bg-blue-700 hover:text-white border border-blue-600 hover:border-slate-300 px-6 py-3 text-center font-semibold text-gray-900 transition-all duration-200"
            onClick={(e) => {
              e.stopPropagation();
              handleViewCourse();
            }}
          >
            <Eye size={18} className="mr-2" />
            View Details
            <ArrowRight size={16} className="ml-2" />
          </button>
        </div>
      </div>

      {/* Hover Effect Accent */}
      <div className="absolute inset-0 rounded-2xl ring-2 ring-slate-300/0 group-hover:ring-slate-300/50 transition-all duration-300 pointer-events-none"></div>
    </div>
  );
};

export default CourseCard;