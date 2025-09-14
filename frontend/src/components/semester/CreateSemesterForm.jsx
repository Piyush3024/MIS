
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { PlusCircle, Loader } from "lucide-react";
import { useCourseStore } from "../../stores/useCourseStore.js";
import { useSemesterStore } from "../../stores/useSemesterStore.js";
import { useLocation, useNavigate } from "react-router-dom";

const CreateSemesterForm = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const semesterToEdit = location.state?.semester || null;
  const selectedCourse = location.state?.course || null;
  
  const [newSemester, setNewSemester] = useState({
    semester_name: "",
    semester_number: "",
    course_id: selectedCourse?.course_id || ""
  });

  const [coursesList, setCoursesList] = useState([]);
  
  const { createSemester, updateSemester, loading } = useSemesterStore();
  const { courses, fetchAllCourses } = useCourseStore();

  useEffect(() => {
    // Fetch all courses for the dropdown
    fetchAllCourses();
  }, [fetchAllCourses]);

  useEffect(() => {
    // Set courses list from store
    if (courses && courses.length > 0) {
      setCoursesList(courses);
    }
  }, [courses]);

  useEffect(() => {
    // If semester is being edited, populate the form
    if (semesterToEdit) {
      setNewSemester(semesterToEdit);
    }
    
    // If course was selected from CoursesList, set it in the form
    if (selectedCourse && selectedCourse.course_id) {
      setNewSemester(prevState => ({
        ...prevState,
        course_id: selectedCourse.course_id
      }));
    }
  }, [semesterToEdit, selectedCourse]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const semesterData = { ...newSemester };

      if (semesterToEdit) {
        await updateSemester(semesterToEdit.semester_id, semesterData);
        navigate("/secret-dashboard/semesters", { state: { activeTab: "semesters" } });
      } else {
        // Create new semester with the selected course ID
        await createSemester(newSemester.course_id, semesterData);
        navigate("/secret-dashboard/semesters", {
          state: { activeTab: "semesters" },
        });
      }
      
      // Reset form
      setNewSemester({
        semester_name: "",
        semester_number: "",
        course_id: ""
      });
    } catch (error) {
      console.log("error adding/updating a semester", error);
    }
  };

  return (
    <motion.div
      className="bg-white shadow-lg rounded-lg p-8 mb-8 max-w-xl mx-auto"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
    >
      <h2 className="text-2xl font-semibold mb-6 text-blue-300">
        {semesterToEdit ? "Edit Semester" : "Create New Semester"}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 gap-6">
          {/* Course dropdown */}
          <div>
            <label
              htmlFor="course_id"
              className="block text-sm font-semibold text-blue-300 mb-2"
            >
              Select Course *
            </label>
            <select
              id="course_id"
              name="course_id"
              value={newSemester.course_id}
              onChange={(e) =>
                setNewSemester({ ...newSemester, course_id: e.target.value })
              }
              className="w-full bg-emerald-50 border border-gray-300 rounded-lg shadow-sm py-3 px-4 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              required
              disabled={selectedCourse && !semesterToEdit}
            >
              <option value="">Select a Course</option>
              {coursesList.map((course) => (
                <option key={course.course_id} value={course.course_id}>
                  {course.course_name} ({course.course_code})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label
                htmlFor="semester_name"
                className="block text-sm font-semibold text-blue-300 mb-2"
              >
                Semester/Year Name *
              </label>
              <input
                type="text"
                id="semester_name"
                name="semester_name"
                value={newSemester.semester_name}
                onChange={(e) =>
                  setNewSemester({ ...newSemester, semester_name: e.target.value })
                }
                className="w-full bg-emerald-50 border border-gray-300 rounded-lg shadow-sm py-3 px-4 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                placeholder="e.g., First Semester, Year 1"
                required
              />
            </div>

            <div>
              <label
                htmlFor="semester_number"
                className="block text-sm font-semibold text-blue-300 mb-2"
              >
                Semester/Year Number *
              </label>
              <input
                type="text"
                id="semester_number"
                name="semester_number"
                value={newSemester.semester_number}
                onChange={(e) =>
                  setNewSemester({ ...newSemester, semester_number: e.target.value })
                }
                className="w-full bg-emerald-50 border border-gray-300 rounded-lg shadow-sm py-3 px-4 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                placeholder="e.g., 1, 2, 3"
                required
              />
            </div>
          </div>
        </div>

        <div className="flex gap-4 pt-4">
          <button
            type="button"
            onClick={() => navigate('/secret-dashboard/semesters', { state: { activeTab: 'semesters' } })}
            className="flex-1 py-3 px-6 border border-red-400 text-red-400  hover:bg-red-400 hover:text-white focus:outline-none focus:ring-2 focus:ring-gray-500 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 flex justify-center items-center py-3 px-6 border border-transparent rounded-lg text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader className="mr-2 h-5 w-5 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <PlusCircle className="mr-2 h-5 w-5" />
                {semesterToEdit ? "Update Semester" : "Create Semester"}
              </>
            )}
          </button>
        </div>
      </form>
    </motion.div>
  );
};
export default CreateSemesterForm;
