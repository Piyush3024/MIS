import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Search,
  Edit,
  Trash2,
  Download,
  Filter,
  FileText,
  Book,
  Bookmark,
  Folder,
  User,
  Mail,
  ChevronLeft,
  ChevronRight,
  Calendar,
  SortAsc,
  SortDesc,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useStudyMaterialStore } from "../../stores/useStudyMaterialStore.js";
import { useSubjectStore } from "../../stores/useSubjectStore.js";
import { useChapterStore } from "../../stores/useChapterStore.js";
import { useTopicStore } from "../../stores/useTopicStore.js";

const StudyMaterialsList = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredMaterials, setFilteredMaterials] = useState([]);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState({
    subject_id: "",
    chapter_id: "",
    topic_id: "",
  });
  const [sortConfig, setSortConfig] = useState({
    key: "title",
    direction: "asc",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [materialsPerPage] = useState(8);

  const {
    studyMaterials,
    loading,
    error,
    fetchStudyMaterialsBySubject,
    deleteStudyMaterial,
    fetchAllStudyMaterials,
  } = useStudyMaterialStore();
  const { subjects, fetchAllSubjects } = useSubjectStore();
  const { chapters, fetchAllChapters } = useChapterStore();
  const { topics, fetchAllTopics } = useTopicStore();


  useEffect(() => {
    fetchAllSubjects();
    fetchAllChapters();
    fetchAllTopics();
  }, [fetchAllSubjects, fetchAllChapters, fetchAllTopics]);

  useEffect(() => {
    // Apply filters and search
    let filtered = [...studyMaterials];

    // Apply search
    if (searchTerm) {
      filtered = filtered.filter(
        (material) =>
          material.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          material.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (material.subjects?.subject_name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
          (material.chapter?.chapter_name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
          (material.topic?.topic_name || "").toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply subject filter
    if (filters.subject_id) {
      filtered = filtered.filter(
        (material) => material.subject_id.toString() === filters.subject_id
      );
    }

    // Apply chapter filter
    if (filters.chapter_id) {
      filtered = filtered.filter(
        (material) => material.chapter_id?.toString() === filters.chapter_id
      );
    }

    // Apply topic filter
    if (filters.topic_id) {
      filtered = filtered.filter(
        (material) => material.topic_id?.toString() === filters.topic_id
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue, bValue;

      switch (sortConfig.key) {
        case "title":
          aValue = a.title.toLowerCase();
          bValue = b.title.toLowerCase();
          break;
        case "subject":
          aValue = a.subjects?.subject_name?.toLowerCase() || "";
          bValue = b.subjects?.subject_name?.toLowerCase() || "";
          break;
        case "chapter":
          aValue = a.chapter?.chapter_name?.toLowerCase() || "";
          bValue = b.chapter?.chapter_name?.toLowerCase() || "";
          break;
        case "date":
          aValue = new Date(a.created_at).getTime();
          bValue = new Date(b.created_at).getTime();
          break;
        default:
          aValue = a.title.toLowerCase();
          bValue = b.title.toLowerCase();
      }

      if (sortConfig.direction === "asc") {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredMaterials(filtered);
    // Reset to first page when filters change
    setCurrentPage(1);
  }, [studyMaterials, searchTerm, filters, sortConfig]);

  useEffect(() => {
    // If subject filter is applied, fetch study materials for that subject
    if (filters.subject_id) {
      fetchStudyMaterialsBySubject(filters.subject_id);
    } else {
      // Otherwise fetch all materials
      fetchAllStudyMaterials();
    }
  }, [filters.subject_id, fetchStudyMaterialsBySubject, fetchAllStudyMaterials]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;

    // Reset child filters when parent filter changes
    if (name === "subject_id") {
      setFilters({
        subject_id: value,
        chapter_id: "",
        topic_id: "",
      });
    } else if (name === "chapter_id") {
      setFilters({
        ...filters,
        chapter_id: value,
        topic_id: "",
      });
    } else {
      setFilters({
        ...filters,
        [name]: value,
      });
    }
  };

  const handleSort = (key) => {
    setSortConfig(prevConfig => ({
      key,
      direction: prevConfig.key === key && prevConfig.direction === "asc" ? "desc" : "asc"
    }));
  };

  const handleEdit = (material) => {
    navigate("/secret-dashboard/materials", {
      state: {
        activeTab: "create",
        material,
      },
    });
  };

  const handleDelete = async (materialId) => {
    if (
      window.confirm("Are you sure you want to delete this study material?")
    ) {
      await deleteStudyMaterial(materialId);
    }
  };

  const handleDownload = (url) => {
    window.open(url, "_blank");
  };

  const getFileIcon = (fileType) => {
    if (fileType.includes("pdf")) {
      return <FileText className="h-5 w-5 text-red-400" />;
    } else if (fileType.includes("word")) {
      return <FileText className="h-5 w-5 text-blue-400" />;
    } else if (fileType.includes("excel")) {
      return <FileText className="h-5 w-5 text-green-400" />;
    } else if (fileType.includes("presentation")) {
      return <FileText className="h-5 w-5 text-orange-400" />;
    } else {
      return <FileText className="h-5 w-5 text-gray-600" />;
    }
  };

  // Get filtered chapters based on selected subject
  const filteredChapters = chapters.filter(
    (chapter) =>
      !filters.subject_id ||
      chapter.subject_id.toString() === filters.subject_id
  );

  // Get filtered topics based on selected chapter
  const filteredTopics = topics.filter(
    (topic) =>
      !filters.chapter_id || topic.chapter_id.toString() === filters.chapter_id
  );

  // Pagination logic
  const indexOfLastMaterial = currentPage * materialsPerPage;
  const indexOfFirstMaterial = indexOfLastMaterial - materialsPerPage;
  const currentMaterials = filteredMaterials.slice(indexOfFirstMaterial, indexOfLastMaterial);
  const totalPages = Math.ceil(filteredMaterials.length / materialsPerPage);

  // Get sort icon
  const getSortIcon = (key) => {
    if (sortConfig.key === key) {
      return sortConfig.direction === "asc" ?
        <SortAsc className="h-4 w-4 inline ml-1" /> :
        <SortDesc className="h-4 w-4 inline ml-1" />;
    }
    return null;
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
          Study Materials
        </h2>

        <div className="flex flex-col sm:flex-row w-full sm:w-auto gap-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Search materials..."
              className="pl-10 pr-4 py-2 bg-emerald-50 border border-gray-300 rounded-md text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-600" />
          </div>

          <button
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className={`flex items-center px-4 py-2 rounded-md transition-colors ${isFilterOpen ? 'bg-emerald-600 text-gray-800' : 'bg-emerald-50 border border-gray-300 text-gray-800 hover:bg-gray-100'}`}
          >
            <Filter className="mr-2 h-4 w-4" />
            Filters
          </button>
        </div>
      </div>

      {isFilterOpen && (
        <motion.div
          className="bg-emerald-50 p-4 rounded-md mb-6 grid grid-cols-1 md:grid-cols-3 gap-4"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Subject
            </label>
            <select
              name="subject_id"
              value={filters.subject_id}
              onChange={handleFilterChange}
              className="w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="">All Subjects</option>
              {subjects.map((subject) => (
                <option key={subject.subject_id} value={subject.subject_id}>
                  {subject.subject_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Chapter
            </label>
            <select
              name="chapter_id"
              value={filters.chapter_id}
              onChange={handleFilterChange}
              className="w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              disabled={!filters.subject_id}
            >
              <option value="">All Chapters</option>
              {filteredChapters.map((chapter) => (
                <option key={chapter.chapter_id} value={chapter.chapter_id}>
                  {chapter.chapter_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Topic
            </label>
            <select
              name="topic_id"
              value={filters.topic_id}
              onChange={handleFilterChange}
              className="w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              disabled={!filters.chapter_id}
            >
              <option value="">All Topics</option>
              {filteredTopics.map((topic) => (
                <option key={topic.topic_id} value={topic.topic_id}>
                  {topic.topic_name}
                </option>
              ))}
            </select>
          </div>
        </motion.div>
      )}

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
        </div>
      ) : error ? (
        <div className="text-red-400 p-4 text-center">{error}</div>
      ) : filteredMaterials.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12">
          <FileText className="h-16 w-16 text-gray-500 mb-4" />
          <p className="text-gray-600 text-lg mb-2">No study materials found</p>
          <p className="text-gray-500 text-sm">
            {filters.subject_id
              ? "No study materials found for the selected filters."
              : "Please select a subject or upload new materials."}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-700">
            <thead className="bg-emerald-50">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer"
                  onClick={() => handleSort("title")}
                >
                  Material {getSortIcon("title")}
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer"
                  onClick={() => handleSort("subject")}
                >
                  Subject {getSortIcon("subject")}
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer"
                  onClick={() => handleSort("chapter")}
                >
                  Chapter / Topic {getSortIcon("chapter")}
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider"
                >
                  Uploaded By
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer"
                  onClick={() => handleSort("date")}
                >
                  Date {getSortIcon("date")}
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
              {currentMaterials.map((material, index) => (
                <tr key={material.material_id} className="hover:bg-gray-750 transition-colors duration-150">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {getFileIcon(material.file_type)}
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-800">
                          {material.title}
                        </div>
                        <div className="text-xs text-gray-600">
                          {material.description}
                        </div>
                        <div className="text-xs text-gray-500">
                          {(material.file_size / 1024 / 1024).toFixed(2)} MB
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Book className="h-4 w-4 text-emerald-400 mr-2" />
                      <span className="text-sm text-gray-700 px-2 py-1 bg-emerald-900/30 rounded-full text-xs">
                        {material.subjects?.subject_name}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-700">
                      {material.chapter && (
                        <div className="flex items-center mb-1">
                          <Folder className="h-4 w-4 text-yellow-400 mr-2" />
                          <span className="px-2 py-1 bg-yellow-900/30 rounded-full text-xs">
                            {material.chapter.chapter_name}
                          </span>
                        </div>
                      )}
                      {material.topic && (
                        <div className="flex items-center">
                          <Bookmark className="h-4 w-4 text-blue-400 mr-2" />
                          <span className="px-2 py-1 bg-blue-900/30 rounded-full text-xs">
                            {material.topic.topic_name}
                          </span>
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    <div className="flex items-center">
                      <User className="h-3 w-3 mr-2" />
                      {material.user.full_name}
                    </div>
                    <div className="flex items-center text-xs text-gray-600">
                      <Mail className="h-3 w-3 mr-2" />
                      {material.user.email}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    <div className="flex items-center">
                      <Calendar className="h-3 w-3 mr-2" />
                      {new Date(material.created_at).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleDownload(material.file_url)}
                        className="text-emerald-400 hover:text-emerald-300 p-1 rounded-full hover:bg-emerald-900/20 transition-colors"
                        title="Download"
                      >
                        <Download className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => handleEdit(material)}
                        className="text-blue-400 hover:text-blue-300 p-1 rounded-full hover:bg-blue-900/20 transition-colors"
                        title="Edit"
                      >
                        <Edit className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(material.material_id)}
                        className="text-red-400 hover:text-red-300 p-1 rounded-full hover:bg-red-900/20 transition-colors"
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

      {/* Pagination */}
      {filteredMaterials.length > 0 && totalPages > 1 && (
        <motion.div
          className="flex items-center justify-between mt-6 bg-gray-750 rounded-lg p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <div className="text-gray-600 text-sm">
            Showing {indexOfFirstMaterial + 1} to {Math.min(indexOfLastMaterial, filteredMaterials.length)} of {filteredMaterials.length} materials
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
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                // Logic to show pages around current page
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }

                return (
                  <button
                    key={i}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`px-3 py-2 rounded-lg text-sm transition-colors ${currentPage === pageNum
                        ? "bg-emerald-600 text-gray-800"
                        : "bg-emerald-50 hover:bg-gray-100 text-gray-700"
                      }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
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
    </motion.div>
  );
};

export default StudyMaterialsList;
