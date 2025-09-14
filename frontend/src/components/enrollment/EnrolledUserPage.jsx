import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "../../lib/axios.js";

const EnrolledUsersPage = () => {
  const { courseId } = useParams();
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await axios.get(`/courses/${courseId}/users`);
        setUsers(response.data);
        console.log(response.data);
      } catch (error) {
        console.error("Error fetching users:", error);
      }
    };

    fetchUsers();
  }, [courseId]);

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="text-4xl font-bold mb-8 text-emerald-400 text-center">
        Enrolled Users
      </h1>
      <ul className="bg-white rounded-lg p-6 shadow-lg flex flex-col gap-4">
        {users.map((user) => (
          <li
            key={user._id}
            className="text-gray-800 text-lg font-medium flex items-center gap-5"
          >
            <img
              src={user.image}
              alt={user.name}
              className="h-20 w-20 rounded-full object-cover"
            />
            <span>{user.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default EnrolledUsersPage;
