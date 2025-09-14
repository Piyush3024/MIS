import { PlusCircle, Users, ShieldAlert, UserCheck, UserX, BarChart3, TrendingUp, Activity, Clock } from "lucide-react";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useUserStore } from "../../stores/useUserStore.js";
import { useNavigate } from "react-router-dom";


const tabs = [
  { id: "dashboard", label: "Dashboard", icon: BarChart3, color: "from-purple-500 to-pink-500" },
  { id: "all-users", label: "All Users", icon: Users, color: "from-blue-500 to-cyan-500" },
  { id: "teachers", label: "Teachers", icon: UserCheck, color: "from-emerald-500 to-teal-500" },
  { id: "students", label: "Students", icon: Users, color: "from-orange-500 to-red-500" },
  { id: "admins", label: "Admins", icon: ShieldAlert, color: "from-violet-500 to-purple-500" },
  { id: "blocked", label: "Blocked Users", icon: UserX, color: "from-red-500 to-pink-500" },
  { id: "create", label: "Create User", icon: PlusCircle, color: "from-green-500 to-emerald-500" },
]
const StatCard = ({ title, value, change, icon: Icon, color, loading }) => (
  <motion.div
    className="relative overflow-hidden bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm border border-gray-200/50 rounded-2xl p-6 group hover:shadow-2xl hover:shadow-emerald-500/10 transition-all duration-300"
    whileHover={{ scale: 1.02, y: -5 }}
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
  >
    <div className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-10 transition-opacity duration-300" style={{
      background: `linear-gradient(135deg, ${color.split(' ')[1]} 0%, ${color.split(' ')[3]} 100%)`
    }} />
    
    <div className="relative z-10">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-xl bg-gradient-to-r ${color} shadow-lg`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
        {change && (
          <div className={`text-sm font-medium ${
            change > 0 ? 'text-green-400' : change < 0 ? 'text-red-400' : 'text-white'
          }`}>
            {change > 0 ? '+' : ''}{change}%
          </div>
        )}
      </div>
      
      <div className="space-y-1">
        <h3 className="text-sm font-medium text-white uppercase tracking-wide">
          {title}
        </h3>
        {loading ? (
          <div className="h-8 bg-gray-700 rounded animate-pulse" />
        ) : (
          <p className="text-3xl font-bold text-white">
            {typeof value === 'number' ? value.toLocaleString() : value}
          </p>
        )}
      </div>
    </div>
  </motion.div>
);
const Dashboard = () => {
  const { users, teachers, students, admins, blockedUsers, getUsersStats, loading } = useUserStore();
  const [dashboardStats, setDashboardStats] = useState(null);
  const navigate =  useNavigate()

  useEffect(() => {
    getUsersStats().then(setDashboardStats).catch(() => {});
  }, [getUsersStats]);

const handleTabChange = (tabId) => {

  if (tabId === "all-users") {
    navigate(`/secret-dashboard/user`, {
      state: {
        activeTab: "all-users"
      }
    });
  } else if (tabId === "teachers") {
    navigate(`/secret-dashboard/user`, {
      state: {
        activeTab: "all-users",
        filterRole: "teacher"  // Changed from setFilteredUsers to filterRole
      }
    });
  } else if (tabId === "students") {
    navigate(`/secret-dashboard/user`, {
      state: {
        activeTab: "all-users",
        filterRole: "student"  // Changed from setFilteredUsers to filterRole
      }
    });
  } else if (tabId === "admins") {
    navigate(`/secret-dashboard/user`, {
      state: {
        activeTab: "all-users",
        filterRole: "admin"    // Changed from setFilteredUsers to filterRole
      }
    });
  }
};

  const calculateStats = () => {
    const totalUsers = users.length;
    const activeUsers = users.filter(user => !user.is_blocked).length;
    const recentUsers = users.filter(user => {
      const userDate = new Date(user.created_at);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return userDate >= weekAgo;
    }).length;

    return {
      totalUsers,
      teachers: teachers.length,
      students: students.length,
      admins: admins.length,
      blockedUsers: blockedUsers.length,
      activeUsers,
      recentUsers
    };
  };

  const stats_data = calculateStats();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="space-y-8"
    >
      {/* Header Section */}
      <div className="text-center space-y-4">
        <motion.h2 
          className="text-4xl font-bold bg-gradient-to-r from-emerald-400 via-blue-400 to-purple-400 bg-clip-text text-transparent"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          User Management Dashboard
        </motion.h2>
        <motion.p 
          className="text-white text-lg max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          Monitor, manage, and analyze your user base with comprehensive insights and controls.
        </motion.p>
      </div>

      {/* Statistics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Users"
          value={stats_data.totalUsers}
          change={5.2}
          icon={Users}
          color="from-blue-500 to-cyan-500"
          loading={loading}
        />
        <StatCard
          title="Active Users"
          value={stats_data.activeUsers}
          change={2.1}
          icon={Activity}
          color="from-green-500 to-emerald-500"
          loading={loading}
        />
        <StatCard
          title="New This Week"
          value={stats_data.recentUsers}
          change={12.5}
          icon={TrendingUp}
          color="from-purple-500 to-pink-500"
          loading={loading}
        />
        <StatCard
          title="Blocked Users"
          value={stats_data.blockedUsers}
          change={-1.2}
          icon={UserX}
          color="from-red-500 to-orange-500"
          loading={loading}
        />
      </div>

      {/* Role Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <StatCard
          title="Teachers"
          value={stats_data.teachers}
          icon={UserCheck}
          color="from-emerald-500 to-teal-500"
          loading={loading}
        />
        <StatCard
          title="Students"
          value={stats_data.students}
          icon={Users}
          color="from-orange-500 to-red-500"
          loading={loading}
        />
        <StatCard
          title="Administrators"
          value={stats_data.admins}
          icon={ShieldAlert}
          color="from-violet-500 to-purple-500"
          loading={loading}
        />
      </div>

      {/* Quick Actions */}
      <motion.div 
        className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm border border-gray-200/50 rounded-2xl p-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <h3 className="text-2xl font-bold text-white mb-6 flex items-center">
          <Clock className="mr-3 h-6 w-6 text-emerald-400" />
          Quick Actions
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {tabs.slice(1, 5).map((tab, index) => (
            <motion.button
              key={tab.id}
               onClick={() => handleTabChange(tab.id)}
              className={`p-4 rounded-xl bg-gradient-to-r ${tab.color} text-white font-medium hover:shadow-lg transition-all duration-300 transform hover:scale-105`}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + index * 0.1 }}
            >
              <tab.icon className="h-6 w-6 mx-auto mb-2" />
              View {tab.label}
            </motion.button>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Dashboard;