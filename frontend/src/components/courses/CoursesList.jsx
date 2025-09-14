import { motion } from "framer-motion";
import { useState,useEffect  } from "react";
import { Trash, PenBox, PlusCircle,BookOpen  } from "lucide-react";
import { Search,  ChevronLeft, ChevronRight } from "lucide-react";
import { useCourseStore } from "../../stores/useCourseStore.js";
import { useNavigate } from "react-router-dom";

const CoursesList = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterBy, setFilterBy] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState("name");
  const coursesPerPage = 8;
  const { deleteCourse, courses } = useCourseStore();
  const navigate = useNavigate();

  const handleEditCourse = (course) => {
    navigate(`/secret-dashboard/`, { state: { course, activeTab: "create" } });
    console.log(course);
  };
  const handleAddSem = (course) => {
    navigate(`/secret-dashboard/semesters`, {
      state: { course, activeTab: "create" },
    });
    console.log(course);
  };

  const courseImage = "/coursedefault.jpeg";

  // Helper function to get the correct image URL
  const getImageUrl = (imageUrl) => {
    if (!imageUrl) return courseImage;
    // If the URL is already absolute (starts with http:// or https://), return as is
    if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
      return imageUrl;
    }
    // If it's a relative path, ensure it starts with a forward slash
    return imageUrl.startsWith("/") ? imageUrl : `/${imageUrl}`;
  };

  // Filter and search logic
const filteredCourses = courses?.filter((course) => {
  const matchesSearch = 
    course.course_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.course_code.toLowerCase().includes(searchTerm.toLowerCase());
  
  if (filterBy === "all") return matchesSearch;
  if (filterBy === "recent") {
    // Assuming newer courses have higher IDs
    return matchesSearch && course.course_id > Math.max(...courses.map(c => c.course_id)) - 5;
  }
  return matchesSearch;
});

// Sort logic
const sortedCourses = filteredCourses?.sort((a, b) => {
  if (sortBy === "name") return a.course_name.localeCompare(b.course_name);
  if (sortBy === "code") return a.course_code.localeCompare(b.course_code);
  return 0;
});

// Pagination logic
const totalPages = Math.ceil(sortedCourses?.length / coursesPerPage) || 1;
const startIndex = (currentPage - 1) * coursesPerPage;
const paginatedCourses = sortedCourses?.slice(startIndex, startIndex + coursesPerPage);

// Reset page when search changes
useEffect(() => {
  setCurrentPage(1);
}, [searchTerm, filterBy]);

const handleCourseClick = (course) => {
  navigate(`/secret-dashboard/semesters/`, { state: { course, activeTab: "semesters", setSearchTerm: course.course_name } });
};

  

  return (
    <div className="space-y-6">
      {/* Search and Filter Bar */}
      <motion.div
        className="bg-white rounded-lg p-6"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 h-4 w-4" />
            <input
              type="text"
              placeholder="Search courses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-emerald-50 border border-gray-300 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
  
          {/* Filter and Sort Controls */}
          <div className="flex gap-3">
            <select
              value={filterBy}
              onChange={(e) => setFilterBy(e.target.value)}
              className="px-4 py-2 bg-emerald-50 border border-gray-300 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Courses</option>
              <option value="recent">Recent</option>
            </select>
  
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2 bg-emerald-50 border border-gray-300 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="name">Sort by Name</option>
              <option value="code">Sort by Code</option>
            </select>
          </div>
        </div>
  
        {/* Results Info */}
        <div className="mt-4 text-gray-600 text-sm">
          Showing {paginatedCourses?.length || 0} of {sortedCourses?.length || 0} courses
        </div>
      </motion.div>
  
      {/* Courses Table */}
      <motion.div
        className="bg-white shadow-lg rounded-lg overflow-hidden"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <table className="min-w-full divide-y divide-gray-700">
          <thead className="bg-emerald-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Course
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Code
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
  
          <tbody className="bg-white divide-y divide-gray-700">
            {paginatedCourses?.map((course) => (
              <tr key={course.course_id} className="hover:bg-emerald-50 transition-colors duration-200">
                <td className="px-6 py-4 whitespace-nowrap">
                  <button onClick={() => handleCourseClick(course)} className="flex items-center">
                    <div className="flex-shrink-0 h-12 w-12">
                      <img
                        className="h-12 w-12 rounded-full object-cover border-2 border-gray-300"
                        src={getImageUrl(course.image_url)}
                        alt={course.course_name}
                      />
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-800">
                        {course.course_name}
                      </div>
                      <div className="text-xs text-gray-600 truncate max-w-xs">
                        {course.description}
                      </div>
                    </div>
                  </button>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 text-xs font-semibold bg-blue-100 text-blue-800 rounded-full">
                    {course.course_code}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => deleteCourse(course.course_id)}
                      className="text-red-400 hover:text-red-300 p-1 rounded-full hover:bg-red-900/20 transition-colors"
                    >
                      <Trash className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleEditCourse(course)}
                      className="text-blue-400 hover:text-blue-300 p-1 rounded-full hover:bg-blue-900/20 transition-colors"
                    >
                      <PenBox className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleAddSem(course)}
                      className="flex items-center gap-1 py-1 px-3 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs transition-colors"
                    >
                      <PlusCircle className="h-3 w-3" />
                      Sem/Year
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
  
        {/* Empty State */}
        {paginatedCourses?.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="mx-auto h-12 w-12 text-gray-600 mb-4" />
            <p className="text-gray-600">No courses found matching your criteria.</p>
          </div>
        )}
      </motion.div>
  
      {/* Pagination */}
      {totalPages > 1 && (
        <motion.div
          className="flex items-center justify-between bg-white rounded-lg p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <div className="text-gray-600 text-sm">
            Page {currentPage} of {totalPages}
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="flex items-center gap-1 px-3 py-2 rounded-lg bg-emerald-50 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed text-gray-800 text-sm transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>
            
            <div className="flex gap-1">
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`px-3 py-2 rounded-lg text-sm transition-colors ${
                    currentPage === i + 1
                      ? "bg-blue-600 text-gray-800"
                      : "bg-emerald-50 hover:bg-gray-100 text-gray-700"
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="flex items-center gap-1 px-3 py-2 rounded-lg bg-emerald-50 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed text-gray-800 text-sm transition-colors"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
};
export default CoursesList;
