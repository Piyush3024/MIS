// import { useEffect, useState, useCallback } from "react";
// import { useNavigate } from "react-router-dom";
// import { useAuthStore } from "../stores/useAuthStore.js";
// import { useEnrollmentStore } from "../stores/useEnrolledStore.js";
// import { useSubjectStore } from "../stores/useSubjectStore.js";
// import { useSemesterStore } from "../stores/useSemesterStore.js";
// import SubjectCard from "../components/subjects/SubjectCard.jsx";
// import {
//   Loader,
//   BookOpenText,
//   RefreshCw,
//   AlertCircle,
//   Wifi,
//   Search,
//   Filter,
//   Grid3X3,
//   List,
// } from "lucide-react";
// import toast from "react-hot-toast";

// // Enhanced loading skeleton component
// const SubjectCardSkeleton = () => (
//   <div className="bg-white rounded-xl p-6 border border-gray-200/50 animate-pulse">
//     <div className="h-6 bg-gray-700 rounded mb-3"></div>
//     <div className="h-4 bg-gray-700 rounded mb-2"></div>
//     <div className="h-4 bg-gray-700 rounded w-3/4"></div>
//   </div>
// );


// const DashboardPage = () => {
//   const navigate = useNavigate();
//   const { user } = useAuthStore();
//   const {
//     enrollmentStatus,
//     fetchEnrollmentStatus,
//     loading: enrollmentLoading,
//   } = useEnrollmentStore();
//   const {
//     subjects,
//     fetchSubjects,
//     loading: subjectsLoading,
//   } = useSubjectStore();
//   const { semester, fetchSemesterById } = useSemesterStore();

//   // Enhanced state management
//   const [error, setError] = useState(null);
//   const [isRetrying, setIsRetrying] = useState(false);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [viewMode, setViewMode] = useState("grid"); // grid or list
//   const [isOnline, setIsOnline] = useState(navigator.onLine);

//   const [accessibleSemesters, setAccessibleSemesters] = useState([]);
//   const [selectedSemesterId, setSelectedSemesterId] = useState(null);
//   const [isDropdownOpen, setIsDropdownOpen] = useState(false);
//   const [currentSemesterData, setCurrentSemesterData] = useState(null);

//   console.log("Enrollment Status: ",enrollmentStatus)

//   // Network status monitoring
//   useEffect(() => {
//     const handleOnline = () => {
//       setIsOnline(true);
//       if (error?.type === "network") {
//         toast.success("Connection restored");
//         loadData();
//       }
//     };
//     const handleOffline = () => {
//       setIsOnline(false);
//       toast.error("Connection lost. Some features may not work.");
//     };

//     window.addEventListener("online", handleOnline);
//     window.addEventListener("offline", handleOffline);

//     return () => {
//       window.removeEventListener("online", handleOnline);
//       window.removeEventListener("offline", handleOffline);
//     };
//   }, [error]);

//   // Enhanced data loading with retry logic
//   const loadData = useCallback(
//     async (isRetry = false) => {
//       if (!user) {
//         toast.error("Please login to access the dashboard");
//         navigate("/");
//         return;
//       }

//       try {
//         setError(null);
//         if (isRetry) setIsRetrying(true);

//         // Add timeout wrapper for fetch operations
//         const timeoutPromise = (promise, ms = 10000) => {
//           const timeout = new Promise((_, reject) =>
//             setTimeout(() => reject(new Error("Request timeout")), ms)
//           );
//           return Promise.race([promise, timeout]);
//         };

//         // Fetch enrollment status with timeout
//         const enrollment = await timeoutPromise(fetchEnrollmentStatus());

//         // Enhanced enrollment validation
//         if (!enrollment) {
//           throw new Error("Unable to fetch enrollment information");
//         }

//         if (!enrollment.enrolled) {
//           toast.error("You are not enrolled in any course");
//           navigate("/");
//           return;
//         }

//         if (enrollment.status !== 2) {
//           toast.error("Your enrollment is pending approval");
//           navigate("/");
//           return;
//         }

//         if (!enrollment.currentSemesterId) {
//           throw new Error("No active semester found");
//         }

