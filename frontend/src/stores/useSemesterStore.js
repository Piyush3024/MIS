

import { create } from "zustand";
import toast from "react-hot-toast";
import axios from "../lib/axios.js";

export const useSemesterStore = create((set, get) => ({
  semesters: [],
  semester: null,
  loading: false,
  error: null,

  setSemesters: (semesters) => set({ semesters }),
  
  createSemester: async (courseId, semesterData) => {
    set({ loading: true });
    try {
      const res = await axios.post(`/semesters/courses/${courseId}/semesters`, semesterData);
      set((prevState) => ({
        semesters: [...prevState.semesters, res.data.data],
        loading: false,
      }));
      toast.success("Semester created successfully");
      return res.data.data;
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to create semester");
      set({ loading: false, error: error.response?.data?.error || "Failed to create semester" });
      return null;
    }
  },

  fetchAllSemesters: async () => {
    set({ loading: true });
    try {
      const response = await axios.get(`/semesters/semesters`);
      set({ 
        semesters: response.data.data || [], 
        loading: false,
        error: null
      });
      return response.data.data;
    } catch (error) {
      set({ 
        error: error.response?.data?.error || "Failed to fetch semesters", 
        loading: false 
      });
      toast.error(error.response?.data?.error || "Failed to fetch semesters");
      return [];
    }
  },

  fetchSemesters: async (courseId) => {
  
    set({ loading: true });
    try {
      const response = await axios.get(`/semesters/courses/${courseId}/semesters`);
      set({ 
        semesters: response.data.data || [], 
        loading: false,
        error: null
      });
      return response.data.data;
    } catch (error) {
      set({ 
        error: error.response?.data?.error || "Failed to fetch semesters", 
        loading: false 
      });
      toast.error(error.response?.data?.error || "Failed to fetch semesters");
      return [];
    }
  },
  
  deleteSemester: async (semesterId) => {
    set({ loading: true });
    try {
      await axios.delete(`/semesters/semesters/${semesterId}`);
      set((prevState) => ({
        semesters: prevState.semesters.filter(
          (semester) => semester.semester_id !== semesterId
        ),
        loading: false,
        error: null
      }));
      toast.success("Semester deleted successfully");
      return true;
    } catch (error) {
      set({ 
        loading: false,
        error: error.response?.data?.error || "Failed to delete semester"
      });
      toast.error(error.response?.data?.error || "Failed to delete semester");
      return false;
    }
  },

  updateSemester: async (semesterId, updatedSemesterData) => {
    set({ loading: true });
    try {
      const response = await axios.put(`/semesters/semesters/${semesterId}`, updatedSemesterData);
      set((state) => ({
        semesters: state.semesters.map((semester) =>
          semester.semester_id === semesterId 
            ? { ...semester, ...response.data.data } 
            : semester
        ),
        loading: false,
        error: null
      }));
      toast.success('Semester updated successfully');
      return response.data.data;
    } catch (error) {
      set({ 
        loading: false,
        error: error.response?.data?.error || "Failed to update semester"
      });
      toast.error(error.response?.data?.error || "Failed to update semester");
      return null;
    }
  },

  fetchSemesterById: async (semesterId) => {
    set({ loading: true });
    try {
      const response = await axios.get(`/semesters/semesters/${semesterId}`);
      set({ 
        semester: response.data.data, 
        loading: false,
        error: null
      });
      return response.data.data;
    } catch (error) {
      set({ 
        error: error.response?.data?.error || "Failed to fetch semester", 
        loading: false 
      });
      toast.error(error.response?.data?.error || "Failed to fetch semester");
      return null;
    }
  },

  getAccessibleSemesters: async (studentId) => {
  set({ loading: true });
  try {
    const response = await axios.get(`/semesters/student/${studentId}/accessible`);
    set({ loading: false, error: null });
    return response.data.data;
  } catch (error) {
    set({ 
      loading: false,
      error: error.response?.data?.error || "Failed to get accessible semesters"
    });
    toast.error(error.response?.data?.error || "Failed to get accessible semesters");
    return null;
  }
},

  fetchSemesterTitles : async (semesterIds) => {
    try {
      const response = await axios.post("/semesters/titles", { semesterIds });
      return response.data; // This will be an array of course objects with their names
    } catch (error) {
      console.error("Error fetching semester titles:", error);
      return [];
    }
  },
  
  // Student semester management functions
  upgradeSemester: async (studentId, newSemester) => {
    set({ loading: true });
    try {
      const response = await axios.post('/upgrade', { 
        studentId, 
        newSemester 
      });
      set({ loading: false, error: null });
      toast.success("Student semester upgraded successfully");
      return response.data.data;
    } catch (error) {
      set({ 
        loading: false,
        error: error.response?.data?.error || "Failed to upgrade semester"
      });
      toast.error(error.response?.data?.error || "Failed to upgrade semester");
      return null;
    }
  },
  
  getStudentSemesterInfo: async (studentId) => {
    set({ loading: true });
    try {
      const response = await axios.get(`/student/${studentId}`);
      set({ loading: false, error: null });
      return response.data.data;
    } catch (error) {
      set({ 
        loading: false,
        error: error.response?.data?.error || "Failed to get student semester information"
      });
      toast.error(error.response?.data?.error || "Failed to get student semester information");
      return null;
    }
  },
  
  resetSemesterState: () => {
    set({
      semesters: [],
      semester: null,
      loading: false,
      error: null
    });
  }
}));