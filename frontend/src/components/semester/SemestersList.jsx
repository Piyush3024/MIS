import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { Trash, PenBox, PlusCircle, Calendar, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { useSemesterStore } from "../../stores/useSemesterStore.js";
import { useCourseStore } from "../../stores/useCourseStore.js";
import { useNavigate } from "react-router-dom";
import { useLocation } from "react-router-dom";

const SemestersList = () => {
  const location = useLocation();
  const { deleteSemester, semesters } = useSemesterStore();
  const { fetchCourseTitles } = useCourseStore();
  const navigate = useNavigate();
  const [courseNames, setCourseNames] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterBy, setFilterBy] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState("name");
  const semestersPerPage = 8;

  useEffect(() => {
    if (location.state?.setSearchTerm) {
      setSearchTerm(location.state.setSearchTerm);
    }
  }, [location.state?.setSearchTerm]);

  useEffect(() => {
    const loadSemesters = async () => {
      setLoading(true);

      if (semesters && semesters.length > 0) {
        const courseIds = [
          ...new Set(semesters.map((semester) => semester.course_id)),
        ];

        const response = await fetchCourseTitles(courseIds);
        const courseTitlesData = response.data;

        if (Array.isArray(courseTitlesData)) {
          const courseMap = {};
          courseTitlesData.forEach((course) => {
            courseMap[course.course_id] = course.course_name;
          });
          setCourseNames(courseMap);
        } else {
          console.error("Invalid courseTitlesData:", courseTitlesData);
        }
      }

      setLoading(false);
    };

    loadSemesters();
  }, [semesters, fetchCourseTitles]);

  const handleEditSemester = (semester) => {
    navigate(`/secret-dashboard/semesters`, {
      state: {
        semester,
        activeTab: "create",
      },
    });
  };

  const handleAddSubjects = (semester) => {
    navigate(`/secret-dashboard/subjects`, {
      state: {
        semester,
        activeTab: "create",
      },
    });
  };

  // Filter and search logic
  const filteredSemesters = semesters?.filter((semester) => {
    const matchesSearch = 
      semester.semester_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(semester.semester_number).includes(searchTerm.toLowerCase()) ||
      (courseNames[semester.course_id] || "").toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterBy === "all") return matchesSearch;
    if (filterBy === "recent") {
      return matchesSearch && semester.semester_id > Math.max(...semesters.map(s => s.semester_id)) - 5;
    }
    return matchesSearch;
  });

  // Sort logic
  const sortedSemesters = filteredSemesters?.sort((a, b) => {
    if (sortBy === "name") return a.semester_name.localeCompare(b.semester_name);
    if (sortBy === "number") return a.semester_number - b.semester_number;
    if (sortBy === "course") return (courseNames[a.course_id] || "").localeCompare(courseNames[b.course_id] || "");
    return 0;
  });

  // Pagination logic
  const totalPages = Math.ceil(sortedSemesters?.length / semestersPerPage) || 1;
  const startIndex = (currentPage - 1) * semestersPerPage;
  const paginatedSemesters = sortedSemesters?.slice(startIndex, startIndex + semestersPerPage);

  // Reset page when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterBy]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-32 text-gray-800">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        <span className="ml-3">Loading semesters...</span>
      </div>
    );
  }


  const handleSemesterClick = (semester) => {
    navigate(`/secret-dashboard/subjects`, {
      state: {
        semester,
        activeTab: "subjects",
        setSearchTerm: `${semester.course.course_name}-${semester.semester_name}`,
      },
    });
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
              placeholder="Search semesters..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-emerald-50 border border-gray-300 rounded-lg text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Filter and Sort Controls */}
          <div className="flex gap-3">
            <select
              value={filterBy}
              onChange={(e) => setFilterBy(e.target.value)}
              className="px-4 py-2 bg-emerald-50 border border-gray-300 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Semesters</option>
              <option value="recent">Recent</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2 bg-emerald-50 border border-gray-300 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="name">Sort by Name</option>
              <option value="number">Sort by Number</option>
              <option value="course">Sort by Course</option>
            </select>
          </div>
        </div>

        {/* Results Info */}
        <div className="mt-4 text-gray-600 text-sm">
          Showing {paginatedSemesters?.length || 0} of {sortedSemesters?.length || 0} semesters
        </div>
      </motion.div>

      {/* Semesters Table */}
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
                Semester/Year
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Number
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Course
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="bg-white divide-y divide-gray-700">
            {paginatedSemesters?.map((semester) => (
              <tr key={semester.semester_id} className="hover:bg-emerald-50 transition-colors duration-200">
                <td className="px-6 py-4 whitespace-nowrap">
                  <button onClick={() => handleSemesterClick(semester)} className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                      <Calendar className="h-5 w-5 text-gray-800" />
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-800">
                        {semester.semester_name}
                      </div>
                    </div>
                  </button>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 text-xs font-semibold bg-blue-100 text-blue-800 rounded-full">
                    {semester.semester_number}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 text-xs font-semibold bg-blue-100 text-blue-800 rounded-full">
                    {courseNames[semester.course_id] || "Unknown Course"}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => deleteSemester(semester.semester_id)}
                      className="text-red-400 hover:text-red-300 p-1 rounded-full hover:bg-red-900/20 transition-colors"
                    >
                      <Trash className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleEditSemester(semester)}
                      className="text-blue-400 hover:text-blue-300 p-1 rounded-full hover:bg-blue-900/20 transition-colors"
                    >
                      <PenBox className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleAddSubjects(semester)}
                      className="flex items-center gap-1 py-1 px-3 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs transition-colors"
                    >
                      <PlusCircle className="h-3 w-3" />
                      Subjects
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Empty State */}
        {paginatedSemesters?.length === 0 && (
          <div className="text-center py-12">
            <Calendar className="mx-auto h-12 w-12 text-gray-600 mb-4" />
            <p className="text-gray-600">No semesters found matching your criteria.</p>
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

export default SemestersList;