
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { PlusCircle, Upload, Loader, X } from "lucide-react";
import { useCourseStore } from "../../stores/useCourseStore.js";
import { useLocation, useNavigate } from "react-router-dom";

const CreateCourseForm = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const courseToEdit = location.state?.course || null;
  const [newCourse, setNewCourse] = useState({
    course_name: "",
    description: "",
    course_code: "",
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const { createCourse, updateCourse, loading } = useCourseStore();

  useEffect(() => {
    if (courseToEdit) {
      setNewCourse({
        course_name: courseToEdit.course_name,
        description: courseToEdit.description,
        course_code: courseToEdit.course_code,
      });
      // Set existing image preview if available
      if (courseToEdit.image) {
        setImagePreview(courseToEdit.image_url || courseToEdit.image);
      }
    }
  }, [courseToEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Create FormData object for file upload
      const formData = new FormData();
      formData.append('course_name', newCourse.course_name);
      formData.append('description', newCourse.description);
      formData.append('course_code', newCourse.course_code);

      // Append file if selected
      if (selectedFile) {
        formData.append('image', selectedFile);
      }

      if (courseToEdit) {
        await updateCourse(courseToEdit.course_id, formData);
      } else {
        await createCourse(formData);
      }

      navigate('/secret-dashboard', { state: { activeTab: 'courses' } });

      // Reset form
      setNewCourse({
        course_name: "",
        description: "",
        course_code: "",
      });
      setSelectedFile(null);
      setImagePreview(null);
    } catch (error) {
      console.log("error adding/updating a course:", error);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        alert('Please select a valid image file (JPEG, PNG, GIF, WebP)');
        return;
      }

      // Validate file size (10MB limit)
      if (file.size > 10 * 1024 * 1024) {
        alert('File size should be less than 10MB');
        return;
      }

      setSelectedFile(file);

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setSelectedFile(null);
    setImagePreview(null);
  };

  return (
    <motion.div
      className="bg-white shadow-lg rounded-lg p-8 mb-8 max-w-xl mx-auto"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
    >
      <h2 className="text-2xl font-semibold mb-6 text-blue-300">
        {courseToEdit ? "Edit Course" : "Create New Course"}
      </h2>



      <form onSubmit={handleSubmit} className="space-y-6" encType="multipart/form-data">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="course_name" className="block text-sm font-semibold text-blue-300 mb-2">
              Course Name *
            </label>
            <input
              type="text"
              id="course_name"
              name="course_name"
              value={newCourse.course_name}
              onChange={(e) => setNewCourse({ ...newCourse, course_name: e.target.value })}
              className="w-full bg-emerald-50 border border-gray-300 rounded-lg shadow-sm py-3 px-4 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              placeholder="Enter course name"
              required
            />
          </div>

          <div>
            <label htmlFor="course_code" className="block text-sm font-semibold text-blue-300 mb-2">
              Course Code *
            </label>
            <input
              type="text"
              id="course_code"
              name="course_code"
              value={newCourse.course_code}
              onChange={(e) => setNewCourse({ ...newCourse, course_code: e.target.value })}
              className="w-full bg-emerald-50 border border-gray-300 rounded-lg shadow-sm py-3 px-4 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              placeholder="e.g., CS101"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-semibold text-blue-300 mb-2">
            Description *
          </label>
          <textarea
            id="description"
            name="description"
            value={newCourse.description}
            onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
            rows="4"
            className="w-full bg-emerald-50 border border-gray-300 rounded-lg shadow-sm py-3 px-4 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
            placeholder="Describe what this course covers..."
            required
          />
        </div>

        {/* Enhanced Image Upload Section */}
        <div>
          <label className="block text-sm font-semibold text-blue-300 mb-3">
            Course Image
          </label>

          {imagePreview ? (
            <div className="relative inline-block group">
              <img
                src={imagePreview}
                alt="Course preview"
                className="w-40 h-40 object-cover rounded-xl border-2 border-gray-300 shadow-lg"
              />
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 rounded-xl transition-all duration-300 flex items-center justify-center">
                <button
                  type="button"
                  onClick={removeImage}
                  className="opacity-0 group-hover:opacity-100 bg-red-500 text-gray-800 rounded-full p-2 hover:bg-red-600 transition-all duration-300 transform scale-90 hover:scale-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-blue-500 transition-colors group cursor-pointer">
              <input
                type="file"
                id="image"
                className="sr-only"
                accept="image/*"
                onChange={handleImageChange}
              />
              <label htmlFor="image" className="cursor-pointer">
                <Upload className="mx-auto h-12 w-12 text-gray-600 group-hover:text-blue-400 transition-colors" />
                <p className="mt-2 text-sm text-gray-600 group-hover:text-blue-400">
                  <span className="font-medium">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
              </label>
            </div>
          )}

          {selectedFile && (
            <div className="mt-3 p-3 bg-emerald-50 rounded-lg border border-gray-300">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-800">{selectedFile.name}</p>
                  <p className="text-xs text-gray-600">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-4 pt-4">
          <button
            type="button"
            onClick={() => navigate('/secret-dashboard', { state: { activeTab: 'courses' } })}
            className="flex-1 py-3 px-6 border border-red-400 text-red-400 hover:bg-red-400 hover:text-white focus:outline-none focus:ring-2 focus:ring-gray-500 transition-colors"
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
                {courseToEdit ? "Update Course" : "Create Course"}
              </>
            )}
          </button>
        </div>
      </form>
    </motion.div>
  );
};

export default CreateCourseForm;