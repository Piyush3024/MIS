
import { memo, useState } from "react";
import { BookOpenText, Eye, Loader } from "lucide-react";
import { useAuthStore } from "../../stores/useAuthStore";

const SemesterCard = memo(
  ({
    semester,
    onEnroll,
    onView,
    onStatus,
    isEnrolledInAnyCourse,
    isEnrolled,
    enrollmentStatus,
    currentSemesterId,
  }) => {
    const [imageLoaded, setImageLoaded] = useState(false);
    const [imageError, setImageError] = useState(false);
    const [isActionLoading, setIsActionLoading] = useState(false);
    const { user } = useAuthStore();

    const handleAction = async (action) => {
      setIsActionLoading(true);
      try {
        await action();
      } finally {
        setIsActionLoading(false);
      }
    };

    const getEnrollmentButton = () => {
      // If user is enrolled in this course and this is their current semester

      if (isEnrolled && currentSemesterId === semester.semester_id) {
        const buttonConfigs = {
          1: {
            colors:
              "from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 focus:ring-amber-300",
            text: "Check Status",
            ariaLabel: `Check enrollment status for ${semester.semester_name}`,
          },
          2: {
            colors:
              "from-emerald-400 to-emerald-500 hover:from-emerald-500 hover:to-emerald-600 focus:ring-emerald-300",
            text: "Dashboard",
            ariaLabel: `View dashboard for ${semester.semester_name}`,
          },
          3: {
            colors:
              "from-rose-400 to-rose-500 hover:from-rose-500 hover:to-rose-600 focus:ring-rose-300",
            text: "View Status",
            ariaLabel: `View enrollment status for ${semester.semester_name}`,
          },
        };

        const config = buttonConfigs[enrollmentStatus];
        if (!config) return null;

        return (
          <button
            className={`flex-1 flex items-center justify-center rounded-lg bg-gradient-to-r ${config.colors} px-4 py-2 text-sm font-medium text-gray-800 focus:ring-2 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg`}
            onClick={() => handleAction(onStatus, "status")}
            disabled={isActionLoading}
            aria-label={config.ariaLabel}
          >
            {isActionLoading ? (
              <Loader size={16} className="mr-2 animate-spin" />
            ) : (
              <BookOpenText size={16} className="mr-2" />
            )}
            {config.text}
          </button>
        );
      }

    

      // Only show Enroll button if not enrolled in any course
      if (!isEnrolledInAnyCourse) {
        return (
          <button
            className="flex-1 flex items-center justify-center rounded-lg bg-gradient-to-r from-blue-500 to-emerald-500 px-4 py-2 text-sm font-medium text-white hover:from-blue-600 hover:to-emerald-600 focus:ring-2 focus:ring-blue-300 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
            onClick={() => handleAction(() => onEnroll(semester), "enroll")}
            disabled={isActionLoading}
            aria-label={`Enroll in ${semester.semester_name}`}
          >
            {isActionLoading ? (
              <Loader size={16} className="mr-2 animate-spin" />
            ) : (
              <BookOpenText size={16} className="mr-2" />
            )}
            Enroll Now
          </button>
        );
      }

      return null;
    };

    return (
      <article
        className="relative overflow-hidden rounded-xl border border-gray-200 h-[400px] group transition-all duration-300 hover:scale-[1.03] hover:-translate-y-2 bg-white hover:bg-emerald-50 shadow-lg hover:shadow-xl hover:shadow-blue-500/20 animate-fade-in focus-within:ring-2 focus-within:ring-blue-400"
        role="article"
        aria-labelledby={`semester-title-${semester.semester_id}`}
      >
        {/* Hover border effect */}
        <div
          className="absolute inset-0 border-2 border-blue-400/50 rounded-xl opacity-0 group-hover:opacity-100 transition-all duration-300"
          aria-hidden="true"
        ></div>

        <div className="p-6 flex flex-col h-full">
          {/* Image Section with Progressive Loading */}
          <div className="relative h-40 mb-4 overflow-hidden rounded-lg bg-gray-100">
            {!imageError ? (
              <>
                <img
                  src="/semesterdefault.webp"
                  alt={`${semester.semester_name} course thumbnail`}
                  className={`w-full h-full object-cover transition-all duration-300 group-hover:scale-110 ${
                    imageLoaded ? "opacity-100" : "opacity-0"
                  }`}
                  onLoad={() => setImageLoaded(true)}
                  onError={() => {
                    setImageError(true);
                    setImageLoaded(true);
                  }}
                  loading="lazy"
                />
                {!imageLoaded && (
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                    <Loader size={24} className="text-gray-500 animate-spin" />
                  </div>
                )}
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gray-100">
                <BookOpenText size={32} className="text-gray-500" />
              </div>
            )}

            {/* Overlay icon */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="bg-white/80 backdrop-blur-sm rounded-full p-4 group-hover:bg-white/90 group-hover:scale-110 transition-all duration-300 shadow-lg">
                <BookOpenText size={32} className="text-blue-600 drop-shadow-sm" />
              </div>
            </div>
          </div>

          {/* Content Section */}
          <div className="flex-1 flex flex-col">
            <h3
              id={`semester-title-${semester.semester_id}`}
              className="text-xl font-semibold text-gray-800 mb-3 line-clamp-2 group-hover:text-blue-700 transition-colors duration-300"
            >
              {semester.semester_name}
            </h3>
            <p className="text-sm text-gray-600 line-clamp-3 flex-1">
              {semester.description ||
                "Explore this semester's content and start learning today!"}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 mt-4 z-10">
            <button
              className="flex-1 flex items-center justify-center rounded-lg bg-gradient-to-r from-blue-500 to-blue-600 px-4 py-2 text-sm font-medium text-white hover:from-blue-600 hover:to-blue-700 focus:ring-2 focus:ring-blue-300 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
              onClick={() => handleAction(() => onView(semester), "view")}
              disabled={isActionLoading}
              aria-label={`View details for ${semester.semester_name}`}
            >
              {isActionLoading ? (
                <Loader size={16} className="mr-2 animate-spin" />
              ) : (
                <Eye size={16} className="mr-2" />
              )}
              View
            </button>
            {user?.role?.name !== 'Teacher' && getEnrollmentButton()}
          </div>
        </div>
      </article>
    );
  }
);

SemesterCard.displayName = "SemesterCard";

export default SemesterCard;