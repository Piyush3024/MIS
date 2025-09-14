
import { useState, useEffect } from "react";
import { useEnrollmentStore } from "../../stores/useEnrolledStore.js";
import { motion, AnimatePresence } from "framer-motion";
import { 
  CheckCircle,  
  AlertCircle, 
  BookOpen, 
  Calendar, 
  MessageSquare,
  Loader2,
  ArrowLeft,
  Send,
  Info
} from "lucide-react";
import { useCourseStore } from "../../stores/useCourseStore.js";
import { useSemesterStore } from "../../stores/useSemesterStore.js";
import { useLocation, useNavigate } from "react-router-dom";

const StudentSelfEnrollForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { selfEnroll, loading, error } = useEnrollmentStore();
  const { fetchSemesters } = useSemesterStore();
  const { courses } = useCourseStore();

  const [formData, setFormData] = useState({
    courseId: "",
    preferredSemester: "",
    comments: ""
  });

  const [semesters, setSemesters] = useState([]);
  const [loadingSemesters, setLoadingSemesters] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);

  // Load initial data and handle pre-selected course
  useEffect(() => {
    const preSelectedCourseId = location.state?.courseId || "";
    if (preSelectedCourseId) {
      setFormData((prev) => ({ ...prev, courseId: preSelectedCourseId }));
      
      // Find and set selected course details
      const course = courses.find(c => c.course_id === preSelectedCourseId);
      setSelectedCourse(course);
      
      loadSemesters(preSelectedCourseId);
    }
  }, [location.state, fetchSemesters, courses]);

  // Load semesters for selected course
  const loadSemesters = async (courseId) => {
    setLoadingSemesters(true);
    try {
      const fetchedSemesters = await fetchSemesters(courseId);
      setSemesters(fetchedSemesters || []);
    } catch (error) {
      console.error("Failed to fetch semesters:", error);
      setErrors(prev => ({ ...prev, semester: "Failed to load semesters" }));
    } finally {
      setLoadingSemesters(false);
    }
  };

  // Validation functions
  const validateField = (name, value) => {
    switch (name) {
      case 'courseId':
        return !value ? 'Please select a course' : '';
      case 'preferredSemester':
        return !value ? 'Please select a semester' : '';
      case 'comments':
        return value.length > 500 ? 'Comments must be less than 500 characters' : '';
      default:
        return '';
    }
  };

  const validateForm = () => {
    const newErrors = {};
    Object.keys(formData).forEach(key => {
      if (key !== 'comments') { // Comments are optional
        const error = validateField(key, formData[key]);
        if (error) newErrors[key] = error;
      }
    });
    return newErrors;
  };

  // Handle input changes with validation
  const handleChange = (e) => {
    const { name, value } = e.target;
    const processedValue = name === "preferredSemester" ? value : value;
    
    setFormData(prev => ({
      ...prev,
      [name]: processedValue
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }

    // Validate field on change if it's been touched
    if (touched[name]) {
      const error = validateField(name, processedValue);
      setErrors(prev => ({ ...prev, [name]: error }));
    }
  };

  // Handle field blur for validation
  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    
    const error = validateField(name, value);
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  // Handle course selection
  const handleCourseChange = async (e) => {
    const selectedCourseId = e.target.value;
    const course = courses.find(c => c.course_id === selectedCourseId);
    
    setSelectedCourse(course);
    setFormData(prev => ({ 
      ...prev, 
      courseId: selectedCourseId, 
      preferredSemester: "" 
    }));

    // Clear semester-related errors
    setErrors(prev => ({ ...prev, semester: '', courseId: '' }));

    if (selectedCourseId) {
      await loadSemesters(selectedCourseId);
    } else {
      setSemesters([]);
      setSelectedCourse(null);
    }
  };


  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Mark all fields as touched
    setTouched({
      courseId: true,
      preferredSemester: true,
      comments: true
    });

    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    setShowConfirmDialog(true);
  };

  // Confirm and submit enrollment
  const confirmSubmit = async () => {
    try {
      const payload = {
        courseId: formData.courseId,
        current_semester: parseInt(formData.preferredSemester),
        comments: formData.comments,
      };

    
      await selfEnroll(payload);
      
      // Reset form on successful submission
      setFormData({
        courseId: "",
        preferredSemester: "",
        comments: "",
      });
      setSemesters([]);
      setSelectedCourse(null);
      navigate("/apply-success");
    } catch (error) {
      console.error("Enrollment error:", error);
      navigate("/apply-fail");
    } finally {
      setShowConfirmDialog(false);
    }
  };

  const handleCancel = () => {
    navigate(-1); // Go back to previous page instead of apply-fail
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white rounded-xl shadow-2xl p-8 max-w-3xl mx-auto my-10"
      >
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-blue-600 flex items-center mb-2">
            <CheckCircle className="mr-3" size={32} />
            Self Enrollment Request
          </h2>
          <p className="text-gray-600">
            Submit your enrollment request for the course and semester of your choice.
          </p>
        </div>

        {/* Error Alert */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-red-900/50 border border-red-500 rounded-lg p-4 mb-6 flex items-center"
            >
              <AlertCircle className="text-red-400 mr-3" size={20} />
              <span className="text-red-200">{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Course Selection */}
          <div className="space-y-3">
            <label className="flex items-center text-gray-700 font-medium">
              <BookOpen className="mr-2" size={18} />
              Course *
            </label>
            <select
              name="courseId"
              value={formData.courseId}
              onChange={handleCourseChange}
              onBlur={handleBlur}
              className={`w-full bg-blue-50 text-gray-800 p-4 rounded-lg border transition-all duration-200 focus:ring-2 focus:ring-blue-5000 focus:border-transparent ${
                errors.courseId ? 'border-red-500' : 'border-gray-300'
              }`}
            >
              <option value="">Select a course...</option>
              {courses.map(course => (
                <option key={course.course_id} value={course.course_id}>
                  {course.course_name}
                </option>
              ))}
            </select>
            {errors.courseId && (
              <p className="text-red-400 text-sm flex items-center">
                <AlertCircle size={14} className="mr-1" />
                {errors.courseId}
              </p>
            )}
            
            {/* Course Details */}
            {selectedCourse && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="bg-white rounded-lg p-4 border border-gray-300"
              >
                <div className="flex items-start">
                  <Info className="text-blue-400 mr-2 mt-1" size={16} />
                  <div>
                    <h4 className="text-blue-400 font-medium">{selectedCourse.course_name}</h4>
                    {selectedCourse.description && (
                      <p className="text-gray-700 text-sm mt-1">{selectedCourse.description}</p>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* Semester Selection */}
          <div className="space-y-3">
            <label className="flex items-center text-gray-700 font-medium">
              <Calendar className="mr-2" size={18} />
              Preferred Semester/Year *
            </label>
            <div className="relative">
              <select
                name="preferredSemester"
                value={formData.preferredSemester}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={!formData.courseId || loadingSemesters}
                className={`w-full bg-blue-50 text-gray-800 p-4 rounded-lg border transition-all duration-200 focus:ring-2 focus:ring-blue-5000 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed ${
                  errors.preferredSemester ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option value="">Select a semester/year...</option>
                {semesters.map((semester) => (
                  <option key={semester.semester_id} value={semester.semester_id}>
                    {semester.semester_name} ({semester.semester_number})
                  </option>
                ))}
              </select>
              {loadingSemesters && (
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <Loader2 className="animate-spin text-blue-400" size={20} />
                </div>
              )}
            </div>
            {loadingSemesters && (
              <p className="text-blue-400 text-sm flex items-center">
                <Loader2 className="animate-spin mr-2" size={14} />
                Loading semesters...
              </p>
            )}
            {errors.preferredSemester && (
              <p className="text-red-400 text-sm flex items-center">
                <AlertCircle size={14} className="mr-1" />
                {errors.preferredSemester}
              </p>
            )}
          </div>

          {/* Comments */}
          <div className="space-y-3">
            <label className="flex items-center text-gray-700 font-medium">
              <MessageSquare className="mr-2" size={18} />
              Additional Comments
              <span className="text-gray-500 text-sm ml-2">(Optional)</span>
            </label>
            <textarea
              name="comments"
              value={formData.comments}
              onChange={handleChange}
              onBlur={handleBlur}
              rows="4"
              maxLength="500"
              placeholder="Any additional information you'd like to provide..."
              className={`w-full bg-blue-50 text-gray-800 p-4 rounded-lg border transition-all duration-200 focus:ring-2 focus:ring-blue-5000 focus:border-transparent resize-none ${
                errors.comments ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            <div className="flex justify-between items-center">
              {errors.comments && (
                <p className="text-red-400 text-sm flex items-center">
                  <AlertCircle size={14} className="mr-1" />
                  {errors.comments}
                </p>
              )}
              <span className="text-gray-500 text-sm ml-auto">
                {formData.comments.length}/500
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between items-center pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={handleCancel}
              className="flex items-center bg-white hover:bg-red-500 text-red-500 hover:text-white border border-red-500 font-medium py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-105"
            >
              <ArrowLeft className="mr-2" size={18} />
              Cancel
            </button>
            
            <button
              type="submit"
              disabled={loading || loadingSemesters}
              className="flex items-center bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-medium py-3 px-8 rounded-lg transition-all duration-200 transform hover:scale-105 disabled:transform-none"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin mr-2" size={18} />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="mr-2" size={18} />
                  Submit Request
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>

      {/* Confirmation Dialog */}
      <AnimatePresence>
        {showConfirmDialog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50"
            onClick={() => setShowConfirmDialog(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-xl p-6 max-w-md mx-4 border border-gray-300"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center mb-4">
                <CheckCircle className="text-blue-400 mr-3" size={24} />
                <h3 className="text-xl font-bold text-gray-800">Confirm Enrollment</h3>
              </div>
              
              <div className="space-y-3 mb-6">
                <p className="text-gray-700">
                  Are you sure you want to submit your enrollment request for:
                </p>
                <div className="bg-blue-50 rounded-lg p-3">
                  <p className="text-blue-400 font-medium">
                    {selectedCourse?.course_name}
                  </p>
                  <p className="text-gray-700 text-sm">
                    {semesters.find(s => s.semester_id === parseInt(formData.preferredSemester))?.semester_name}
                  </p>
                </div>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowConfirmDialog(false)}
                  className="px-4 py-2 bg-white hover:bg-red-500 border border-red-500 hover:text-white  text-gray-800 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmSubmit}
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white rounded-lg transition-colors flex items-center"
                >
                  {loading ? (
                    <>
                      <Loader2 className="animate-spin mr-2" size={16} />
                      Submitting...
                    </>
                  ) : (
                    'Confirm'
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default StudentSelfEnrollForm;