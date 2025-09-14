import { create } from "zustand";
import toast from "react-hot-toast";
import axios from "../lib/axios.js";

export const useAssignmentStore = create((set, get) => ({
  assignments: [],
  teacherAssignments: [],
  subjectTeachers: [],
  availableSubjects: [],
  availableTeachers: [],
  loading: false,
  error: null,

  // Pagination state
  pagination: {
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
    hasNext: false,
    hasPrev: false
  },

  // Assign subjects to a teacher
  assignSubjectsToTeacher: async (teacherId, subjectIds) => {
    set({ loading: true });
    try {
      const res = await axios.post("assignments/assign", {
        teacher_id: teacherId,
        subject_ids: subjectIds
      });

      console.log("Assignment response:", res.data);
      
      toast.success(res.data.message || "Subjects assigned successfully");
      
      // If there were skipped assignments, show info
      if (res.data.skipped) {
        toast(res.data.skipped, { icon: 'ℹ️' });
      }
      
      set({ loading: false });
      return res.data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to assign subjects");
      set({ loading: false });
      return null;
    }
  },

  // Remove subject assignment from teacher
  removeSubjectFromTeacher: async (teacherId, subjectId) => {
    set({ loading: true });
    try {
      const res = await axios.delete(`/assignments/remove/${teacherId}/${subjectId}`);
      
      // Update teacher assignments list by removing the assignment
      set((state) => ({
        teacherAssignments: state.teacherAssignments.filter(
          assignment => !(assignment.teacher_id === parseInt(teacherId) && 
                         assignment.subject_id === parseInt(subjectId))
        ),
        loading: false
      }));
      
      toast.success("Subject assignment removed successfully");
      return res.data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to remove assignment");
      set({ loading: false });
      return null;
    }
  },

  // Get all assignments for a specific teacher
  fetchTeacherAssignments: async (teacherId) => {
    set({ loading: true });
    try {
      const response = await axios.get(`/assignments/teacher/${teacherId}`);
      set({ 
        teacherAssignments: response.data.data || [],
        loading: false 
      });
      return response.data.data;
    } catch (error) {
      set({ error: "Failed to fetch teacher assignments", loading: false });
      toast.error(error.response?.data?.message || "Failed to fetch teacher assignments");
      return null;
    }
  },

  // Get all teachers assigned to a specific subject
  fetchSubjectTeachers: async (subjectId) => {
    set({ loading: true });
    try {
      const response = await axios.get(`/assignments/subject/${subjectId}`);
      set({ 
        subjectTeachers: response.data.data || [],
        loading: false 
      });
      return response.data.data;
    } catch (error) {
      set({ error: "Failed to fetch subject teachers", loading: false });
      toast.error(error.response?.data?.message || "Failed to fetch subject teachers");
      return null;
    }
  },

  // Get all assignments with pagination and filters
  fetchAllAssignments: async (page = 1, limit = 10, filters = {}) => {
    set({ loading: true });
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...filters
      });
      
      const response = await axios.get(`/assignments/all?${params}`);

      console.log("Assignments response:", response.data);
      
      set({ 
        assignments: response.data.data || [],
        pagination: response.data.pagination || {},
        loading: false 
      });
      
      return response.data;
    } catch (error) {
      set({ error: "Failed to fetch assignments", loading: false });
      toast.error(error.response?.data?.message || "Failed to fetch assignments");
      return null;
    }
  },

  // Get available subjects for a teacher (subjects not yet assigned)
  fetchAvailableSubjectsForTeacher: async (teacherId) => {
    set({ loading: true });
    try {
      const response = await axios.get(`/assignments/available-subjects/${teacherId}`);
      set({ 
        availableSubjects: response.data.data || [],
        loading: false 
      });
      return response.data.data;
    } catch (error) {
      set({ error: "Failed to fetch available subjects", loading: false });
      toast.error(error.response?.data?.message || "Failed to fetch available subjects");
      return null;
    }
  },

  // Get available teachers for a subject (teachers not yet assigned)
  fetchAvailableTeachersForSubject: async (subjectId) => {
    set({ loading: true });
    try {
      const response = await axios.get(`/assignments/available-teachers/${subjectId}`);
      set({ 
        availableTeachers: response.data.data || [],
        loading: false 
      });
      return response.data.data;
    } catch (error) {
      set({ error: "Failed to fetch available teachers", loading: false });
      toast.error(error.response?.data?.message || "Failed to fetch available teachers");
      return null;
    }
  },

  // Bulk assignment - assign multiple teachers to multiple subjects
  bulkAssignTeachersToSubjects: async (assignments) => {
    set({ loading: true });
    try {
      const res = await axios.post("/assignments/bulk-assign", {
        assignments
      });
      
      toast.success(res.data.message || "Bulk assignments created successfully");
      
      // Show info about skipped assignments if any
      if (res.data.data.skipped > 0) {
        toast(`${res.data.data.skipped} assignments were skipped (already exist)`, { 
          icon: 'ℹ️' 
        });
      }
      
      set({ loading: false });
      return res.data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create bulk assignments");
      set({ loading: false });
      return null;
    }
  },

  // Update assignments list after changes (helper function)
  refreshAssignments: async (filters = {}) => {
    const { pagination } = get();
    await get().fetchAllAssignments(pagination.currentPage, 10, filters);
  },

  // Set pagination
  setPagination: (paginationData) => {
    set({ pagination: paginationData });
  },

  // Clear error
  clearError: () => {
    set({ error: null });
  },

  // Clear all assignment data (useful for logout or cleanup)
  clearAssignmentData: () => {
    set({
      assignments: [],
      teacherAssignments: [],
      subjectTeachers: [],
      availableSubjects: [],
      availableTeachers: [],
      pagination: {
        currentPage: 1,
        totalPages: 1,
        totalCount: 0,
        hasNext: false,
        hasPrev: false
      },
      error: null
    });
  },

  // Helper function to get assignment by teacher and subject ID
  getAssignmentByTeacherAndSubject: (teacherId, subjectId) => {
    const { assignments } = get();
    return assignments.find(
      assignment => assignment.teacher_id === teacherId && 
                   assignment.subject_id === subjectId
    );
  },

  // Helper function to check if a teacher is assigned to a subject
  isTeacherAssignedToSubject: (teacherId, subjectId) => {
    const assignment = get().getAssignmentByTeacherAndSubject(teacherId, subjectId);
    return !!assignment;
  },

  // Get assignments count for a teacher
  getTeacherAssignmentCount: (teacherId) => {
    const { assignments } = get();
    return assignments.filter(assignment => assignment.teacher_id === teacherId).length;
  },

  // Get assignments count for a subject
  getSubjectAssignmentCount: (subjectId) => {
    const { assignments } = get();
    return assignments.filter(assignment => assignment.subject_id === subjectId).length;
  }
}));