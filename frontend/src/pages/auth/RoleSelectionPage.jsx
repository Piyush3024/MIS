;


import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Users, Loader, ArrowRight } from "lucide-react";
import { useAuthStore } from "../../stores/useAuthStore.js";
import { toast } from "react-hot-toast";

const RoleSelectionPage = () => {
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // const userData = location.state?.userData || null;

  const { updateUserRole , user} = useAuthStore();
  console.log("User: ", user);


  const userData = user;

  const handleRoleChange = (e) => {
    setRole(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!role) {
      toast.error("Please select a role");
      return;
    }

    setLoading(true);
    try {
      const roleId = role === "teacher" ? 2 : 3;
      await updateUserRole(userData.user_id, roleId);
      toast.success("Role updated successfully!");
      if (userData.role?.name === "Admin") {
        navigate("/secret-dashboard");
      } else {
        navigate("/", { state: { userData: { ...userData, role_id: roleId } } });
      }
    } catch (error) {
      console.error("Role update error:", error);
      toast.error(error.response?.data?.message || "Failed to update role");
    } finally {
      setLoading(false);
    }
  };

  if (!userData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-emerald-50">
        <p className="text-lg text-gray-700">No user data found. Please try again.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-emerald-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <motion.div
        className="sm:mx-auto sm:w-full sm:max-w-md"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h2 className="mt-6 text-center text-3xl font-extrabold text-blue-600">
          Select Your Role
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Welcome, {userData.username || userData.email}! Please choose your role to continue.
        </p>
      </motion.div>

      <motion.div
        className="mt-8 sm:mx-auto sm:w-full sm:max-w-md"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2 }}
      >
        <div className="bg-white py-8 px-4 shadow-lg border border-gray-200 sm:rounded-lg sm:px-10">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="role" className="block text-sm font-medium text-gray-700">
                Role
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Users className="h-5 w-5 text-gray-500" aria-hidden="true" />
                </div>
                <select
                  id="role"
                  required
                  value={role}
                  onChange={handleRoleChange}
                  className="block w-full px-3 py-2 pl-10 bg-white border border-gray-300 rounded-md shadow-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                >
                  <option value="">Select your role</option>
                  <option value="teacher">Teacher</option>
                  <option value="student">Student</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-150 ease-in-out disabled:opacity-50"
              disabled={loading || !role}
            >
              {loading ? (
                <>
                  <Loader className="mr-2 h-5 w-5 animate-spin" aria-hidden="true" />
                  Saving...
                </>
              ) : (
                <>
                  <ArrowRight className="mr-2 h-5 w-5" aria-hidden="true" />
                  Continue
                </>
              )}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default RoleSelectionPage;