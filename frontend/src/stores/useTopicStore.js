import { create } from "zustand";
import toast from "react-hot-toast";
import axios from "../lib/axios.js";

export const useTopicStore = create((set, get) => ({
  topics: [],
  topic: null,
  loading: false,
  error: null,

  setTopics: (topics) => set({ topics }),
  
  createTopic: async ( chapterId, topicData) => {
    console.log(chapterId);
    set({ loading: true });
    try {
      const res = await axios.post(`/topics/chapters/${chapterId}/topics`, topicData);
      console.log("Response from createTopic:", res.data);
      set((prevState) => ({
        topics: [...prevState.topics, res.data.data],
        loading: false,
        error: null
      }));
      toast.success("Topic created successfully");
      return res.data.data;
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to create topic");
      set({ 
        loading: false, 
        error: error.response?.data?.error || "Failed to create topic" 
      });
      return null;
    }
  },

  fetchTopics: async (subjectId, chapterId) => {
    set({ loading: true });
    try {
      const response = await axios.get(`/topics/chapters/${chapterId}/topics`);
      set({ 
        topics: response.data.data || [], 
        loading: false,
        error: null
      });
      return response.data.data;
    } catch (error) {
      set({ 
        error: error.response?.data?.error || "Failed to fetch topics", 
        loading: false 
      });
      toast.error(error.response?.data?.error || "Failed to fetch topics");
      return [];
    }
  },
  
  deleteTopic: async (topicId) => {
    set({ loading: true });
    try {
      await axios.delete(`/topics/topics/${topicId}`);
      set((prevState) => ({
        topics: prevState.topics.filter(
          (topic) => topic.topic_id !== topicId
        ),
        loading: false,
        error: null
      }));
      toast.success("Topic deleted successfully");
      return true;
    } catch (error) {
      set({ 
        loading: false,
        error: error.response?.data?.error || "Failed to delete topic"
      });
      toast.error(error.response?.data?.error || "Failed to delete topic");
      return false;
    }
  },

  updateTopic: async (topicId, updatedTopicData) => {
    set({ loading: true });
    try {
      const response = await axios.put(`/topics/topics/${topicId}`, updatedTopicData);
      set((state) => ({
        topics: state.topics.map((topic) =>
          topic.topic_id === topicId 
            ? { ...topic, ...response.data.data } 
            : topic
        ),
        loading: false,
        error: null
      }));
      toast.success('Topic updated successfully');
      return response.data.data;
    } catch (error) {
      set({ 
        loading: false,
        error: error.response?.data?.error || "Failed to update topic"
      });
      toast.error(error.response?.data?.error || "Failed to update topic");
      return null;
    }
  },

  fetchTopicById: async (topicId) => {
    set({ loading: true });
    try {
      const response = await axios.get(`/topics/topics/${topicId}`);
      set({ 
        topic: response.data.data, 
        loading: false,
        error: null
      });
      return response.data.data;
    } catch (error) {
      set({ 
        error: error.response?.data?.error || "Failed to fetch topic", 
        loading: false 
      });
      toast.error(error.response?.data?.error || "Failed to fetch topic");
      return null;
    }
  },

  fetchAllTopics: async () => {
    set({ loading: true });
    try {
      const response = await axios.get(`/topics/topics`);
      set({ 
        topics: response.data.data || [], 
        loading: false,
        error: null
      });
      return response.data.data;
    } catch (error) {
      set({ 
        error: error.response?.data?.error || "Failed to fetch topics", 
        loading: false 
      });
      toast.error(error.response?.data?.error || "Failed to fetch topics");
      return [];
    }
  },
  
  resetTopicState: () => {
    set({
      topics: [],
      topic: null,
      loading: false,
      error: null
    });
  }
}));