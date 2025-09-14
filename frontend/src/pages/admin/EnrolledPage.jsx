import { Users, Clock, School, BarChart, PlusCircle, Search} from "lucide-react";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useEnrollmentStore } from "../../stores/useEnrolledStore.js";
import { useLocation } from "react-router-dom";
import PendingEnrollmentsList from "../../components/enrollment/PendingEnrollmentsList.jsx";
import CourseEnrollmentsList from "../../components/enrollment/CourseEnrollmentsList.jsx";
import SemesterDistributionChart from "../../components/semester/SemesterDistributionChart.jsx";
// import StudentSelfEnrollForm from "../../components/StudentSelfEnrollForm.jsx";
import CourseSelector from "../../components/courses/CourseSelector.jsx";
import SemesterSelector from "../../components/semester/SemesterSelector.jsx";
import EnrollStudentForm from "../../components/enrollment/EnrollStudentForm.jsx";
import SemesterStudentsList from "../../components/semester/SemesterStudentsList.jsx";
import  { useSemesterStore } from "../../stores/useSemesterStore.js";
import AdminEnrollmentSearchTab from '../../components/enrollment/AdminEnrollmentSearchTab.jsx';

const tabs = [
  { id: "pending-enrollments", label: "Pending Enrollments", icon: Clock, color: "from-orange-500 to-red-500" },
  { id: "course-enrollments", label: "Course Enrollments", icon: Users, color: "from-blue-500 to-cyan-500" },
  { id: "semester-distribution", label: "Semester Distribution", icon: BarChart, color: "from-purple-500 to-pink-500" },
  { id: "semester-students", label: "Semester Students", icon: School, color: "from-indigo-500 to-blue-500" },
  { id: "enroll-student", label: "Enroll Student", icon: PlusCircle, color: "from-emerald-500 to-teal-500" },
  { id: "search-enrollment", label: "Search Enrollment", icon: Search, color: "from-gray-500 to-blue-400" },
];

