import { PlusCircle, FileText, BarChart, BookOpen, Clock, FileCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import CreateStudyMaterialForm from "../../components/studymaterial/CreateStudyMaterialsForm.jsx";
import StudyMaterialsList from "../../components/studymaterial/StudyMaterialsList.jsx";
import { useLocation } from "react-router-dom";
import { useStudyMaterialStore } from "../../stores/useStudyMaterialStore.js";

const tabs = [
  { id: "create", label: "Upload Material", icon: PlusCircle, color: "from-emerald-400 to-blue-400" },
  { id: "study-materials", label: "Materials", icon: FileText, color: "from-purple-400 to-pink-400" },
  
];

const StudyMaterialsPage = () => {
  const [activeTab, setActiveTab] = useState("study-materials");
  const location = useLocation();
  const { resetStudyMaterialState, fetchAllStudyMaterials, studyMaterials } = useStudyMaterialStore();
  const [stats, setStats] = useState({
    total: 0,
    recent: 0,
    active: 0,
  });

  useEffect(() => {
    if (location.state?.activeTab) {
      setActiveTab(location.state.activeTab);
    }
  }, [location.state]);

  useEffect(() => {
    // Reset state when component mounts to ensure fresh data
    resetStudyMaterialState();
    fetchAllStudyMaterials();
  }, [resetStudyMaterialState, fetchAllStudyMaterials]);

  // Calculate statistics when study materials change
  useEffect(() => {
    if (studyMaterials && studyMaterials.length > 0) {
      // Get current date and date 30 days ago
      const now = new Date();
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      
      // Count recent materials (uploaded in the last 30 days)
      const recentCount = studyMaterials.filter(material => {
        const uploadDate = new Date(material.created_at);
        return uploadDate >= thirtyDaysAgo;
      }).length;
      
      setStats({
        total: studyMaterials.length,
        recent: recentCount,
        active: studyMaterials.length, // Assuming all materials are active
      });
    }
  }, [studyMaterials]);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
  }

  return (
    <div className="min-h-screen relative">
      <div className="relative z-10 container mx-auto px-4 py-16">
       <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-emerald-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
            Admin Dashboard/Study Materials
          </h1>
          <div className="w-24 h-1 bg-gradient-to-r from-emerald-400 to-blue-400 mx-auto rounded-full" />
        </motion.div>

        {/* Statistics Cards */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Total Materials Card */}
          <div className="bg-gradient-to-r from-blue-500 to-blue-700 rounded-lg shadow-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium opacity-80">Total Materials</p>
                <p className="text-3xl font-bold mt-1">{stats.total}</p>
              </div>
              <div className="p-3 bg-white bg-opacity-30 rounded-full">
                <BookOpen className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>

          {/* Recent Materials Card */}
          <div className="bg-gradient-to-r from-emerald-500 to-emerald-700 rounded-lg shadow-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium opacity-80">Recent Uploads (30 days)</p>
                <p className="text-3xl font-bold mt-1">{stats.recent}</p>
              </div>
              <div className="p-3 bg-white bg-opacity-30 rounded-full">
                <Clock className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>

          {/* Active Materials Card */}
          <div className="bg-gradient-to-r from-purple-500 to-purple-700 rounded-lg shadow-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium opacity-80">Active Materials</p>
                <p className="text-3xl font-bold mt-1">{stats.active}</p>
              </div>
              <div className="p-3 bg-white bg-opacity-30 rounded-full">
                <FileCheck className="h-6 w-6 text-white" />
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

        {/* Tab Content with Animation */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="min-h-[400px]"
        >
          {activeTab === "create" && <CreateStudyMaterialForm />}
          {activeTab === "study-materials" && <StudyMaterialsList />}
          {activeTab === "analytics" && (
            <div className="bg-white shadow-lg rounded-lg p-8 mb-8 max-w-4xl mx-auto">
              <h2 className="text-2xl font-semibold mb-6 text-emerald-300">
                Materials Analytics
              </h2>
              <p className="text-gray-700">Coming soon...</p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default StudyMaterialsPage;