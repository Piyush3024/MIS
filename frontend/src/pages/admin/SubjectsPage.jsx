import { PlusCircle, ShoppingBasket, BookOpen, TrendingUp, ListChecks } from "lucide-react"; // Added new icons
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import CreateSubjectForm from "../../components/subjects/CreateSubjectForm.jsx";
import SubjectsList from "../../components/subjects/SubjectsList.jsx";
import { useLocation } from "react-router-dom";
import { useSubjectStore } from "../../stores/useSubjectStore.js";

const tabs = [
  { id: "create", label: "Add Subject", icon: PlusCircle, color: "from-emerald-400 to-blue-400" }, 
  { id: "subjects", label: "View Subjects", icon: ShoppingBasket, color: "from-purple-400 to-pink-400" } 
  
];

const SubjectsPage = () => {
  const [activeTab, setActiveTab] = useState("subjects");
  const location = useLocation();
  const { fetchAllSubjects, subjects } = useSubjectStore(); // Added subjects from store

  useEffect(() => {
    if (location.state?.activeTab) {
      setActiveTab(location.state.activeTab);
    }
  }, [location.state]);

  useEffect(() => {
    fetchAllSubjects();
  }, [fetchAllSubjects]);

  // Calculate stats (assuming subjects array has relevant data)
  const totalSubjects = subjects?.length || 0;
  // Placeholder for active subjects, adjust if you have a specific flag
  const activeSubjects = subjects?.filter(s => s.isActive).length || totalSubjects; 
  const recentAdditions = Math.min(5, totalSubjects); 


  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
  } 

  return (
    <div className="min-h-screen relative "> {/* Removed h-screen and overflow-auto for better scroll on content basis */}
      <div className="relative z-10 container mx-auto px-4 py-16">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-emerald-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
            Admin Dashboard/Subjects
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
          <div className="bg-gradient-to-r from-sky-600 to-sky-700 rounded-lg p-6 text-white">
            <div className="flex items-center">
              <ListChecks className="h-8 w-8 mr-4" />
              <div>
                <p className="text-sky-100">Total Subjects</p>
                <p className="text-2xl font-bold">{totalSubjects}</p>
              </div>
            </div>
          </div>
          <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-lg p-6 text-white">
            <div className="flex items-center">
              <BookOpen className="h-8 w-8 mr-4" />
              <div>
                <p className="text-indigo-100">Active Subjects</p> {/* Modify if you have an 'isActive' property */}
                <p className="text-2xl font-bold">{activeSubjects}</p>
              </div>
            </div>
          </div>
          <div className="bg-gradient-to-r from-pink-600 to-pink-700 rounded-lg p-6 text-white">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 mr-4" />
              <div>
                <p className="text-pink-100">Recent Additions</p>
                <p className="text-2xl font-bold">{recentAdditions}</p>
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
          key={activeTab} // Ensures re-render on tab change for animation
          initial={{ opacity: 0, x: activeTab === 'create' ? -20 : 20 }} // Different entry for different tabs
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: activeTab === 'create' ? 20 : -20 }}
          transition={{ duration: 0.5 }}
        >
          {activeTab === "create" && <CreateSubjectForm />}
          {activeTab === "subjects" && <SubjectsList />}
        </motion.div>
      </div>
    </div>
  );
};

export default SubjectsPage;
