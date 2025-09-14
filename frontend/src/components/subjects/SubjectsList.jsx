import { motion } from "framer-motion";
import { Trash, PenBox, PlusCircle, BookOpen, Search, ChevronLeft, ChevronRight, Filter } from "lucide-react"; // Added Search, ChevronLeft, ChevronRight, Filter
import { useSemesterStore } from "../../stores/useSemesterStore.js";
import { useSubjectStore } from "../../stores/useSubjectStore.js";
import { useCourseStore } from "../../stores/useCourseStore.js";
import { useNavigate } from "react-router-dom";
import { useEffect, useState, useMemo } from "react"; 
import { useLocation } from "react-router-dom";

const SubjectsList = () => {
  const { deleteSubject, subjects, fetchAllSubjects } = useSubjectStore(); // Added fetchAllSubjects
  const { fetchCourseTitles } = useCourseStore();
  const { fetchSemesterTitles } = useSemesterStore();
  const navigate = useNavigate();
  const [courseNames, setCourseNames] = useState({});
  const [semesterNames, setSemesterNames] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterBy, setFilterBy] = useState("all"); // e.g., 'all', 'byCourse', 'bySemester'
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState("name"); // e.g., 'name', 'code'
  const subjectsPerPage = 8;
  const location = useLocation();

  
  useEffect(() => {
    if (location.state?.setSearchTerm) {
      setSearchTerm(location.state.setSearchTerm);
    }
  }, [location.state?.setSearchTerm]);

  useEffect(() => {
    // Fetch all subjects initially if not already fetched by parent
    // This ensures we have data if navigating directly or if store isn't pre-populated
    const initFetch = async () => {
      if (!subjects || subjects.length === 0) {
        await fetchAllSubjects();
      }
    };
    initFetch();
  }, [fetchAllSubjects, subjects]);

  useEffect(() => {
    const loadRelatedData = async () => {
      if (subjects && subjects.length > 0) {
        setLoading(true);
        const courseIds = [
          ...new Set(subjects.map((subject) => subject.course_id)),
        ];
        const semesterIds = [
          ...new Set(subjects.map((subject) => subject.semester_id)),
        ];

        // Fetch course titles
        if (courseIds.length > 0) {
          const courseResponse = await fetchCourseTitles(courseIds);
          const courseTitlesData = courseResponse.data;
          if (Array.isArray(courseTitlesData)) {
            const courseMap = {};
            courseTitlesData.forEach((course) => {
              courseMap[course.course_id] = {
                name: course.course_name,
                code: course.course_code
              };
            });
            setCourseNames(courseMap);
          } else {
            console.error("Invalid courseTitlesData:", courseTitlesData);
          }
        }

        // Fetch semester titles
        if (semesterIds.length > 0) {
          const semesterResponse = await fetchSemesterTitles(semesterIds);
          const semesterTitlesData = semesterResponse.data;
          if (Array.isArray(semesterTitlesData)) {
            const semesterMap = {};
            semesterTitlesData.forEach((semester) => {
              semesterMap[semester.semester_id] = semester.semester_name;
            });
            setSemesterNames(semesterMap);
          } else {
            console.error("Invalid semesterTitlesData:", semesterTitlesData);
          }
        }
        setLoading(false);
      } else {
        setLoading(false); // No subjects, so not loading
      }
    };

    loadRelatedData();
  }, [subjects, fetchCourseTitles, fetchSemesterTitles]);

  const handleEditSubject = (subject) => {
    navigate(`/secret-dashboard/subjects`, {
      state: {
        subject,
        activeTab: "create",
      },
    });
  };

  const handleAddChapters = (subject) => {
    navigate(`/secret-dashboard/chapters`, {
      state: {
        subject,
        activeTab: "create",
      },
    });
  };

  const handleViewResources = (subject) => {
    navigate(`/secret-dashboard/materials`, {
      state: {
        subject,
        activeTab: "create",
      },
    });
  };

  // Memoized filtered and sorted subjects
  const processedSubjects = useMemo(() => {
    let filtered = subjects || [];

    // Search
    if (searchTerm) {
      const searchTerms = searchTerm.toLowerCase().split('-');
      filtered = filtered.filter((subject) => {
        const courseName = (courseNames[subject.course_id]?.name || "").toLowerCase();
        const courseCode = (courseNames[subject.course_id]?.code || "").toLowerCase();
        const semesterName = (semesterNames[subject.semester_id] || "").toLowerCase();
        const subjectName = subject.subject_name.toLowerCase();
        const subjectCode = subject.subject_code.toLowerCase();

        // Check if search term contains both course and semester
        if (searchTerms.length > 1) {
          const courseSearch = searchTerms[0].trim();
          const semesterSearch = searchTerms[1].trim();
          return (
            ((courseName.includes(courseSearch) || courseCode.includes(courseSearch)) && 
             semesterName.includes(semesterSearch)) ||
            subjectName.includes(searchTerm.toLowerCase()) ||
            subjectCode.includes(searchTerm.toLowerCase())
          );
        }

        // Single search term
        return (
          subjectName.includes(searchTerm.toLowerCase()) ||
          subjectCode.includes(searchTerm.toLowerCase()) ||
          courseName.includes(searchTerm.toLowerCase()) ||
          courseCode.includes(searchTerm.toLowerCase()) ||
          semesterName.includes(searchTerm.toLowerCase())
        );
      });
    }

    // Filter (example: by recent - can be expanded)
    if (filterBy === "recent") {
      if (filtered.length > 5) {
        filtered = [...filtered].sort((a,b) => b.subject_id - a.subject_id).slice(0,10);
      }
    }

    // Sort
    if (sortBy === "name") {
      filtered.sort((a, b) => a.subject_name.localeCompare(b.subject_name));
    } else if (sortBy === "code") {
      filtered.sort((a, b) => a.subject_code.localeCompare(b.subject_code));
    } else if (sortBy === "course") {
      filtered.sort((a,b) => (courseNames[a.course_id]?.name || "").localeCompare(courseNames[b.course_id]?.name || ""));
    } else if (sortBy === "semester") {
      filtered.sort((a,b) => (semesterNames[a.semester_id] || "").localeCompare(semesterNames[b.semester_id] || ""));
    }

    return filtered;
  }, [subjects, searchTerm, filterBy, sortBy, courseNames, semesterNames]);

  // Pagination logic
  const totalPages = Math.ceil(processedSubjects.length / subjectsPerPage) || 1;
  const startIndex = (currentPage - 1) * subjectsPerPage;
  const paginatedSubjects = processedSubjects.slice(startIndex, startIndex + subjectsPerPage);

  // Reset page when search/filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterBy, sortBy]);

  if (loading && (!subjects || subjects.length === 0)) { // Show main loading only if no subjects yet
    return (
      <div className="flex justify-center items-center h-64 text-gray-800">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        <span className="ml-4 text-lg">Loading subjects...</span>
      </div>
    );
  }

  const handleSubjectClick = (subject) => {
    navigate(`/secret-dashboard/chapters`, {
      state: {
        subject,
        activeTab: "chapters",
        setSearchTerm: `${subject.subject_name}`,
      },
    });
  };
  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Search, Filter, and Sort Bar */}
      <motion.div
        className="bg-white shadow-xl rounded-xl p-4 md:p-6"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-4">
          <div className="relative flex-grow w-full md:w-auto max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 h-5 w-5" />
            <input
              type="text"
              placeholder="Search by name, code, or course-semester (e.g. BCA/CS101-First Semester)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-emerald-50 border border-gray-300 rounded-lg text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <select
              value={filterBy}
              onChange={(e) => setFilterBy(e.target.value)}
              className="w-full sm:w-auto px-4 py-2.5 bg-emerald-50 border border-gray-300 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            >
              <option value="all">All Subjects</option>
              <option value="recent">Recent</option>
              {/* Add more filters if needed, e.g., by course/semester */}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full sm:w-auto px-4 py-2.5 bg-emerald-50 border border-gray-300 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            >
              <option value="name">Sort by Name</option>
              <option value="code">Sort by Code</option>
              <option value="course">Sort by Course</option>
              <option value="semester">Sort by Semester</option>
            </select>
          </div>
        </div>
        <div className="text-sm text-gray-600">
          Showing {paginatedSubjects.length} of {processedSubjects.length} subjects.
        </div>
      </motion.div>

      {/* Subjects Table */}
      <motion.div
        className="bg-white shadow-xl rounded-xl overflow-x-auto"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
      >
        {loading && subjects && subjects.length > 0 && (
          <div className="absolute inset-0 bg-white bg-opacity-50 flex justify-center items-center z-10">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400"></div>
            <span className="ml-3 text-gray-800">Updating...</span>
          </div>
        )}
        <table className="min-w-full divide-y divide-gray-700">
          <thead className="bg-emerald-50 sticky top-0 z-10">
            <tr>
              <th className="px-4 py-3 md:px-6 md:py-3.5 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider whitespace-nowrap">S.No.</th>
              <th className="px-4 py-3 md:px-6 md:py-3.5 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider whitespace-nowrap">Subject Name</th>
              <th className="px-4 py-3 md:px-6 md:py-3.5 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider whitespace-nowrap">Code</th>
              <th className="px-4 py-3 md:px-6 md:py-3.5 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider whitespace-nowrap">Course</th>
              <th className="px-4 py-3 md:px-6 md:py-3.5 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider whitespace-nowrap">Semester</th>
              <th className="px-4 py-3 md:px-6 md:py-3.5 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider whitespace-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-700">
            {paginatedSubjects.length > 0 ? (
              paginatedSubjects.map((subject, index) => (
                <tr key={subject.subject_id} className="hover:bg-gray-50 transition-colors duration-150">
                  <td className="px-4 py-3 md:px-6 md:py-4 whitespace-nowrap text-sm text-gray-700">{startIndex + index + 1}.</td>
                  <button onClick={() => handleSubjectClick(subject)} className="px-4 py-3 md:px-6 md:py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-800">{subject.subject_name}</div>
                  </button>
                  <td className="px-4 py-3 md:px-6 md:py-4 whitespace-nowrap">
                    <span className="px-2.5 py-1 text-xs font-semibold bg-sky-700 text-sky-100 rounded-full">
                      {subject.subject_code}
                    </span>
                  </td>
                  <td className="px-4 py-3 md:px-6 md:py-4 whitespace-nowrap text-sm text-gray-700">
                    {courseNames[subject.course_id] ? (
                      <div>
                        <div className="text-gray-800">{courseNames[subject.course_id].name}</div>
                        <div className="text-xs text-gray-600">{courseNames[subject.course_id].code}</div>
                      </div>
                    ) : (
                      <span className="text-gray-500">N/A</span>
                    )}
                  </td>
                  <td className="px-4 py-3 md:px-6 md:py-4 whitespace-nowrap text-sm text-gray-700">
                    {semesterNames[subject.semester_id] || <span className="text-gray-500">N/A</span>}
                  </td>
                  <td className="px-4 py-3 md:px-6 md:py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center justify-center gap-2 md:gap-3">
                      <button
                        onClick={() => deleteSubject(subject.subject_id)}
                        className="text-red-500 hover:text-red-400 p-1.5 rounded-full hover:bg-red-900/30 transition-all"
                        title="Delete Subject"
                      >
                        <Trash className="h-4 w-4 md:h-5 md:w-5" />
                      </button>
                      <button
                        onClick={() => handleEditSubject(subject)}
                        className="text-blue-500 hover:text-blue-400 p-1.5 rounded-full hover:bg-blue-900/30 transition-all"
                        title="Edit Subject"
                      >
                        <PenBox className="h-4 w-4 md:h-5 md:w-5" />
                      </button>
                      <button
                        onClick={() => handleAddChapters(subject)}
                        className="flex items-center gap-1.5 py-1.5 px-2.5 md:px-3 rounded-md text-xs bg-blue-600 hover:bg-blue-700 text-white transition-colors whitespace-nowrap"
                        title="Add Chapters"
                      >
                        <PlusCircle className="h-3.5 w-3.5 md:h-4 md:w-4" /> Chapters
                      </button>
                      <button
                        onClick={() => handleViewResources(subject)}
                        className="flex items-center gap-1.5 py-1.5 px-2.5 md:px-3 rounded-md text-xs bg-purple-600 hover:bg-purple-700 text-white transition-colors whitespace-nowrap"
                        title="View Resources"
                      >
                        <BookOpen className="h-3.5 w-3.5 md:h-4 md:w-4" /> Resources
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="px-6 py-12 text-center text-gray-600">
                  <Filter className="mx-auto h-10 w-10 text-gray-500 mb-3" />
                  No subjects found matching your criteria. <br /> Try adjusting your search or filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </motion.div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <motion.div
          className="flex items-center justify-between bg-white shadow-lg rounded-xl p-3 md:p-4 mt-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div className="text-gray-600 text-xs md:text-sm">
            Page {currentPage} of {totalPages}
          </div>
          <div className="flex items-center gap-1 md:gap-2">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="flex items-center gap-1 px-2.5 py-1.5 md:px-3 md:py-2 rounded-lg bg-emerald-50 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed text-gray-800 text-xs md:text-sm transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
              Prev
            </button>
            
            {/* Page Numbers - simplified for brevity, can be expanded */}
            {[...Array(totalPages)].map((_, i) => {
              if (
                totalPages <= 5 || // Show all if 5 or less pages
                i === 0 || // Always show first page
                i === totalPages - 1 || // Always show last page
                (i >= currentPage - 1 && i <= currentPage + 1) || // Show current and adjacent
                (currentPage <= 2 && i < 3) || // Show first 3 if on page 1 or 2
                (currentPage >= totalPages - 2 && i > totalPages - 4) // Show last 3 if on last or second last page
              ) {
                return (
                  <button
                    key={i}
                    onClick={() => setCurrentPage(i + 1)}
                    className={`px-2.5 py-1.5 md:px-3 md:py-2 rounded-lg text-xs md:text-sm transition-colors ${
                      currentPage === i + 1
                        ? "bg-blue-600 text-gray-800 font-semibold"
                        : "bg-emerald-50 hover:bg-gray-100 text-gray-700"
                    }`}
                  >
                    {i + 1}
                  </button>
                );
              } else if (
                (currentPage > 3 && i === 1) ||
                (currentPage < totalPages - 3 && i === totalPages - 2)
              ) {
                return <span key={i} className="px-2.5 py-1.5 md:px-3 md:py-2 text-gray-500">...</span>;
              }
              return null;
            })}

            <button
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="flex items-center gap-1 px-2.5 py-1.5 md:px-3 md:py-2 rounded-lg bg-emerald-50 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed text-gray-800 text-xs md:text-sm transition-colors"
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

export default SubjectsList;