//         // Fetch semester and subjects in parallel with error handling
//         const [semesterResult, subjectsResult] = await Promise.allSettled([
//           timeoutPromise(fetchSemesterById(enrollment.currentSemesterId)),
//           timeoutPromise(fetchSubjects(enrollment.currentSemesterId)),
//         ]);

//         // Handle individual promise failures
//         if (semesterResult.status === "rejected") {
//           console.warn(
//             "Failed to load semester details:",
//             semesterResult.reason
//           );
//           toast.error("Could not load semester information");
//         }

//         if (subjectsResult.status === "rejected") {
//           console.warn("Failed to load subjects:", subjectsResult.reason);
//           toast.error("Could not load subjects");
//         }

//         if (isRetry) {
//           toast.success("Dashboard refreshed successfully");
//         }
//       } catch (error) {
//         console.error("Dashboard loading error:", error);

//         // Categorize errors for better handling
//         let errorType = "unknown";
//         let errorMessage = "Failed to load dashboard";

//         if (error.message === "Request timeout") {
//           errorType = "timeout";
//           errorMessage = "Request timed out. Please check your connection.";
//         } else if (!isOnline || error.message.includes("fetch")) {
//           errorType = "network";
//           errorMessage = "Network error. Please check your connection.";
//         } else if (error.message.includes("enrollment")) {
//           errorType = "enrollment";
//           errorMessage = error.message;
//         }

//         setError({
//           type: errorType,
//           message: errorMessage,
//           originalError: error,
//         });
//         toast.error(errorMessage);
//       } finally {
//         if (isRetry) setIsRetrying(false);
//       }
//     },
//     [
//       user,
//       fetchEnrollmentStatus,
//       fetchSubjects,
//       fetchSemesterById,
//       navigate,
//       isOnline,
//     ]
//   );

//   // Initial data load
//   useEffect(() => {
//     loadData();
//   }, [loadData]);

//   // Load accessible semesters
//   const loadAccessibleSemesters = useCallback(async () => {
//     if (!user?.user_id || !enrollmentStatus?.enrolled) return;

//     try {
//       const { getAccessibleSemesters } = useSemesterStore.getState();
//       const accessibleData = await getAccessibleSemesters(user.user_id);

//       if (accessibleData?.accessible_semesters) {
//         setAccessibleSemesters(accessibleData.accessible_semesters);
//         setCurrentSemesterData({
//           current_semester: accessibleData.student_info.current_semester,
//           course_name: accessibleData.student_info.course_name,
//           currentSemesterNumber: accessibleData.student_info.current_semester_number,
//         });
//       }
//     } catch (error) {
//       console.error("Failed to load accessible semesters:", error);
//     }
//   }, [user?.user_id, enrollmentStatus?.enrolled]);

//   // Load accessible semesters when enrollment is confirmed
//   useEffect(() => {
//     if (enrollmentStatus?.enrolled && enrollmentStatus?.status === 2) {
//       loadAccessibleSemesters();
//     }
//   }, [enrollmentStatus, loadAccessibleSemesters]);

//   // Close dropdown when clicking outside
//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (isDropdownOpen && !event.target.closest(".relative")) {
//         setIsDropdownOpen(false);
//       }
//     };

//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, [isDropdownOpen]);

//   // Handle semester selection
//   const handleSemesterChange = async (semesterId) => {
//     if (!semesterId) return;

//     try {
//       setSelectedSemesterId(semesterId);
//       setIsDropdownOpen(false);

//       // Fetch subjects for selected semester
//       await fetchSubjects(semesterId);

//       // Fetch semester details
//       await fetchSemesterById(semesterId);

//       toast.success("Switched to selected semester");
//     } catch (error) {
//       console.error("Failed to switch semester:", error);
//       toast.error("Failed to switch semester");
//     }
//   };

//   // Return to current semester
//   const returnToCurrentSemester = async () => {
//     if (!enrollmentStatus?.currentSemesterId) return;

//     try {
//       setSelectedSemesterId(null);
//       await fetchSubjects(enrollmentStatus.currentSemesterId);
//       await fetchSemesterById(enrollmentStatus.currentSemesterId);
//       toast.success("Returned to current semester");
//     } catch (error) {
//       console.error("Failed to return to current semester:", error);
//       toast.error("Failed to return to current semester");
//     }
//   };

