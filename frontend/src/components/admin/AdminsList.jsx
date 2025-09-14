import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Search,
  Edit,
  Trash2,
  Lock,
  Unlock,
  Filter,
  Shield,
  Mail,
  Calendar,
  Phone,
  // UserCircle
} from "lucide-react";
import { useUserStore } from "../../stores/useUserStore.js";
import { useNavigate } from "react-router-dom";

const AdminsList = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredAdmins, setFilteredAdmins] = useState([]);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState({
    status: "",
  });

  const {
    admins,
    loading,
    error,
    getUserById,
    // updateUser,
    deleteUser,
    blockUser,
    unblockUser,
  } = useUserStore();

  const navigate = useNavigate()

  useEffect(() => {
    // Apply filters and search
    let filtered = [...admins];

    // Apply search
    if (searchTerm) {
      filtered = filtered.filter(
        (admin) =>
          admin.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          admin.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          admin.username?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply status filter
    if (filters.status === "active") {
      filtered = filtered.filter((admin) => !admin.is_blocked);
    } else if (filters.status === "blocked") {
      filtered = filtered.filter((admin) => admin.is_blocked);
    }

    setFilteredAdmins(filtered);
  }, [admins, searchTerm, filters]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters({
      ...filters,
      [name]: value,
    });
  };

  const handleEdit = async (userId) => {
    const userToEdit = await getUserById(userId); 
    // console.log("Fetched user data:", userToEdit);
    navigate(`/secret-dashboard/user`, {
      state: {
        userToEdit,
        activeTab: "create",
      },
    });
  };

  const handleDelete = async (userId) => {
    if (window.confirm("Are you sure you want to delete this admin?")) {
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
        <h2 className="text-2xl font-semibold text-blue-300 mb-4 sm:mb-0">
          Administrators
        </h2>

        <div className="flex flex-col sm:flex-row w-full sm:w-auto gap-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Search admins..."
              className="pl-10 pr-4 py-2 bg-gray-700 border border-gray-300 rounded-md text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-600" />
          </div>

          <button
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className="flex items-center px-4 py-2 bg-gray-700 border border-gray-300 rounded-md text-gray-800 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
              className="w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      ) : error ? (
        <div className="text-red-400 p-4 text-center">{error}</div>
      ) : filteredAdmins.length === 0 ? (
        <div className="text-gray-600 p-4 text-center">
          No administrators found matching your criteria.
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
                  Administrator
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
              {filteredAdmins.map((admin) => (
                <tr key={admin.user_id} className="hover:bg-gray-750">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gray-600 flex items-center justify-center">
                        {admin.profile_image ? (
                          <img
                            src={admin.profile_image}
                            alt={admin.full_name}
                            className="h-10 w-10 rounded-full"
                          />
                        ) : (
                          <Shield className="h-6 w-6 text-blue-300" />
                        )}
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-800">
                          {admin.full_name}
                        </div>
                        <div className="text-sm text-gray-600">
                          @{admin.username}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-700 mb-1">
                      <Mail className="h-4 w-4 text-gray-600 mr-2" />
                      {admin.email}
                    </div>
                    {admin.phone && (
                      <div className="flex items-center text-sm text-gray-600">
                        <Phone className="h-4 w-4 text-gray-500 mr-2" />
                        {admin.phone}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {admin.is_blocked ? (
                      <div className="flex items-center text-sm text-red-400">
                        <Lock className="h-4 w-4 mr-2" />
                        Blocked until {new Date(admin.blocked_until).toLocaleDateString()}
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
                      {new Date(admin.created_at).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEdit(admin.user_id)}
                        className="text-blue-400 hover:text-blue-300"
                        title="Edit"
                      >
                        <Edit className="h-5 w-5" />
                      </button>
                      {admin.is_blocked ? (
                        <button
                          onClick={() => handleUnblock(admin.user_id)}
                          className="text-green-400 hover:text-green-300"
                          title="Unblock"
                        >
                          <Unlock className="h-5 w-5" />
                        </button>
                      ) : (
                        <button
                          onClick={() => handleBlock(admin.user_id)}
                          className="text-yellow-400 hover:text-yellow-300"
                          title="Block"
                        >
                          <Lock className="h-5 w-5" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(admin.user_id)}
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

export default AdminsList;
