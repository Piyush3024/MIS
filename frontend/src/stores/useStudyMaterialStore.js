

import { create } from "zustand";
import toast from "react-hot-toast";
import axios from "../lib/axios.js";

export const useStudyMaterialStore = create((set, ) => ({
  studyMaterials: [],
  loading: false,
  error: null,

  setStudyMaterials: (studyMaterials) => set({ studyMaterials }),

  uploadStudyMaterial: async (formData) => {
    set({ loading: true });
    try {
      // Log FormData entries for debugging
      console.log("Uploading with FormData:");
      for (let pair of formData.entries()) {
        console.log(pair[0] + ': ' + (pair[0] === 'file' ? 'File object' : pair[1]));
      }
      
      const response = await axios.post("/materials/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      set((prevState) => ({
        studyMaterials: [...prevState.studyMaterials, response.data.data],
        loading: false,
        error: null,
      }));
      return response.data.data;
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to upload study material"
      );
      set({
        loading: false,
        error:
          error.response?.data?.message || "Failed to upload study material",
      });
      return null;
    }
  },

  fetchStudyMaterialsBySubject: async (subjectId) => {
    set({ loading: true });
    try {
      const response = await axios.get(`/materials/subject/${subjectId}`);
      set({
        studyMaterials: response.data.data || [],
        loading: false,
        error: null,
      });
      return response.data.data;
    } catch (error) {
      set({
        error:
          error.response?.data?.message || "Failed to fetch study materials",
        loading: false,
      });
      toast.error(
        error.response?.data?.message || "Failed to fetch study materials"
      );
      return [];
    }
  },

  fetchAllStudyMaterials: async () => {
    set({ loading: true });
    try {
      const response = await axios.get("/materials/materials");
      set({
        studyMaterials: response.data.data || [],
        loading: false,
        error: null,
      });
      return response.data.data;
    } catch (error) {
      set({
        error:
          error.response?.data?.message || "Failed to fetch study materials",
        loading: false,
      });
      toast.error(
        error.response?.data?.message || "Failed to fetch study materials"
      );
      return [];
    }
  },

  fetchStudyMaterialsByChapter: async (chapterId) => {
    set({ loading: true });
    try {
      const response = await axios.get(`/materials/chapter/${chapterId}`);
      set({
        studyMaterials: response.data.data || [],
        loading: false,
        error: null,
      });
      return response.data.data;
    } catch (error) {
      set({
        error:
          error.response?.data?.message || "Failed to fetch study materials",
        loading: false,
      });
      toast.error(
        error.response?.data?.message || "Failed to fetch study materials"
      );
      return [];
    }
  },

  updateStudyMaterial: async (materialId, formData) => {
    set({ loading: true });
    try {
      // Log FormData entries for debugging
      console.log("Updating with FormData:");
      for (let pair of formData.entries()) {
        console.log(pair[0] + ': ' + (pair[0] === 'file' ? 'File object' : pair[1]));
      }
      
      // Some browsers/environments have issues with FormData and PUT requests
      // Try using POST with a _method parameter to indicate it's a PUT
      formData.append('_method', 'PUT');
      
      // Use a POST request with the _method parameter
      const response = await axios.put(`/materials/materials/${materialId}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
  
      // Update the study materials in the state
      set((prevState) => ({
        studyMaterials: prevState.studyMaterials.map((material) =>
          material.material_id === materialId ? response.data.data : material
        ),
        loading: false,
        error: null,
      }));
  
      return response.data.data;
    } catch (error) {
      set({
        loading: false,
        error:
          error.response?.data?.message || "Failed to update study material",
      });
      toast.error(
        error.response?.data?.message || "Failed to update study material"
      );
      return null;
    }
  },

  fetchStudyMaterialsByTopic: async (topicId) => {
    set({ loading: true });
    try {
      const response = await axios.get(`materials/topic/${topicId}`);
      set({
        studyMaterials: response.data.data || [],
        loading: false,
        error: null,
      });
      return response.data.data;
    } catch (error) {
      set({
        error:
          error.response?.data?.message || "Failed to fetch study materials",
        loading: false,
      });
      toast.error(
        error.response?.data?.message || "Failed to fetch study materials"
      );
      return [];
    }
  },

  deleteStudyMaterial: async (materialId) => {
    set({ loading: true });
    try {
      await axios.delete(`/materials/${materialId}`);
      set((prevState) => ({
        studyMaterials: prevState.studyMaterials.filter(
          (material) => material.material_id !== materialId
        ),
        loading: false,
        error: null,
      }));
      toast.success("Study material deleted successfully");
      return true;
    } catch (error) {
      set({
        loading: false,
        error:
          error.response?.data?.message || "Failed to delete study material",
      });
      toast.error(
        error.response?.data?.message || "Failed to delete study material"
      );
      return false;
    }
  },

  resetStudyMaterialState: () => {
    set({
      studyMaterials: [],
      loading: false,
      error: null,
    });
  },
// Add this new function in useStudyMaterialStore
fetchSubjectOnlyMaterials: async (subjectId) => {
  set({ loading: true });
  try {
    const response = await axios.get(`/materials/subject-only/${subjectId}`);
    set({
      studyMaterials: response.data.data || [],
      loading: false,
      error: null,
    });
    return response.data.data;
  } catch (error) {
    set({
      error: error.response?.data?.message || "Failed to fetch subject materials",
      loading: false,
    });
    toast.error(error.response?.data?.message || "Failed to fetch subject materials");
    return [];
  }
},
// Add this new function in the store
fetchChapterOnlyMaterials: async (chapterId) => {
  set({ loading: true });
  try {
    const response = await axios.get(`/materials/chapter-only/${chapterId}`);
    set({
      studyMaterials: response.data.data || [],
      loading: false,
      error: null,
    });
    return response.data.data;
  } catch (error) {
    set({
      error: error.response?.data?.message || "Failed to fetch chapter materials",
      loading: false,
    });
    toast.error(error.response?.data?.message || "Failed to fetch chapter materials");
    return [];
  }
},
}));

