import { motion } from "framer-motion";
import { useState, useEffect, useMemo } from "react";
import { Trash, PenBox, BookOpen, Search, ChevronLeft, ChevronRight, ListChecks } from "lucide-react";
import { useChapterStore } from "../../stores/useChapterStore.js";
import { useTopicStore } from "../../stores/useTopicStore.js";
import { useNavigate } from "react-router-dom";
import { useLocation } from "react-router-dom";

const TopicsList = () => {
  const { fetchChapterTitles } = useChapterStore();
  const { deleteTopic, topics } = useTopicStore();
  const navigate = useNavigate();
  const [chapterNames, setChapterNames] = useState({});
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  
  // New state for search, filter, sort and pagination
  const [searchTerm, setSearchTerm] = useState("");
  const [filterBy, setFilterBy] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState("name");
  const topicsPerPage = 8;

  useEffect(() => {
    if (location.state?.setSearchTerm) {
      setSearchTerm(location.state.setSearchTerm);
    }
  }, [location.state?.setSearchTerm]);

 

  useEffect(() => {
    const loadTopics = async () => {
      setLoading(true);

      if (topics && topics.length > 0) {
        // Get unique chapter IDs from topics
        const chapterIds = [
          ...new Set(topics.map((topic) => topic.chapter_id)),
        ];

        // Fetch chapter names
        const chapterResponse = await fetchChapterTitles(chapterIds);
        const chapterTitlesData = chapterResponse.data;

        // Create chapter name mapping
        if (Array.isArray(chapterTitlesData)) {
          const chapterMap = {};
          chapterTitlesData.forEach((chapter) => {
            chapterMap[chapter.chapter_id] = chapter.chapter_name;
          });
          setChapterNames(chapterMap);
        } else {
          console.error("Invalid chapterTitlesData:", chapterTitlesData);
        }
      }

      setLoading(false);
    };

    loadTopics();
  }, [topics, fetchChapterTitles]);

  const handleEditTopic = (topic) => {
    navigate(`/secret-dashboard/topics`, {
      state: {
        topic,
        activeTab: "create",
      },
    });
  };

  const handleViewResources = (topic) => {
    navigate(`/secret-dashboard/materials`, {
      state: {
        chapter: topic.chapter,
        subject: topic.chapter.subject,
        topic,
        activeTab: "create",
      },
    });
  };

  // Filter and search logic
  const filteredTopics = useMemo(() => {
    return topics?.filter((topic) => {
      const searchTerms = searchTerm.toLowerCase().split('-');
      const topicName = topic.topic_name.toLowerCase();
      const topicNumber = String(topic.topic_number).toLowerCase();
      const chapterName = (chapterNames[topic.chapter_id] || "").toLowerCase();
      const subjectName = (topic.chapter?.subjects?.subject_name || "").toLowerCase();

      // Check if search term contains both chapter and subject
      if (searchTerms.length > 1) {
        const chapterSearch = searchTerms[0].trim();
        const subjectSearch = searchTerms[1].trim();
        return (
          (chapterName.includes(chapterSearch) && subjectName.includes(subjectSearch)) ||
          topicName.includes(searchTerm.toLowerCase()) ||
          topicNumber.includes(searchTerm.toLowerCase())
        );
      }

      // Single search term
      return (
        topicName.includes(searchTerm.toLowerCase()) ||
        topicNumber.includes(searchTerm.toLowerCase()) ||
        chapterName.includes(searchTerm.toLowerCase()) ||
        subjectName.includes(searchTerm.toLowerCase())
      );
    });
  }, [topics, searchTerm, chapterNames]);

  // Sort logic
  const sortedTopics = useMemo(() => {
    return [...(filteredTopics || [])].sort((a, b) => {
      if (sortBy === "name") return a.topic_name.localeCompare(b.topic_name);
      if (sortBy === "number") return String(a.topic_number).localeCompare(String(b.topic_number));
      if (sortBy === "chapter") {
        return (chapterNames[a.chapter_id] || "").localeCompare(
          chapterNames[b.chapter_id] || ""
        );
      }
      if (sortBy === "subject") {
        return (a.chapter?.subjects?.subject_name || "").localeCompare(
          b.chapter?.subjects?.subject_name || ""
        );
      }
      return 0;
    });
  }, [filteredTopics, sortBy, chapterNames]);

  // Pagination logic
  const totalPages = Math.ceil(sortedTopics?.length / topicsPerPage) || 1;
  const paginatedTopics = sortedTopics?.slice(
    (currentPage - 1) * topicsPerPage,
    currentPage * topicsPerPage
  );

  // Reset page when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterBy]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-32 text-gray-800">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
        <span className="ml-3">Loading topics...</span>
      </div>
    );
  }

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
          <div className="relative flex-grow w-full md:w-auto max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 h-5 w-5" />
            <input
              type="text"
              placeholder="Search by name, number, or chapter-subject (e.g. Variables-C Programming)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-emerald-50 border border-gray-300 rounded-lg text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
            />
          </div>

          {/* Filter and Sort Controls */}
          <div className="flex gap-3">
            <select
              value={filterBy}
              onChange={(e) => setFilterBy(e.target.value)}
              className="px-4 py-2 bg-emerald-50 border border-gray-300 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">All Topics</option>
              <option value="recent">Recent</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2 bg-emerald-50 border border-gray-300 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="name">Sort by Name</option>
              <option value="number">Sort by Number</option>
              <option value="chapter">Sort by Chapter</option>
              <option value="subject">Sort by Subject</option>
            </select>
          </div>
        </div>

        {/* Results Info */}
        <div className="mt-4 text-gray-600 text-sm">
          Showing {paginatedTopics?.length || 0} of {sortedTopics?.length || 0} topics
        </div>
      </motion.div>

      {/* Topics Table */}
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
                #
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Topic Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Topic Number
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Chapter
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
            {paginatedTopics?.map((topic, index) => (
              <tr key={topic.topic_id} className="hover:bg-emerald-50 transition-colors duration-200">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                  {(currentPage - 1) * topicsPerPage + index + 1}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                      <ListChecks className="h-5 w-5 text-gray-800" />
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-800">
                        {topic.topic_name}
                      </div>
                      {topic.description && (
                        <div className="text-xs text-gray-600 truncate max-w-xs">
                          {topic.description}
                        </div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 text-xs font-semibold bg-blue-100 text-blue-800 rounded-full">
                    {topic.topic_number}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 text-xs font-semibold bg-emerald-100 text-emerald-800 rounded-full">
                    {chapterNames[topic.chapter_id] || "Unknown Chapter"}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 text-xs font-semibold bg-purple-100 text-purple-800 rounded-full">
                    {topic.chapter?.subjects?.subject_name || "Unknown Subject"}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => deleteTopic(topic.topic_id)}
                      className="text-red-400 hover:text-red-300 p-1 rounded-full hover:bg-red-900/20 transition-colors"
                    >
                      <Trash className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleEditTopic(topic)}
                      className="text-blue-400 hover:text-blue-300 p-1 rounded-full hover:bg-blue-900/20 transition-colors"
                    >
                      <PenBox className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleViewResources(topic)}
                      className="flex items-center gap-1 py-1 px-3 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs transition-colors"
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
        {paginatedTopics?.length === 0 && (
          <div className="text-center py-12">
            <ListChecks className="mx-auto h-12 w-12 text-gray-600 mb-4" />
            <p className="text-gray-600">No topics found matching your criteria.</p>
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
                      ? "bg-emerald-600 text-gray-800"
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

export default TopicsList;