//   // Retry function
//   const handleRetry = () => {
//     loadData(true);
//   };

//   // Subject filtering
//   const filteredSubjects =
//     subjects?.filter(
//       (subject) =>
//         subject.subject_name
//           ?.toLowerCase()
//           .includes(searchTerm.toLowerCase()) ||
//         subject.subject_code?.toLowerCase().includes(searchTerm.toLowerCase())
//     ) || [];

//   // Handle subject navigation with error boundary
//   const handleSubjectClick = (subject) => {
//     try {
//       if (!subject?.subject_id) {
//         toast.error("Invalid subject selected");
//         return;
//       }
//       navigate(`/subjects/${subject.subject_id}`);
//     } catch (error) {
//       toast.error("Failed to navigate to subject");
//       console.error("Navigation error:", error);
//     }
//   };

//   // Loading state with skeleton
//   if (enrollmentLoading || subjectsLoading) {
//     return (
//       <div className="min-h-screen bg-emerald-50 text-gray-800 p-4 sm:p-6 lg:p-8">
//         <div className="max-w-7xl mx-auto">
//           {/* Header skeleton */}
//           <div className="mb-8 bg-gradient-to-r from-gray-800 to-gray-900 rounded-xl p-6 border border-gray-200/50">
//             <div className="h-8 bg-gray-700 rounded mb-2 animate-pulse"></div>
//             <div className="h-4 bg-gray-700 rounded w-1/2 animate-pulse"></div>
//           </div>

//           {/* Search skeleton */}
//           <div className="mb-6">
//             <div className="h-6 bg-gray-700 rounded mb-4 w-32 animate-pulse"></div>
//             <div className="h-10 bg-gray-700 rounded animate-pulse"></div>
//           </div>

//           {/* Subjects skeleton */}
//           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
//             {[...Array(6)].map((_, i) => (
//               <SubjectCardSkeleton key={i} />
//             ))}
//           </div>
//         </div>
//       </div>
//     );
//   }

//   // Error state with retry option
//   if (error) {
//     return (
//       <div className="min-h-screen bg-emerald-50 flex justify-center items-center p-4">
//         <div className="text-center bg-white border border-gray-200/50 rounded-xl p-8 max-w-md">
//           <div className="flex justify-center mb-4">
//             {error.type === "network" ? (
//               <Wifi className="h-12 w-12 text-red-400" />
//             ) : (
//               <AlertCircle className="h-12 w-12 text-red-400" />
//             )}
//           </div>
//           <h2 className="text-xl font-semibold text-red-400 mb-2">
//             {error.type === "network" ? "Connection Problem" : "Loading Failed"}
//           </h2>
//           <p className="text-gray-700 mb-4">{error.message}</p>
//           <div className="space-y-2">
//             <button
//               onClick={handleRetry}
//               disabled={isRetrying}
//               className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-800 text-gray-800 px-4 py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
//             >
//               {isRetrying ? (
//                 <Loader className="h-4 w-4 animate-spin" />
//               ) : (
//                 <RefreshCw className="h-4 w-4" />
//               )}
//               {isRetrying ? "Retrying..." : "Try Again"}
//             </button>
//             <button
//               onClick={() => navigate("/")}
//               className="w-full bg-gray-600 hover:bg-gray-700 text-gray-800 px-4 py-2 rounded-lg transition-colors"
//             >
//               Go Home
//             </button>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   console.log("Selected Semester: ",currentSemesterData)

//   return (
//     <div className="min-h-screen bg-emerald-50 text-gray-800 p-4 sm:p-6 lg:p-8">
//       <div className="max-w-7xl mx-auto">
        

//         {/* Enhanced header with semester selector */}
//         <div className="mb-8 bg-gradient-to-r from-gray-800 to-gray-900 rounded-xl p-6 border border-gray-200/50 relative">
//           {!isOnline && (
//             <div className="absolute top-2 right-2 bg-red-500/20 border border-red-400/50 rounded-full px-3 py-1 text-xs text-red-400">
//               Offline
//             </div>
//           )}
//           <div className="flex justify-between items-start mb-2">
//             <h1 className="text-3xl font-bold text-emerald-400">
//               Course Dashboard
//             </h1>
//             <button
//               onClick={handleRetry}
//               disabled={isRetrying}
//               className="text-gray-600 hover:text-emerald-400 transition-colors p-2 rounded-lg hover:bg-gray-50"
//               title="Refresh dashboard"
//             >
//               <RefreshCw
//                 className={`h-5 w-5 ${isRetrying ? "animate-spin" : ""}`}
//               />
//             </button>
//           </div>

