import { Users, BookOpen, PlusCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAssignmentStore } from "../../stores/useAssignmentStore.js";
import { useSubjectStore } from "../../stores/useSubjectStore.js";
import { useUserStore } from "../../stores/useUserStore.js";
import ViewAssignmentsTab from "../../components/assignment/ViewAssignmentsTab.jsx";
import TeacherAssignmentsTab from "../../components/assignment/TeacherAssignmentsTab.jsx";
import SubjectTeachersTab from "../../components/assignment/SubjectTeachersTab.jsx";
import AssignSubjectsTab from "../../components/assignment/AssignSubjectsTab.jsx";
import BulkAssignmentTab from "../../components/assignment/BulkAssignmentTab.jsx";
import { useCourseStore } from "../../stores/useCourseStore.js";
import { useSemesterStore } from "../../stores/useSemesterStore.js";

const tabs = [
  {
    id: "all-assignments",
    label: "All Assignments",
    icon: BookOpen,
    color: "from-blue-500 to-cyan-500",
  },
  {
    id: "teacher-assignments",
    label: "Teacher Assignments",
    icon: Users,
    color: "from-emerald-500 to-teal-500",
  },
  {
    id: "subject-teachers",
    label: "Subject Teachers",
    icon: Users,
    color: "from-cyan-500 to-blue-500",
  },
  {
    id: "assign-subjects",
    label: "Assign Subjects",
    icon: PlusCircle,
    color: "from-purple-500 to-pink-500",
  },
  {
    id: "bulk-assignment",
    label: "Bulk Assignment",
    icon: PlusCircle,
    color: "from-orange-500 to-red-500",
  },
];

const AssignmentPage = () => {
  const [activeTab, setActiveTab] = useState("all-assignments");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTeacherFilter, setSelectedTeacherFilter] = useState("");
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedTeacher, setSelectedTeacher] = useState("");
  const [selectedSubjects, setSelectedSubjects] = useState([]);
  const [bulkAssignments, setBulkAssignments] = useState([]);
  const [selectedTeacherView, setSelectedTeacherView] = useState("");
  const [selectedSubjectView, setSelectedSubjectView] = useState("");

  const {
    assignments,
    pagination,
    loading,
    fetchAllAssignments,
    assignSubjectsToTeacher,
    bulkAssignTeachersToSubjects,
    removeSubjectFromTeacher,
    clearAssignmentData,
  } = useAssignmentStore();

  const { subjects, fetchAllSubjects,fetchSubjects } = useSubjectStore();
const { teachers = [], getAllTeachers } = useUserStore();

const { fetchSemesters } = useSemesterStore(); // or from semester store
// const { fetchSubjectsByCourseAndSemester } = useSubjectStore();

  const [selectedCourse, setSelectedCourse] = useState("");
const [selectedSemester, setSelectedSemester] = useState("");
const [semesters, setSemesters] = useState([]);


const handleCourseSelect = async (courseId) => {
  setSelectedCourse(courseId);
  setSelectedSemester(""); // Reset semester
  setSelectedSubjects([]); // Reset subjects
  
  if (courseId) {
    // Fetch semesters for the selected course
    const fetchedSemesters = await fetchSemesters(courseId);
    setSemesters(fetchedSemesters || []);
  } else {
    setSemesters([]);
  }
};

