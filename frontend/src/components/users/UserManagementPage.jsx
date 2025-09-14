

import { useEffect, useState } from "react";
import axios from "../../lib/axios.js";
import { Trash, Eye } from "lucide-react";
import { motion } from "framer-motion";
import { useCourseStore } from "../../stores/useCourseStore.js";

const UserManagementPage = () => {
  const [users, setUsers] = useState([]);
  const [selectedUserCourses, setSelectedUserCourses] = useState([]);
  const [showCoursesModal, setShowCoursesModal] = useState(false);
  const { fetchCourseTitles } = useCourseStore();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await axios.get("/auth/users");
        setUsers(response.data);
      } catch (error) {
        console.error("Error fetching users:", error);
      }
    };

    fetchUsers();
  }, []);

  const handleDeleteUser = async (userId) => {
    try {
      await axios.delete(`/auth/users/${userId}`);
      setUsers(users.filter((user) => user._id !== userId));
    } catch (error) {
      console.error("Error deleting user:", error);
    }
  };

  const handleViewCourses = async (enrolledCourseIds) => {
    try {
      const courseTitles = await fetchCourseTitles(enrolledCourseIds);
      setSelectedUserCourses(courseTitles);
      setShowCoursesModal(true);
    } catch (error) {
      console.error("Error fetching enrolled courses:", error);
    }
  };

  // const handleViewCourses = (enrolledCourses) => {
  //   setSelectedUserCourses(enrolledCourses);
  //   console.log(enrolledCourses)
  //   setShowCoursesModal(true);
  // };


  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="text-4xl font-bold mb-8 text-emerald-400 text-center">
        User Management
      </h1>
      <table className="min-w-full divide-y divide-gray-700">
        <thead className="bg-gray-700">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
              Image
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
              Name
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
              Email
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
              Phone
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
              Address
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-700">
          {users.map((user) => (
            <tr key={user._id} className="hover:bg-gray-700">
              <td className="px-6 py-4 whitespace-nowrap">
                <img
                  src={user.image}
                  alt={user.name}
                  className="h-10 w-10 rounded-full object-cover"
                />
              </td>
              <td className="px-6 py-4 whitespace-nowrap">{user.name}</td>
              <td className="px-6 py-4 whitespace-nowrap">{user.email}</td>
              <td className="px-6 py-4 whitespace-nowrap">{user.number}</td>
              <td className="px-6 py-4 whitespace-nowrap">{user.address}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium flex items-center justify-center gap-5">
                <button
                  onClick={() => handleDeleteUser(user._id)}
                  className="text-red-400 hover:text-red-300"
                >
                  <Trash className="h-5 w-5" />
                </button>
                <button
                  onClick={() => handleViewCourses(user.enrolledCourses)}
                  className="text-blue-600 hover:text-blue-400"
                >
                  <Eye className="h-5 w-5" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showCoursesModal && (
        <motion.div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="bg-white rounded-lg p-6 shadow-lg max-w-lg w-full">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              Enrolled Courses
            </h2>
            {selectedUserCourses.length === 0 ? (
              <p className="text-gray-700"> No enrolled courses</p>
            ) : (
              <ul>
                {selectedUserCourses.map((course) => (
                  <li key={course._id} className="text-gray-700">
                    {course.name}
                  </li>
                ))}
              </ul>
            )}
            {/* <ul>
              {selectedUserCourses.map((course) => (
                <li key={course._id} className="text-gray-700">

                  {course.name}
                </li>
              ))}
            </ul> */}
            <button
              onClick={() => setShowCoursesModal(false)}
              className="mt-4 bg-red-600 text-gray-800 px-4 py-2 rounded"
            >
              Close
            </button>
          </div>
        </motion.div>
      )}

      {/* {showCoursesModal && (
        <motion.div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="bg-white rounded-lg p-6 shadow-lg max-w-lg w-full">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Enrolled Courses</h2>
            <ul>
              {selectedUserCourses.map(course => (
                <li key={course._id} className="text-gray-700">{course.name}</li>
              ))}
            </ul>
            <button onClick={() => setShowCoursesModal(false)} className="mt-4 bg-red-600 text-gray-800 px-4 py-2 rounded">
              Close
            </button>
          </div>
        </motion.div>
      )} */}
    </div>
  );
};

export default UserManagementPage;
