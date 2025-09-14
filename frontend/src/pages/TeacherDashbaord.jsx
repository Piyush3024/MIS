import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../stores/useAuthStore.js";
import { useSubjectStore } from "../stores/useSubjectStore.js";
import TeacherSubjectCard from "../components/subjects/TeacherSubjectCard.jsx";
import { useChapterStore } from "../stores/useChapterStore.js";
import { useStudyMaterialStore } from "../stores/useStudyMaterialStore.js";
import {
  Loader,
  BookOpenText,
  RefreshCw,
  AlertCircle,
  Wifi,
  Search,
  Filter,
  Grid3X3,
  List,
  Users,
  Calendar,
  GraduationCap,
} from "lucide-react";
import toast from "react-hot-toast";

// Enhanced loading skeleton component
const SubjectCardSkeleton = () => (
  <div className="bg-white rounded-xl p-6 border border-gray-200/50 animate-pulse">
    <div className="h-6 bg-gray-700 rounded mb-3"></div>
    <div className="h-4 bg-gray-700 rounded mb-2"></div>
    <div className="h-4 bg-gray-700 rounded w-3/4 mb-2"></div>
    <div className="h-4 bg-gray-700 rounded w-1/2"></div>
  </div>
);

const TeacherDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { fetchSubjectById } = useSubjectStore();
  const {
    chapters,
    fetchChapters,
  } = useChapterStore();

  // Enhanced state management
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isRetrying, setIsRetrying] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("grid"); // grid or list
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [filterBySemester, setFilterBySemester] = useState("");
  const [filterByCourse, setFilterByCourse] = useState("");

  const {
    studyMaterials,
    fetchSubjectOnlyMaterials,
  } = useStudyMaterialStore();

  // Fetch chapters and materials for all assigned subjects
  useEffect(() => {
    const loadSubjectData = async () => {
      if (assignments.length > 0) {
        await Promise.all(
          assignments.map(async (assignment) => {
            const subject = assignment.subjectDetails || assignment.subject;
            if (subject?.subject_id) {
              await Promise.all([
                fetchChapters(subject.subject_id),
                fetchSubjectOnlyMaterials(subject.subject_id),
              ]);
            }
          })
        );
      }
    };
    loadSubjectData();
  }, [assignments, fetchChapters, fetchSubjectOnlyMaterials]);

  // Network status monitoring
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      if (error?.type === "network") {
        toast.success("Connection restored");
        loadData();
      }
    };
    const handleOffline = () => {
      setIsOnline(false);
      toast.error("Connection lost. Some features may not work.");
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [error]);

  // Enhanced data loading with retry logic
  const loadData = useCallback(
    async (isRetry = false) => {
      if (!user) {
        toast.error("Please login to access the dashboard");
        navigate("/");
        return;
      }

      // Check if user is a teacher
      if (user.role?.name !== "Teacher" && user.role_id !== 2) {
        toast.error("Access denied. Teacher role required.");
        navigate("/");
        return;
      }

      try {
        setError(null);
        setLoading(true);
        if (isRetry) setIsRetrying(true);

        // Get teacher assignments from user data
        const teacherAssignments = user.teacher_assignments || [];

        if (teacherAssignments.length === 0) {
          setAssignments([]);
          setLoading(false);
          return;
        }

        // Filter only active assignments
        const activeAssignments = teacherAssignments.filter(
          (assignment) => assignment.is_active
        );

        // Fetch detailed subject information for each assignment
        const assignmentsWithDetails = await Promise.allSettled(
          activeAssignments.map(async (assignment) => {
            try {
              // If subject details are already available, use them
              if (assignment.subject && assignment.subject.semester) {
                return {
                  ...assignment,
                  subjectDetails: assignment.subject,
                };
              }

              // Otherwise fetch subject details
              const subjectDetails = await fetchSubjectById(
                assignment.subject.subject_id
              );
              return {
                ...assignment,
                subjectDetails: subjectDetails || assignment.subject,
              };
            } catch (error) {
              console.warn(
                `Failed to fetch details for subject ${assignment.subject.subject_id}:`,
                error
              );
              return {
                ...assignment,
                subjectDetails: assignment.subject,
              };
            }
          })
        );

        // Process results and handle any failures
        const processedAssignments = assignmentsWithDetails.map(
          (result, index) => {
            if (result.status === "fulfilled") {
              return result.value;
            } else {
              console.warn(
                `Failed to process assignment ${index}:`,
                result.reason
              );
              return activeAssignments[index]; // Use original data as fallback
            }
          }
        );

        setAssignments(processedAssignments);

        if (isRetry) {
          toast.success("Dashboard refreshed successfully");
        }
      } catch (error) {
        console.error("Teacher dashboard loading error:", error);

        // Categorize errors for better handling
        let errorType = "unknown";
        let errorMessage = "Failed to load teacher dashboard";

        if (error.message === "Request timeout") {
          errorType = "timeout";
          errorMessage = "Request timed out. Please check your connection.";
        } else if (!isOnline || error.message.includes("fetch")) {
          errorType = "network";
          errorMessage = "Network error. Please check your connection.";
        } else if (error.message.includes("assignment")) {
          errorType = "assignment";
          errorMessage = error.message;
        }

        setError({
          type: errorType,
          message: errorMessage,
          originalError: error,
        });
        toast.error(errorMessage);
      } finally {
        setLoading(false);
        if (isRetry) setIsRetrying(false);
      }
    },
    [user, fetchSubjectById, navigate, isOnline]
  );

  // Initial data load
  useEffect(() => {
    loadData();
  }, [loadData]);

  // Retry function
  const handleRetry = () => {
    loadData(true);
  };

  // Get unique semesters for filter
  const uniqueSemesters = [
    ...new Set(
      assignments
        .map((assignment) => {
          const semester = assignment.subjectDetails?.semester;
          const course = semester?.course;
         
          if (semester && course) {
            return `${course.course_code} - ${semester.semester_name}`;
          }
          return semester?.semester_name;
        })
        .filter(Boolean)
    ),
  ];
  const uniqueCourses = [
    ...new Set(
      assignments
        .map(
          (assignment) =>
            assignment.subjectDetails?.semester?.course?.course_name
        )
        .filter(Boolean)
    ),
  ];

  // Subject filtering
  const filteredAssignments = assignments.filter((assignment) => {
    const subject = assignment.subjectDetails || assignment.subject;
    const matchesSearch =
      subject?.subject_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      subject?.subject_code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      subject?.semester?.semester_name
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesSemester =
      !filterBySemester ||
      (() => {
        const semester = subject?.semester;
        const course = semester?.course;
        if (semester && course) {
          const semesterWithCourse = `${course.course_code} - ${semester.semester_name}`;
          return semesterWithCourse === filterBySemester;
        }
        return semester?.semester_name === filterBySemester;
      })();

    // Add this line for course filtering
    const matchesCourse =
      !filterByCourse ||
      subject?.semester?.course?.course_name === filterByCourse;

    return matchesSearch && matchesSemester && matchesCourse;
  });

  // Handle subject navigation with error boundary
  const handleSubjectClick = (assignment) => {
    try {
      const subject = assignment.subjectDetails || assignment.subject;
      if (!subject?.subject_id) {
        toast.error("Invalid subject selected");
        return;
      }
      navigate(`/subjects/${subject.subject_id}`, { state: { subject, user } });
    } catch (error) {
      toast.error("Failed to navigate to subject");
      console.error("Navigation error:", error);
    }
  };

  // Loading state with skeleton
  if (loading) {
    return (
      <div className="min-h-screen bg-emerald-50 text-gray-800 p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header skeleton */}
          <div className="mb-8 bg-gradient-to-r from-blue-800 to-indigo-900 rounded-xl p-6 border border-gray-200/50">
            <div className="h-8 bg-gray-700 rounded mb-2 animate-pulse"></div>
            <div className="h-4 bg-gray-700 rounded w-1/2 animate-pulse"></div>
          </div>

          {/* Search skeleton */}
          <div className="mb-6">
            <div className="h-6 bg-gray-700 rounded mb-4 w-32 animate-pulse"></div>
            <div className="h-10 bg-gray-700 rounded animate-pulse"></div>
          </div>

          {/* Subjects skeleton */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <SubjectCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Error state with retry option
  if (error) {
    return (
      <div className="min-h-screen bg-emerald-50 flex justify-center items-center p-4">
        <div className="text-center bg-white border border-gray-200/50 rounded-xl p-8 max-w-md">
          <div className="flex justify-center mb-4">
            {error.type === "network" ? (
              <Wifi className="h-12 w-12 text-red-400" />
            ) : (
              <AlertCircle className="h-12 w-12 text-red-400" />
            )}
          </div>
          <h2 className="text-xl font-semibold text-red-400 mb-2">
            {error.type === "network" ? "Connection Problem" : "Loading Failed"}
          </h2>
          <p className="text-gray-700 mb-4">{error.message}</p>
          <div className="space-y-2">
            <button
              onClick={handleRetry}
              disabled={isRetrying}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-gray-800 px-4 py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {isRetrying ? (
                <Loader className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              {isRetrying ? "Retrying..." : "Try Again"}
            </button>
            <button
              onClick={() => navigate("/")}
              className="w-full bg-gray-600 hover:bg-gray-700 text-gray-800 px-4 py-2 rounded-lg transition-colors"
            >
              Go Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  

  return (
    <div className="min-h-screen bg-emerald-50 text-gray-800 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Enhanced header with connection status */}
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Main Header Card */}
          <div className="mb-6 sm:mb-8 bg-white shadow-lg rounded-xl p-4 sm:p-6 border border-gray-200/50 relative">
            {!isOnline && (
              <div className="absolute top-2 right-2 sm:top-4 sm:right-4 bg-red-500/20 border border-red-400/50 rounded-full px-2 sm:px-3 py-1 text-xs text-red-400">
                Offline
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-4">
              <div className="flex-1">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-blue-600 leading-tight">
                  Teacher Dashboard
                </h1>
                <p className="text-blue-400 mt-1 text-sm sm:text-base">
                  Welcome back, {user?.full_name}!
                </p>
              </div>

              <button
                onClick={handleRetry}
                disabled={isRetrying}
                className="self-start sm:self-auto text-gray-600 hover:text-blue-400 transition-colors p-2 rounded-lg hover:bg-gray-50 shrink-0"
                title="Refresh dashboard"
              >
                <RefreshCw
                  className={`h-5 w-5 ${isRetrying ? "animate-spin" : ""}`}
                />
              </button>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 text-gray-700 mb-4">
              <div className="flex items-center gap-2 p-2 sm:p-0">
                <BookOpenText className="h-4 w-4 shrink-0" />
                <span className="text-sm sm:text-base">
                  {assignments.length} Assigned Subjects
                </span>
              </div>
              <div className="flex items-center gap-2 p-2 sm:p-0">
                <Calendar className="h-4 w-4 shrink-0" />
                <span className="text-sm sm:text-base">
                  {uniqueSemesters.length} Semesters
                </span>
              </div>
              <div className="flex items-center gap-2 p-2 sm:p-0">
                <GraduationCap className="h-4 w-4 shrink-0" />
                <span className="text-sm sm:text-base">
                  {uniqueCourses.length} Courses
                </span>
              </div>
            </div>

            <p className="text-gray-700 text-sm sm:text-base">
              Manage your assigned subjects and course materials.
            </p>
          </div>

          {/* Enhanced search and controls */}
          <div className="mb-6 space-y-4">
            {/* Header with view toggle */}
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
              <h2 className="text-lg sm:text-xl font-semibold text-blue-400">
                Your Assigned Subjects ({filteredAssignments.length})
              </h2>

              {assignments.length > 0 && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`p-2 rounded-lg transition-colors ${
                      viewMode === "grid"
                        ? "bg-blue-600 text-white"
                        : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-100"
                    }`}
                    title="Grid view"
                  >
                    <Grid3X3 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={`p-2 rounded-lg transition-colors ${
                      viewMode === "list"
                        ? "bg-blue-600 text-white"
                        : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-100"
                    }`}
                    title="List view"
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Search and Filters */}
            {assignments.length > 0 && (
              <div className="space-y-3">
                {/* Search Bar */}
                <div className="relative w-full">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 h-4 w-4" />
                  <input
                    type="text"
                    placeholder="Search subjects, codes, or semesters..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 text-gray-800 placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-sm sm:text-base"
                  />
                </div>

                {/* Filters Row */}
                <div className="flex flex-col sm:flex-row gap-3">
                  {/* Semester Filter */}
                  {uniqueSemesters.length > 1 && (
                    <div className="relative flex-1 sm:max-w-xs">
                      <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 h-4 w-4" />
                      <select
                        value={filterBySemester}
                        onChange={(e) => setFilterBySemester(e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded-lg pl-10 pr-8 py-2.5 text-gray-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 appearance-none text-sm sm:text-base"
                      >
                        <option value="">All Semesters</option>
                        {uniqueSemesters.map((semester) => (
                          <option key={semester} value={semester}>
                            {semester}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Course Filter */}
                  {uniqueCourses.length > 1 && (
                    <div className="relative flex-1 sm:max-w-xs">
                      <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 h-4 w-4" />
                      <select
                        value={filterByCourse}
                        onChange={(e) => setFilterByCourse(e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded-lg pl-10 pr-8 py-2.5 text-gray-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 appearance-none text-sm sm:text-base"
                      >
                        <option value="">All Courses</option>
                        {uniqueCourses.map((course) => (
                          <option key={course} value={course}>
                            {course}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Enhanced subjects display */}
        {filteredAssignments.length > 0 ? (
          <div
            className={`${
              viewMode === "grid"
                ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                : "space-y-4"
            }`}
          >
            {filteredAssignments.map((assignment) => (
              <TeacherSubjectCard
                key={assignment.assignment_id}
                subject={{
                  ...(assignment.subjectDetails || assignment.subject),
                  chapter:
                    chapters[
                      (assignment.subjectDetails || assignment.subject)
                        ?.subject_id
                    ] || [],
                  studyMaterials:
                    studyMaterials[
                      (assignment.subjectDetails || assignment.subject)
                        ?.subject_id
                    ] || [],
                }}
                assignment={assignment}
                onClick={() => handleSubjectClick(assignment)}
                showExploreButton={true}
                isEnrolled={true} // Teachers have access to all assigned subjects
              />
            ))}
          </div>
        ) : assignments.length > 0 ? (
          // No search results
          <div className="text-center py-16 bg-white rounded-xl p-8 border border-gray-200/50">
            <Search size={48} className="text-gray-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              No subjects found
            </h3>
            <p className="text-gray-600 mb-4">
              No subjects match your current filters
            </p>
            <div className="flex gap-2 justify-center">
              <button
                onClick={() => setSearchTerm("")}
                className="bg-blue-600 hover:bg-blue-700 text-gray-800 px-4 py-2 rounded-lg transition-colors"
              >
                Clear search
              </button>
              {filterBySemester && (
                <button
                  onClick={() => setFilterBySemester("")}
                  className="bg-gray-600 hover:bg-gray-700 text-gray-800 px-4 py-2 rounded-lg transition-colors"
                >
                  Clear filter
                </button>
              )}
              {filterByCourse && (
                <button
                  onClick={() => setFilterByCourse("")}
                  className="bg-gray-600 hover:bg-gray-700 text-gray-800 px-4 py-2 rounded-lg transition-colors"
                >
                  Clear course filter
                </button>
              )}
            </div>
          </div>
        ) : (
          // No assignments at all
          <div className="text-center py-16 bg-white rounded-xl p-8 border border-gray-200/50">
            <Users size={48} className="text-gray-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              No Subject Assignments
            </h3>
            <p className="text-gray-600 mb-4">
              You haven&apos;t been assigned to any subjects yet. Please contact
              the administration.
            </p>
            <button
              onClick={handleRetry}
              className="bg-blue-600 hover:bg-blue-700 text-gray-800 px-4 py-2 rounded-lg transition-colors flex items-center gap-2 mx-auto"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeacherDashboard;
