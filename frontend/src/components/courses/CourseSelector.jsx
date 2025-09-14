import  { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useCourseStore } from "../../stores/useCourseStore.js"

const CourseSelector = ({ onCourseSelect, selectedCourse }) => {
  const { courses, fetchAllCourses } = useCourseStore();
  const [loading, setLoading] = useState(false);
  const [course, setCourses] = useState([]);

  useEffect(() => {
    fetchAllCourses();
  }, [fetchAllCourses]);



  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setCourses(courses);
      setLoading(false);
    }, 500);
  }, [courses]);

  return (
    <motion.div 
      className="flex flex-col items-center"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <label className="block text-gray-700 mb-3 text-lg font-medium">
        Select Course
      </label>
      <div className="relative">
        <select
          className="bg-white/80 backdrop-blur-sm text-gray-800 p-4 rounded-2xl w-80 border border-gray-300 
                     focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all duration-300
                     appearance-none cursor-pointer hover:bg-emerald-50"
          value={selectedCourse || ""}
          onChange={(e) => onCourseSelect(e.target.value)}
          disabled={loading}
        >
          <option value="" className="bg-white">
            {loading ? "Loading courses..." : "Choose a course..."}
          </option>
          {courses.map((course) => (
            <option key={course.course_id} value={course.course_id} className="bg-white">
              {course.course_name}
            </option>
          ))}
        </select>
        <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
          <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
        {loading && (
          <div className="absolute inset-y-0 right-8 flex items-center">
            <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-emerald-500"></div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default CourseSelector;
