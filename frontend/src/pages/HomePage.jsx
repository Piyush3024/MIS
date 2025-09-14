import { useEffect, useState } from "react";
import { useCourseStore } from "../stores/useCourseStore.js";
import { useAuthStore } from "../stores/useAuthStore.js";
import CourseCard from "../components/courses/CourseCard.jsx";
import { toast, Toaster } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useEnrollmentStore } from "../stores/useEnrolledStore.js";

const HomePage = () => {
  const [isLoading, setIsLoading] = useState(true);

  const navigate = useNavigate();
  const { courses, fetchAllCourses } = useCourseStore();
  const { user } = useAuthStore();
  const {
    enrollmentStatus,
    loading: enrollmentLoading,
    fetchEnrollmentStatus,
    withdrawEnrollment,
  } = useEnrollmentStore();



  useEffect(() => {
    if (user?.role.name === "Teacher" && user?.teacher_assignments?.length > 0) {
      navigate("/teacher-dashboard");
    }
  }, [user, navigate]);


  // Redirect to dashboard if user is enrolled and approved
  useEffect(() => {
    if (enrollmentStatus.enrolled && enrollmentStatus.status === 2) {
      navigate("/dashboard");
    }
  }, [enrollmentStatus.enrolled, enrollmentStatus.status, navigate]);

  // Initialize data on component mount
  useEffect(() => {
    const initializeData = async () => {
      setIsLoading(true);
      try {
        // Fetch courses first
        await fetchAllCourses();

        // Then check enrollment status if user is logged in
        if (user) {
          await fetchEnrollmentStatus();
        }
      } catch (error) {
        console.error("Error initializing data:", error);
        toast.error("Failed to load data");
      } finally {
        setIsLoading(false);
      }
    };

    initializeData();
  }, [user, fetchAllCourses, fetchEnrollmentStatus]);

  const handleCourseClick = (course) => {
    navigate(`/courses/${course.course_id}`);
  };

  const handleWithdrawEnrollment = async () => {
    if (!enrollmentStatus.enrolled) return;

    try {
      setIsLoading(true);
      await withdrawEnrollment(enrollmentStatus.enrollmentId);
      toast.success("Withdrawal successful");
      await fetchEnrollmentStatus();
    } catch (error) {
      console.error("Error withdrawing enrollment:", error);
      toast.error("Failed to withdraw enrollment");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckStatus = () => {
    const enrolledCourse = courses?.find(
      (c) => c.course_id === enrollmentStatus.courseId
    );
    navigate("/enrollment-status", {
      state: { course: enrolledCourse, enrollmentStatus },
    });
  };

  const getStatusConfig = (status) => {
    const configs = {
      1: {
        color: "amber",
        text: "Pending",
        bgColor: "bg-amber-500",
        borderColor: "border-amber-400",
        textColor: "text-gray-800",
      },
      2: {
        color: "emerald",
        text: "Approved",
        bgColor: "bg-emerald-500",
        borderColor: "border-emerald-400",
        textColor: "text-gray-800",
      },
      3: {
        color: "red",
        text: "Rejected",
        bgColor: "bg-red-500",
        borderColor: "border-red-400",
        textColor: "text-gray-800",
      },
    };
    return (
      configs[status] || {
        color: "blue",
        text: "Unknown",
        bgColor: "bg-blue-500",
        borderColor: "border-blue-400",
        textColor: "text-gray-800",
      }
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-white">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-600"></div>
          <div className="absolute inset-0 rounded-full h-16 w-16 border-r-2 border-l-2 border-blue-300 animate-pulse"></div>
          <div className="mt-4 text-center">
            <p className="text-blue-600 text-sm font-medium">Loading...</p>
          </div>
        </div>
      </div>
    );
  }
  console.log("Image: ",user?.image);

  return (
    <div className="min-h-screen bg-white -mt-10">
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: "#ffffff",
            color: "#1e293b",
            border: "1px solid #e2e8f0",
            boxShadow:
              "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)",
          },
        }}
      />

      {/* Subtle background pattern */}
      <div
        className="min-h-screen relative"
        style={{
          backgroundImage: `radial-gradient(circle at 25px 25px, rgb(59 130 246 / 0.05) 2px, transparent 0), radial-gradient(circle at 75px 75px, rgb(59 130 246 / 0.05) 2px, transparent 0)`,
          backgroundSize: "100px 100px",
        }}
      >
        {/* Header Section */}
        <div className="px-4 sm:px-6 lg:px-8 pt-16 pb-8">
          <div className="max-w-7xl mx-auto">

            <div className="bg-white border border-blue-200 p-4 sm:p-6 lg:p-8 rounded-2xl shadow-lg shadow-blue-100/50 mb-8 relative overflow-hidden">
              {/* Subtle accent */}
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-400 via-blue-500 to-blue-600"></div>

              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 lg:gap-8">
                <div className="flex-1 w-full">
                  {/* Header Section */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center mb-6 gap-4">
                    <div className="relative flex-shrink-0">
                      <img
                        src={user?.image || "./scholar.png"}
                        alt="User Profile"
                        className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-2 border-blue-200 object-cover shadow-md"
                      />
                      <div className="absolute -bottom-2 -right-2 w-5 h-5 sm:w-6 sm:h-6 bg-emerald-500 rounded-full border-2 sm:border-3 border-white shadow-sm flex items-center justify-center">
                        <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-white rounded-full"></div>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2 break-words">
                        {user
                          ? `Welcome back, ${user.full_name}`
                          : "Welcome to Learning Portal"}
                      </h1>
                      <p className="text-gray-600 text-base sm:text-lg">
                        Manage your courses and track your academic progress
                      </p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-2 sm:gap-3 mb-6">
                    {/* Dashboard Button - Only show if enrolled and approved */}
                    {enrollmentStatus.enrolled &&
                      enrollmentStatus.status === 2 && (
                        <button
                          onClick={() => navigate("/dashboard")}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl font-semibold transition-all duration-200 flex items-center gap-2 sm:gap-3 shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30 text-sm sm:text-base"
                        >
                          <svg
                            className="w-4 h-4 sm:w-5 sm:h-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                            />
                          </svg>
                          <span className="hidden xs:inline">Dashboard</span>
                        </button>
                      )}

                    {/* Enrollment Status Section */}
                    {enrollmentStatus.enrolled &&
                      enrollmentStatus.status !== 2 && (
                        <>
                          <div
                            className={`${getStatusConfig(enrollmentStatus.status).bgColor
                              } px-3 sm:px-5 py-2.5 sm:py-3 rounded-xl ${getStatusConfig(enrollmentStatus.status).textColor
                              } font-semibold flex items-center gap-2 shadow-lg text-sm sm:text-base`}
                          >
                            <div className="w-2 h-2 rounded-full bg-current animate-pulse opacity-70"></div>
                            <span className="hidden xs:inline">
                              {getStatusConfig(enrollmentStatus.status).text}
                            </span>
                            <span className="xs:hidden">
                              {
                                getStatusConfig(
                                  enrollmentStatus.status
                                ).text.split(" ")[0]
                              }
                            </span>
                          </div>

                          <button
                            onClick={handleCheckStatus}
                            className="bg-blue-50 hover:bg-blue-100 text-blue-800 px-3 sm:px-5 py-2.5 sm:py-3 rounded-xl font-semibold transition-all duration-200 border border-blue-200 hover:border-blue-300 text-sm sm:text-base"
                          >
                            <span className="hidden sm:inline">
                              View Details
                            </span>
                            <span className="sm:hidden">Details</span>
                          </button>

                          <button
                            onClick={handleWithdrawEnrollment}
                            className="bg-red-50 hover:bg-red-100 text-red-700 px-3 sm:px-5 py-2.5 sm:py-3 rounded-xl font-semibold transition-all duration-200 border border-red-200 hover:border-red-300 text-sm sm:text-base"
                          >
                            <span className="hidden sm:inline">Withdraw</span>
                            <span className="sm:hidden">Leave</span>
                          </button>
                        </>
                      )}
                  </div>

                  {/* Current Enrollment Info */}
                  {enrollmentStatus.enrolled &&
                    (() => {
                      const enrolledCourse = courses?.find(
                        (c) => c.course_id === enrollmentStatus.courseId
                      );
                      return (
                        enrolledCourse && (
                          <div className="bg-blue-50 border border-blue-200 p-4 sm:p-6 rounded-xl">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1 min-w-0">
                                <p className="text-blue-600 text-xs sm:text-sm font-medium mb-2">
                                  {enrollmentStatus.status === 1 &&
                                    "Enrollment pending for:"}
                                  {enrollmentStatus.status === 2 &&
                                    "Currently enrolled in:"}
                                  {enrollmentStatus.status === 3 &&
                                    "Enrollment rejected for:"}
                                </p>
                                <h3 className="text-gray-900 font-bold text-lg sm:text-xl mb-1 break-words">
                                  {enrolledCourse.course_name}
                                </h3>
                                <p className="text-gray-700 font-medium text-sm sm:text-base">
                                  {enrolledCourse.course_code}
                                </p>
                              </div>
                              <div
                                className={`w-3 h-3 sm:w-4 sm:h-4 rounded-full ${getStatusConfig(
                                  enrollmentStatus.status
                                )
                                  .bgColor.replace("bg-", "bg-")
                                  .replace(
                                    "-100",
                                    "-400"
                                  )} shadow-sm flex-shrink-0 mt-1`}
                              ></div>
                            </div>
                          </div>
                        )
                      );
                    })()}
                </div>

                {/* Professional Illustration - Hidden on mobile and tablet */}
                <div className="hidden xl:block">
                  <div className="w-48 h-48 xl:w-56 xl:h-56 bg-blue-50 rounded-3xl flex items-center justify-center border border-blue-200 shadow-inner flex-shrink-0">
                    <svg
                      className="w-24 h-24 xl:w-28 xl:h-28 text-blue-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Courses Section Header */}
            <div className="mb-8">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-4xl font-bold text-gray-900 mb-3">
                    Course Catalog
                  </h2>
                  <p className="text-gray-600 text-lg">
                    Explore our comprehensive selection of professional courses
                  </p>
                </div>
                <div className="hidden sm:flex items-center gap-2 text-blue-600 bg-blue-50 px-4 py-2 rounded-xl border border-blue-200">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                    />
                  </svg>
                  <span className="font-medium">
                    {Array.isArray(courses) ? courses.length : 0} courses
                  </span>
                </div>
              </div>
            </div>

            {/* Course Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {Array.isArray(courses) && courses.length > 0 ? (
                courses.map((course, index) => (
                  <div
                    key={course.course_id}
                    className="transform transition-all duration-300 hover:scale-[1.02] hover:-translate-y-1"
                    style={{
                      animationDelay: `${index * 100}ms`,
                    }}
                  >
                    <CourseCard
                      course={course}
                      onClick={() => handleCourseClick(course)}
                    />
                  </div>
                ))
              ) : (
                <div className="col-span-full">
                  <div className="bg-white border border-blue-200 p-16 rounded-2xl text-center shadow-lg shadow-blue-100/50">
                    <div className="w-20 h-20 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-blue-200">
                      <svg
                        className="w-10 h-10 text-blue-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                        />
                      </svg>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-3">
                      No Courses Available
                    </h3>
                    <p className="text-gray-600 mb-6 text-lg">
                      New courses will be published here soon.
                    </p>
                    <button
                      onClick={() => window.location.reload()}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200 shadow-lg shadow-blue-500/25"
                    >
                      Refresh Page
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
