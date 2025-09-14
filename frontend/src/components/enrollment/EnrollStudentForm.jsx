import { useState, useEffect } from "react";
import { useEnrollmentStore } from "../../stores/useEnrolledStore.js";
import { motion, AnimatePresence } from "framer-motion";
import { PlusCircle, Search, User, BookOpen, Calendar } from "lucide-react";
import useUserStore from "../../stores/useUserStore.js";
import { useCourseStore } from "../../stores/useCourseStore.js";
import { toast } from "react-hot-toast";
import CourseSelector from "../courses/CourseSelector.jsx";
import SemesterSelector from "../semester/SemesterSelector.jsx";
import { useSemesterStore } from "../../stores/useSemesterStore.js";

const EnrollStudentForm = () => {
  const { enrollStudent, loading } = useEnrollmentStore();
  const {
    students,
    getAllStudents,
    getStudentByEmail,
    getStudentById,
    getStudentByUsername,
  } = useUserStore();
  const { courses, fetchAllCourses } = useCourseStore();
  const { fetchSemesters } = useSemesterStore();

  // Step management
  const [currentStep, setCurrentStep] = useState(1);

  // Form data
  const [formData, setFormData] = useState({
    studentId: "",
    courseId: "",
    current_semester: "",
    enrollmentDate: new Date().toISOString().split("T")[0],
  });

  // Student search
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isSearching, setIsSearching] = useState(false);

  // Course and semester data
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [availableSemesters, setAvailableSemesters] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        await Promise.all([getAllStudents(), fetchAllCourses()]);
      } catch (error) {
        toast.error("Failed to load data");
      }
    };
    loadData();
  }, [getAllStudents, fetchAllCourses]);

  // Debounce hook
  const useDebounce = (value, delay) => {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
      const handler = setTimeout(() => {
        setDebouncedValue(value);
      }, delay);

      return () => clearTimeout(handler);
    }, [value, delay]);

    return debouncedValue;
  };

  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  // Search students
  useEffect(() => {
    const searchStudents = async () => {
      if (!debouncedSearchQuery.trim()) {
        setSearchResults([]);
        return;
      }

      setIsSearching(true);
      try {
        let results = [];

        // Search by full name in the students array
        const nameResults = students.filter((student) =>
          student.full_name
            ?.toLowerCase()
            .includes(debouncedSearchQuery.toLowerCase())
        );
        results = [...results, ...nameResults];

        // Try to search by email, ID, or username using the store methods
        try {
          // Check if it's an email
          if (debouncedSearchQuery.includes("@")) {
            const emailResult = await getStudentByEmail(debouncedSearchQuery);
            if (
              emailResult &&
              !results.find((r) => r.user_id === emailResult.user_id)
            ) {
              results.push(emailResult);
            }
          }

          // Check if it's a number (ID)
          if (!isNaN(debouncedSearchQuery)) {
            const idResult = await getStudentById(debouncedSearchQuery);
            if (
              idResult &&
              !results.find((r) => r.user_id === idResult.user_id)
            ) {
              results.push(idResult);
            }
          }

          // Try as username
          const usernameResult = await getStudentByUsername(
            debouncedSearchQuery
          );
          if (
            usernameResult &&
            !results.find((r) => r.user_id === usernameResult.user_id)
          ) {
            results.push(usernameResult);
          }
        } catch (error) {
          // If individual searches fail, just use the name results
          console.log("Some search methods failed, using available results");
        }

        setSearchResults(results);
      } catch (error) {
        toast.error("Error searching students");
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    };

    searchStudents();
  }, [
    debouncedSearchQuery,
    students,
    getStudentByEmail,
    getStudentById,
    getStudentByUsername,
  ]);

  // Handle student selection
  const handleStudentSelect = (student) => {
    setSelectedStudent(student);
    setFormData((prev) => ({ ...prev, studentId: student.user_id }));
    setSearchQuery(student.full_name);
    setSearchResults([]);
    setCurrentStep(2);
  };

  // Handle course selection
  const handleCourseSelect = async (courseId) => {
    const numericCourseId = Number(courseId);
    const course = courses.find(
      (c) => c.course_id === numericCourseId || c._id === courseId
    );

    setSelectedCourse(course);
    setFormData((prev) => ({ ...prev, courseId: numericCourseId }));

    // Fetch semesters and use the returned value directly
    const fetchedSemesters = await fetchSemesters(numericCourseId);
    setAvailableSemesters(fetchedSemesters || []);
    setCurrentStep(3);
  };


  // Handle semester selection
  const handleSemesterSelect = (semesterId) => {
    setFormData((prev) => ({ ...prev, current_semester: semesterId }));
    setCurrentStep(4);
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await enrollStudent(formData);
      toast.success("Student enrolled successfully!");

      // Reset form
      setCurrentStep(1);
      setSelectedStudent(null);
      setSelectedCourse(null);
      setSearchQuery("");
      setFormData({
        studentId: "",
        courseId: "",
        current_semester: "",
        enrollmentDate: new Date().toISOString().split("T")[0],
      });
    } catch (error) {
      toast.error("Failed to enroll student");
    }
  };

  // Reset to previous step
  const goToPreviousStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      if (currentStep === 2) {
        setSelectedStudent(null);
        setSearchQuery("");
        setFormData((prev) => ({ ...prev, studentId: "" }));
      } else if (currentStep === 3) {
        setSelectedCourse(null);
        setFormData((prev) => ({ ...prev, courseId: "" }));
      } else if (currentStep === 4) {
        setFormData((prev) => ({ ...prev, semester: "" }));
      }
    }
  };

  const stepIndicators = [
    { step: 1, label: "Search Student", icon: Search },
    { step: 2, label: "Select Course", icon: BookOpen },
    { step: 3, label: "Choose Semester", icon: Calendar },
    { step: 4, label: "Confirm Enrollment", icon: PlusCircle },
  ];

  

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="bg-white rounded-lg border border-gray-200 shadow-lg p-6 max-w-3xl mx-auto"
    >
      <h2 className="text-2xl font-bold mb-6 text-blue-400 flex items-center">
        <PlusCircle className="mr-2" size={24} />
        Admin Enrollment Form
      </h2>

      {/* Step Indicator */}
      <div className="flex justify-between mb-8">
        {stepIndicators.map(({ step, label, icon: Icon }) => (
          <div key={step} className="flex flex-col items-center">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center ${
                currentStep >= step
                  ? "bg-blue-500 text-white"
                  : "bg-gray-200 text-gray-500"
              }`}
            >
              <Icon size={20} />
            </div>
            <span
              className={`text-sm mt-2 ${
                currentStep >= step ? "text-blue-500" : "text-gray-500"
              }`}
            >
              {label}
            </span>
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* Step 1: Search Student */}
        {currentStep === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="space-y-4"
          >
            <div className="space-y-2">
              <label className="block text-gray-700 font-medium">
                <User className="inline mr-2" size={16} />
                Search Student
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search by name, email, ID, or username..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 pl-10"
                />
                <Search
                  className="absolute left-3 top-3.5 text-gray-400"
                  size={16}
                />
                {isSearching && (
                  <div className="absolute right-3 top-3.5">
                    <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-blue-500"></div>
                  </div>
                )}
              </div>
            </div>

            {/* Search Results */}
            {searchResults.length > 0 && (
              <div className="border border-gray-200 rounded-md max-h-60 overflow-y-auto">
                {searchResults.map((student) => (
                  <div
                    key={student.user_id}
                    onClick={() => handleStudentSelect(student)}
                    className="p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                  >
                    <div className="font-medium">{student.full_name}</div>
                    <div className="text-sm text-gray-500">
                      ID: {student.user_id} | Email: {student.email}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {searchQuery && searchResults.length === 0 && !isSearching && (
              <div className="text-center py-4 text-gray-500">
                No students found matching your search.
              </div>
            )}
          </motion.div>
        )}

        {/* Step 2: Select Course */}
        {currentStep === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="space-y-4"
          >
            <div className="bg-green-50 p-3 rounded-md mb-4">
              <div className="font-medium text-green-800">
                Selected Student:
              </div>
              <div className="text-green-600">
                {selectedStudent?.full_name} (ID: {selectedStudent?.user_id})
              </div>
            </div>

            <CourseSelector
              onCourseSelect={handleCourseSelect}
              selectedCourse={formData.courseId}
            />

            <button
              onClick={goToPreviousStep}
              className="mt-4 px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
            >
              ← Back to Student Search
            </button>
          </motion.div>
        )}

        {/* Step 3: Select Semester */}
        {currentStep === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="space-y-4"
          >
            <div className="bg-green-50 p-3 rounded-md mb-4">
              <div className="font-medium text-green-800">Selected:</div>
              <div className="text-green-600">
                Student: {selectedStudent?.full_name}
                <br />
                Course: {selectedCourse?.course_name} (
                {selectedCourse?.course_code})
              </div>
            </div>

            <SemesterSelector
              onSemesterSelect={handleSemesterSelect}
              selectedSemester={formData.semester}
              semesters={availableSemesters}
            />

            <button
              onClick={goToPreviousStep}
              className="mt-4 px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
            >
              ← Back to Course Selection
            </button>
          </motion.div>
        )}

        {/* Step 4: Confirm Enrollment */}
        {currentStep === 4 && (
          <motion.div
            key="step4"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="space-y-4"
          >
            <div className="bg-blue-50 p-4 rounded-md mb-4">
              <div className="font-medium text-blue-800 mb-2">
                Enrollment Summary:
              </div>
              <div className="text-blue-600 space-y-1">
                <div>
                  <strong>Student:</strong> {selectedStudent?.full_name} (ID:{" "}
                  {selectedStudent?.user_id})
                </div>
                <div>
                  <strong>Course:</strong> {selectedCourse?.course_name} (
                  {selectedCourse?.course_code})
                </div>
                <div>
                  <strong>Semester:</strong> {formData.current_semester}
                </div>
                <div>
                  <strong>Enrollment Date:</strong> {formData.enrollmentDate}
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="block text-gray-700">Enrollment Date</label>
                <input
                  type="date"
                  name="enrollmentDate"
                  value={formData.enrollmentDate}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      enrollmentDate: e.target.value,
                    }))
                  }
                  required
                  className="w-full bg-white text-gray-800 p-3 rounded-md border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={goToPreviousStep}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  ← Back to Semester Selection
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-md transition-colors duration-200 disabled:opacity-50"
                >
                  {loading ? "Enrolling..." : "Confirm Enrollment"}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default EnrollStudentForm;
