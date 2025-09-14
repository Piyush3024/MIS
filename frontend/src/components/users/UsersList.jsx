import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Edit,
  Trash2,
  Lock,
  Unlock,
  Filter,
  UserCircle,
  Mail,
  Calendar,
  Phone,
  Shield,
  BookOpen,
  ShieldAlert,
  Plus,
  CheckCircle,
  Users,
} from "lucide-react";

import { useUserStore } from "../../stores/useUserStore.js";
import { useNavigate } from "react-router-dom";
import { useLocation } from "react-router-dom";

const UsersList = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredUsers, setFilteredUsers] = useState((users) => users || []);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [sortBy, setSortBy] = useState("created_at");
  const [sortOrder, setSortOrder] = useState("desc");
  const [filters, setFilters] = useState({
    role: "",
    status: "",
    dateRange: "",
  });
  const {
    users,
    teachers,
    students,
    admins,
    loading,
    error,
    getUserById,
    getAllUsers, 
    getAllTeachers, 
    getAllStudents, 
    getAllAdmins,
    deleteUser,
    blockUser,
    unblockUser,
  } = useUserStore();


  const navigate = useNavigate();
  const location = useLocation();

  // Handle incoming role filter from navigation
  // Handle incoming role filter from navigation and load appropriate data
  useEffect(() => {
    if (location.state?.filterRole) {
      const role = location.state.filterRole;
      setFilters((prev) => ({
        ...prev,
        role: role,
      }));

      // Load the appropriate data
      switch (role) {
        case "teacher":
          getAllTeachers();
          break;
        case "student":
          getAllStudents();
          break;
        case "admin":
          getAllAdmins();
          break;
        default:
          getAllUsers();
      }
    }
  }, [
    location.state?.filterRole,
    getAllUsers,
    getAllTeachers,
    getAllStudents,
    getAllAdmins,
  ]);

  useEffect(() => {
    // Determine which data source to use based on role filter
    let sourceData = users; // default to all users

    if (location.state?.filterRole) {
      const role = location.state.filterRole;
      switch (role) {
        case "teacher":
          sourceData = teachers;
          break;
        case "student":
          sourceData = students;
          break;
        case "admin":
          sourceData = admins;
          break;
        default:
          sourceData = users;
      }
    } else if (filters.role) {
      // Handle manual filter selection
      switch (filters.role) {
        case "teacher":
          sourceData = teachers;
          break;
        case "student":
          sourceData = students;
          break;
        case "admin":
          sourceData = admins;
          break;
        default:
          sourceData = users;
      }
    }

    let filtered = [...sourceData];

    // Apply search (keep existing search logic)
    if (searchTerm) {
      filtered = filtered.filter(
        (user) =>
          user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.username?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply status filter (keep existing status filter logic)
    if (filters.status === "active") {
      filtered = filtered.filter((user) => !user.is_blocked);
    } else if (filters.status === "blocked") {
      filtered = filtered.filter((user) => user.is_blocked);
    }

    // Apply sorting (keep existing sorting logic)
    filtered.sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];

      if (sortBy === "created_at" || sortBy === "last_login") {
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
  }, [
    users,
    teachers,
    students,
    admins,
    searchTerm,
    filters,
    sortBy,
    sortOrder,
    location.state?.filterRole,
  ]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const getRoleBadge = (role) => {
    const roleName = typeof role === "object" ? role.name : role;
    const configs = {
      admin: {
        color: "bg-purple-500/20 text-purple-300 border-purple-500/30",
        icon: Shield,
      },
      teacher: {
        color: "bg-blue-500/20 text-blue-300 border-blue-500/30",
        icon: BookOpen,
      },
      student: {
        color: "bg-blue-500/20 text-blue-300 border-blue-500/30",
        icon: UserCircle,
      },
    };

    const config = configs[roleName] || {
      color: "bg-gray-500/20 text-gray-700 border-gray-500/30",
      icon: UserCircle,
    };
    const Icon = config.icon;

    return (
      <span
        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${config.color}`}
      >
        <Icon className="w-3 h-3 mr-1.5" />
        {roleName?.charAt(0).toUpperCase() + roleName?.slice(1) || "Unknown"}
      </span>
    );
  };

  const getStatusBadge = (isBlocked) => {
    return isBlocked ? (
      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-red-500/20 text-red-300 border border-red-500/30">
        <Lock className="w-3 h-3 mr-1.5" />
        Blocked
      </span>
    ) : (
      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-500/20 text-blue-300 border border-blue-500/30">
        <CheckCircle className="w-3 h-3 mr-1.5" />
        Active
      </span>
    );
  };

  const handleEdit = async (userId) => {
    const user = await getUserById(userId);
    navigate(`/secret-dashboard/user`, {
      state: {
        user,
        activeTab: "create",
      },
    });
  };

  const handleDelete = async (userId) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      await deleteUser(userId);
    }
  };

  const handleBlock = async (userId) => {
    // You might want to add a dialog to select block duration
    const blockDuration = "7days"; // Default to 7 days
    await blockUser(userId, blockDuration);
  };

  const handleUnblock = async (userId) => {
    await unblockUser(userId);
  };

  useEffect(() => {
    if (location.state?.filterRole) {
      const role = location.state.filterRole;
      switch (role) {
        case "teacher":
          getAllTeachers();
          break;
        case "student":
          getAllStudents();
          break;
        case "admin":
          getAllAdmins();
          break;
        default:
          getAllUsers();
      }
    }
  }, [
    location.state?.filterRole,
    getAllUsers,
    getAllTeachers,
    getAllStudents,
    getAllAdmins,
  ]);

  return (
    <div className="space-y-6">
      {/* Main Content */}
      <motion.div
        className="bg-blue-50 backdrop-blur-xl shadow-2xl rounded-2xl overflow-hidden border border-gray-200/50"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <div className="p-6 border-b border-gray-200/50 bg-blue-50">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <Users className="h-6 w-6 text-blue-400" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-800">
                  User Management
                </h2>
                <p className="text-gray-600 text-sm">
                  Manage and monitor all user accounts
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search users..."
                  className="w-64 pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all backdrop-blur-sm"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              {/* Filter Toggle */}
              <button
                onClick={() => setIsFilterOpen(!isFilterOpen)}
                className={`flex items-center px-4 py-2.5 rounded-xl transition-all backdrop-blur-sm ${
                  isFilterOpen || Object.values(filters).some((f) => f)
                    ? "bg-blue-500 text-white border border-blue-500/30"
                    : "bg-white text-gray-700 hover:bg-gray-100/50 border border-gray-300/30"
                }`}
              >
                <Filter className="h-4 w-4 mr-2" />
                Filters
                {Object.values(filters).some((f) => f) && (
                  <span className="ml-2 px-1.5 py-0.5 bg-blue-500 rounded-full text-xs text-gray-800">
                    {Object.values(filters).filter((f) => f).length}
                  </span>
                )}
              </button>

              {/* Add User */}
              <button
                onClick={() =>
                  navigate("/secret-dashboard/user", {
                    state: { activeTab: "create" },
                  })
                }
                className="flex items-center px-4 py-2.5 bg-gradient-to-r from-blue-500 to-blue-500 text-white border-y-0 rounded-xl hover:from-blue-600 hover:to-blue-600 transition-all shadow-lg"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add User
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
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Role
                    </label>
                    <select
                      name="role"
                      value={filters.role}
                      onChange={handleFilterChange}
                      className="w-full bg-white border border-gray-300 rounded-lg py-2.5 px-4 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50 backdrop-blur-sm"
                    >
                      <option value="">All Roles</option>
                      <option value="admin">Admin</option>
                      <option value="teacher">Teacher</option>
                      <option value="student">Student</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Status
                    </label>
                    <select
                      name="status"
                      value={filters.status}
                      onChange={handleFilterChange}
                      className="w-full bg-white border border-gray-300 rounded-lg py-2.5 px-4 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50 backdrop-blur-sm"
                    >
                      <option value="">All Status</option>
                      <option value="active">Active</option>
                      <option value="blocked">Blocked</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Sort By
                    </label>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="w-full bg-white border border-gray-300 rounded-lg py-2.5 px-4 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50 backdrop-blur-sm"
                    >
                      <option value="created_at">Join Date</option>
                      <option value="full_name">Name</option>
                      <option value="last_login">Last Login</option>
                      <option value="role">Role</option>
                    </select>
                  </div>

                  <div className="flex items-end">
                    <button
                      onClick={() => {
                        setFilters({ role: "", status: "", dateRange: "" });
                        setSortBy("created_at");
                        setSortOrder("desc");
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
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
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
            <UserCircle className="mx-auto h-16 w-16 text-gray-600 mb-4" />
            <p className="text-gray-600 text-lg">
              No users found matching your criteria.
            </p>
            <button className="mt-4 px-4 py-2 bg-blue-500 text-gray-800 rounded-lg hover:bg-blue-600 transition-colors">
              Add First User
            </button>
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
                    Activity
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700/50">
                {filteredUsers.map((user, index) => (
                  <motion.tr
                    key={user.user_id}
                    className={`hover:bg-white/80 transition-all duration-200 `}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="relative">
                          <img
                            className="h-12 w-12 rounded-full object-cover ring-2 ring-gray-600/50"
                            src={user.image || "./ai.jpg"}
                            alt={user.full_name}
                            onError={(e) => {
                              e.target.src = "";
                              e.target.style.display = "none";
                              e.target.nextSibling.style.display = "flex";
                            }}
                          />
                          <div className="hidden h-12 w-12 bg-gradient-to-br from-blue-500 to-blue-500 rounded-full items-center justify-center ring-2 ring-gray-600/50">
                            <UserCircle className="h-6 w-6 text-gray-800" />
                          </div>
                          {user.email_verified && !user.is_blocked && (
                            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-blue-500 rounded-full border-2 border-gray-800"></div>
                          )}
                          {user.is_blocked && (
                            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-gray-800"></div>
                          )}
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
                        {getStatusBadge(user.is_blocked)}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center text-sm text-gray-700">
                          <Calendar className="h-4 w-4 mr-2 text-gray-600" />
                          Joined{" "}
                          {new Date(user.created_at).toLocaleDateString()}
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
                        {user.is_blocked ? (
                          <button
                            onClick={() => handleUnblock(user.user_id)}
                            className="p-2 text-blue-400 hover:text-blue-300 hover:bg-blue-500/10 rounded-lg transition-all"
                            title="Unblock User"
                          >
                            <Unlock className="h-4 w-4" />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleBlock(user.user_id)}
                            className="p-2 text-amber-400 hover:text-amber-300 hover:bg-amber-500/10 rounded-lg transition-all"
                            title="Block User"
                          >
                            <Lock className="h-4 w-4" />
                          </button>
                        )}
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
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default UsersList;
