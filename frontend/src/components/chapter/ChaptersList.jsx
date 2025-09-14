import { motion } from "framer-motion";
import { useState, useEffect, useMemo } from "react";
import { Trash, PenBox, PlusCircle, BookOpen, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { useSubjectStore } from "../../stores/useSubjectStore.js";
import { useNavigate } from "react-router-dom";
import { useChapterStore } from "../../stores/useChapterStore.js";
import { useLocation } from "react-router-dom";

const ChaptersList = () => {
  const { fetchSubjectTitles } = useSubjectStore();
  const { deleteChapter, chapters } = useChapterStore();
  const navigate = useNavigate();
  const [subjectNames, setSubjectNames] = useState({});
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  // New state for search, filter, sort and pagination
  const [searchTerm, setSearchTerm] = useState("");
  const [filterBy, setFilterBy] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState("name");
  const chaptersPerPage = 8;


 useEffect(() => {
    if (location.state?.setSearchTerm) {
      setSearchTerm(location.state.setSearchTerm);
    }
  }, [location.state?.setSearchTerm]);




  useEffect(() => {
    const loadChapters = async () => {
      setLoading(true);

      if (chapters && chapters.length > 0) {
        const subjectIds = [
          ...new Set(chapters.map((chapter) => chapter.subject_id)),
        ];

        const response = await fetchSubjectTitles(subjectIds);
        const subjectTitlesData = response.data;

        if (Array.isArray(subjectTitlesData)) {
          const subjectMap = {};
          subjectTitlesData.forEach((subject) => {
            subjectMap[subject.subject_id] = subject;
          });
          setSubjectNames(subjectMap);
        } else {
          console.error("Invalid subjectTitlesData:", subjectTitlesData);
        }
      }

      setLoading(false);
    };

    loadChapters();
  }, [chapters, fetchSubjectTitles]);

  const handleEditChapter = (chapter) => {
    navigate(`/secret-dashboard/chapters`, {
      state: {
        chapter,
        activeTab: "create",
      },
    });
  };

  const handleAddTopics = (chapter) => {
    navigate(`/secret-dashboard/topics`, {
      state: {
        chapter,
        activeTab: "create",
      },
    });
  };

  const handleViewResources = (chapter) => {
    const subject = subjectNames[chapter.subject_id];
    navigate(`/secret-dashboard/materials`, {
      state: {
        subject,
        chapter,
        activeTab: "create",
      },
    });
  };

  // Filter and search logic
  const filteredChapters = useMemo(() => {
    return chapters?.filter((chapter) => {
      const matchesSearch = 
        chapter.chapter_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        String(chapter.chapter_number).includes(searchTerm.toLowerCase()) ||
        (chapter.description || "").toLowerCase().includes(searchTerm.toLowerCase()) || // Add description search
        (subjectNames[chapter.subject_id]?.subject_name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (subjectNames[chapter.subject_id]?.subject_code || "").toLowerCase().includes(searchTerm.toLowerCase());
      
      if (filterBy === "all") return matchesSearch;
      if (filterBy === "recent") {
        // Better recent logic - get last 10 chapters by ID
        const sortedById = [...chapters].sort((a, b) => b.chapter_id - a.chapter_id);
        const recentIds = sortedById.slice(0, 10).map(c => c.chapter_id);
        return matchesSearch && recentIds.includes(chapter.chapter_id);
      }
      return matchesSearch;
    });
  }, [chapters, searchTerm, filterBy, subjectNames]);

  // Sort logic
  const sortedChapters = useMemo(() => {
    return [...(filteredChapters || [])].sort((a, b) => {
      if (sortBy === "name") return a.chapter_name.localeCompare(b.chapter_name);
      if (sortBy === "number") return String(a.chapter_number).localeCompare(String(b.chapter_number));
      if (sortBy === "subject") {
        return (subjectNames[a.subject_id]?.subject_name || "").localeCompare(
          subjectNames[b.subject_id]?.subject_name || ""
        );
      }
      return 0;
    });
  }, [filteredChapters, sortBy, subjectNames]);

  // Pagination logic
  const totalPages = Math.ceil(sortedChapters?.length / chaptersPerPage) || 1;
  const paginatedChapters = sortedChapters?.slice(
    (currentPage - 1) * chaptersPerPage,
    currentPage * chaptersPerPage
  );

  // Reset page when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterBy]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-32 text-gray-800">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        <span className="ml-3">Loading chapters...</span>
      </div>
    );
  }
  console.log("Chapters", chapters)

  const handleChapterClick = (chapter) => {
    navigate(`/secret-dashboard/topics`, {
      state: {
        chapter,
        activeTab: "topics",
        setSearchTerm: `${chapter.chapter_name}-${chapter.subjects.subject_name}`,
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
              placeholder="Search by name, number, subject....."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-blue-50 border border-gray-300 rounded-lg text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Filter and Sort Controls */}
          <div className="flex gap-3">
            <select
              value={filterBy}
              onChange={(e) => setFilterBy(e.target.value)}
              className="px-4 py-2 bg-blue-50 border border-gray-300 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Chapters</option>
              <option value="recent">Recent</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2 bg-blue-50 border border-gray-300 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="name">Sort by Name</option>
              <option value="number">Sort by Number</option>
              <option value="subject">Sort by Subject</option>
            </select>
          </div>
        </div>

        {/* Results Info */}
        <div className="mt-4 text-gray-600 text-sm">
          Showing {paginatedChapters?.length || 0} of {sortedChapters?.length || 0} chapters
        </div>
      </motion.div>

      {/* Chapters Table */}
      <motion.div
        className="bg-white shadow-lg rounded-lg overflow-hidden"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <table className="min-w-full divide-y divide-gray-700">
          <thead className="bg-blue-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                #
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Chapter Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Chapter Number
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Subject
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="bg-white divide-y divide-gray-700">
            {paginatedChapters?.map((chapter, index) => (
              <tr key={chapter.chapter_id} className="hover:bg-blue-50 transition-colors duration-200">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                  {(currentPage - 1) * chaptersPerPage + index + 1}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                      <BookOpen className="h-5 w-5 text-gray-800" />
                    </div>
                    <button onClick={() => handleChapterClick(chapter)} className="ml-4">
                      <div className="text-sm font-medium text-gray-800">
                        {chapter.chapter_name}
                      </div>
                      {chapter.description && (
                        <div className="text-xs text-gray-600 truncate max-w-xs">
                          {chapter.description}
                        </div>
                      )}
                    </button>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 text-xs font-semibold bg-blue-100 text-blue-800 rounded-full">
                    {chapter.chapter_number}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 text-xs font-semibold bg-blue-100 text-blue-800 rounded-full">
                    {subjectNames[chapter.subject_id]?.subject_name || "Unknown Subject"}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => deleteChapter(chapter.chapter_id)}
                      className="text-red-400 hover:text-red-300 p-1 rounded-full hover:bg-red-900/20 transition-colors"
                    >
                      <Trash className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleEditChapter(chapter)}
                      className="text-blue-400 hover:text-blue-300 p-1 rounded-full hover:bg-blue-900/20 transition-colors"
                    >
                      <PenBox className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleAddTopics(chapter)}
                      className="flex items-center gap-1 py-1 px-3 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs transition-colors"
                    >
                      <PlusCircle className="h-3 w-3" />
                      Topics
                    </button>
                    <button
                      onClick={() => handleViewResources(chapter)}
                      className="flex items-center gap-1 py-1 px-3 rounded-full bg-purple-600 hover:bg-purple-700 text-white text-xs transition-colors"
                    >
                      <BookOpen className="h-3 w-3" />
                      Resources
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Empty State */}
        {paginatedChapters?.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="mx-auto h-12 w-12 text-gray-600 mb-4" />
            <p className="text-gray-600">No chapters found matching your criteria.</p>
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
              className="flex items-center gap-1 px-3 py-2 rounded-lg bg-blue-50 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed text-gray-800 text-sm transition-colors"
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
                      : "bg-blue-50 hover:bg-gray-100 text-gray-700"
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="flex items-center gap-1 px-3 py-2 rounded-lg bg-blue-50 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed text-gray-800 text-sm transition-colors"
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

export default ChaptersList;