//           {/* Semester Info and Selector */}
//           <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//             <div>
//               {semester && (
//                 <span className="text-xl text-gray-700 block mb-2">
//                   {semester.semester_name}
//                   {selectedSemesterId &&
//                     selectedSemesterId !==
//                       enrollmentStatus?.currentSemesterId && (
//                       <span className="ml-2 bg-blue-600 text-gray-800 px-2 py-1 rounded-full text-sm">
//                         Viewing Previous
//                       </span>
//                     )}
//                 </span>
//               )}
//               <p className="text-gray-700">
//                 {currentSemesterData
//                   ? `Current: Semester ${currentSemesterData.currentSemesterNumber} • ${currentSemesterData.course_name}`
//                   : "Explore your enrolled subjects and course materials."}
//               </p>
//             </div>

//             {/* Semester Dropdown */}
//             {accessibleSemesters.length > 1 && (
//               <div className="relative">
//                 <button
//                   onClick={() => setIsDropdownOpen(!isDropdownOpen)}
//                   className="bg-gray-700 hover:bg-gray-100 text-gray-800 px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
//                 >
//                   <Filter className="h-4 w-4" />
//                   Switch Semester
//                   <svg
//                     className={`h-4 w-4 transition-transform ${
//                       isDropdownOpen ? "rotate-180" : ""
//                     }`}
//                     fill="none"
//                     stroke="currentColor"
//                     viewBox="0 0 24 24"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth={2}
//                       d="M19 9l-7 7-7-7"
//                     />
//                   </svg>
//                 </button>

//                 {isDropdownOpen && (
//                   <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
//                     <div className="py-1">
//                       {selectedSemesterId &&
//                         selectedSemesterId !==
//                           enrollmentStatus?.currentSemesterId && (
//                           <button
//                             onClick={returnToCurrentSemester}
//                             className="w-full text-left px-4 py-2 text-emerald-400 hover:bg-gray-700 transition-colors border-b border-gray-200"
//                           >
//                             ← Return to Current Semester
//                           </button>
//                         )}
//                       {accessibleSemesters.map((sem) => (
//                         <button
//                           key={sem.semester_id}
//                           onClick={() => handleSemesterChange(sem.semester_id)}
//                           className={`w-full text-left px-4 py-2 hover:bg-gray-700 transition-colors ${
//                             (selectedSemesterId ||
//                               enrollmentStatus?.currentSemesterId) ===
//                             sem.semester_id
//                               ? "bg-gray-700 text-emerald-400"
//                               : "text-gray-700"
//                           }`}
//                         >
//                           {sem.semester_name}
//                           {sem.semester_id ===
//                             enrollmentStatus?.currentSemesterId && (
//                             <span className="ml-2 text-xs text-emerald-400">
//                               (Current)
//                             </span>
//                           )}
//                         </button>
//                       ))}
//                     </div>
//                   </div>
//                 )}
//               </div>
//             )}
//           </div>
//         </div>
//         {/* Enhanced search and controls */}
//         <div className="mb-6 space-y-4">
//           <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
//             <h2 className="text-xl font-semibold text-emerald-500">
//               Your Subjects ({filteredSubjects.length})
//             </h2>

//             {subjects.length > 0 && (
//               <div className="flex items-center gap-2">
//                 <button
//                   onClick={() => setViewMode("grid")}
//                   className={`p-2 rounded-lg transition-colors ${
//                     viewMode === "grid"
//                       ? "bg-emerald-600 text-gray-800"
//                       : "bg-gray-700 text-gray-700 hover:bg-gray-100"
//                   }`}
//                   title="Grid view"
//                 >
//                   <Grid3X3 className="h-4 w-4" />
//                 </button>
//                 <button
//                   onClick={() => setViewMode("list")}
//                   className={`p-2 rounded-lg transition-colors ${
//                     viewMode === "list"
//                       ? "bg-emerald-600 text-gray-800"
//                       : "bg-gray-700 text-gray-700 hover:bg-gray-100"
//                   }`}
//                   title="List view"
//                 >
//                   <List className="h-4 w-4" />
//                 </button>
//               </div>
//             )}
//           </div>

