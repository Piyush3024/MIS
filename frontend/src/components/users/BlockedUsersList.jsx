
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Edit,
  Trash2,
  Unlock,
  Filter,
  Lock,
  Mail,
  Phone,
  UserCircle,
  Clock,
  Shield,
  BookOpen,
  ShieldAlert,
} from "lucide-react";
import { useUserStore } from "../../stores/useUserStore.js";
import { useNavigate } from "react-router-dom";

const BlockedUsersList = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [sortBy, setSortBy] = useState("blocked_until");
  const [sortOrder, setSortOrder] = useState("asc");
  const [filters, setFilters] = useState({
    userType: "",
    blockStatus: "",
  });

  const {
    blockedUsers,
    loading,
    error,
    getUserById,
    deleteUser,
    unblockUser,
  } = useUserStore();

  const navigate = useNavigate();

  useEffect(() => {
    // Apply filters and search
    let filtered = [...blockedUsers];

    // Apply search
    if (searchTerm) {
      filtered = filtered.filter(
        (user) =>
          user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.username?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply user type filter
    if (filters.userType === "admin") {
      filtered = filtered.filter((user) => user.role === "admin");
    } else if (filters.userType === "teacher") {
      filtered = filtered.filter((user) => user.role === "teacher");
    } else if (filters.userType === "student") {
      filtered = filtered.filter((user) => user.role === "student");
    }

    // Apply block status filter
    if (filters.blockStatus === "expired") {
      filtered = filtered.filter((user) => new Date(user.blocked_until) <= new Date());
    } else if (filters.blockStatus === "active") {
      filtered = filtered.filter((user) => new Date(user.blocked_until) > new Date());
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];
      
      if (sortBy === "blocked_until" || sortBy === "created_at") {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      }
      
      if (sortOrder === "asc") {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredUsers(filtered);
  }, [blockedUsers, searchTerm, filters, sortBy, sortOrder]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters({
      ...filters,
      [name]: value,
    });
  };

  const handleEdit = async (userId) => {
    const userToEdit = await getUserById(userId);
    navigate(`/secret-dashboard/user`, {
      state: {
        userToEdit,
        activeTab: "create",
      },
    });
  };

  const handleDelete = async (userId) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      await deleteUser(userId);
    }
  };

  const handleUnblock = async (userId) => {
    await unblockUser(userId);
  };

  // Helper function to get user icon based on role
  const getUserIcon = (user) => {
    if (user.profile_image) {
      return (
        <img
          src={user.profile_image}
          alt={user.full_name}
          className="h-12 w-12 rounded-full object-cover ring-2 ring-gray-600/50"
        />
      );
    }

    // Default icon based on role with gradient background
    return (
      <div className="h-12 w-12 bg-gradient-to-br from-red-500 to-orange-500 rounded-full flex items-center justify-center ring-2 ring-gray-600/50">
        <UserCircle className="h-6 w-6 text-gray-800" />
      </div>
    );
  };

  // Helper function to format time remaining
  const getTimeRemaining = (blockedUntil) => {
    const now = new Date();
    const endDate = new Date(blockedUntil);
    const diffTime = endDate - now;

    if (diffTime <= 0) {
      return { text: "Block expired", isExpired: true };
    }

    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor((diffTime % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

    if (diffDays > 0) {
      return { 
        text: `${diffDays} day${diffDays > 1 ? 's' : ''} ${diffHours} hour${diffHours > 1 ? 's' : ''}`,
        isExpired: false 
      };
    } else {
      return { 
        text: `${diffHours} hour${diffHours > 1 ? 's' : ''}`,
        isExpired: false 
      };
    }
  };

  // Helper function to get role badge
  const getRoleBadge = (role) => {
    const roleName = typeof role === 'object' ? role.name : role;
    const configs = {
      admin: { color: "bg-purple-500/20 text-purple-300 border-purple-500/30", icon: Shield },
      teacher: { color: "bg-blue-500/20 text-blue-300 border-blue-500/30", icon: BookOpen },
      student: { color: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30", icon: UserCircle },
    };
    
    const config = configs[roleName] || { 
      color: "bg-gray-500/20 text-gray-700 border-gray-500/30", 
      icon: UserCircle 
    };
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${config.color}`}>
        <Icon className="w-3 h-3 mr-1.5" />
        {roleName?.charAt(0).toUpperCase() + roleName?.slice(1) || 'Unknown'}
      </span>
    );
  };

  // Helper function to get block status badge
  const getBlockStatusBadge = (blockedUntil) => {
    const timeInfo = getTimeRemaining(blockedUntil);
    return timeInfo.isExpired ? (
      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-yellow-500/20 text-yellow-300 border border-yellow-500/30">
        <Clock className="w-3 h-3 mr-1.5" />
        Expired
      </span>
    ) : (
      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-red-500/20 text-red-300 border border-red-500/30">
        <Lock className="w-3 h-3 mr-1.5" />
        Active Block
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Main Content */}
      <motion.div
        className="bg-emerald-50 backdrop-blur-xl shadow-2xl rounded-2xl overflow-hidden border border-gray-200/50"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <div className="p-6 border-b border-gray-200/50 bg-emerald-50">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-red-500/20 rounded-lg">
                <ShieldAlert className="h-6 w-6 text-red-400" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Blocked Users</h2>
                <p className="text-gray-600 text-sm">Manage and monitor blocked user accounts</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search blocked users..."
                  className="w-64 pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500/50 transition-all backdrop-blur-sm"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              
              {/* Filter Toggle */}
              <button
                onClick={() => setIsFilterOpen(!isFilterOpen)}
                className={`flex items-center px-4 py-2.5 rounded-xl transition-all backdrop-blur-sm ${
                  isFilterOpen || Object.values(filters).some(f => f)
                    ? "bg-red-500/20 text-red-300 border border-red-500/30"
                    : "bg-white text-gray-700 hover:bg-gray-100/50 border border-gray-300/30"
                }`}
              >
                <Filter className="h-4 w-4 mr-2" />
                Filters
                {Object.values(filters).some(f => f) && (
                  <span className="ml-2 px-1.5 py-0.5 bg-red-500 rounded-full text-xs text-gray-800">
                    {Object.values(filters).filter(f => f).length}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Advanced Filters */}
          <AnimatePresence>
            {isFilterOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-6 bg-white/80 rounded-xl p-4 backdrop-blur-sm border border-gray-200/30"
              >
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">User Type</label>
                    <select
                      name="userType"
                      value={filters.userType}
                      onChange={handleFilterChange}
                      className="w-full bg-white border border-gray-300 rounded-lg py-2.5 px-4 text-gray-800 focus:outline-none focus:ring-2 focus:ring-red-500/50 backdrop-blur-sm"
                    >
                      <option value="">All User Types</option>
                      <option value="admin">Administrators</option>
                      <option value="teacher">Teachers</option>
                      <option value="student">Students</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Block Status</label>
                    <select
                      name="blockStatus"
                      value={filters.blockStatus}
                      onChange={handleFilterChange}
                      className="w-full bg-white border border-gray-300 rounded-lg py-2.5 px-4 text-gray-800 focus:outline-none focus:ring-2 focus:ring-red-500/50 backdrop-blur-sm"
                    >
                      <option value="">All Blocks</option>
                      <option value="active">Active Blocks</option>
                      <option value="expired">Expired Blocks</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="w-full bg-white border border-gray-300 rounded-lg py-2.5 px-4 text-gray-800 focus:outline-none focus:ring-2 focus:ring-red-500/50 backdrop-blur-sm"
                    >
                      <option value="blocked_until">Block Expiry</option>
                      <option value="full_name">Name</option>
                      <option value="created_at">Join Date</option>
                      <option value="role">Role</option>
                    </select>
                  </div>

                  <div className="flex items-end">
                    <button
                      onClick={() => {
                        setFilters({ userType: "", blockStatus: "" });
                        setSortBy("blocked_until");
                        setSortOrder("asc");
                      }}
                      className="w-full py-2.5 px-4 bg-gray-600/50 text-gray-700 rounded-lg hover:bg-gray-100 transition-all backdrop-blur-sm"
                    >
                      Clear Filters
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500"></div>
          </div>
        ) : error ? (
          <div className="p-12 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-500/20 text-red-400 mb-4">
              <ShieldAlert className="h-8 w-8" />
            </div>
            <p className="text-red-400 text-lg">{error}</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-12 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 mb-4">
              <UserCircle className="h-8 w-8" />
            </div>
            <p className="text-gray-600 text-lg">No blocked users found matching your criteria.</p>
            <p className="text-gray-500 text-sm mt-2">This is actually good news!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="bg-white/80">
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Role & Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Block Details
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700/50">
                {filteredUsers.map((user, index) => {
                  const timeInfo = getTimeRemaining(user.blocked_until);
                  return (
                    <motion.tr
                      key={user.user_id}
                      className="hover:bg-white/80 transition-all duration-200"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <div className="relative">
                            {getUserIcon(user)}
                            {/* Block indicator */}
                            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-gray-800 flex items-center justify-center">
                              <Lock className="h-2 w-2 text-gray-800" />
                            </div>
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-semibold text-gray-800 truncate">
                              {user.full_name}
                            </div>
                            <div className="text-sm text-gray-600 truncate">
                              @{user.username}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          <div className="flex items-center text-sm text-gray-700">
                            <Mail className="h-4 w-4 mr-2 text-gray-600 flex-shrink-0" />
                            <span className="truncate">{user.email}</span>
                          </div>
                          {user.phone && (
                            <div className="flex items-center text-sm text-gray-600">
                              <Phone className="h-4 w-4 mr-2 text-gray-500 flex-shrink-0" />
                              <span className="truncate">{user.phone}</span>
                            </div>
                          )}
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-2">
                          {getRoleBadge(user.role)}
                          {getBlockStatusBadge(user.blocked_until)}
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="space-y-2">
                          <div className="text-sm text-red-400">
                            <div className="flex items-center mb-1">
                              <Lock className="h-4 w-4 mr-2" />
                              Until {new Date(user.blocked_until).toLocaleDateString()}
                            </div>
                            <div className={`flex items-center text-xs ${timeInfo.isExpired ? 'text-yellow-300' : 'text-red-300'}`}>
                              <Clock className="h-3 w-3 mr-2" />
                              {timeInfo.text} {!timeInfo.isExpired && 'remaining'}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleEdit(user.user_id)}
                            className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100/20 rounded-lg transition-all"
                            title="Edit User"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleUnblock(user.user_id)}
                            className="p-2 text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 rounded-lg transition-all"
                            title="Unblock User"
                          >
                            <Unlock className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(user.user_id)}
                            className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-all"
                            title="Delete User"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default BlockedUsersList;