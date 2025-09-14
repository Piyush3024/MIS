import { useState, useEffect } from "react";

import { useStudyMaterialStore } from "../stores/useStudyMaterialStore";
import { useLocation, useNavigate } from "react-router-dom";
import CreateMaterial from "../components/teacher/CreateMaterial";
import toast from "react-hot-toast";
import { PlusCircle, Edit, Trash2, Eye, Grid3X3, List } from "lucide-react";
import {
  FileText,
  Download,
  Search,
  Filter,
  ChevronRight,
  Home,
  BookOpen,
  ArrowLeft,
  Presentation,
  FileVideo,
  FileImage,
  File,
} from "lucide-react";
import MaterialViewerModal from "../components/MaterialViewerModal";

const TopicDetailsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const topic = location.state?.topic;
  const user = location.state?.user;

  const [selectedMaterial, setSelectedMaterial] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreateMaterialModal, setShowCreateMaterialModal] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState(null);

  const [viewMode, setViewMode] = useState(() => {
    return localStorage.getItem("topicDetailsViewMode") || "cards";
  });

  const { studyMaterials, fetchStudyMaterialsByTopic, deleteStudyMaterial } =
    useStudyMaterialStore();

  useEffect(() => {
    if (topic?.topic_id) {
      setIsLoading(true);
      fetchStudyMaterialsByTopic(topic.topic_id).finally(() => {
        setIsLoading(false);
      });
    }
  }, [topic, fetchStudyMaterialsByTopic]);

  const getFileExtension = (fileType) => {
    const typeMap = {
      "application/pdf": "pdf",
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/gif": "gif",
      "video/mp4": "mp4",
      "audio/mpeg": "mp3",
      "application/msword": "doc",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        "docx",
      "application/vnd.ms-excel": "xls",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
        "xlsx",
    };
    return typeMap[fileType] || "file";
  };

  // Get unique material types for filter dropdown
  const materialTypes = [
    ...new Set(
      studyMaterials.map((material) => material.materialtype?.type_name)
    ),
  ].filter(Boolean);

  // Filter and sort materials
  const filteredAndSortedMaterials = studyMaterials
    .filter((material) => {
      const matchesSearch =
        material.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        material.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFilter =
        filterType === "all" || material.materialtype?.type_name === filterType;
      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.title.localeCompare(b.title);
        case "date":
          return new Date(b.created_at) - new Date(a.created_at);
        case "type":
          return (a.materialtype?.type_name || "").localeCompare(
            b.materialtype?.type_name || ""
          );
        default:
          return 0;
      }
    });

  const handleViewMaterial = (material) => {
    setSelectedMaterial(material);
  };

  const handleDownload = async (material) => {
    try {
      // Remove any leading slash from material.file_url to prevent double slashes
      const filePath = material.file_url.startsWith("/")
        ? material.file_url.slice(1)
        : material.file_url;
      // const fullUrl = `${import.meta.env.VITE_API_URL}/${filePath}`;

      const response = await fetch(filePath);
      if (!response.ok) throw new Error("Download failed");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${material.title}.${getFileExtension(
        material.file_type
      )}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download error:", error);
      setError("Failed to download file");
    }
  };

  const handleCreateMaterial = () => {
    setEditingMaterial(null);
    setShowCreateMaterialModal(true);
  };

  const handleEditMaterial = (material) => {
    setEditingMaterial(material);
    setShowCreateMaterialModal(true);
  };

  const handleDeleteMaterial = async (material) => {
    if (
      window.confirm(`Are you sure you want to delete "${material.title}"?`)
    ) {
      try {
        await deleteStudyMaterial(material.material_id);
        toast.success("Material deleted successfully");
        fetchStudyMaterialsByTopic(topic.topic_id);
      } catch (error) {
        console.error("Delete error:", error);
        toast.error("Failed to delete material");
      }
    }
  };

  const teacherMaterialIds = new Set(
    studyMaterials
      .filter(
        (material) =>
          user?.role?.name === "Teacher" && material.user_id === user.user_id
      )
      .map((material) => material.material_id)
  );

  const formatFileSize = (bytes) => {
    if (!bytes) return "Unknown size";
    const units = ["B", "KB", "MB", "GB"];
    let size = bytes;
    let unitIndex = 0;
    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
    }
    return `${size.toFixed(1)} ${units[unitIndex]}`;
  };

  const getFileIcon = (fileType, materialType) => {
    if (materialType?.toLowerCase().includes("presentation")) {
      return <Presentation className="w-5 h-5" />;
    }
    if (fileType?.includes("video")) {
      return <FileVideo className="w-5 h-5" />;
    }
    if (fileType?.includes("image")) {
      return <FileImage className="w-5 h-5" />;
    }
    if (fileType?.includes("pdf") || fileType?.includes("document")) {
      return <FileText className="w-5 h-5" />;
    }
    return <File className="w-5 h-5" />;
  };

  // Get breadcrumb data from the first material (they all share the same hierarchy)
  const breadcrumbData = studyMaterials.length > 0 ? studyMaterials[0] : null;

  // Loading skeleton component
  const MaterialSkeleton = () => (
    <div className="animate-pulse">
      {[...Array(6)].map((_, index) => (
        <div
          key={index}
          className="p-6 rounded-xl border border-gray-200/50 bg-white/80 backdrop-blur-sm"
        >
          <div className="h-6 bg-white rounded-md mb-3"></div>
          <div className="h-4 bg-gray-700/30 rounded-md mb-2"></div>
          <div className="h-4 bg-gray-700/30 rounded-md mb-4 w-3/4"></div>
          <div className="flex justify-between items-center">
            <div className="h-8 bg-white rounded-md w-24"></div>
            <div className="h-6 bg-gray-700/30 rounded-md w-16"></div>
          </div>
        </div>
      ))}
    </div>
  );

  const handleBreadcrumbNavigation = (path, state = null) => {
    navigate(path, state ? { state } : undefined);
  };

  const handleViewModeChange = (mode) => {
    setViewMode(mode);
    localStorage.setItem("topicDetailsViewMode", mode);
  };

  // Add this component before the return statement
  const ViewToggle = () => (
    <div className="flex items-center gap-1 bg-white/80 backdrop-blur-sm rounded-lg p-1 border border-gray-200/50">
      <button
        onClick={() => handleViewModeChange("cards")}
        className={`p-2 rounded-md transition-all ${
          viewMode === "cards"
            ? "bg-blue-500/20 text-blue-400 shadow-sm"
            : "text-gray-600 hover:text-gray-700 hover:bg-gray-100"
        }`}
        title="Card View"
      >
        <Grid3X3 className="w-4 h-4" />
      </button>
      <button
        onClick={() => handleViewModeChange("list")}
        className={`p-2 rounded-md transition-all ${
          viewMode === "list"
            ? "bg-blue-500/20 text-blue-400 shadow-sm"
            : "text-gray-600 hover:text-gray-700 hover:bg-gray-100"
        }`}
        title="List View"
      >
        <List className="w-4 h-4" />
      </button>
    </div>
  );

  // Material List View Component
  const MaterialListView = ({ materials }) => (
    <div className="bg-white/80 backdrop-blur-sm rounded-xl border border-gray-200/50 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50/50">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Material
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Title
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">
                Description
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">
                Size
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">
                Created
              </th>
              <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200/50">
            {materials.map((material) => (
              <tr
                key={material.material_id}
                className="hover:bg-blue-50/30 transition-colors"
              >
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
                      {getFileIcon(
                        material.file_type,
                        material.materialtype?.type_name
                      )}
                    </div>
                    <span className="text-xs font-medium px-2 py-1 rounded-full text-blue-400 bg-blue-500/20">
                      {material.materialtype?.type_name || "Unknown"}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="font-semibold text-gray-800">
                    {material.title}
                  </div>
                </td>
                <td className="px-6 py-4 hidden md:table-cell">
                  <div className="text-sm text-gray-700 max-w-xs truncate">
                    {material.description || "No description available"}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 hidden sm:table-cell">
                  {formatFileSize(material.file_size)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 hidden sm:table-cell">
                  {new Date(material.created_at).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => handleViewMaterial(material)}
                      className="p-1.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white transition-all"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDownload(material)}
                      className="p-1.5 rounded-md bg-white border border-blue-500 text-blue-500 hover:bg-blue-600 hover:text-white transition-all"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    {user?.role?.name === "Teacher" &&
                      teacherMaterialIds.has(material.material_id) && (
                        <>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditMaterial(material);
                            }}
                            className="p-1.5 rounded-md bg-white border border-yellow-400 hover:bg-yellow-400 hover:text-white text-yellow-400 transition-all"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteMaterial(material);
                            }}
                            className="p-1.5 rounded-md bg-white border border-red-400 hover:bg-red-400 hover:text-white text-red-400 transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 text-gray-800">
      {/* Header with glassmorphism effect */}
      <div className="sticky top-0 z-10 backdrop-blur-xl bg-blue-50/80 border-b border-gray-200/50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          {/* Breadcrumb Navigation */}

          {breadcrumbData && (
            <nav className="flex items-center space-x-1 sm:space-x-2 text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4 overflow-x-auto scrollbar-hide pb-1">
              <button
                onClick={() =>
                  handleBreadcrumbNavigation(
                    user?.role.name === "Teacher"
                      ? "/teacher-dashboard"
                      : "/dashboard"
                  )
                }
                className="flex items-center hover:text-blue-400 transition-colors flex-shrink-0"
              >
                <Home className="w-3 h-3 sm:w-4 sm:h-4 mr-1 flex-shrink-0" />
                <span className="hidden xs:inline">Dashboard</span>
                <span className="xs:hidden">Home</span>
              </button>
              <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0 text-gray-400" />
              <span
                className="text-blue-400 cursor-pointer hover:text-blue-500 transition-colors flex-shrink-0 truncate max-w-[80px] sm:max-w-[120px] md:max-w-none"
                onClick={() => navigate(-2)}
                title={breadcrumbData.subjects?.subject_name}
              >
                {breadcrumbData.subjects?.subject_name}
              </span>
              <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0 text-gray-400" />
              <span
                className="text-purple-400 cursor-pointer hover:text-purple-500 transition-colors flex-shrink-0 truncate max-w-[80px] sm:max-w-[120px] md:max-w-none"
                onClick={() => navigate(-1)}
                title={breadcrumbData.chapter?.chapter_name}
              >
                {breadcrumbData.chapter?.chapter_name}
              </span>
              <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0 text-gray-400" />
              <span
                className="text-blue-400 font-medium truncate max-w-[100px] sm:max-w-[150px] md:max-w-none"
                title={topic?.topic_name}
              >
                {topic?.topic_name}
              </span>
            </nav>
          )}

          {/* Responsive Topic Header */}
          <div className="flex flex-col sm:flex-row items-start justify-between gap-4 sm:gap-6">
            <div className="flex-1 w-full min-w-0">
              {/* Header with back button and title */}
              <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
                <button
                  onClick={() => navigate(-1)}
                  className="p-1.5 sm:p-2 rounded-lg bg-white hover:bg-gray-50 transition-colors flex-shrink-0"
                >
                  <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-blue-400 to-blue-400 bg-clip-text text-transparent break-words min-w-0">
                  {topic?.topic_name}
                </h1>
              </div>

              {/* Description */}
              {topic?.description && (
                <p className="text-gray-700 text-base sm:text-lg leading-relaxed max-w-3xl">
                  {topic?.description}
                </p>
              )}
            </div>

            {/* Materials count */}
            <div className="flex items-center gap-2 text-sm sm:text-base text-gray-600 bg-blue-50 px-3 py-2 rounded-lg border border-blue-200 flex-shrink-0">
              <BookOpen className="w-4 h-4 text-blue-400" />
              <span className="font-medium">
                {filteredAndSortedMaterials.length}
                <span className="hidden xs:inline">
                  {" "}
                  Material{filteredAndSortedMaterials.length !== 1 ? "s" : ""}
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Search and Filter Bar */}
        <div className="mb-6 sm:mb-8 p-4 sm:p-6 rounded-xl bg-white/80 backdrop-blur-sm border border-gray-200/50">
          <div className="flex flex-col md:flex-row gap-3 sm:gap-4">
            {/* Search - Takes full width on mobile */}
            <div className="flex-1 relative min-w-0">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 w-4 h-4 sm:w-5 sm:h-5" />
              <input
                type="text"
                placeholder="Search materials..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 sm:pl-10 pr-4 py-2 sm:py-3 bg-white border border-gray-300 rounded-lg text-sm sm:text-base text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
              />
            </div>

            {/* Filter and Sort - Stack on mobile, row on desktop */}
            <div className="flex gap-2 sm:gap-3 flex-wrap md:flex-nowrap">
              {/* Type Filter */}
              <div className="relative flex-1 min-w-[140px]">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="w-full pl-9 sm:pl-10 pr-8 py-2 sm:py-3 bg-white border border-gray-300 rounded-lg text-sm sm:text-base text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50 appearance-none"
                >
                  <option value="all">All Types</option>
                  {materialTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sort */}
              <div className="relative flex-1 min-w-[120px]">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-white border border-gray-300 rounded-lg text-sm sm:text-base text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50 appearance-none"
                >
                  <option value="name">Sort by Name</option>
                  <option value="date">Sort by Date</option>
                  <option value="type">Sort by Type</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Materials Section */}
        <div className="space-y-6">
          <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-3 sm:gap-4">
            <h3 className="text-xl sm:text-2xl font-bold text-gray-800">
              Study Materials
            </h3>

            <div className="flex flex-col xs:flex-row xs:items-center gap-2 xs:gap-4 ">
              <div className="flex items-center justify-between">
                <span className="text-gray-600 text-sm order-3 xs:order-1">
                  {filteredAndSortedMaterials.length} of {studyMaterials.length}{" "}
                  materials
                </span>

                <ViewToggle />

                {user?.role?.name === "Teacher" && (
                  <button
                    onClick={handleCreateMaterial}
                    className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 rounded-lg transition-colors text-sm sm:text-base whitespace-nowrap order-1 xs:order-3 w-fit xs:w-auto"
                  >
                    <PlusCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span className="hidden xs:inline">Create Material</span>
                    <span className="xs:hidden">Add</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <MaterialSkeleton />
            </div>
          ) : filteredAndSortedMaterials.length > 0 ? (
            viewMode === "cards" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredAndSortedMaterials.map((material) => (
                  <div
                    key={material.material_id}
                    className="group p-6 rounded-xl border border-blue-300  backdrop-blur-sm shadow-xl hover:border-blue-400 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/10 hover:-translate-y-1"
                  >
                    {/* Material Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
                          {getFileIcon(
                            material.file_type,
                            material.materialtype?.type_name
                          )}
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-800 text-lg leading-tight">
                            {material.title}
                          </h4>
                          <span className="text-xs text-blue-400 font-medium px-2 py-1 rounded-full bg-blue-500/20 mt-1 inline-block">
                            {material.materialtype?.type_name}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-gray-700 text-sm mb-4 leading-relaxed line-clamp-3">
                      {material.description}
                    </p>

                    {/* File Info */}
                    <div className="flex items-center gap-4 text-xs text-gray-600 mb-4">
                      <span>{formatFileSize(material.file_size)}</span>
                      <span>•</span>
                      <span>
                        {material.file_type?.split("/")[1]?.toUpperCase()}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      <button
                        onClick={() => handleViewMaterial(material)}
                        className="flex items-center justify-center gap-2 px-3 py-2 bg-blue-500 text-white hover:bg-blue-600 rounded-lg font-medium transition-all duration-200 hover:shadow-md text-sm"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDownload(material)}
                        className="flex items-center justify-center gap-2 px-3 py-2 bg-white border border-blue-500  hover:bg-blue-600 text-blue-500 hover:text-white rounded-lg font-medium transition-all duration-200 hover:shadow-md text-sm"
                      >
                        <Download className="w-4 h-4" />
                      </button>

                      {user?.role?.name === "Teacher" &&
                        teacherMaterialIds.has(material.material_id) && (
                          <>
                            <button
                              onClick={() => handleEditMaterial(material)}
                              className="flex items-center justify-center gap-2 px-3 py-2 bg-yellow-600/20 hover:bg-yellow-600/30 text-yellow-400 hover:text-yellow-300 rounded-lg font-medium transition-all duration-200 hover:shadow-md text-sm"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteMaterial(material)}
                              className="flex items-center justify-center gap-2 px-3 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 hover:text-red-300 rounded-lg font-medium transition-all duration-200 hover:shadow-md text-sm"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              // List view
              <MaterialListView materials={filteredAndSortedMaterials} />
            )
          ) : (
            <div className="text-center py-16">
              <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gray-700/30 flex items-center justify-center">
                <FileText className="w-12 h-12 text-gray-500" />
              </div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                {searchTerm || filterType !== "all"
                  ? "No matching materials found"
                  : "No materials available"}
              </h3>
              <p className="text-gray-500 max-w-md mx-auto">
                {searchTerm || filterType !== "all"
                  ? "Try adjusting your search terms or filters to find what you're looking for."
                  : "There are no study materials available for this topic yet."}
              </p>
              {(searchTerm || filterType !== "all") && (
                <button
                  onClick={() => {
                    setSearchTerm("");
                    setFilterType("all");
                  }}
                  className="mt-4 px-6 py-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 rounded-lg transition-colors"
                >
                  Clear Filters
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Material Viewer Modal */}
      {selectedMaterial && (
        <MaterialViewerModal
          material={selectedMaterial}
          onClose={() => setSelectedMaterial(null)}
        />
      )}

      {showCreateMaterialModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl border border-gray-200 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <CreateMaterial
              materialToEdit={editingMaterial}
              selectedTopic={topic}
              selectedChapter={breadcrumbData?.chapter}
              selectedSubject={breadcrumbData?.subjects}
              user={user}
              onClose={() => {
                setShowCreateMaterialModal(false);
                setEditingMaterial(null);
              }}
              onSuccess={() => {
                setShowCreateMaterialModal(false);
                setEditingMaterial(null);
                fetchStudyMaterialsByTopic(topic.topic_id);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default TopicDetailsPage;