//           {subjects.length > 3 && (
//             <div className="relative">
//               <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 h-4 w-4" />
//               <input
//                 type="text"
//                 placeholder="Search subjects..."
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//                 className="w-full bg-white border border-gray-200 rounded-lg pl-10 pr-4 py-2 text-gray-800 placeholder-gray-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
//               />
//             </div>
//           )}
//         </div>

//         {/* Enhanced subjects display */}
//         {filteredSubjects.length > 0 ? (
//           <div
//             className={`${
//               viewMode === "grid"
//                 ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
//                 : "space-y-4"
//             }`}
//           >
//             {filteredSubjects.map((subject) => (
//               <SubjectCard
//                 key={subject.subject_id}
//                 subject={subject}
//                 onClick={() => handleSubjectClick(subject)}
//                 viewMode={viewMode}
//                 enrollmentStatus={enrollmentStatus}
//                 showExploreButton={true}
//               />
//             ))}
//           </div>
//         ) : subjects.length > 0 ? (
//           // No search results
//           <div className="text-center py-16 bg-white rounded-xl p-8 border border-gray-200/50">
//             <Search size={48} className="text-gray-500 mx-auto mb-4" />
//             <h3 className="text-xl font-semibold text-gray-700 mb-2">
//               No subjects found
//             </h3>
//             <p className="text-gray-600 mb-4">
//               No subjects match your search &quot;{searchTerm}&quot;
//             </p>
//             <button
//               onClick={() => setSearchTerm("")}
//               className="bg-emerald-600 hover:bg-emerald-700 text-gray-800 px-4 py-2 rounded-lg transition-colors"
//             >
//               Clear search
//             </button>
//           </div>
//         ) : (
//           // No subjects at all
//           <div className="text-center py-16 bg-white rounded-xl p-8 border border-gray-200/50">
//             <BookOpenText size={48} className="text-gray-500 mx-auto mb-4" />
//             <h3 className="text-xl font-semibold text-gray-700 mb-2">
//               No Subjects Available
//             </h3>
//             <p className="text-gray-600 mb-4">
//               No subjects found for this semester. Please contact the
//               administration.
//             </p>
//             <button
//               onClick={handleRetry}
//               className="bg-emerald-600 hover:bg-emerald-700 text-gray-800 px-4 py-2 rounded-lg transition-colors flex items-center gap-2 mx-auto"
//             >
//               <RefreshCw className="h-4 w-4" />
//               Refresh
//             </button>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default DashboardPage;


import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../stores/useAuthStore.js";
import { useEnrollmentStore } from "../stores/useEnrolledStore.js";
import { useSubjectStore } from "../stores/useSubjectStore.js";
import { useSemesterStore } from "../stores/useSemesterStore.js";
import SubjectCard from "../components/subjects/SubjectCard.jsx";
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
} from "lucide-react";
import toast from "react-hot-toast";

// Enhanced loading skeleton component
const SubjectCardSkeleton = () => (
  <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm animate-pulse">
    <div className="h-6 bg-gray-200 rounded mb-3"></div>
    <div className="h-4 bg-gray-200 rounded mb-2"></div>
    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
  </div>
);


