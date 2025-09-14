import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useChapterStore } from "../stores/useChapterStore";
import { useStudyMaterialStore } from "../stores/useStudyMaterialStore";
import { Tab } from "@headlessui/react";
import {
  BookOpen,
  FileText,
  ArrowRight,
  Calendar,
  User,
  Hash,
  PlayCircle,
  Image as ImageIcon,
  Download,
  Eye,
  Search,
  Filter,
  Clock,
  ChevronRight,
  Home,
  ArrowLeft,
  Presentation,
  File,
  Layers,
  Edit,
  Trash2,
  PlusCircle,
  Grid3X3,
  List,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import MaterialViewerModal from "../components/MaterialViewerModal";
import CreateChapter from "../components/teacher/CreateChapter";
import CreateMaterial from "../components/teacher/CreateMaterial";
import toast from "react-hot-toast";

const SubjectDetailsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const subject = location.state?.subject;
  const user = location.state?.user;


  // State management
  const [selectedMaterial, setSelectedMaterial] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const [activeTab, setActiveTab] = useState(0); // 0 for chapters, 1 for materials
  const [error, setError] = useState(null);
  const [showCreateChapterModal, setShowCreateChapterModal] = useState(false);
  const [showCreateMaterialModal, setShowCreateMaterialModal] = useState(false);
  const [editingChapter, setEditingChapter] = useState(null);
  const [editingMaterial, setEditingMaterial] = useState(null);

  const {
    chapters,
    fetchChapters,
    deleteChapter,
    loading: chaptersLoading,
  } = useChapterStore();

  const [viewMode, setViewMode] = useState(() => {
    // Remember user's last selected view
    return localStorage.getItem('subjectDetailsViewMode') || 'cards';
  });

  // Add this function to handle view mode changes
  const handleViewModeChange = (mode) => {
    setViewMode(mode);
    localStorage.setItem('subjectDetailsViewMode', mode);
  };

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
  const {
    studyMaterials,
    fetchSubjectOnlyMaterials,
    deleteStudyMaterial,
    loading: materialsLoading,
  } = useStudyMaterialStore();

  useEffect(() => {
    const loadData = async () => {
      if (subject?.subject_id) {
        setIsLoading(true);
        await Promise.all([
          fetchChapters(subject.subject_id),
          fetchSubjectOnlyMaterials(subject.subject_id),
        ]);
        setIsLoading(false);
      }
    };
    loadData();
  }, [subject, fetchChapters, fetchSubjectOnlyMaterials]);

  // Navigation functions
  const handleBreadcrumbNavigation = (path, state = null) => {
    navigate(path, state ? { state } : undefined);
  };

  const handleChapterClick = (chapter) => {
    navigate(`/chapters/${chapter.chapter_id}`, {
      state: { chapter, subject, user },
    });
  };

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

  // Utility functions
  const getMaterialIcon = (materialType, fileType) => {
    const type = materialType?.type_name?.toLowerCase() || "";
    if (type.includes("presentation"))
      return <Presentation className="w-4 h-4" />;
    if (type.includes("video") || fileType?.includes("video"))
      return <PlayCircle className="w-4 h-4" />;
    if (type.includes("image") || fileType?.includes("image"))
      return <ImageIcon className="w-4 h-4" />;
    if (
      type.includes("pdf") ||
      type.includes("document") ||
      fileType?.includes("pdf")
    )
      return <FileText className="w-4 h-4" />;
    return <File className="w-4 h-4" />;
  };

  const getMaterialColor = (materialType) => {
    const type = materialType?.type_name?.toLowerCase() || "";
    if (type.includes("video"))
      return "text-red-400 bg-red-900/20 border-red-700";
    if (type.includes("image"))
      return "text-purple-400 bg-purple-900/20 border-purple-700";
    if (type.includes("pdf"))
      return "text-blue-400 bg-blue-900/20 border-blue-700";
    if (type.includes("presentation"))
      return "text-green-400 bg-green-900/20 border-green-700";
    return "text-gray-600 bg-blue-50/20 border-gray-200";
  };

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

  // Data processing functions
  const getChapterTypes = () => {
    return ["Chapter"];
  };

  const getMaterialTypes = () => {
    const types = ["Material"];
    const materialTypes = [
      ...new Set(
        studyMaterials.map((material) => material.materialtype?.type_name)
      ),
    ].filter(Boolean);
    return [...types, ...materialTypes];
  };

  const getFilteredAndSortedChapters = () => {
    const sortedChapters = [...chapters].sort(
      (a, b) => a.chapter_number - b.chapter_number
    );

    return sortedChapters
      .filter((chapter) => {
        // Search filter
        const matchesSearch =
          chapter.chapter_name
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          (chapter.description &&
            chapter.description
              .toLowerCase()
              .includes(searchTerm.toLowerCase()));

        // Type filter (for chapters, we only have one type)
        const matchesFilter = filterType === "all" || filterType === "Chapter";

        return matchesSearch && matchesFilter;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case "name":
            return a.chapter_name.localeCompare(b.chapter_name);
          case "date":
            return new Date(b.created_at) - new Date(a.created_at);
          case "number":
            return a.chapter_number - b.chapter_number;
          default:
            return a.chapter_number - b.chapter_number;
        }
      });
  };

  const getFilteredAndSortedMaterials = () => {
    return studyMaterials
      .filter((material) => {
        // Search filter
        const matchesSearch =
          material.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (material.description &&
            material.description
              .toLowerCase()
              .includes(searchTerm.toLowerCase()));

        // Type filter
        let matchesFilter = true;
        if (filterType !== "all") {
          if (filterType === "Material") {
            matchesFilter = true; // All materials match "Material" filter
          } else {
            matchesFilter = material.materialtype?.type_name === filterType;
          }
        }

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
            return a.title.localeCompare(b.title);
        }
      });
  };

  // Loading skeleton component
  const LoadingSkeleton = ({ count = 6 }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="animate-pulse">
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="h-4 bg-gray-700 rounded w-3/4 mb-3"></div>
            <div className="h-3 bg-gray-700 rounded w-full mb-2"></div>
            <div className="h-3 bg-gray-700 rounded w-2/3 mb-4"></div>
            <div className="flex justify-between items-center">
              <div className="h-8 bg-white rounded-md w-24"></div>
              <div className="h-6 bg-gray-700/30 rounded-md w-16"></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const filteredChapters = getFilteredAndSortedChapters();
  const filteredMaterials = getFilteredAndSortedMaterials();
  const chapterTypes = getChapterTypes();
  const materialTypes = getMaterialTypes();

  // Chapter handlers
  const handleCreateChapter = () => {
    setEditingChapter(null);
    setShowCreateChapterModal(true);
  };

  const handleEditChapter = (chapter) => {
    setEditingChapter(chapter);
    setShowCreateChapterModal(true);
  };

  const handleDeleteChapter = async (chapter) => {
    if (
      window.confirm(
        `Are you sure you want to delete "${chapter.chapter_name}"?`
      )
    ) {
      try {
        await deleteChapter(chapter.chapter_id);
        toast.success("Chapter deleted successfully");
        // Refresh chapters
        fetchChapters(subject.subject_id);
      } catch (error) {
        console.error("Delete error:", error);
        toast.error("Failed to delete chapter");
      }
    }
  };

  // Material handlers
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
        // Refresh materials
        fetchSubjectOnlyMaterials(subject.subject_id);
      } catch (error) {
        console.error("Delete error:", error);
        toast.error("Failed to delete material");
      }
    }
  };

  const teacherChapterIds = new Set(
    filteredChapters
      .filter(
        (chapter) =>
          user?.role?.name === "Teacher" && chapter.created_by === user.user_id
      )
      .map((chapter) => chapter.chapter_id)
  );

  const teacherMaterialIds = new Set(
    filteredMaterials
      .filter(
        (material) =>
          user?.role?.name === "Teacher" && material.user_id === user.user_id
      )
      .map((material) => material.material_id)
  );

  // Add this component before the return statement
  const ViewToggle = () => (
    <div className="flex items-center gap-1 bg-white/80 backdrop-blur-sm rounded-lg p-1 border border-gray-200/50">
      <button
        onClick={() => handleViewModeChange('cards')}
        className={`p-2 rounded-md transition-all ${viewMode === 'cards'
          ? 'bg-blue-500/20 text-blue-400 shadow-sm'
          : 'text-gray-600 hover:text-gray-700 hover:bg-gray-100'
          }`}
        title="Card View"
      >
        <Grid3X3 className="w-4 h-4" />
      </button>
      <button
        onClick={() => handleViewModeChange('list')}
        className={`p-2 rounded-md transition-all ${viewMode === 'list'
          ? 'bg-blue-500/20 text-blue-400 shadow-sm'
          : 'text-gray-600 hover:text-gray-700 hover:bg-gray-100'
          }`}
        title="List View"
      >
        <List className="w-4 h-4" />
      </button>
    </div>
  );
  // Chapter List View Component
  const ChapterListView = ({ chapters }) => (
    <div className="bg-white/80 backdrop-blur-sm rounded-xl border border-gray-200/50 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50/50">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Chapter</th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">Description</th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">Created</th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Topics</th>
              <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200/50">
            {chapters.map((chapter) => (
              <tr
                key={chapter.chapter_id}
                className="hover:bg-blue-50/30 transition-colors cursor-pointer"
                onClick={() => handleChapterClick(chapter)}
              >
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
                      <Layers className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-medium text-blue-400">
                      {chapter.chapter_number}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="font-semibold text-gray-800 hover:text-blue-400 transition-colors">
                    {chapter.chapter_name}
                  </div>
                </td>
                <td className="px-6 py-4 hidden md:table-cell">
                  <div className="text-sm text-gray-700 max-w-xs truncate">
                    {chapter.description || "No description available"}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 hidden sm:table-cell">
                  {new Date(chapter.created_at).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap ">
                  <span className=" px-2 py-1 rounded text-xs text-white bg-blue-400">
                    {chapter.topic?.length || 0}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <div className="flex items-center justify-end gap-2">
                    {user?.role?.name === "Teacher" && teacherChapterIds.has(chapter.chapter_id) && (
                      <>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditChapter(chapter);
                          }}
                          className="p-1.5 rounded-md bg-white border border-yellow-400 hover:bg-yellow-400 hover:text-white text-yellow-400 transition-all"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteChapter(chapter);
                          }}
                          className="p-1.5 rounded-md bg-white border border-red-400 hover:bg-red-400 hover:text-white text-red-400 transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                    <ArrowRight className="w-4 h-4 text-gray-400" />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  // Material List View Component
  const MaterialListView = ({ materials }) => (
    <div className="bg-white/80 backdrop-blur-sm rounded-xl border border-gray-200/50 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50/50">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Material</th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">Description</th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">Size</th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">Created</th>
              <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200/50">
            {materials.map((material) => (
              <tr key={material.material_id} className="hover:bg-blue-50/30 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <div className={`p-2 rounded-lg ${getMaterialColor(material.materialtype).split(" ").slice(1).join(" ")}`}>
                      {getMaterialIcon(material.materialtype, material.file_type)}
                    </div>
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${getMaterialColor(material.materialtype)}`}>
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
                    {user?.role?.name === "Teacher" && teacherMaterialIds.has(material.material_id) && (
                      <>
                        <button
                          onClick={() => handleEditMaterial(material)}
                          className="p-1.5 rounded-md bg-white border border-yellow-400 hover:bg-yellow-400 hover:text-white text-yellow-400 transition-all"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteMaterial(material)}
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

          <nav className="flex items-center space-x-1 sm:space-x-2 text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4 overflow-hidden">
            <button
              onClick={() =>
                handleBreadcrumbNavigation(
                  user?.role.name === "Teacher"
                    ? "/teacher-dashboard"
                    : "/dashboard"
                )
              }
              className="flex items-center hover:text-blue-400 transition-colors flex-shrink-0 min-w-0"
            >
              <Home className="w-3 h-3 sm:w-4 sm:h-4 mr-1 flex-shrink-0" />
              <span className="hidden xs:inline">Dashboard</span>
              <span className="xs:hidden">Home</span>
            </button>
            <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0 text-gray-400" />
            <span className="text-blue-400 font-medium truncate min-w-0">
              {subject?.subject_name}
            </span>
          </nav>

          {/* Subject Header */}
          <div className="flex flex-col lg:flex-row items-start justify-between gap-6 lg:gap-8">
            <div className="flex-1 w-full min-w-0">
              {/* Header with back button and title */}
              <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
                <button
                  onClick={() => navigate(-1)}
                  className="p-1.5 sm:p-2 rounded-lg bg-white hover:bg-gray-50 transition-colors flex-shrink-0"
                >
                  <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
                <div className="bg-blue-500/20 p-1.5 sm:p-2 rounded-lg flex-shrink-0">
                  <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-blue-400" />
                </div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-blue-400 to-blue-400 bg-clip-text text-transparent break-words min-w-0">
                  {subject?.subject_name}
                </h1>
              </div>

              {/* Subject metadata */}
              <div className="flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center gap-2 sm:gap-4 mb-4">
                <div className="flex items-center text-gray-700 text-sm sm:text-base">
                  <Hash className="w-3 h-3 sm:w-4 sm:h-4 mr-2 flex-shrink-0" />
                  <span className="font-medium break-all">
                    {subject?.subject_code}
                  </span>
                </div>
                {subject?.creator && (
                  <div className="flex items-center text-gray-700 text-sm sm:text-base">
                    <User className="w-3 h-3 sm:w-4 sm:h-4 mr-2 flex-shrink-0" />
                    <span className="break-words">
                      {subject.creator.full_name}
                    </span>
                  </div>
                )}
                <div className="flex items-center text-gray-700 text-sm sm:text-base">
                  <Calendar className="w-3 h-3 sm:w-4 sm:h-4 mr-2 flex-shrink-0" />
                  <span>
                    {subject?.created_at
                      ? new Date(subject.created_at).toLocaleDateString()
                      : "Unavailable"}
                  </span>
                </div>
              </div>

              {/* Description */}
              {subject?.description && (
                <p className="text-gray-700 text-base sm:text-lg leading-relaxed max-w-3xl">
                  {subject.description}
                </p>
              )}
            </div>

            {/* Stats cards */}
            <div className="flex flex-row sm:flex-row lg:flex-col gap-3 sm:gap-4 w-full sm:w-auto lg:w-auto">
              <div className="bg-blue-500/10 rounded-xl p-3 sm:p-4 border border-blue-500/20 text-center flex-1 sm:flex-none lg:min-w-[120px]">
                <div className="text-xl sm:text-2xl font-bold text-blue-400">
                  {chapters.length}
                </div>
                <div className="text-xs sm:text-sm text-gray-600 mt-1">
                  Chapter{chapters.length !== 1 ? "s" : ""}
                </div>
              </div>
              <div className="bg-blue-500/10 rounded-xl p-3 sm:p-4 border border-blue-500/20 text-center flex-1 sm:flex-none lg:min-w-[120px]">
                <div className="text-xl sm:text-2xl font-bold text-blue-400">
                  {studyMaterials.length}
                </div>
                <div className="text-xs sm:text-sm text-gray-600 mt-1">
                  Material{studyMaterials.length !== 1 ? "s" : ""}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Tabs */}
        <Tab.Group selectedIndex={activeTab} onChange={setActiveTab}>
          <Tab.List className="flex space-x-1 bg-white/80 backdrop-blur-sm rounded-xl p-1 mb-8 border border-gray-200/50">
            <Tab
              className={({ selected }) =>
                `${selected
                  ? "bg-blue-500/20 text-blue-400 shadow-lg border border-blue-500/30"
                  : "text-gray-600 hover:text-gray-700 hover:bg-gray-700/30"
                } flex items-center px-6 py-3 rounded-lg font-medium transition-all duration-200 focus:outline-none flex-1 justify-center`
              }
            >
              <Layers className="w-5 h-5 mr-2" />
              Chapters ({chapters.length})
            </Tab>
            <Tab
              className={({ selected }) =>
                `${selected
                  ? "bg-blue-500/20 text-blue-400 shadow-lg border border-blue-500/30"
                  : "text-gray-600 hover:text-gray-700 hover:bg-gray-700/30"
                } flex items-center px-6 py-3 rounded-lg font-medium transition-all duration-200 focus:outline-none flex-1 justify-center`
              }
            >
              <FileText className="w-5 h-5 mr-2" />
              Materials ({studyMaterials.length})
            </Tab>
          </Tab.List>

          {/* Search and Filter Bar */}
          <div className="mb-6 sm:mb-8 p-4 sm:p-6 rounded-xl bg-white/80 backdrop-blur-sm border border-gray-200/50">
            <div className="flex flex-col md:flex-row gap-3 sm:gap-4">
              {/* Search */}
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 w-4 h-4 sm:w-5 sm:h-5" />
                <input
                  type="text"
                  placeholder={`Search ${activeTab === 0 ? "chapters" : "materials"
                    }...`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 sm:pl-10 pr-4 py-2 sm:py-3 bg-white border border-gray-300 rounded-lg text-sm sm:text-base text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
                />
              </div>

              {/* Filter and Sort */}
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
                    {(activeTab === 0 ? chapterTypes : materialTypes).map(
                      (type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      )
                    )}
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
                    {activeTab === 0 && (
                      <option value="number">Sort by Number</option>
                    )}
                    {activeTab === 1 && (
                      <option value="type">Sort by Type</option>
                    )}
                  </select>
                </div>
              </div>
            </div>
          </div>

          <Tab.Panels>
            {/* Chapters Panel */}
            <Tab.Panel className="focus:outline-none">
              <div className="space-y-6">
              
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-800">
                    Chapters
                  </h3>

                  <div className="flex flex-col xs:flex-row xs:items-center gap-2 xs:gap-4">
                    <span className="text-gray-600 text-sm order-3 xs:order-1">
                      {filteredChapters.length} of {chapters.length} chapters
                    </span>

                    <ViewToggle />

                    {user?.role?.name === "Teacher" && (
                      <button
                        onClick={handleCreateChapter}
                        className="flex items-center justify-center gap-2 px-3 sm:px-4 py-2 bg-white shadow border border-blue-500 text-blue-500 hover:text-white hover:bg-blue-500 rounded-lg transition-colors text-sm sm:text-base order-1 xs:order-3 w-full xs:w-auto"
                      >
                        <PlusCircle className="w-4 h-4 shrink-0" />
                        <span className="whitespace-nowrap">Create Chapter</span>
                      </button>
                    )}
                  </div>
                </div>

                {isLoading || chaptersLoading ? (
                  <LoadingSkeleton />
                ) : filteredChapters.length > 0 ? (
                  viewMode === 'cards' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filteredChapters.map((chapter) => (
                        <div
                          key={chapter.chapter_id}
                          className="group p-6 rounded-xl border border-gray-300 shadow-xl bg-white/80 backdrop-blur-sm  hover:border-blue-400 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/10 hover:-translate-y-1 cursor-pointer"
                          onClick={() => handleChapterClick(chapter)}
                        >
                          {/* Chapter Header */}
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
                                <Layers className="w-5 h-5" />
                              </div>
                              <span className="text-xs font-medium px-2 py-1 rounded-full text-blue-400 bg-blue-500/20 mt-1">
                                Chapter {chapter.chapter_number}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              {user?.role?.name === "Teacher" &&
                                teacherChapterIds.has(chapter.chapter_id) && (
                                  <>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleEditChapter(chapter);
                                      }}
                                      className="p-1.5 rounded-md bg-white border border-yellow-400 hover:bg-yellow-400 hover:text-white text-yellow-400 opacity-100 group-hover:opacity-100 transition-all"
                                    >
                                      <Edit className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeleteChapter(chapter);
                                      }}
                                      className="p-1.5 rounded-md bg-white border border-red-400 hover:bg-red-400 hover:text-white text-red-400 opacity-100 group-hover:opacity-100 transition-all"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </>
                                )}
                              <ArrowRight className="w-5 h-5 text-gray-600 group-hover:text-blue-400 group-hover:translate-x-1 transition-all duration-200" />
                            </div>
                          </div>

                          {/* Title */}
                          <h4 className="font-semibold text-gray-800 text-lg leading-tight mb-3 group-hover:text-blue-400 transition-colors">
                            {chapter.chapter_name}
                          </h4>

                          {/* Description */}
                          <p className="text-gray-700 text-sm mb-4 leading-relaxed line-clamp-3">
                            {chapter.description || "No description available"}
                          </p>

                          {/* Footer */}
                          <div className="flex items-center justify-between text-xs text-gray-500 pt-4 border-t border-gray-200/50">
                            <div className="flex items-center gap-2">
                              <Clock className="w-3 h-3" />
                              <span>
                                {new Date(
                                  chapter.created_at
                                ).toLocaleDateString()}
                              </span>
                            </div>
                            <span className="bg-white px-2 py-1 rounded text-xs">
                              {chapter.topic?.length || 0} topics
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                  ) : (
                    <ChapterListView chapters={filteredChapters} />
                  )) : (


                  < div className="text-center py-16">
                    <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gray-700/30 flex items-center justify-center">
                      {searchTerm || filterType !== "all" ? (
                        <Search className="w-12 h-12 text-gray-500" />
                      ) : (
                        <Layers className="w-12 h-12 text-gray-500" />
                      )}
                    </div>
                    <h3 className="text-xl font-semibold text-gray-700 mb-2">
                      {searchTerm || filterType !== "all"
                        ? "No matching chapters found"
                        : "No chapters available"}
                    </h3>
                    <p className="text-gray-500 max-w-md mx-auto">
                      {searchTerm || filterType !== "all"
                        ? "Try adjusting your search terms or filters to find what you're looking for."
                        : "This subject doesn't have any chapters yet."}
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
            </Tab.Panel>

            {/* Materials Panel */}
            <Tab.Panel className="focus:outline-none">
              <div className="space-y-6">
               
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-800">
                    Study Materials
                  </h3>

                  <div className="flex flex-col xs:flex-row xs:items-center gap-2 xs:gap-4">
                    <span className="text-gray-600 text-sm order-3 xs:order-1">
                      {filteredMaterials.length} of {studyMaterials.length} materials
                    </span>

                    <ViewToggle />

                    {user?.role?.name === "Teacher" && (
                      <button
                        onClick={handleCreateMaterial}
                        className="flex items-center justify-center gap-2 px-3 sm:px-4 py-2 bg-white border border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white rounded-lg transition-colors text-sm sm:text-base order-1 xs:order-3 w-full xs:w-auto shadow-sm"
                      >
                        <PlusCircle className="w-4 h-4 shrink-0" />
                        <span className="whitespace-nowrap">Create Material</span>
                      </button>
                    )}
                  </div>
                </div>

                {isLoading || materialsLoading ? (
                  <LoadingSkeleton />
                ) : filteredMaterials.length > 0 ? (
                  viewMode === 'cards' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filteredMaterials.map((material) => (
                        <div
                          key={material.material_id}
                          className="group p-6 rounded-xl border border-blue-300 bg-white/80 backdrop-blur-sm shadow-xl  hover:border-blue-400 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/10 hover:-translate-y-1"
                        >
                          {/* Material Header */}
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <div
                                className={`p-2 rounded-lg ${getMaterialColor(
                                  material.materialtype
                                )
                                  .split(" ")
                                  .slice(1)
                                  .join(" ")}`}
                              >
                                {getMaterialIcon(
                                  material.materialtype,
                                  material.file_type
                                )}
                              </div>
                              <span
                                className={`text-xs font-medium px-2 py-1 rounded-full ${getMaterialColor(
                                  material.materialtype
                                )} mt-1`}
                              >
                                {material.materialtype?.type_name || "Unknown"}
                              </span>
                            </div>
                          </div>

                          {/* Title */}
                          <h4 className="font-semibold text-gray-800 text-lg leading-tight mb-3 group-hover:text-blue-400 transition-colors">
                            {material.title}
                          </h4>

                          {/* Description */}
                          <p className="text-gray-700 text-sm mb-4 leading-relaxed line-clamp-3">
                            {material.description || "No description available"}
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
                          <div className="flex gap-2 mb-4">
                            <button
                              onClick={() => handleViewMaterial(material)}
                              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white hover:text-blue-300 rounded-lg font-medium transition-all duration-200 hover:shadow-md"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDownload(material)}
                              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-white hover:bg-blue-600 border border-blue-500 text-blue-500 hover:text-white  rounded-lg font-medium transition-all duration-200 hover:shadow-md"
                            >
                              <Download className="w-4 h-4" />
                            </button>
                            {/* Teacher Actions */}
                            {user?.role?.name === "Teacher" &&
                              teacherMaterialIds.has(material.material_id) && (
                                <div className="flex gap-2 mt-2">
                                  <button
                                    onClick={() => handleEditMaterial(material)}
                                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-yellow-400 hover:bg-yellow-400 hover:text-white text-yellow-400  rounded-lg font-medium transition-all duration-200 hover:shadow-md"
                                  >
                                    <Edit className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteMaterial(material)}
                                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-red-400 hover:bg-red-400 hover:text-white text-red-400  rounded-lg font-medium transition-all duration-200 hover:shadow-md"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              )}
                          </div>

                          {/* Footer */}
                          <div className="flex items-center justify-between text-xs text-gray-500 pt-4 border-t border-gray-200/50">
                            <div className="flex items-center gap-2">
                              <Clock className="w-3 h-3" />
                              <span>
                                {new Date(
                                  material.created_at
                                ).toLocaleDateString()}
                              </span>
                            </div>
                            <span className="bg-white px-2 py-1 rounded text-xs">
                              Material
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                  ) : (
                    <MaterialListView materials={filteredMaterials} />
                  )
                ) : (
                  <div className="text-center py-16">
                    <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gray-700/30 flex items-center justify-center">
                      {searchTerm || filterType !== "all" ? (
                        <Search className="w-12 h-12 text-gray-500" />
                      ) : (
                        <FileText className="w-12 h-12 text-gray-500" />
                      )}
                    </div>
                    <h3 className="text-xl font-semibold text-gray-700 mb-2">
                      {searchTerm || filterType !== "all"
                        ? "No matching materials found"
                        : "No materials available"}
                    </h3>
                    <p className="text-gray-500 max-w-md mx-auto">
                      {searchTerm || filterType !== "all"
                        ? "Try adjusting your search terms or filters to find what you're looking for."
                        : "This subject doesn't have any study materials yet."}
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
            </Tab.Panel>
          </Tab.Panels>
        </Tab.Group>

        {/* Material Viewer Modal */}
        {selectedMaterial && (
          <MaterialViewerModal
            material={selectedMaterial}
            onClose={() => setSelectedMaterial(null)}
          />
        )}
      </div>
      {/* Create/Edit Chapter Modal */}
      {
        showCreateChapterModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl border border-gray-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <CreateChapter
                chapterToEdit={editingChapter}
                subject={subject}
                user={user}
                onClose={() => {
                  setShowCreateChapterModal(false);
                  setEditingChapter(null);
                }}
                onSuccess={() => {
                  setShowCreateChapterModal(false);
                  setEditingChapter(null);
                  fetchChapters(subject.subject_id);
                }}
              />
            </div>
          </div>
        )
      }

      {/* Create/Edit Material Modal */}
      {
        showCreateMaterialModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl border border-gray-200 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <CreateMaterial
                materialToEdit={editingMaterial}
                selectedSubject={subject}
                user={user}
                onClose={() => {
                  setShowCreateMaterialModal(false);
                  setEditingMaterial(null);
                }}
                onSuccess={() => {
                  setShowCreateMaterialModal(false);
                  setEditingMaterial(null);
                  fetchSubjectOnlyMaterials(subject.subject_id);
                }}
              />
            </div>
          </div>
        )
      }
    </div >
  );
};

export default SubjectDetailsPage;
