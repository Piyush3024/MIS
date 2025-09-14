import { create } from "zustand";
import axios from "../lib/axios.js";
import { toast } from "react-hot-toast";

export const useUserStore = create((set, get) => ({
  users: [],
  teachers: [],
  students: [],
  admins: [],
  blockedUsers: [],
  currentUser: null,
  stats: null,
  loading: false,
  error: null,

  // Get all users
  getAllUsers: async () => {
    set({ loading: true });
    try {
      const response = await axios.get("/users/users");
      set({ users: response.data.data, loading: false, error: null });
      return response.data.data;
    } catch (error) {
      set({
        loading: false,
        error: error.response?.data?.message || "Failed to fetch users",
      });
      toast.error(error.response?.data?.message || "Failed to fetch users");
      throw error;
    }
  },

  // Get all teachers
  getAllTeachers: async () => {
    set({ loading: true });
    try {
      const response = await axios.get("/users/users/teachers");
      set({ teachers: response.data.data, loading: false, error: null });
      return response.data.data;
    } catch (error) {
      set({
        loading: false,
        error: error.response?.data?.message || "Failed to fetch teachers",
      });
      toast.error(error.response?.data?.message || "Failed to fetch teachers");
      throw error;
    }
  },

  // Get all students
  getAllStudents: async () => {
    set({ loading: true });
    try {
      const response = await axios.get("/users/users/students");
      set({ students: response.data.data, loading: false, error: null });
      return response.data.data;
    } catch (error) {
      set({
        loading: false,
        error: error.response?.data?.message || "Failed to fetch students",
      });
      toast.error(error.response?.data?.message || "Failed to fetch students");
      throw error;
    }
  },

  // Get all admins
  getAllAdmins: async () => {
    set({ loading: true });
    try {
      const response = await axios.get("/users/users/admins");
      set({ admins: response.data.data, loading: false, error: null });
      return response.data.data;
    } catch (error) {
      set({
        loading: false,
        error: error.response?.data?.message || "Failed to fetch admins",
      });
      toast.error(error.response?.data?.message || "Failed to fetch admins");
      throw error;
    }
  },

  // Get blocked users
  getBlockedUsers: async () => {
    set({ loading: true });
    try {
      const response = await axios.get("/users/users/blocked");
      set({ blockedUsers: response.data.data, loading: false, error: null });
      return response.data.data;
    } catch (error) {
      set({
        loading: false,
        error: error.response?.data?.message || "Failed to fetch blocked users",
      });
      toast.error(
        error.response?.data?.message || "Failed to fetch blocked users"
      );
      throw error;
    }
  },

  // Get user by ID
  getUserById: async (userId) => {
    set({ loading: true });
    try {
      const response = await axios.get(`/users/users/${userId}`);
      // console.log(response.data.data);
      set({ currentUser: response.data.data, loading: false, error: null });
      return response.data.data;
    } catch (error) {
      set({
        loading: false,
        error: error.response?.data?.message || "User not found",
      });
      toast.error(error.response?.data?.message || "User not found");
      throw error;
    }
  },

  // Get user by email
  getUserByEmail: async (email) => {
    set({ loading: true });
    try {
      const response = await axios.get(`/users/users/email/${email}`);
      set({ currentUser: response.data.data, loading: false, error: null });
      return response.data.data;
    } catch (error) {
      set({
        loading: false,
        error: error.response?.data?.message || "User not found",
      });
      toast.error(error.response?.data?.message || "User not found");
      throw error;
    }
  },

  // Get user by username
  getUserByUsername: async (username) => {
    set({ loading: true });
    try {
      const response = await axios.get(`/users/users/username/${username}`);
      set({ currentUser: response.data.data, loading: false, error: null });
      return response.data.data;
    } catch (error) {
      set({
        loading: false,
        error: error.response?.data?.message || "User not found",
      });
      toast.error(error.response?.data?.message || "User not found");
      throw error;
    }
  },

  // Update user
  updateUser: async (userId, userData) => {

   
    set({ loading: true });
    try {
      const response = await axios.put(`/users/users/${userId}`, userData);

      // Update the specific user in all relevant lists
      const updateUserInList = (list) => {
        return list.map((user) =>
          user.user_id === parseInt(userId) ? response.data.data : user
        );
      };

      set((state) => ({
        users: updateUserInList(state.users),
        teachers: updateUserInList(state.teachers),
        students: updateUserInList(state.students),
        admins: updateUserInList(state.admins),
        blockedUsers: updateUserInList(state.blockedUsers),
        currentUser:
          userId === state.currentUser?.user_id
            ? response.data.data
            : state.currentUser,
        loading: false,
        error: null,
      }));

      toast.success("User updated successfully");
      return response.data.data;
    } catch (error) {
      set({
        loading: false,
        error: error.response?.data?.message || "Failed to update user",
      });
      toast.error(error.response?.data?.message || "Failed to update user");
      throw error;
    }
  },

  // Delete user
  deleteUser: async (userId) => {
    set({ loading: true });
    try {
      await axios.delete(`/users/users/${userId}`);

      // Remove the user from all lists
      set((state) => ({
        users: state.users.filter((user) => user.user_id !== parseInt(userId)),
        teachers: state.teachers.filter(
          (user) => user.user_id !== parseInt(userId)
        ),
        students: state.students.filter(
          (user) => user.user_id !== parseInt(userId)
        ),
        admins: state.admins.filter(
          (user) => user.user_id !== parseInt(userId)
        ),
        blockedUsers: state.blockedUsers.filter(
          (user) => user.user_id !== parseInt(userId)
        ),
        currentUser:
          state.currentUser?.user_id === parseInt(userId)
            ? null
            : state.currentUser,
        loading: false,
        error: null,
      }));

      toast.success("User deleted successfully");
      return true;
    } catch (error) {
      set({
        loading: false,
        error: error.response?.data?.message || "Failed to delete user",
      });
      toast.error(error.response?.data?.message || "Failed to delete user");
      throw error;
    }
  },

  // Block user
  blockUser: async (userId, blockDuration) => {
    set({ loading: true });
    try {
      const response = await axios.post(`/users/users/${userId}/block`, {
        blockDuration,
      });

      // Update user in lists
      const updateUserInList = (list) => {
        return list.map((user) => {
          if (user.user_id === parseInt(userId)) {
            return {
              ...user,
              is_blocked: true,
              blocked_until: response.data.data.blocked_until,
            };
          }
          return user;
        });
      };

      // Also add to blocked users list if not already there
      set((state) => {
        const isInBlockedList = state.blockedUsers.some(
          (user) => user.user_id === parseInt(userId)
        );
        const updatedBlockedUsers = isInBlockedList
          ? updateUserInList(state.blockedUsers)
          : [...state.blockedUsers, response.data.data];

        return {
          users: updateUserInList(state.users),
          teachers: updateUserInList(state.teachers),
          students: updateUserInList(state.students),
          admins: updateUserInList(state.admins),
          blockedUsers: updatedBlockedUsers,
          currentUser:
            userId === state.currentUser?.user_id
              ? {
                  ...state.currentUser,
                  is_blocked: true,
                  blocked_until: response.data.data.blocked_until,
                }
              : state.currentUser,
          loading: false,
          error: null,
        };
      });

      toast.success(
        `User blocked successfully until ${new Date(
          response.data.data.blocked_until
        ).toLocaleString()}`
      );
      return response.data.data;
    } catch (error) {
      set({
        loading: false,
        error: error.response?.data?.message || "Failed to block user",
      });
      toast.error(error.response?.data?.message || "Failed to block user");
      throw error;
    }
  },

  // Unblock user
  unblockUser: async (userId) => {
    set({ loading: true });
    try {
      const response = await axios.post(`/users/users/${userId}/unblock`);

      // Update user in lists
      const updateUserInList = (list) => {
        return list.map((user) => {
          if (user.user_id === parseInt(userId)) {
            return { ...user, is_blocked: false, blocked_until: null };
          }
          return user;
        });
      };

      set((state) => ({
        users: updateUserInList(state.users),
        teachers: updateUserInList(state.teachers),
        students: updateUserInList(state.students),
        admins: updateUserInList(state.admins),
        // Remove from blocked users list
        blockedUsers: state.blockedUsers.filter(
          (user) => user.user_id !== parseInt(userId)
        ),
        currentUser:
          userId === state.currentUser?.user_id
            ? { ...state.currentUser, is_blocked: false, blocked_until: null }
            : state.currentUser,
        loading: false,
        error: null,
      }));

      toast.success("User unblocked successfully");
      return response.data.data;
    } catch (error) {
      set({
        loading: false,
        error: error.response?.data?.message || "Failed to unblock user",
      });
      toast.error(error.response?.data?.message || "Failed to unblock user");
      throw error;
    }
  },

  // Clear current user
  clearCurrentUser: () => {
    set({ currentUser: null });
  },

  // Clear errors
  clearError: () => {
    set({ error: null });
  },

  // Get user statistics
  getUsersStats: async () => {
    set({ loading: true });
    try {
      const response = await axios.get("/users/users/stats");
      set({ stats: response.data.data, loading: false, error: null });
      return response.data.data;
    } catch (error) {
      set({
        loading: false,
        error: error.response?.data?.message || "Failed to fetch user stats",
      });
      toast.error(error.response?.data?.message || "Failed to fetch user stats");
      throw error;
    }
  },

  // Create user (admin only)
  createUser: async (userData) => {
    set({ loading: true });
    try {
      // Prepare FormData for file upload
      const formData = new FormData();
      formData.append('username', userData.username);
      formData.append('full_name', userData.full_name);
      formData.append('email', userData.email);
      formData.append('phone', userData.phone || '');
      formData.append('location', userData.location || '');
      formData.append('password', userData.password);
      formData.append('role_id', userData.role_id);
      if (userData.image && userData.image instanceof File) {
        formData.append('image', userData.image);
      }
      const res = await axios.post('/auth/create-user', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      set({ loading: false });
      toast.success('User created! Verification email sent.');
      return res.data.data;
    } catch (error) {
      set({ loading: false });
      toast.error(error.response?.data?.message || 'Failed to create user');
      throw error;
    }
  },
}));

export default useUserStore;
