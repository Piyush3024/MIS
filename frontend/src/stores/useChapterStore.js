import { create } from "zustand";
import toast from "react-hot-toast";
import axios from "../lib/axios.js";

export const useChapterStore = create((set, get) => ({
  chapters: [],
  chapter: null,
  loading: false,
  error: null,

  setChapters: (chapters) => set({ chapters }),
  
  createChapter: async (subjectId, chapterData) => {
    console.log(subjectId);
    set({ loading: true });
    try {
      const res = await axios.post(`/chapters/subjects/${subjectId}/chapters`, chapterData);
      set((prevState) => ({
        chapters: [...prevState.chapters, res.data.data],
        loading: false,
        error: null
      }));
      toast.success("Chapter created successfully");
      return res.data.data;
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to create chapter");
      set({ 
        loading: false, 
        error: error.response?.data?.error || "Failed to create chapter" 
      });
      return null;
    }
  },

  fetchChapters: async (subjectId) => {
    set({ loading: true });
    try {
      const response = await axios.get(`/chapters/subjects/${subjectId}/chapters`);
      set({ 
        chapters: response.data.data || [], 
        loading: false,
        error: null
      });
      return response.data.data;
    } catch (error) {
      set({ 
        error: error.response?.data?.error || "Failed to fetch chapters", 
        loading: false 
      });
      toast.error(error.response?.data?.error || "Failed to fetch chapters");
      return [];
    }
  },

  
  fetchAllChapters: async () => {
    set({ loading: true });
    try {
      const response = await axios.get(`/chapters/chapters`);
      set({ 
        chapters: response.data.data || [], 
        loading: false,
        error: null
      });
      return response.data.data;
    } catch (error) {
      set({ 
        error: error.response?.data?.error || "Failed to fetch chapters", 
        loading: false 
      });
      toast.error(error.response?.data?.error || "Failed to fetch chapters");
      return [];
    }
  },
  
  deleteChapter: async (chapterId) => {
    set({ loading: true });
    try {
      await axios.delete(`/chapters/chapters/${chapterId}`);
      set((prevState) => ({
        chapters: prevState.chapters.filter(
          (chapter) => chapter.chapter_id !== chapterId
        ),
        loading: false,
        error: null
      }));
      toast.success("Chapter deleted successfully");
      return true;
    } catch (error) {
      set({ 
        loading: false,
        error: error.response?.data?.error || "Failed to delete chapter"
      });
      toast.error(error.response?.data?.error || "Failed to delete chapter");
      return false;
    }
  },

  updateChapter: async (chapterId, updatedChapterData) => {
    set({ loading: true });
    try {
      const response = await axios.put(`/chapters/chapters/${chapterId}`, updatedChapterData);
      set((state) => ({
        chapters: state.chapters.map((chapter) =>
          chapter.chapter_id === chapterId 
            ? { ...chapter, ...response.data.data } 
            : chapter
        ),
        loading: false,
        error: null
      }));
      toast.success('Chapter updated successfully');
      return response.data.data;
    } catch (error) {
      set({ 
        loading: false,
        error: error.response?.data?.error || "Failed to update chapter"
      });
      toast.error(error.response?.data?.error || "Failed to update chapter");
      return null;
    }
  },

  fetchChapterById: async (chapterId) => {
    set({ loading: true });
    try {
      const response = await axios.get(`/chapters/${chapterId}`);
      set({ 
        chapter: response.data.data, 
        loading: false,
        error: null
      });
      return response.data.data;
    } catch (error) {
      set({ 
        error: error.response?.data?.error || "Failed to fetch chapter", 
        loading: false 
      });
      toast.error(error.response?.data?.error || "Failed to fetch chapter");
      return null;
    }
  },

  fetchChapterTitles : async (chapterIds) => {
    try {
      const response = await axios.post("/chapters/chapters/titles", { chapterIds });
      return response.data; // This will be an array of course objects with their names
    } catch (error) {
      console.error("Error fetching chapters titles:", error);
      return [];
    }
  },
  
  resetChapterState: () => {
    set({
      chapters: [],
      chapter: null,
      loading: false,
      error: null
    });
  }
}));