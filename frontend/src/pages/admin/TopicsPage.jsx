import {
  PlusCircle,
  BookOpen,
  BarChart3,
  Clock,
  ListChecks,
} from "lucide-react";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import CreateTopicForm from "../../components/topic/CreateTopicForm.jsx";
import TopicsList from "../../components/topic/TopicsList.jsx";
import { useLocation } from "react-router-dom";
import { useTopicStore } from "../../stores/useTopicStore.js";

const tabs = [
  { id: "create", label: "Add Topic", icon: PlusCircle, color: "from-emerald-400 to-blue-400" },
  { id: "topics", label: "Topics", icon: BookOpen, color: "from-purple-400 to-pink-400" },
  // { id: "analytics", label: "Analytics", icon: BarChart },
];

const TopicsPage = () => {
  const [activeTab, setActiveTab] = useState("topics");
  const location = useLocation();
  const { fetchAllTopics, topics } = useTopicStore();

  useEffect(() => {
    if (location.state?.activeTab) {
      setActiveTab(location.state.activeTab);
    }
  }, [location.state]);

  useEffect(() => {
    fetchAllTopics();
  }, [fetchAllTopics]);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
  };

  // Calculate statistics
  const totalTopics = topics?.length || 0;
  const recentTopics = topics
    ? topics.filter(
        (topic) =>
          new Date(topic.created_at) >
          new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      ).length
    : 0;

  return (
    <div className="min-h-screen relative">
      <div className="relative z-10 container mx-auto px-4 py-16">
        {/* Enhanced Header */}
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-emerald-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
            Admin Dashboard/Topics
          </h1>
          <div className="w-24 h-1 bg-gradient-to-r from-emerald-400 to-blue-400 mx-auto rounded-full" />
        </motion.div>

        {/* Statistics Cards */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-lg shadow-lg p-6 flex items-center">
            <div className="rounded-full bg-emerald-500/20 p-3 mr-4">
              <ListChecks className="h-8 w-8 text-white" />
            </div>
            <div>
              <p className="text-emerald-100 text-sm font-medium">
                Total Topics
              </p>
              <h3 className="text-white text-2xl font-bold">{totalTopics}</h3>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg shadow-lg p-6 flex items-center">
            <div className="rounded-full bg-blue-500/20 p-3 mr-4">
              <Clock className="h-8 w-8 text-white" />
            </div>
            <div>
              <p className="text-blue-100 text-sm font-medium">
                Recent Additions
              </p>
              <h3 className="text-white text-2xl font-bold">{recentTopics}</h3>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-600 to-purple-800 rounded-lg shadow-lg p-6 flex items-center">
            <div className="rounded-full bg-purple-500/20 p-3 mr-4">
              <BarChart3 className="h-8 w-8 text-white" />
            </div>
            <div>
              <p className="text-purple-100 text-sm font-medium">
                Active Topics
              </p>
              <h3 className="text-white text-2xl font-bold">{totalTopics}</h3>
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
                         : "bg-white text-gray-700 hover:bg-gray-50 border border-gray-200/50 backdrop-blur-sm"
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
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === "create" && <CreateTopicForm />}
          {activeTab === "topics" && <TopicsList />}
        </motion.div>
      </div>
    </div>
  );
};

export default TopicsPage;
