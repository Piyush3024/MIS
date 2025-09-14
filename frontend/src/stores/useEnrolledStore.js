import { create } from "zustand";
import toast from "react-hot-toast";
import axios from "../lib/axios.js";

export const useEnrollmentStore = create((set, get) => ({
  enrollments: [],
  pendingEnrollments: [],
  courseEnrollments: [],
  semesterDistribution: [],
  loading: false,
  error: null,

  enrollmentStatus: {
    enrolled: false,
    courseId: null,
    status: null,
    courseName: null,
    currentSemesterId: null,
    enrolledId:null
  },

  // Fetch enrollment status for current user
  fetchEnrollmentStatus: async () => {
    set({ loading: true });
    try {
      const response = await axios.get("/enrollments/status");
      // console.log("Enrollment status response:", response.data);
      
      // Format response to match our expected enrollment status structure
      const enrollmentData = response.data;
      const enrollmentStatus = {
        enrolled: enrollmentData?.enrolled, // true if data exists
        courseId: enrollmentData?.courseId || null,
        status: enrollmentData?.status || null,
        courseName: enrollmentData?.courseName || null,
        currentSemesterId: enrollmentData?.currentSemester || null,
        enrolledId:enrollmentData?.enrollmentId || null
      };

      
      set({ 
        enrollmentStatus,
        loading: false 
      });
      
      return enrollmentStatus;
    } catch (error) {
      if (error.response?.status === 404) {
        // Not enrolled yet - not an error
        set({ 
          enrollmentStatus: { enrolled: false, courseId: null, status: null },
          loading: false 
        });
      } else {
        console.error("Error fetching enrollment status:", error);
        set({ 
          error: "Failed to fetch enrollment status", 
          loading: false 
        });
      }
      return get().enrollmentStatus;
    }
  },

  // Self-enroll in a course
  selfEnroll: async (enrollmentData) => {
    set({ loading: true });
    try {
      const res = await axios.post("/enrollments/self-enroll", enrollmentData);
      toast.success("Enrollment request submitted successfully");
      
      // Update enrollment status after successful enrollment
      // The status will be PENDING (1) initially
      set({
        enrollmentStatus: {
          enrolled: true,
          courseId: enrollmentData.courseId,
          status: 1 // Using numeric status to match the other parts of the code
        },
        loading: false
      });
      
      return res.data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to enroll in course");
      set({ loading: false });
      return null;
    }
  },

  // Withdraw enrollment
  withdrawEnrollment: async () => {
    set({ loading: true });
    try {
      // Get the current enrollment status
      const { enrollmentStatus } = get();
      
      if (!enrollmentStatus.enrolled || !enrollmentStatus.courseId) {
        throw new Error("No active enrollment to withdraw");
      }
      
      // Make API call to withdraw enrollment
      await axios.delete(`/enrollments/withdraw`);
      
      // Reset enrollment status
      set({
        enrollmentStatus: {
          enrolled: false,
          courseId: null,
          status: null
        },
        loading: false
      });
      
      return true;
    } catch (error) {
      console.error("Error withdrawing enrollment:", error);
      toast.error(error.response?.data?.message || "Failed to withdraw enrollment");
      set({ loading: false });
      return false;
    }
  },

  // Get user's enrollment status (previous method, now used as a fallback)
  getUserEnrollmentStatus: async () => {
    set({ loading: true });
    try {
      const response = await axios.get("/enrollments/my-status");
      set({ loading: false });
      
      return response.data.data;
      
    } catch (error) {
      if (error.response?.status === 404) {
        // Not enrolled yet - not an error
        set({ loading: false });
        return null;
      }
      toast.error(error.response?.data?.message || "Failed to fetch enrollment status");
      set({ loading: false, error: "Failed to fetch enrollment status" });
      return null;
    }
  },

  // Admin function to enroll a student
  enrollStudent: async (enrollmentData) => {
    set({ loading: true });
    try {
      const res = await axios.post("/enrollments/enroll", enrollmentData);
      toast.success("Student enrolled successfully");
      set({ loading: false });
      return res.data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to enroll student");
      set({ loading: false });
      return null;
    }
  },

  // Update enrollment status (approve/reject)
  updateEnrollmentStatus: async (enrollmentId, status) => {
    set({ loading: true });
    try {
      const res = await axios.post(`/enrollments/${enrollmentId}/status`, { status });
      
      // Update pending enrollments list
      set((state) => ({
        pendingEnrollments: state.pendingEnrollments.filter(
          (enrollment) => enrollment.enrollment_id !== parseInt(enrollmentId)
        ),
        loading: false
      }));
      
      // Refresh enrollment status if the updated enrollment is for current user
      await get().fetchEnrollmentStatus();
      
      toast.success(`Enrollment ${status.toLowerCase()} successfully`);
      return res.data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update enrollment status");
      set({ loading: false });
      return null;
    }
  },

  // Get all pending enrollments
  fetchPendingEnrollments: async () => {
    set({ loading: true });
    try {
      const response = await axios.get("/enrollments/pending");
      set({ 
        pendingEnrollments: response.data.data || [],
        loading: false 
      });
    } catch (error) {
      set({ error: "Failed to fetch pending enrollments", loading: false });
      toast.error(error.response?.data?.message || "Failed to fetch pending enrollments");
    }
  },

  // Get all enrollments for a specific course
  fetchCourseEnrollments: async (courseId) => {
    set({ loading: true });
    try {
      const response = await axios.get(`/enrollments/course/${courseId}`);
      set({ 
        courseEnrollments: response.data.data?.students || [],
        loading: false 
      });
      return response.data.data;
    } catch (error) {
      set({ error: "Failed to fetch course enrollments", loading: false });
      toast.error(error.response?.data?.message || "Failed to fetch course enrollments");
      return null;
    }
  },

  // Get students enrolled in a specific semester of a course
  fetchStudentsBySemester: async (courseId, semester) => {
    set({ loading: true });
    try {
      const response = await axios.get(`/enrollments/course/${courseId}/semester/${semester}`);
      set({ loading: false });
      return response.data.data;
    } catch (error) {
      set({ error: "Failed to fetch semester students", loading: false });
      toast.error(error.response?.data?.message || "Failed to fetch semester students");
      return null;
    }
  },

  // Get semester-wise student distribution for a course
  fetchSemesterDistribution: async (courseId) => {
    set({ loading: true });
    try {
      const response = await axios.get(`/enrollments/course/${courseId}/distribution`);
      set({ 
        semesterDistribution: response.data.data?.semester_distribution || [],
        loading: false 
      });
      return response.data.data;
    } catch (error) {
      set({ error: "Failed to fetch semester distribution", loading: false });
      toast.error(error.response?.data?.message || "Failed to fetch semester distribution");
      return null;
    }
  },

  // Upgrade a student to a new semester
  // upgradeStudentSemester: async (enrollmentId, newSemesterId) => {
  //   set({ loading: true });
  //   try {
  //     const res = await axios.put(`/enrollments/${enrollmentId}/upgrade`, { newSemester: newSemesterId });
      
  //     // Update course enrollments list if needed
  //     set((state) => {
  //       const updatedEnrollments = state.courseEnrollments.map(enrollment =>
  //         enrollment.enrollment_id === parseInt(enrollmentId)
  //           ? { ...enrollment, current_semester: newSemesterId }
  //           : enrollment
  //       );
        
  //       return {
  //         courseEnrollments: updatedEnrollments,
  //         loading: false
  //       };
  //     });

  //     toast.success(`Student upgraded to semester ${newSemesterId} successfully`);
  //     return res.data;
  //   } catch (error) {
  //     toast.error(error.response?.data?.message || "Failed to upgrade student semester");
  //     set({ loading: false });
  //     return null;
  //   }
  // },

  upgradeStudentSemester: async (enrollmentId, newSemesterId) => {
  try {
    const res = await axios.put(`/enrollments/${enrollmentId}/upgrade`, { 
      newSemester: newSemesterId 
    });
    
    // Update course enrollments list
    set((state) => {
      const updatedEnrollments = state.courseEnrollments.map(enrollment => {
        if (enrollment.enrollment_id === parseInt(enrollmentId)) {
          // Find the new semester object
          const newSemester = enrollment.course.semesters.find(
            sem => sem.semester_id === newSemesterId
          );
          return { 
            ...enrollment, 
            current_semester: newSemesterId,
            semester: newSemester || enrollment.semester
          };
        }
        return enrollment;
      });
      
      return {
        courseEnrollments: updatedEnrollments
      };
    });
    
    toast.success(`Student upgraded successfully`);
    return res.data;
  } catch (error) {
    toast.error(error.response?.data?.message || "Failed to upgrade student semester");
    return null;
  }
},

  // Clear all enrollment data (useful for logout)
  clearEnrollmentData: () => {
    set({
      enrollments: [],
      pendingEnrollments: [],
      courseEnrollments: [],
      semesterDistribution: [],
      enrollmentStatus: {
        enrolled: false,
        courseId: null,
        status: null,
      },
      error: null
    }); 
  },

  // Admin function to cancel a student's enrollment
  cancelEnrollmentAdmin: async (enrollmentId) => {
    set({ loading: true });
    try {
      await axios.delete(`/enrollments/${enrollmentId}/cancel`);
      toast.success("Enrollment cancelled successfully");
      set({ loading: false });
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to cancel enrollment");
      set({ loading: false });
      return false;
    }
  },

  // Admin: fetch all enrollments
  fetchAllEnrollments: async () => {
    set({ loading: true });
    try {
      const response = await axios.get('/enrollments/all');
      set({ loading: false });
      return response.data.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch enrollments');
      set({ loading: false });
      return [];
    }
  },

  // Admin: fetch enrollment by user (user_id, email, or username)
  fetchEnrollmentByUser: async (query) => {
    set({ loading: true });
    try {
      const response = await axios.get(`/enrollments/by-user?query=${encodeURIComponent(query)}`);
      set({ loading: false });
      return response.data.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'No enrollment found for this user');
      set({ loading: false });
      return [];
    }
  },
}));
