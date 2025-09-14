import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Edit,
  Trash2,
  Lock,
  Unlock,
  Filter,
  Mail,
  Calendar,
  Phone,
  BookOpen,
  ShieldAlert
} from "lucide-react";
import { useUserStore } from "../../stores/useUserStore.js";
import { useNavigate } from "react-router-dom";

const TeachersList = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredTeachers, setFilteredTeachers] = useState([]);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState({
    status: "",
  });

  console.log("TEACHERS LIST RENDERED");

  const navigate = useNavigate();

  const {
    teachers,
    loading,
    error,
    getUserById,
    deleteUser,
    blockUser,
    unblockUser,
  } = useUserStore();

  console.log("Teachers: ",teachers)

  useEffect(() => {
    // Apply filters and search
    let filtered = [...teachers];

    // Apply search
    if (searchTerm) {
      filtered = filtered.filter(
        (teacher) =>
          teacher.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          teacher.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          teacher.username?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply status filter
    if (filters.status === "active") {
      filtered = filtered.filter((teacher) => !teacher.is_blocked);
    } else if (filters.status === "blocked") {
      filtered = filtered.filter((teacher) => teacher.is_blocked);
    }

    setFilteredTeachers(filtered);
  }, [teachers, searchTerm, filters]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters({
      ...filters,
      [name]: value,
    });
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
    if (window.confirm("Are you sure you want to delete this teacher?")) {
      await deleteUser(userId);
    }
  };

  const handleBlock = async (userId) => {
    const blockDuration = "7days"; // Default to 7 days
    await blockUser(userId, blockDuration);
  };

  const handleUnblock = async (userId) => {
    await unblockUser(userId);
  };

  return (
    <motion.div
      className="bg-white shadow-xl rounded-xl overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="p-6 border-b border-gray-200">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-emerald-300">Teachers</h2>
            <p className="text-gray-600 text-sm mt-1">Manage and monitor teacher accounts</p>
          </div>

          <div className="flex flex-col sm:flex-row w-full md:w-auto gap-3">
            <div className="relative flex-grow md:flex-grow-0">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 h-5 w-5" />
              <input
                type="text"
                placeholder="Search teachers..."
                className="w-full md:w-64 pl-10 pr-4 py-2.5 bg-gray-700 border border-gray-300 rounded-lg text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className={`flex items-center justify-center px-4 py-2.5 rounded-lg transition-all ${
                isFilterOpen
                  ? "bg-emerald-600 text-gray-800"
                  : "bg-gray-700 text-gray-700 hover:bg-gray-100"
              }`}
            >
              <Filter className="h-5 w-5 mr-2" />
              Filters
            </button>
          </div>
        </div>

        <AnimatePresence>
          {isFilterOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 bg-white rounded-lg p-4"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  name="status"
                  value={filters.status}
                  onChange={handleFilterChange}
                  className="w-full bg-white border border-gray-300 rounded-lg py-2.5 px-4 text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">All Status</option>
                  <option value="active">Active</option>
                  <option value="blocked">Blocked</option>
                </select>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
        </div>
      ) : error ? (
        <div className="p-6 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-red-100 text-red-500 mb-4">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <p className="text-red-400">{error}</p>
        </div>
      ) : filteredTeachers.length === 0 ? (
        <div className="p-12 text-center">
          <BookOpen className="mx-auto h-12 w-12 text-gray-600 mb-4" />
          <p className="text-gray-600">No teachers found matching your criteria.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-700">
            <thead className="bg-white">
              <tr>
                <th scope="col" className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Teacher
                </th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Contact
                </th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Joined
                </th>
                <th scope="col" className="px-6 py-4 text-right text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {filteredTeachers.map((teacher) => (
                <motion.tr
                  key={teacher.user_id}
                  className="hover:bg-gray-50 transition-colors duration-200"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 bg-gradient-to-r from-blue-500 to-emerald-500 rounded-full flex items-center justify-center">
                        <BookOpen className="h-6 w-6 text-gray-800" />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-800">
                          {teacher.full_name}
                        </div>
                        <div className="text-sm text-gray-600">
                          @{teacher.username}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-700">
                      <div className="flex items-center">
                        <Mail className="h-4 w-4 mr-2 text-gray-600" />
                        {teacher.email}
                      </div>
                      {teacher.phone && (
                        <div className="flex items-center mt-1">
                          <Phone className="h-4 w-4 mr-2 text-gray-600" />
                          {teacher.phone}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {teacher.is_blocked ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        <Lock className="w-3 h-3 mr-1" />
                        Blocked
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        <Unlock className="w-3 h-3 mr-1" />
                        Active
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-2 text-gray-600" />
                      {new Date(teacher.created_at).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleEdit(teacher.user_id)}
                        className="text-blue-400 hover:text-blue-300 p-1.5 rounded-lg hover:bg-blue-900/20 transition-colors"
                        title="Edit Teacher"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      {teacher.is_blocked ? (
                        <button
                          onClick={() => handleUnblock(teacher.user_id)}
                          className="text-green-400 hover:text-green-300 p-1.5 rounded-lg hover:bg-green-900/20 transition-colors"
                          title="Unblock Teacher"
                        >
                          <Unlock className="h-4 w-4" />
                        </button>
                      ) : (
                        <button
                          onClick={() => handleBlock(teacher.user_id)}
                          className="text-amber-400 hover:text-amber-300 p-1.5 rounded-lg hover:bg-amber-900/20 transition-colors"
                          title="Block Teacher"
                        >
                          <Lock className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(teacher.user_id)}
                        className="text-red-400 hover:text-red-300 p-1.5 rounded-lg hover:bg-red-900/20 transition-colors"
                        title="Delete Teacher"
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
  );
};

export default TeachersList;

