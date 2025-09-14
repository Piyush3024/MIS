import { create } from "zustand";
import toast from "react-hot-toast";
import axios from "../lib/axios.js";

export const useSubjectStore = create((set, get) => ({
  subjects: [],
  subject: null,
  loading: false,
  error: null,

  setSubjects: (subjects) => set({ subjects }),
  
  createSubject: async (semesterId, subjectData) => {
    set({ loading: true });
    try {
      const res = await axios.post(`/subjects/semesters/${semesterId}/subjects`, subjectData);
      set((prevState) => ({
        subjects: [...prevState.subjects, res.data.data],
        loading: false,
        error: null
      }));
      toast.success("Subject created successfully");
      return res.data.data;
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to create subject");
      set({ 
        loading: false, 
        error: error.response?.data?.error || "Failed to create subject" 
      });
      return null;
    }
  },

  fetchSubjects: async (semesterId) => {
    set({ loading: true });
    try {
      const response = await axios.get(`/subjects/semesters/${semesterId}/subjects`);
      set({ 
        subjects: response.data.data || [], 
        loading: false,
        error: null
      });
      return response.data.data;
    } catch (error) {
      set({ 
        error: error.response?.data?.error || "Failed to fetch subjects", 
        loading: false 
      });
      toast.error(error.response?.data?.error || "Failed to fetch subjects");
      return [];
    }
  },

  fetchAllSubjects: async () => {
    set({ loading: true });
    try {
      const response = await axios.get(`/subjects/subjects`);
      set({ 
        subjects: response.data.data || [], 
        loading: false,
        error: null
      });
      return response.data.data;
    } catch (error) {
      set({ 
        error: error.response?.data?.error || "Failed to fetch subjects", 
        loading: false 
      });
      toast.error(error.response?.data?.error || "Failed to fetch subjects");
      return [];
    }
  },
  
  deleteSubject: async (subjectId) => {
    set({ loading: true });
    try {
      await axios.delete(`/subjects/subjects/${subjectId}`);
      set((prevState) => ({
        subjects: prevState.subjects.filter(
          (subject) => subject.subject_id !== subjectId
        ),
        loading: false,
        error: null
      }));
      toast.success("Subject deleted successfully");
      return true;
    } catch (error) {
      set({ 
        loading: false,
        error: error.response?.data?.error || "Failed to delete subject"
      });
      toast.error(error.response?.data?.error || "Failed to delete subject");
      return false;
    }
  },

  updateSubject: async (subjectId, updatedSubjectData) => {
    set({ loading: true });
    try {
      const response = await axios.put(`/subjects/subjects/${subjectId}`, updatedSubjectData);
      set((state) => ({
        subjects: state.subjects.map((subject) =>
          subject.subject_id === subjectId 
            ? { ...subject, ...response.data.data } 
            : subject
        ),
        loading: false,
        error: null
      }));
      toast.success('Subject updated successfully');
      return response.data.data;
    } catch (error) {
      set({ 
        loading: false,
        error: error.response?.data?.error || "Failed to update subject"
      });
      toast.error(error.response?.data?.error || "Failed to update subject");
      return null;
    }
  },

  fetchSubjectById: async (subjectId) => {
    set({ loading: true });
    try {
      const response = await axios.get(`/subjects/${subjectId}`);
      set({ 
        subject: response.data.data, 
        loading: false,
        error: null
      });
      return response.data.data;
    } catch (error) {
      set({ 
        error: error.response?.data?.error || "Failed to fetch subject", 
        loading: false 
      });
      toast.error(error.response?.data?.error || "Failed to fetch subject");
      return null;
    }
  },

  fetchSubjectTitles : async (subjectIds) => {
    try {
      const response = await axios.post("/subjects/subjects/titles", { subjectIds });
      return response.data || []; // This will be an array of course objects with their names
    } catch (error) {
      console.error("Error fetching subjects titles:", error);
      return [];
    }
  },
  
  resetSubjectState: () => {
    set({
      subjects: [],
      subject: null,
      loading: false,
      error: null
    });
  }
}));