const handleSemesterSelect = async (semesterId) => {
  setSelectedSemester(semesterId);
  setSelectedSubjects([]); // Reset subjects
  
  if (selectedCourse && semesterId) {
    // Fetch subjects for the selected course and semester
    await fetchSubjects(semesterId, );
  }
};

  useEffect(() => {
    fetchAllSubjects();
    getAllTeachers();
    fetchAllAssignments(1, 8);

    return () => {
      clearAssignmentData();
    };
  }, [
    fetchAllSubjects,
    getAllTeachers,
    fetchAllAssignments,
    clearAssignmentData,
  ]);

  useEffect(() => {
    const filters = {};
    if (selectedTeacherFilter) filters.teacher_id = selectedTeacherFilter;
    if (selectedSubjectFilter) filters.subject_id = selectedSubjectFilter;
    if (searchTerm) filters.search = searchTerm;

    fetchAllAssignments(currentPage, 8, filters);
  }, [
    currentPage,
    selectedTeacherFilter,
    selectedSubjectFilter,
    searchTerm,
    fetchAllAssignments,
  ]);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    if (tabId === "all-assignments") {
      fetchAllAssignments(1, 8);
      setCurrentPage(1);
    }
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleAssignSubjects = async () => {
    console.log("Assigning subjects:", selectedTeacher, selectedSubjects);
    if (selectedTeacher && selectedSubjects.length > 0) {
      const result = await assignSubjectsToTeacher(
        selectedTeacher,
        selectedSubjects
      );
      if (result) {
        setSelectedTeacher("");
        setSelectedSubjects([]);
        if (activeTab === "view-assignments") {
          fetchAllAssignments(currentPage, 8);
        }
      }
    }
  };

  const handleBulkAssignment = async () => {
    if (bulkAssignments.length > 0) {
      const result = await bulkAssignTeachersToSubjects(bulkAssignments);
      if (result) {
        setBulkAssignments([]);
        if (activeTab === "view-assignments") {
          fetchAllAssignments(currentPage, 8);
        }
      }
    }
  };

  const handleRemoveAssignment = async (teacherId, subjectId) => {
    const result = await removeSubjectFromTeacher(teacherId, subjectId);
    if (result) {
      fetchAllAssignments(currentPage, 8);
    }
  };

  const addBulkAssignment = () => {
    setBulkAssignments([
      ...bulkAssignments,
      { teacher_id: "", subject_id: "" },
    ]);
  };

  const updateBulkAssignment = (index, field, value) => {
    const updated = bulkAssignments.map((assignment, i) =>
      i === index ? { ...assignment, [field]: value } : assignment
    );
    setBulkAssignments(updated);
  };

  const removeBulkAssignment = (index) => {
    setBulkAssignments(bulkAssignments.filter((_, i) => i !== index));
  };

  const getTeacherName = (teacherId) => {
    const teacher = teachers.find((t) => t.user_id === teacherId);
    return teacher ? teacher.full_name : "Unknown Teacher";
  };

  const getSubjectName = (subjectId) => {
    const subject = subjects.find((s) => s.subject_id === subjectId);
    return subject ? subject.subject_name : "Unknown Subject";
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
            Assignment Management Dashboard
          </h1>
          <p className="text-gray-600 text-lg mb-6">
            Manage teacher-subject assignments, track allocations, and bulk
            assign subjects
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
            {activeTab === "all-assignments" && (
              <ViewAssignmentsTab
                assignments={assignments}
                pagination={pagination}
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                selectedTeacherFilter={selectedTeacherFilter}
                setSelectedTeacherFilter={setSelectedTeacherFilter}
                selectedSubjectFilter={selectedSubjectFilter}
                setSelectedSubjectFilter={setSelectedSubjectFilter}
                currentPage={currentPage}
                handlePageChange={handlePageChange}
                teachers={teachers}
                subjects={subjects}
                getTeacherName={getTeacherName}
                getSubjectName={getSubjectName}
                handleRemoveAssignment={handleRemoveAssignment}
                loading={loading}
              />
            )}

            {activeTab === "teacher-assignments" && (
              <TeacherAssignmentsTab
                selectedTeacher={selectedTeacherView}
                setSelectedTeacher={setSelectedTeacherView}
                teachers={teachers}
                subjects={subjects}
                getTeacherName={getTeacherName}
                getSubjectName={getSubjectName}
                handleRemoveAssignment={handleRemoveAssignment}
                loading={loading}
              />
            )}

            {activeTab === "subject-teachers" && (
              <SubjectTeachersTab
                selectedSubject={selectedSubjectView}
                setSelectedSubject={setSelectedSubjectView}
                subjects={subjects}
                teachers={teachers}
                getTeacherName={getTeacherName}
                getSubjectName={getSubjectName}
                loading={loading}
              />
            )}

            {activeTab === "assign-subjects" && (
              <AssignSubjectsTab
                selectedTeacher={selectedTeacher}
                setSelectedTeacher={setSelectedTeacher}
                selectedSubjects={selectedSubjects}
                setSelectedSubjects={setSelectedSubjects}
                teachers={teachers}
                subjects={subjects}
                handleAssignSubjects={handleAssignSubjects}
                loading={loading}
                selectedCourse={selectedCourse}
                setSelectedCourse={setSelectedCourse}
                selectedSemester={selectedSemester}
                setSelectedSemester={setSelectedSemester}
                semesters={semesters}
                onCourseSelect={handleCourseSelect}
                onSemesterSelect={handleSemesterSelect}
              />
            )}

            {activeTab === "bulk-assignment" && (
              <BulkAssignmentTab
                bulkAssignments={bulkAssignments}
                addBulkAssignment={addBulkAssignment}
                updateBulkAssignment={updateBulkAssignment}
                removeBulkAssignment={removeBulkAssignment}
                teachers={teachers}
                subjects={subjects}
                handleBulkAssignment={handleBulkAssignment}
                loading={loading}
              />
            )}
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
              <p className="text-gray-800 font-medium">
                Loading assignment data...
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AssignmentPage;