const EnrolledPage = () => {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState("pending-enrollments");
  const [selectedCourseId, setSelectedCourseId] = useState(null);
  const [selectedSemester, setSelectedSemester] = useState(1); // This should always be a number
  const [semesters, setSemesters] = useState([]);
  
  const { 
    fetchPendingEnrollments, 
    fetchCourseEnrollments, 
    fetchSemesterDistribution,
    fetchStudentsBySemester,
    clearEnrollmentData,
    loading,
  } = useEnrollmentStore();
  const { fetchSemesters } = useSemesterStore();


  useEffect(() => {
    if (location.state?.activeTab) {
      setActiveTab(location.state.activeTab);
    }
    
    if (location.state?.courseId) {
      setSelectedCourseId(location.state.courseId);
    }
  }, [location.state]);

  useEffect(() => {
    // Load initial data based on active tab
    loadTabData(activeTab);
    
    return () => {
      // Clean up when component unmounts
      clearEnrollmentData();
    };
  }, []);

  const loadTabData = (tabId) => {
    switch (tabId) {
      case "pending-enrollments":
        fetchPendingEnrollments();
        break;
      case "course-enrollments":
        if (selectedCourseId) {
          fetchCourseEnrollments(selectedCourseId);
        }
        break;
      case "semester-distribution":
        if (selectedCourseId) {
          fetchSemesterDistribution(selectedCourseId);
        }
        break;
      case "semester-students":
        if (selectedCourseId) {
          fetchStudentsBySemester(selectedCourseId, selectedSemester);
        }
        break;
      default:
        break;
    }
  };

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    loadTabData(tabId);
  };

  const handleCourseSelect = async (courseId) => {
    setSelectedCourseId(courseId);

    // Fetch semesters for the selected course
    if (courseId) {
      const fetchedSemesters = await fetchSemesters(courseId);
      setSemesters(fetchedSemesters || []);
      // Reset to first semester number, not the entire object
      const firstSemesterNumber = fetchedSemesters?.[0]?.semester_number || 1;
      setSelectedSemester(firstSemesterNumber);
    } else {
      setSemesters([]);
      setSelectedSemester(1);
    }
    loadTabData(activeTab);
  };

  const handleSemesterSelect = (semesterNumber) => {
    // Ensure we're storing the semester number, not the entire object
    const semester = typeof semesterNumber === 'object' ? semesterNumber.semester_number : semesterNumber;
    setSelectedSemester(semester);
    if (activeTab === "semester-students" && selectedCourseId) {
      fetchStudentsBySemester(selectedCourseId, semester);
    }
  };



  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 relative overflow-auto">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/6 left-1/6 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/3 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-2/3 left-2/3 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl animate-pulse delay-2000" />
        <div className="absolute top-1/2 right-1/6 w-72 h-72 bg-orange-500/5 rounded-full blur-3xl animate-pulse delay-3000" />
      </div>

      <div className="relative z-10 container mx-auto px-6 py-8 mt-5">
        {/* Enhanced Header */}
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-emerald-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
            Enrollment Management Dashboard
          </h1>
          <p className="text-gray-600 text-lg mb-6">
            Manage student enrollments, track progress, and analyze semester distributions
          </p>
          <div className="w-32 h-1 bg-gradient-to-r from-emerald-400 via-blue-400 to-purple-400 mx-auto rounded-full" />
        </motion.div>

        {/* Enhanced Tab Navigation */}
        <motion.div 
          className="flex flex-wrap justify-center mb-12 gap-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          {tabs.map((tab, index) => (
            <motion.button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`group relative flex items-center px-6 py-3 rounded-2xl font-medium transition-all duration-300 ${
                activeTab === tab.id
                  ? `bg-gradient-to-r ${tab.color} text-white shadow-lg shadow-emerald-500/25 scale-105`
                  : "bg-white text-gray-700 hover:bg-gray-50 hover:text-gray-800 border border-gray-200/50 backdrop-blur-sm"
              }`}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + index * 0.05 }}
            >
              {activeTab === tab.id && (
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent rounded-2xl"
                  layoutId="activeTab"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              <tab.icon className="mr-2 h-5 w-5 relative z-10" />
              <span className="relative z-10">{tab.label}</span>
            </motion.button>
          ))}
        </motion.div>

        {/* Enhanced Selectors */}
        <AnimatePresence>
          {(activeTab === "course-enrollments" || 
            activeTab === "semester-distribution" || 
            activeTab === "semester-students") && (
            <motion.div 
              className="mb-8"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <CourseSelector onCourseSelect={handleCourseSelect} selectedCourse={selectedCourseId} />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {activeTab === "semester-students" && (
            <motion.div 
              className="mb-8"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3, delay: 0.1 }}
            >
              <SemesterSelector 
                onSemesterSelect={handleSemesterSelect} 
                selectedSemester={selectedSemester} 
                semesters={semesters}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Enhanced Content Area */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 border border-gray-200/50 shadow-2xl"
          >
            {activeTab === "pending-enrollments" && <PendingEnrollmentsList />}
            {activeTab === "course-enrollments" && selectedCourseId && <CourseEnrollmentsList courseId={selectedCourseId} />}
            {activeTab === "semester-distribution" && selectedCourseId && <SemesterDistributionChart courseId={selectedCourseId} />}
            {activeTab === "semester-students" && selectedCourseId && (
              <SemesterStudentsList courseId={selectedCourseId} semester={selectedSemester} />
            )}
            {/* {activeTab === "self-enroll" && <StudentSelfEnrollForm />} */}
            {activeTab === "enroll-student" && <EnrollStudentForm />}
            {activeTab === "search-enrollment" && <AdminEnrollmentSearchTab />}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Loading Overlay */}
      <AnimatePresence>
        {loading && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div 
              className="bg-white rounded-2xl p-8 flex flex-col items-center space-y-4"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
            >
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
              <p className="text-gray-800 font-medium">Loading enrollment data...</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default EnrolledPage;