const DashboardPage = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const {
    enrollmentStatus,
    fetchEnrollmentStatus,
    loading: enrollmentLoading,
  } = useEnrollmentStore();
  const {
    subjects,
    fetchSubjects,
    loading: subjectsLoading,
  } = useSubjectStore();
  const { semester, fetchSemesterById } = useSemesterStore();

  // Enhanced state management
  const [error, setError] = useState(null);
  const [isRetrying, setIsRetrying] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("grid"); // grid or list
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  const [accessibleSemesters, setAccessibleSemesters] = useState([]);
  const [selectedSemesterId, setSelectedSemesterId] = useState(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [currentSemesterData, setCurrentSemesterData] = useState(null);

  console.log("Enrollment Status: ",enrollmentStatus)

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

      try {
        setError(null);
        if (isRetry) setIsRetrying(true);

        // Add timeout wrapper for fetch operations
        const timeoutPromise = (promise, ms = 10000) => {
          const timeout = new Promise((_, reject) =>
            setTimeout(() => reject(new Error("Request timeout")), ms)
          );
          return Promise.race([promise, timeout]);
        };

        // Fetch enrollment status with timeout
        const enrollment = await timeoutPromise(fetchEnrollmentStatus());

        // Enhanced enrollment validation
        if (!enrollment) {
          throw new Error("Unable to fetch enrollment information");
        }

        if (!enrollment.enrolled) {
          toast.error("You are not enrolled in any course");
          navigate("/");
          return;
        }

        if (enrollment.status !== 2) {
          toast.error("Your enrollment is pending approval");
          navigate("/");
          return;
        }

        if (!enrollment.currentSemesterId) {
          throw new Error("No active semester found");
        }

        // Fetch semester and subjects in parallel with error handling
        const [semesterResult, subjectsResult] = await Promise.allSettled([
          timeoutPromise(fetchSemesterById(enrollment.currentSemesterId)),
          timeoutPromise(fetchSubjects(enrollment.currentSemesterId)),
        ]);

        // Handle individual promise failures
        if (semesterResult.status === "rejected") {
          console.warn(
            "Failed to load semester details:",
            semesterResult.reason
          );
          toast.error("Could not load semester information");
        }

        if (subjectsResult.status === "rejected") {
          console.warn("Failed to load subjects:", subjectsResult.reason);
          toast.error("Could not load subjects");
        }

        if (isRetry) {
          toast.success("Dashboard refreshed successfully");
        }
      } catch (error) {
        console.error("Dashboard loading error:", error);

        // Categorize errors for better handling
        let errorType = "unknown";
        let errorMessage = "Failed to load dashboard";

        if (error.message === "Request timeout") {
          errorType = "timeout";
          errorMessage = "Request timed out. Please check your connection.";
        } else if (!isOnline || error.message.includes("fetch")) {
          errorType = "network";
          errorMessage = "Network error. Please check your connection.";
        } else if (error.message.includes("enrollment")) {
          errorType = "enrollment";
          errorMessage = error.message;
        }

        setError({
          type: errorType,
          message: errorMessage,
          originalError: error,
        });
        toast.error(errorMessage);
      } finally {
        if (isRetry) setIsRetrying(false);
      }
    },
    [
      user,
      fetchEnrollmentStatus,
      fetchSubjects,
      fetchSemesterById,
      navigate,
      isOnline,
    ]
  );

  // Initial data load
  useEffect(() => {
    loadData();
  }, [loadData]);

  // Load accessible semesters
  const loadAccessibleSemesters = useCallback(async () => {
    if (!user?.user_id || !enrollmentStatus?.enrolled) return;

    try {
      const { getAccessibleSemesters } = useSemesterStore.getState();
      const accessibleData = await getAccessibleSemesters(user.user_id);

      if (accessibleData?.accessible_semesters) {
        setAccessibleSemesters(accessibleData.accessible_semesters);
        setCurrentSemesterData({
          current_semester: accessibleData.student_info.current_semester,
          course_name: accessibleData.student_info.course_name,
          currentSemesterNumber: accessibleData.student_info.current_semester_number,
        });
      }
    } catch (error) {
      console.error("Failed to load accessible semesters:", error);
    }
  }, [user?.user_id, enrollmentStatus?.enrolled]);

  // Load accessible semesters when enrollment is confirmed
  useEffect(() => {
    if (enrollmentStatus?.enrolled && enrollmentStatus?.status === 2) {
      loadAccessibleSemesters();
    }
  }, [enrollmentStatus, loadAccessibleSemesters]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isDropdownOpen && !event.target.closest(".relative")) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isDropdownOpen]);

  // Handle semester selection
  const handleSemesterChange = async (semesterId) => {
    if (!semesterId) return;

    try {
      setSelectedSemesterId(semesterId);
      setIsDropdownOpen(false);

      // Fetch subjects for selected semester
      await fetchSubjects(semesterId);

      // Fetch semester details
      await fetchSemesterById(semesterId);

      toast.success("Switched to selected semester");
    } catch (error) {
      console.error("Failed to switch semester:", error);
      toast.error("Failed to switch semester");
    }
  };

  // Return to current semester
  const returnToCurrentSemester = async () => {
    if (!enrollmentStatus?.currentSemesterId) return;

    try {
      setSelectedSemesterId(null);
      await fetchSubjects(enrollmentStatus.currentSemesterId);
      await fetchSemesterById(enrollmentStatus.currentSemesterId);
      toast.success("Returned to current semester");
    } catch (error) {
      console.error("Failed to return to current semester:", error);
      toast.error("Failed to return to current semester");
    }
  };

  // Retry function
  const handleRetry = () => {
    loadData(true);
  };

  // Subject filtering
  const filteredSubjects =
    subjects?.filter(
      (subject) =>
        subject.subject_name
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        subject.subject_code?.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

  // Handle subject navigation with error boundary
  const handleSubjectClick = (subject) => {
    try {
      if (!subject?.subject_id) {
        toast.error("Invalid subject selected");
        return;
      }
      navigate(`/subjects/${subject.subject_id}`);
    } catch (error) {
      toast.error("Failed to navigate to subject");
      console.error("Navigation error:", error);
    }
  };

  // Loading state with skeleton
  if (enrollmentLoading || subjectsLoading) {
    return (
      <div className="min-h-screen bg-emerald-50 text-gray-900 p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header skeleton */}
          <div className="mb-8 bg-gradient-to-r from-white to-blue-50 rounded-xl p-6 border border-gray-200 shadow-sm">
            <div className="h-8 bg-gray-200 rounded mb-2 animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 animate-pulse"></div>
          </div>

          {/* Search skeleton */}
          <div className="mb-6">
            <div className="h-6 bg-gray-200 rounded mb-4 w-32 animate-pulse"></div>
            <div className="h-10 bg-gray-200 rounded animate-pulse"></div>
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
        <div className="text-center bg-white border border-gray-200 rounded-xl p-8 max-w-md shadow-lg">
          <div className="flex justify-center mb-4">
            {error.type === "network" ? (
              <Wifi className="h-12 w-12 text-red-500" />
            ) : (
              <AlertCircle className="h-12 w-12 text-red-500" />
            )}
          </div>
          <h2 className="text-xl font-semibold text-red-600 mb-2">
            {error.type === "network" ? "Connection Problem" : "Loading Failed"}
          </h2>
          <p className="text-gray-600 mb-4">{error.message}</p>
          <div className="space-y-2">
            <button
              onClick={handleRetry}
              disabled={isRetrying}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-gray-800 px-4 py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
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
              className="w-full bg-gray-500 hover:bg-gray-100 text-gray-800 px-4 py-2 rounded-lg transition-colors"
            >
              Go Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  console.log("Selected Semester: ",currentSemesterData)

  return (
    <div className="min-h-screen bg-emerald-50 text-gray-900 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        

        {/* Enhanced header with semester selector */}
        <div className="mb-8 bg-gradient-to-r from-white to-blue-50 rounded-xl p-6 border border-gray-200 shadow-sm relative">
          {!isOnline && (
            <div className="absolute top-2 right-2 bg-red-100 border border-red-300 rounded-full px-3 py-1 text-xs text-red-600">
              Offline
            </div>
          )}
          <div className="flex justify-between items-start mb-2">
            <h1 className="text-3xl font-bold text-blue-600">
              Course Dashboard
            </h1>
            <button
              onClick={handleRetry}
              disabled={isRetrying}
              className="text-gray-500 hover:text-blue-600 transition-colors p-2 rounded-lg hover:bg-gray-100"
              title="Refresh dashboard"
            >
              <RefreshCw
                className={`h-5 w-5 ${isRetrying ? "animate-spin" : ""}`}
              />
            </button>
          </div>

          {/* Semester Info and Selector */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              {semester && (
                <span className="text-xl text-gray-700 block mb-2">
                  {semester.semester_name}
                  {selectedSemesterId &&
                    selectedSemesterId !==
                      enrollmentStatus?.currentSemesterId && (
                      <span className="ml-2 bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-sm">
                        Viewing Previous
                      </span>
                    )}
                </span>
              )}
              <p className="text-gray-600">
                {currentSemesterData
                  ? `Current: Semester ${currentSemesterData.currentSemesterNumber} • ${currentSemesterData.course_name}`
                  : "Explore your enrolled subjects and course materials."}
              </p>
            </div>

            {/* Semester Dropdown */}
            {accessibleSemesters.length > 1 && (
              <div className="relative">
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 px-4 py-2 rounded-lg transition-colors flex items-center gap-2 shadow-sm"
                >
                  <Filter className="h-4 w-4" />
                  Switch Semester
                  <svg
                    className={`h-4 w-4 transition-transform ${
                      isDropdownOpen ? "rotate-180" : ""
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>

                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                    <div className="py-1">
                      {selectedSemesterId &&
                        selectedSemesterId !==
                          enrollmentStatus?.currentSemesterId && (
                          <button
                            onClick={returnToCurrentSemester}
                            className="w-full text-left px-4 py-2 text-blue-600 hover:bg-gray-50 transition-colors border-b border-gray-200"
                          >
                            ← Return to Current Semester
                          </button>
                        )}
                      {accessibleSemesters.map((sem) => (
                        <button
                          key={sem.semester_id}
                          onClick={() => handleSemesterChange(sem.semester_id)}
                          className={`w-full text-left px-4 py-2 hover:bg-gray-50 transition-colors ${
                            (selectedSemesterId ||
                              enrollmentStatus?.currentSemesterId) ===
                            sem.semester_id
                              ? "bg-blue-50 text-blue-600"
                              : "text-gray-700"
                          }`}
                        >
                          {sem.semester_name}
                          {sem.semester_id ===
                            enrollmentStatus?.currentSemesterId && (
                            <span className="ml-2 text-xs text-blue-600">
                              (Current)
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        {/* Enhanced search and controls */}
        <div className="mb-6 space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <h2 className="text-xl font-semibold text-blue-600">
              Your Subjects ({filteredSubjects.length})
            </h2>

            {subjects.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`p-2 rounded-lg transition-colors ${
                    viewMode === "grid"
                      ? "bg-blue-600 text-gray-800"
                      : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-300"
                  }`}
                  title="Grid view"
                >
                  <Grid3X3 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`p-2 rounded-lg transition-colors ${
                    viewMode === "list"
                      ? "bg-blue-600 text-gray-800"
                      : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-300"
                  }`}
                  title="List view"
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          {subjects.length > 3 && (
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 h-4 w-4" />
              <input
                type="text"
                placeholder="Search subjects..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-lg pl-10 pr-4 py-2 text-gray-900 placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>
          )}
        </div>

        {/* Enhanced subjects display */}
        {filteredSubjects.length > 0 ? (
          <div
            className={`${
              viewMode === "grid"
                ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                : "space-y-4"
            }`}
          >
            {filteredSubjects.map((subject) => (
              <SubjectCard
                key={subject.subject_id}
                subject={subject}
                onClick={() => handleSubjectClick(subject)}
                viewMode={viewMode}
                enrollmentStatus={enrollmentStatus}
                showExploreButton={true}
              />
            ))}
          </div>
        ) : subjects.length > 0 ? (
          // No search results
          <div className="text-center py-16 bg-white rounded-xl p-8 border border-gray-200 shadow-sm">
            <Search size={48} className="text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              No subjects found
            </h3>
            <p className="text-gray-500 mb-4">
              No subjects match your search &quot;{searchTerm}&quot;
            </p>
            <button
              onClick={() => setSearchTerm("")}
              className="bg-blue-600 hover:bg-blue-700 text-gray-800 px-4 py-2 rounded-lg transition-colors"
            >
              Clear search
            </button>
          </div>
        ) : (
          // No subjects at all
          <div className="text-center py-16 bg-white rounded-xl p-8 border border-gray-200 shadow-sm">
            <BookOpenText size={48} className="text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              No Subjects Available
            </h3>
            <p className="text-gray-500 mb-4">
              No subjects found for this semester. Please contact the
              administration.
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

export default DashboardPage;