import React, { useState, useEffect } from 'react';
import axios from 'axios';

const CourseList = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/courses`);
        if (response.data.success) {
          
          setCourses(response.data.data);
        }
      } catch (err) {
        console.error('Error fetching courses:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
      {courses.map((course) => {
        console.log('Course image URL:', course.image_url); // Debug log
        return (
          <div key={course.course_id} className="bg-white rounded-lg shadow-md overflow-hidden">
            {course.image_url ? (
              <img
                src={course.image_url}
                alt={course.course_name}
                className="w-full h-48 object-cover"
                onError={(e) => {
                  console.error('Image failed to load:', course.image_url); // Debug log
                  e.target.onerror = null;
                  e.target.src = '/placeholder-course.jpg';
                }}
              />
            ) : (
              <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
                <span className="text-gray-500">No image available</span>
              </div>
            )}
            <div className="p-4">
              <h3 className="text-xl font-semibold mb-2">{course.course_name}</h3>
              <p className="text-gray-600 mb-4">{course.description}</p>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Code: {course.course_code}</span>
                <button className="bg-blue-500 text-gray-800 px-4 py-2 rounded hover:bg-blue-600">
                  View Details
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default CourseList; 