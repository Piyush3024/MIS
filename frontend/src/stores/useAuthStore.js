
import { create } from "zustand";
import axios from "../lib/axios.js";
import { toast } from "react-hot-toast";

export const useAuthStore = create((set, get) => ({
  user: null,
  loading: false,
  checkingAuth: true,

  signup: async (signupData) => {
    set({ loading: true });
    
    // Password validation
    if (signupData.password !== signupData.confirmPassword) {
      set({ loading: false });
      toast.error("Passwords do not match");
      return;
    }

    try {
      // Create FormData for file upload
      const formData = new FormData();
      
      // Append all text fields
      formData.append('username', signupData.username);
      formData.append('full_name', signupData.full_name);
      formData.append('email', signupData.email);
      formData.append('phone', signupData.phone || '');
      formData.append('location', signupData.location || '');
      formData.append('password', signupData.password);
      formData.append('role_id', signupData.role_id);

      // Append image file if provided
      if (signupData.image && signupData.image instanceof File) {
        formData.append('image', signupData.image);
      }

      const res = await axios.post("/auth/signup", formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      set({ user: res.data.data, loading: false });
      toast.success("Signup successful! Please verify your email.");
    } catch (error) {
      set({ loading: false });
      toast.error(error.response?.data?.message || "Something went wrong");
      throw error;
    }
  },

  updateProfile: async (userId, updateData) => {
    set({ loading: true });
    
    try {
      // Create FormData for file upload
      const formData = new FormData();
      
      // Append all text fields
      if (updateData.username) formData.append('username', updateData.username);
      if (updateData.full_name) formData.append('full_name', updateData.full_name);
      if (updateData.email) formData.append('email', updateData.email);
      if (updateData.phone) formData.append('phone', updateData.phone);
      if (updateData.location) formData.append('location', updateData.location);
      if (updateData.role_id) formData.append('role_id', updateData.role_id);

      // Append image file if provided
      if (updateData.image && updateData.image instanceof File) {
        formData.append('image', updateData.image);
      }

      const response = await axios.patch(`/auth/profile/${userId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.success) {
        set({ user: response.data.data, loading: false });
        return response.data.data;
      }
    } catch (error) {
      set({ loading: false });
      toast.error(error.response?.data?.message || "Failed to update profile");
      throw error;
    }
  },

  getProfile: async () => {
    try {
      const response = await axios.get("/auth/profile");
      if (response.data.success) {
        set({ user: response.data.data, loading: false });
        return response.data.data;
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch profile");
      throw error;
    }
  },

  login: async (email, password) => {
    set({ loading: true });
    try {
      await axios.post("/auth/login", { email, password });
      const profileData = await get().getProfile();
      set({ user: profileData, loading: false });
      return profileData;
    } catch (error) {
      set({ loading: false });
      if (
        error.response?.status === 401 &&
        error.response?.data?.message?.toLowerCase().includes("verify your email")
      ) {
        toast.error("Please verify your email before logging in");
      } else {
        toast.error(error.response?.data?.message || "Invalid email or password");
      }
      throw error;
    }
  },

  loginWithOAuth: async () => {
    set({ loading: true });
    try {
      const profileData = await get().getProfile();
      set({ user: profileData, loading: false });
      toast.success("OAuth login successful!");
      return profileData;
    } catch (error) {
      set({ loading: false });
      toast.error(error.response?.data?.message || "OAuth login failed");
      throw error;
    }
  },

  updateUserRole: async (userId, roleId) => {
    set({ loading: true });
    try {
      const response = await axios.patch(`/auth/profile/${userId}`, { role_id: roleId });
      if (response.data.success) {
        set({ user: response.data.data, loading: false });
        return response.data.data;
      }
    } catch (error) {
      set({ loading: false });
      toast.error(error.response?.data?.message || "Failed to update role");
      throw error;
    }
  },

  logout: async () => {
    try {
      await axios.post("/auth/logout");
      set({ user: null });
      toast.success("Logged out successfully");
    } catch (error) {
      toast.error(error.response?.data?.message || "An error occurred during logout");
    }
  },

  checkAuth: async () => {
    set({ checkingAuth: true });
    try {
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error("Auth check timeout")), 2000);
      });
      const authPromise = axios.get("/auth/profile");
      const response = await Promise.race([authPromise, timeoutPromise]);
      set({ user: response.data.data, checkingAuth: false });
    } catch (error) {
      console.log("Auth check error:", error.message);
      set({ checkingAuth: false, user: null });
    }
  },
  forgotPassword: async (email) => {
  set({ loading: true });
  try {
    const response = await axios.post("/auth/forgot-password", { email });
    set({ loading: false });
    toast.success("Password reset link sent to your email");
    return response.data;
  } catch (error) {
    set({ loading: false });
    toast.error(error.response?.data?.message || "Failed to send reset email");
    throw error;
  }
},

resetPassword: async (token, password) => {
  set({ loading: true });
  try {
    const response = await axios.post(`/auth/reset-password/${token}`, { password });
    set({ loading: false });
    toast.success("Password reset successfully");
    return response.data;
  } catch (error) {
    set({ loading: false });
    toast.error(error.response?.data?.message || "Failed to reset password");
    throw error;
  }
},

  refreshToken: async () => {
    if (get().checkingAuth) return;

    set({ checkingAuth: true });
    try {
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error("Refresh token timeout")), 2000);
      });
      const refreshPromise = axios.post("/auth/refresh-token");
      const response = await Promise.race([refreshPromise, timeoutPromise]);
      set({ checkingAuth: false });
      return response.data;
    } catch (error) {
      set({ user: null, checkingAuth: false });
      get().logout();
      window.location.href = "/";
      throw error;
    }
  },
}));

setTimeout(() => {
  useAuthStore.getState().checkAuth();
}, 0);

let refreshPromise = null;

axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url.includes("/auth/login")
    ) {
      originalRequest._retry = true;
      try {
        if (refreshPromise) {
          await Promise.race([
            refreshPromise,
            new Promise((_, reject) => setTimeout(() => reject(new Error("Refresh timeout")), 2000)),
          ]);
          return axios(originalRequest);
        }
        refreshPromise = useAuthStore.getState().refreshToken();
        await Promise.race([
          refreshPromise,
          new Promise((_, reject) => setTimeout(() => reject(new Error("Refresh timeout")), 2000)),
        ]);
        refreshPromise = null;
        return axios(originalRequest);
      } catch (refreshError) {
        refreshPromise = null;
        useAuthStore.getState().logout();
        window.location.href = "/";
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);