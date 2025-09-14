
import { PlusCircle, Users, UserX, BarChart3 } from "lucide-react";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useUserStore } from "../../stores/useUserStore.js";
import UsersList from "../../components/users/UsersList.jsx";
import BlockedUsersList from "../../components/users/BlockedUsersList.jsx";
import { useLocation } from "react-router-dom";
import CreateUserForm from "../../components/users/CreateUserForm.jsx";
import Dashboard from "../../components/users/Dashboard.jsx"

const tabs = [
  { id: "dashboard", label: "Dashboard", icon: BarChart3, color: "from-purple-500 to-pink-500" },
  { id: "all-users", label: "All Users", icon: Users, color: "from-blue-500 to-cyan-500" },
  { id: "blocked", label: "Blocked Users", icon: UserX, color: "from-red-500 to-pink-500" },
  { id: "create", label: "Create User", icon: PlusCircle, color: "from-green-500 to-emerald-500" },
];


const UserPage = () => {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState("dashboard");
  const { 
    getAllUsers, 
    getAllTeachers, 
    getAllStudents, 
    getAllAdmins, 
    getBlockedUsers,
    clearError,
    loading
  } = useUserStore();

  useEffect(() => {
    if (location.state?.activeTab) {
      setActiveTab(location.state.activeTab);
    }
  }, [location.state]);

  useEffect(() => {
    // Load all data for dashboard
    const loadAllData = async () => {
      try {
        await Promise.all([
          getAllUsers(),
          getAllTeachers(),
          getAllStudents(),
          getAllAdmins(),
          getBlockedUsers()
        ]);
      } catch (error) {
        console.error('Failed to load user data:', error);
      }
    };

    loadAllData();
    clearError();

    return () => {
      clearError();
    };
  }, []);

  const loadTabData = (tabId) => {
    switch (tabId) {
      case "all-users":
        getAllUsers();
        break;
      case "teachers":
        getAllTeachers();
        break;
      case "students":
        getAllStudents();
        break;
      case "admins":
        getAllAdmins();
        break;
      case "blocked":
        getBlockedUsers();
        break;
      default:
        break;
    }
  };

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    if (tabId !== "dashboard" && tabId !== "create") {
      loadTabData(tabId);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 relative overflow-auto">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-3/4 left-3/4 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl animate-pulse delay-2000" />
      </div>

      <div className="relative z-10 container mx-auto px-6 py-8 mt-5">
        {/* Enhanced Header */}
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-emerald-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
            Admin Dashboard/User
          </h1>
          <div className="w-24 h-1 bg-gradient-to-r from-emerald-400 to-blue-400 mx-auto rounded-full" />
        </motion.div>

        {/* Enhanced Tab Navigation */}
        <motion.div 
          className="flex flex-wrap justify-center mb-12 gap-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          {tabs.map((tab, index) => (
            <motion.button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`group relative flex items-center px-6 py-3 rounded-2xl font-medium transition-all duration-300 ${
                activeTab === tab.id
                  ? `bg-gradient-to-r ${tab.color} text-white shadow-lg shadow-emerald-500/25 scale-105`
                  : "bg-white text-gray-700 hover:bg-gray-50  border border-gray-200/50 backdrop-blur-sm"
              }`}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + index * 0.05 }}
            >
              {activeTab === tab.id && (
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent rounded-2xl"
                  layoutId="activeTab"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              <tab.icon className="mr-2 h-5 w-5 relative z-10" />
              <span className="relative z-10">{tab.label}</span>
            </motion.button>
          ))}
        </motion.div>

        {/* Content Area with Loading States */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {activeTab === "dashboard" && <Dashboard />}
            {activeTab === "all-users" && <UsersList />}
            {/* {activeTab === "teachers" && <TeachersList />}
            {activeTab === "students" && <StudentsList />}
            {activeTab === "admins" && <AdminsList />} */}
            {activeTab === "blocked" && <BlockedUsersList />}
            {activeTab === "create" && <CreateUserForm />}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Loading Overlay */}
      <AnimatePresence>
        {loading && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div 
              className="bg-white rounded-2xl p-8 flex flex-col items-center space-y-4"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
            >
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
              <p className="text-white font-medium">Loading...</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserPage;