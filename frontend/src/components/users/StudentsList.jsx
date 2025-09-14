import { useState, useEffect } from "react";
import { motion } from "framer-motion";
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
} from "lucide-react";
import { useUserStore } from "../../stores/useUserStore.js";
import { useNavigate } from "react-router-dom";

const StudentsList = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState({
    status: "",
  });

  const {
    students,
    loading,
    error,
    getUserById,
    // updateUser,
    deleteUser,
    blockUser,
    unblockUser,
  } = useUserStore();

  const navigate = useNavigate();

  useEffect(() => {
    // Apply filters and search
    let filtered = [...students];

    // Apply search
    if (searchTerm) {
      filtered = filtered.filter(
        (student) =>
          student.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          student.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          student.username?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply status filter
    if (filters.status === "active") {
      filtered = filtered.filter((student) => !student.is_blocked);
    } else if (filters.status === "blocked") {
      filtered = filtered.filter((student) => student.is_blocked);
    }

    setFilteredStudents(filtered);
  }, [students, searchTerm, filters]);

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
      user: userToEdit,  // Change userToEdit to user
      activeTab: "create",
    },
  });
};
  const handleDelete = async (userId) => {
    if (window.confirm("Are you sure you want to delete this student?")) {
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
      className="bg-white shadow-lg rounded-lg p-6 mb-8 max-w-6xl mx-auto"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
        <h2 className="text-2xl font-semibold text-emerald-300 mb-4 sm:mb-0">
          Students
        </h2>

        <div className="flex flex-col sm:flex-row w-full sm:w-auto gap-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Search students..."
              className="pl-10 pr-4 py-2 bg-gray-700 border border-gray-300 rounded-md text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-600" />
          </div>

          <button
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className="flex items-center px-4 py-2 bg-gray-700 border border-gray-300 rounded-md text-gray-800 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <Filter className="mr-2 h-4 w-4" />
            Filters
          </button>
        </div>
      </div>

      {isFilterOpen && (
        <div className="bg-gray-700 p-4 rounded-md mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
              className="w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="blocked">Blocked</option>
            </select>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
        </div>
      ) : error ? (
        <div className="text-red-400 p-4 text-center">{error}</div>
      ) : filteredStudents.length === 0 ? (
        <div className="text-gray-600 p-4 text-center">
          No students found matching your criteria.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-700">
            <thead className="bg-gray-700">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider"
                >
                  Student
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider"
                >
                  Contact
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider"
                >
                  Status
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider"
                >
                  Joined
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider"
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-700">
              {filteredStudents.map((student) => (
                <tr key={student.user_id} className="hover:bg-gray-750">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gray-600 flex items-center justify-center">
                        {student.profile_image ? (
                          <img
                            src={student.profile_image}
                            alt={student.full_name}
                            className="h-10 w-10 rounded-full"
                          />
                        ) : (
                          <UserCircle className="h-6 w-6 text-green-300" />
                        )}
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-800">
                          {student.full_name}
                        </div>
                        <div className="text-sm text-gray-600">
                          @{student.username}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-700 mb-1">
                      <Mail className="h-4 w-4 text-gray-600 mr-2" />
                      {student.email}
                    </div>
                    {student.phone && (
                      <div className="flex items-center text-sm text-gray-600">
                        <Phone className="h-4 w-4 text-gray-500 mr-2" />
                        {student.phone}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {student.is_blocked ? (
                      <div className="flex items-center text-sm text-red-400">
                        <Lock className="h-4 w-4 mr-2" />
                        Blocked until {new Date(student.blocked_until).toLocaleDateString()}
                      </div>
                    ) : (
                      <div className="flex items-center text-sm text-green-400">
                        <Unlock className="h-4 w-4 mr-2" />
                        Active
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 text-gray-600 mr-2" />
                      {new Date(student.created_at).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEdit(student.user_id)}
                        className="text-blue-400 hover:text-blue-300"
                        title="Edit"
                      >
                        <Edit className="h-5 w-5" />
                      </button>
                      {student.is_blocked ? (
                        <button
                          onClick={() => handleUnblock(student.user_id)}
                          className="text-green-400 hover:text-green-300"
                          title="Unblock"
                        >
                          <Unlock className="h-5 w-5" />
                        </button>
                      ) : (
                        <button
                          onClick={() => handleBlock(student.user_id)}
                          className="text-yellow-400 hover:text-yellow-300"
                          title="Block"
                        >
                          <Lock className="h-5 w-5" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(student.user_id)}
                        className="text-red-400 hover:text-red-300"
                        title="Delete"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </motion.div>
  );
};

export default StudentsList;