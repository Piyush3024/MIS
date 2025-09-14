import { PlusCircle, ShoppingBasket } from "lucide-react";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BarChart, BookOpen, TrendingUp } from "lucide-react";
import CreateCourseForm from "../components/courses/CreateCourseForm.jsx";
import CoursesList from "../components/courses/CoursesList.jsx";
import { useCourseStore } from "../stores/useCourseStore.js";
import { useLocation } from "react-router-dom";

const tabs = [
  { id: "create", label: "Add Courses", icon: PlusCircle, color: "from-blue-500 to-cyan-500" },
  { id: "courses", label: "Courses", icon: ShoppingBasket, color: "from-green-500 to-lime-500" },
];

const AdminPage = () => {
  const [activeTab, setActiveTab] = useState("courses");
  const location = useLocation();
  const { fetchAllCourses, courses } = useCourseStore();

  useEffect(() => {
    if (location.state?.activeTab) {
      setActiveTab(location.state.activeTab);
    }
  }, [location.state]);

  useEffect(() => {
    fetchAllCourses();
  }, [fetchAllCourses]);
  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
  };

  return (
    <div className="min-h-screen relative ">
      <div className="relative z-10 container mx-auto px-4 py-16">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-emerald-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
            Admin Dashboard
          </h1>
          <div className="w-24 h-1 bg-gradient-to-r from-emerald-400 to-blue-400 mx-auto rounded-full" />
        </motion.div>

        {/* Statistics Cards */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 rounded-lg p-6 text-white">
            <div className="flex items-center">
              <BookOpen className="h-8 w-8 mr-4" />
              <div>
                <p className="text-emerald-100">Total Courses</p>
                <p className="text-2xl font-bold">{courses.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg p-6 text-white">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 mr-4" />
              <div>
                <p className="text-blue-100">Active Courses</p>
                <p className="text-2xl font-bold">{courses.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-gradient-to-r from-purple-600 to-purple-700 rounded-lg p-6 text-white">
            <div className="flex items-center">
              <BarChart className="h-8 w-8 mr-4" />
              <div>
                <p className="text-purple-100">Recent Additions</p>
                <p className="text-2xl font-bold">
                  {Math.min(5, courses.length)}
                </p>
              </div>
            </div>
          </div>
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

        {/* Tab Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          {activeTab === "create" && <CreateCourseForm />}
          {activeTab === "courses" && <CoursesList />}
        </motion.div>
      </div>
    </div>
  );
};

export default AdminPage;
