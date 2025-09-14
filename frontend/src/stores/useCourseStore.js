
import { create } from "zustand";
import toast from "react-hot-toast";
import axios from "../lib/axios.js";

export const useCourseStore = create((set) => ({
  courses: [],
  course: null, // For single course
  loading: false,
  error: null,

  setCourses: (courses) => set({ courses }),

  // Create course with file upload (FormData)
  createCourse: async (courseData) => {
    set({ loading: true });
    try {
      // Check if courseData is FormData or regular object
      const config = {};
      if (courseData instanceof FormData) {
        config.headers = {
          'Content-Type': 'multipart/form-data',
        };
      }

      const res = await axios.post("/courses", courseData, config);
      set((prevState) => ({
        courses: [...prevState.courses, res.data.data || res.data],
        loading: false,
      }));
      toast.success("Course created successfully!");
    } catch (error) {
      toast.error(error.response?.data?.error || error.response?.data?.message || "Failed to create course");
      set({ loading: false });
    }
  },

  // Update course with file upload (FormData)
  updateCourse: async (courseId, updatedCourseData) => {
    set({ loading: true });
    try {
      // Check if updatedCourseData is FormData or regular object
      const config = {};
      if (updatedCourseData instanceof FormData) {
        config.headers = {
          'Content-Type': 'multipart/form-data',
        };
      }

      const response = await axios.put(`/courses/${courseId}`, updatedCourseData, config);
      const updatedCourse = response.data.data || response.data;
      
      set((state) => ({
        courses: state.courses.map((course) =>
          course.course_id === courseId ? updatedCourse : course
        ),
        loading: false,
      }));
      
      toast.success('Course updated successfully');
    } catch (error) {
      set({ loading: false });
      toast.error(error.response?.data?.error || error.response?.data?.message || 'Failed to update course');
    }
  },

  fetchAllCourses: async () => {
    set({ loading: true });
    try {
      const response = await axios.get("/courses");
      set({ courses: response.data.data || [], loading: false }); 
    } catch (error) {
      set({ error: "Failed to fetch courses", loading: false });
      toast.error(error.response?.data?.error || "Failed to fetch courses");
    }
  },

  deleteCourse: async (courseId) => {
    set({ loading: true });
    try {
      await axios.delete(`/courses/${courseId}`);
      set((prevcourses) => ({
        courses: prevcourses.courses.filter(
          (course) => course.course_id !== courseId // Use course_id for consistency
        ),
        loading: false,
      }));
      toast.success("Course deleted successfully!");
    } catch (error) {
      set({ loading: false });
      toast.error(error.response?.data?.error || "Failed to delete course");
    }
  },

  fetchCourseTitles: async (courseIds) => {
    try {
      const response = await axios.post("/courses/titles", { courseIds });
      return response.data; // This will be an array of course objects with their names
    } catch (error) {
      console.error("Error fetching course titles:", error);
      return [];
    }
  },

  fetchCourseById: async (courseId) => {
    set({ loading: true });
    try {
      const response = await axios.get(`/courses/${courseId}`);
      set({ course: response.data.data || response.data.course, loading: false });
      return response.data.data || response.data.course;
    } catch (error) {
      set({ error: "Failed to fetch course", loading: false });
      toast.error(error.response?.data?.error || "Failed to fetch course");
    }
  },

  // Clear error
  clearError: () => set({ error: null }),
}));
