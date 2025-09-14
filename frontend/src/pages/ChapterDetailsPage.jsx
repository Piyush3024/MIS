import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useTopicStore } from "../stores/useTopicStore";
import { useStudyMaterialStore } from "../stores/useStudyMaterialStore";
import toast from "react-hot-toast";
import CreateTopic from "../components/teacher/CreateTopic";
import CreateMaterial from "../components/teacher/CreateMaterial";
import {
  BookOpen,
  FileText,
  ArrowRight,
  Calendar,
  Hash,
  PlayCircle,
  Image as ImageIcon,
  Download,
  Eye,
  Layers,
  Clock,
  Search,
  Filter,
  ChevronRight,
  Home,
  ArrowLeft,
  Presentation,
  File,
  PlusCircle,
  Edit,
  Trash2,
  Grid3X3,
  List,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import MaterialViewerModal from "../components/MaterialViewerModal";
import { Tab } from "@headlessui/react";

const ChapterDetailsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const chapter = location.state?.chapter;
  const subject = location.state?.subject;
  const user = location.state?.user;

  // State management
  const [selectedMaterial, setSelectedMaterial] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(0); // 0 for topics, 1 for materials

  // Topics tab state
  const [topicSearchTerm, setTopicSearchTerm] = useState("");
  const [topicFilterType, setTopicFilterType] = useState("all");
  const [topicSortBy, setTopicSortBy] = useState("name");
  const [topicViewMode, setTopicViewMode] = useState(() => {
    return localStorage.getItem("chapterDetailsTopicViewMode") || "cards";
  });

  // Materials tab state
  const [materialSearchTerm, setMaterialSearchTerm] = useState("");
  const [materialFilterType, setMaterialFilterType] = useState("all");
  const [materialSortBy, setMaterialSortBy] = useState("name");
  const [materialViewMode, setMaterialViewMode] = useState(() => {
    return localStorage.getItem("chapterDetailsMaterialViewMode") || "cards";
  });

  const [activeItems, setActiveItems] = useState("all"); // "topics", "materials", "all"
  const [showCreateTopicModal, setShowCreateTopicModal] = useState(false);
  const [showCreateMaterialModal, setShowCreateMaterialModal] = useState(false);
  const [editingTopic, setEditingTopic] = useState(null);
  const [editingMaterial, setEditingMaterial] = useState(null);
  const [error, setError] = useState(null);

  const {
    topics,
    fetchTopics,
    loading: topicsLoading,
    deleteTopic,
  } = useTopicStore();
  const {
    studyMaterials,
    fetchChapterOnlyMaterials,
    deleteStudyMaterial,
    loading: materialsLoading,
  } = useStudyMaterialStore();

  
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

  useEffect(() => {
    const loadData = async () => {
      if (chapter?.chapter_id) {
        setIsLoading(true);
        await Promise.all([
          fetchTopics(subject?.subject_id, chapter.chapter_id),
          fetchChapterOnlyMaterials(chapter.chapter_id),
        ]);
        setIsLoading(false);
      }
    };
    loadData();
  }, [chapter, subject, fetchTopics, fetchChapterOnlyMaterials]);

  // Navigation functions
  const handleBreadcrumbNavigation = (path, state = null) => {
    navigate(path, state ? { state } : undefined);
  };

  const handleTopicClick = (topic) => {
    navigate(`/topics/${topic.topic_id}`, {
      state: { topic, chapter, subject, user },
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
  const getAllItems = () => {
    const topicsWithType = topics.map((topic) => ({
      ...topic,
      itemType: "topic",
      title: topic.topic_name,
      created_at: topic.created_at,
    }));

    const materialsWithType = studyMaterials.map((material) => ({
      ...material,
      itemType: "material",
      title: material.title,
      created_at: material.created_at,
    }));

    return [...topicsWithType, ...materialsWithType];
  };

  const getItemTypes = () => {
    const types = ["Topic"];
    const materialTypes = [
      ...new Set(
        studyMaterials.map((material) => material.materialtype?.type_name)
      ),
    ].filter(Boolean);
    return [...types, ...materialTypes];
  };

  const getFilteredAndSortedItems = () => {
    const allItems = getAllItems();

    return allItems
      .filter((item) => {
        // Search filter
        const matchesSearch =
          item.title.toLowerCase().includes(topicSearchTerm.toLowerCase()) ||
          (item.description &&
            item.description
              .toLowerCase()
              .includes(topicSearchTerm.toLowerCase()));

        // Type filter
        let matchesFilter = true;
        if (topicFilterType !== "all") {
          if (topicFilterType === "Topic") {
            matchesFilter = item.itemType === "topic";
          } else {
            matchesFilter =
              item.itemType === "material" &&
              item.materialtype?.type_name === topicFilterType;
          }
        }

        // Active items filter
        if (activeItems !== "all") {
          if (activeItems === "topics") {
            matchesFilter = matchesFilter && item.itemType === "topic";
          } else if (activeItems === "materials") {
            matchesFilter = matchesFilter && item.itemType === "material";
          }
        }

        return matchesSearch && matchesFilter;
      })
      .sort((a, b) => {
        switch (topicSortBy) {
          case "name":
            return a.title.localeCompare(b.title);
          case "date":
            return new Date(b.created_at) - new Date(a.created_at);
          case "type":
            if (a.itemType === b.itemType) {
              if (a.itemType === "material") {
                return (a.materialtype?.type_name || "").localeCompare(
                  b.materialtype?.type_name || ""
                );
              }
              return 0;
            }
            return a.itemType === "topic" ? -1 : 1;
          default:
            return 0;
        }
      });
  };

  const teacherTopicIds = new Set(
    topics
      .filter(
        (topic) =>
          user?.role?.name === "Teacher" && topic.created_by === user.user_id
      )
      .map((topic) => topic.topic_id)
  );

  const teacherMaterialIds = new Set(
    studyMaterials
      .filter(
        (material) =>
          user?.role?.name === "Teacher" && material.user_id === user.user_id
      )
      .map((material) => material.material_id)
  );
  // Topic handlers
  const handleCreateTopic = () => {
    setEditingTopic(null);
    setShowCreateTopicModal(true);
  };

  const handleEditTopic = (topic) => {
    setEditingTopic(topic);
    setShowCreateTopicModal(true);
  };

  const handleDeleteTopic = async (topic) => {
    if (
      window.confirm(`Are you sure you want to delete "${topic.topic_name}"?`)
    ) {
      try {
        await deleteTopic(topic.topic_id);
        toast.success("Topic deleted successfully");
        fetchTopics(subject.subject_id, chapter.chapter_id);
      } catch (error) {
        console.error("Delete error:", error);
        toast.error("Failed to delete topic");
      }
    }
  };

  // Material handlers (similar to SubjectDetailsPage)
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
        fetchChapterOnlyMaterials(chapter.chapter_id);
      } catch (error) {
        console.error("Delete error:", error);
        toast.error("Failed to delete material");
      }
    }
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

  const filteredAndSortedItems = getFilteredAndSortedItems();
 
  

  // Chapter List View Component
  const TopicListView = ({ topics }) => (
    <div className="bg-white/80 backdrop-blur-sm rounded-xl border border-gray-200/50 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50/50">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Topic
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Name
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">
                Description
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">
                Created
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Materials
              </th>
              <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200/50">
            {topics.map((topic) => (
              <tr
                key={topic.topic_id}
                className="hover:bg-blue-50/30 transition-colors cursor-pointer"
                onClick={() => handleTopicClick(topic)}
              >
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
                      <Layers className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-medium text-blue-400">
                      {topic.topic_number}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="font-semibold text-gray-800 hover:text-blue-400 transition-colors">
                    {topic.topic_name}
                  </div>
                </td>
                <td className="px-6 py-4 hidden md:table-cell">
                  <div className="text-sm text-gray-700 max-w-xs truncate">
                    {topic.description || "No description available"}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 hidden sm:table-cell">
                  {new Date(topic.created_at).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className=" px-2 py-1 rounded text-xs text-white bg-blue-500">
                    {topic.studymaterial?.length || 0}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <div className="flex items-center justify-end gap-2">
                    {user?.role?.name === "Teacher" &&
                      teacherTopicIds.has(topic.topic_id) && (
                        <>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditTopic(topic);
                            }}
                            className="p-1.5 rounded-md bg-white border border-yellow-400 hover:bg-yellow-400 hover:text-white text-yellow-400 transition-all"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteTopic(topic);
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
                      )}`}
                    >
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

          <nav className="flex items-center space-x-1 sm:space-x-2 text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4 overflow-x-auto scrollbar-hide">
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
            <button
              onClick={() =>
                handleBreadcrumbNavigation(`/subjects/${subject?.subject_id}`, {
                  subject,
                  user,
                })
              }
              className="hover:text-blue-400 transition-colors flex-shrink-0 truncate max-w-[100px] sm:max-w-[150px] md:max-w-none"
              title={subject?.subject_name}
            >
              {subject?.subject_name}
            </button>
            <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0 text-gray-400" />
            <span
              className="text-blue-400 font-medium truncate max-w-[120px] sm:max-w-[200px] md:max-w-none"
              title={chapter?.chapter_name}
            >
              {chapter?.chapter_name}
            </span>
          </nav>

          {/* Responsive Chapter Header */}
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
                  <Layers className="w-5 h-5 sm:w-6 sm:h-6 text-blue-400" />
                </div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-blue-400 to-blue-400 bg-clip-text text-transparent break-words min-w-0">
                  {chapter?.chapter_name}
                </h1>
              </div>

              {/* Chapter metadata */}
              <div className="flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center gap-2 sm:gap-4 mb-4">
                <div className="flex items-center text-gray-700 text-sm sm:text-base">
                  <Hash className="w-3 h-3 sm:w-4 sm:h-4 mr-2 flex-shrink-0" />
                  <span className="font-medium">
                    Chapter {chapter?.chapter_number}
                  </span>
                </div>
                <div className="flex items-center text-gray-700 text-sm sm:text-base">
                  <BookOpen className="w-3 h-3 sm:w-4 sm:h-4 mr-2 flex-shrink-0" />
                  <span className="break-words">{subject?.subject_name}</span>
                </div>
                <div className="flex items-center text-gray-700 text-sm sm:text-base">
                  <Calendar className="w-3 h-3 sm:w-4 sm:h-4 mr-2 flex-shrink-0" />
                  <span>
                    {new Date(chapter?.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {/* Description */}
              {chapter?.description && (
                <p className="text-gray-700 text-base sm:text-lg leading-relaxed max-w-3xl">
                  {chapter.description}
                </p>
              )}
            </div>

            {/* Stats cards */}
            <div className="flex flex-row sm:flex-row lg:flex-col gap-3 sm:gap-4 w-full sm:w-auto lg:w-auto">
              <div className="bg-blue-500/10 rounded-xl p-3 sm:p-4 border border-blue-500/20 text-center flex-1 sm:flex-none lg:min-w-[120px]">
                <div className="text-xl sm:text-2xl font-bold text-blue-400">
                  {topics.length}
                </div>
                <div className="text-xs sm:text-sm text-gray-600 mt-1">
                  Topic{topics.length !== 1 ? "s" : ""}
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
                `${
                  selected
                    ? "bg-blue-500/20 text-blue-400 shadow-lg border border-blue-500/30"
                    : "text-gray-600 hover:text-gray-700 hover:bg-gray-700/30"
                } flex items-center px-6 py-3 rounded-lg font-medium transition-all duration-200 focus:outline-none flex-1 justify-center`
              }
            >
              Topics ({topics.length})
            </Tab>
            <Tab
              className={({ selected }) =>
                `${
                  selected
                    ? "bg-blue-500/20 text-blue-400 shadow-lg border border-blue-500/30"
                    : "text-gray-600 hover:text-gray-700 hover:bg-gray-700/30"
                } flex items-center px-6 py-3 rounded-lg font-medium transition-all duration-200 focus:outline-none flex-1 justify-center`
              }
            >
              Materials ({studyMaterials.length})
            </Tab>
          </Tab.List>

          <Tab.Panels>
            {/* Topics Tab */}
            <Tab.Panel className="focus:outline-none">
              {/* Search and Filter Bar for Topics */}
              <div className="mb-8 p-6 rounded-xl bg-white/80 backdrop-blur-sm border border-gray-200/50">
                <div className="flex flex-col md:flex-row gap-3 sm:gap-4">
                  {/* Search */}
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 w-4 h-4 sm:w-5 sm:h-5" />
                    <input
                      type="text"
                      placeholder="Search topics..."
                      value={topicSearchTerm}
                      onChange={(e) => setTopicSearchTerm(e.target.value)}
                      className="w-full pl-9 sm:pl-10 pr-4 py-2 sm:py-3 bg-white border border-gray-300 rounded-lg text-sm sm:text-base text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
                    />
                  </div>

                  {/* Filter and Sort */}
                  <div className="flex gap-2 sm:gap-3 flex-wrap md:flex-nowrap">
                    {/* Type Filter */}
                    <div className="relative flex-1 min-w-[140px]">
                      <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 w-3 h-3 sm:w-4 sm:h-4" />
                      <select
                        value={topicFilterType}
                        onChange={(e) => setTopicFilterType(e.target.value)}
                        className="w-full pl-8 sm:pl-10 pr-8 py-2 sm:py-3 bg-white border border-gray-300 rounded-lg text-sm sm:text-base text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50 appearance-none"
                      >
                        <option value="all">All Types</option>
                        <option value="Topic">Topic</option>
                        {[
                          ...new Set(
                            studyMaterials.map(
                              (material) => material.materialtype?.type_name
                            )
                          ),
                        ]
                          .filter(Boolean)
                          .map((type) => (
                            <option key={type} value={type}>
                              {type}
                            </option>
                          ))}
                      </select>
                    </div>

                    {/* Sort */}
                    <div className="relative flex-1 min-w-[120px]">
                      <select
                        value={topicSortBy}
                        onChange={(e) => setTopicSortBy(e.target.value)}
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

              {/* Topics Content (reuse previous logic, but only for topics) */}
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-800">
                    Topics
                  </h3>
                  <div className="flex flex-col xs:flex-row xs:items-center gap-2 xs:gap-4">
                    <span className="text-gray-600 text-sm order-3 xs:order-1">
                      {
                        filteredAndSortedItems.filter(
                          (item) => item.itemType === "topic"
                        ).length
                      }{" "}
                      of {topics.length} topics
                    </span>
                    <div className="order-2 xs:order-2">
                      <div className="flex items-center gap-1 bg-white/80 backdrop-blur-sm rounded-lg p-1 border border-gray-200/50">
                        <button
                          onClick={() => {
                            setTopicViewMode("cards");
                            localStorage.setItem(
                              "chapterDetailsTopicViewMode",
                              "cards"
                            );
                          }}
                          className={`p-2 rounded-md transition-all ${
                            topicViewMode === "cards"
                              ? "bg-blue-500/20 text-blue-400 shadow-sm"
                              : "text-gray-600 hover:text-gray-700 hover:bg-gray-100"
                          }`}
                          title="Card View"
                        >
                          <Grid3X3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setTopicViewMode("list");
                            localStorage.setItem(
                              "chapterDetailsTopicViewMode",
                              "list"
                            );
                          }}
                          className={`p-2 rounded-md transition-all ${
                            topicViewMode === "list"
                              ? "bg-blue-500/20 text-blue-400 shadow-sm"
                              : "text-gray-600 hover:text-gray-700 hover:bg-gray-100"
                          }`}
                          title="List View"
                        >
                          <List className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    {user?.role?.name === "Teacher" && (
                      <button
                        onClick={handleCreateTopic}
                        className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors text-sm sm:text-base order-1 xs:order-3 w-full xs:w-auto"
                      >
                        <PlusCircle className="w-4 h-4 shrink-0" />
                        <span className="whitespace-nowrap">Create Topic</span>
                      </button>
                    )}
                  </div>
                </div>
                {/* Topics Card/List View */}
                {isLoading || topicsLoading ? (
                  <LoadingSkeleton />
                ) : filteredAndSortedItems.filter(
                    (item) => item.itemType === "topic"
                  ).length > 0 ? (
                  topicViewMode === "cards" ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filteredAndSortedItems
                        .filter((item) => item.itemType === "topic")
                        .map((item) => (
                          <div
                            key={item.topic_id}
                            className="group p-6 rounded-xl border border-gray-300 shadow-xl  backdrop-blur-sm  hover:border-blue-400 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/10 hover:-translate-y-1 cursor-pointer"
                            onClick={() => handleTopicClick(item)}
                          >
                            {/* Card content for topic */}
                            <div className="flex items-start justify-between mb-4">
                              <div className="flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
                                  <Layers className="w-5 h-5" />
                                </div>
                                <span className="text-xs font-medium px-2 py-1 rounded-full text-blue-400 bg-blue-500/20 mt-1">
                                  Topic {item.topic_number}
                                </span>
                              </div>
                              <ArrowRight className="w-5 h-5 text-gray-600 group-hover:text-blue-400 group-hover:translate-x-1 transition-all duration-200" />
                            </div>
                            <h4 className="font-semibold text-gray-800 text-lg leading-tight mb-3 group-hover:text-blue-400 transition-colors">
                              {item.topic_name}
                            </h4>
                            <p className="text-gray-700 text-sm mb-4 leading-relaxed line-clamp-3">
                              {item.description || "No description available"}
                            </p>
                            <div className="flex items-center justify-between text-xs text-gray-500 pt-4 border-t border-gray-200/50">
                              <div className="flex items-center gap-2">
                                <Clock className="w-3 h-3" />
                                <span>
                                  {new Date(
                                    item.created_at
                                  ).toLocaleDateString()}
                                </span>
                              </div>
                              <span className="bg-white px-2 py-1 rounded text-xs">
                                {item.studymaterial?.length || 0} materials
                              </span>
                            </div>
                          </div>
                        ))}
                    </div>
                  ) : (
                    <TopicListView
                      topics={filteredAndSortedItems.filter(
                        (item) => item.itemType === "topic"
                      )}
                    />
                  )
                ) : (
                  <div className="text-center py-16">
                    <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gray-700/30 flex items-center justify-center">
                      <Layers className="w-12 h-12 text-gray-500" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-700 mb-2">
                      No topics found
                    </h3>
                    <p className="text-gray-500 max-w-md mx-auto">
                      Try adjusting your search terms or filters to find what
                      you&apos;re looking for.
                    </p>
                    {(topicSearchTerm || topicFilterType !== "all") && (
                      <button
                        onClick={() => {
                          setTopicSearchTerm("");
                          setTopicFilterType("all");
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

            {/* Materials Tab */}
            <Tab.Panel className="focus:outline-none">
              {/* Search and Filter Bar for Materials */}
              <div className="mb-8 p-6 rounded-xl bg-white/80 backdrop-blur-sm border border-gray-200/50">
                <div className="flex flex-col md:flex-row gap-3 sm:gap-4">
                  {/* Search */}
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 w-4 h-4 sm:w-5 sm:h-5" />
                    <input
                      type="text"
                      placeholder="Search materials..."
                      value={materialSearchTerm}
                      onChange={(e) => setMaterialSearchTerm(e.target.value)}
                      className="w-full pl-9 sm:pl-10 pr-4 py-2 sm:py-3 bg-white border border-gray-300 rounded-lg text-sm sm:text-base text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
                    />
                  </div>

                  {/* Filter and Sort */}
                  <div className="flex gap-2 sm:gap-3 flex-wrap md:flex-nowrap">
                    {/* Type Filter */}
                    <div className="relative flex-1 min-w-[140px]">
                      <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 w-3 h-3 sm:w-4 sm:h-4" />
                      <select
                        value={materialFilterType}
                        onChange={(e) => setMaterialFilterType(e.target.value)}
                        className="w-full pl-8 sm:pl-10 pr-8 py-2 sm:py-3 bg-white border border-gray-300 rounded-lg text-sm sm:text-base text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50 appearance-none"
                      >
                        <option value="all">All Types</option>
                        {[
                          ...new Set(
                            studyMaterials.map(
                              (material) => material.materialtype?.type_name
                            )
                          ),
                        ]
                          .filter(Boolean)
                          .map((type) => (
                            <option key={type} value={type}>
                              {type}
                            </option>
                          ))}
                      </select>
                    </div>

                    {/* Sort */}
                    <div className="relative flex-1 min-w-[120px]">
                      <select
                        value={materialSortBy}
                        onChange={(e) => setMaterialSortBy(e.target.value)}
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

              {/* Materials Content (reuse previous logic, but only for materials) */}
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-800">
                    Study Materials
                  </h3>
                  <div className="flex flex-col xs:flex-row xs:items-center gap-2 xs:gap-4">
                    <span className="text-gray-600 text-sm order-3 xs:order-1">
                      {
                        filteredAndSortedItems.filter(
                          (item) => item.itemType === "material"
                        ).length
                      }{" "}
                      of {studyMaterials.length} materials
                    </span>
                    <div className="order-2 xs:order-2">
                      <div className="flex items-center gap-1 bg-white/80 backdrop-blur-sm rounded-lg p-1 border border-gray-200/50">
                        <button
                          onClick={() => {
                            setMaterialViewMode("cards");
                            localStorage.setItem(
                              "chapterDetailsMaterialViewMode",
                              "cards"
                            );
                          }}
                          className={`p-2 rounded-md transition-all ${
                            materialViewMode === "cards"
                              ? "bg-blue-500/20 text-blue-400 shadow-sm"
                              : "text-gray-600 hover:text-gray-700 hover:bg-gray-100"
                          }`}
                          title="Card View"
                        >
                          <Grid3X3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setMaterialViewMode("list");
                            localStorage.setItem(
                              "chapterDetailsMaterialViewMode",
                              "list"
                            );
                          }}
                          className={`p-2 rounded-md transition-all ${
                            materialViewMode === "list"
                              ? "bg-blue-500/20 text-blue-400 shadow-sm"
                              : "text-gray-600 hover:text-gray-700 hover:bg-gray-100"
                          }`}
                          title="List View"
                        >
                          <List className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    {user?.role?.name === "Teacher" && (
                      <button
                        onClick={handleCreateMaterial}
                        className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 rounded-lg transition-colors text-sm sm:text-base order-1 xs:order-3 w-full xs:w-auto"
                      >
                        <PlusCircle className="w-4 h-4 shrink-0" />
                        <span className="whitespace-nowrap">
                          Create Material
                        </span>
                      </button>
                    )}
                  </div>
                </div>
                {/* Materials Card/List View */}
                {isLoading || materialsLoading ? (
                  <LoadingSkeleton />
                ) : filteredAndSortedItems.filter(
                    (item) => item.itemType === "material"
                  ).length > 0 ? (
                  materialViewMode === "cards" ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filteredAndSortedItems
                        .filter((item) => item.itemType === "material")
                        .map((item) => (
                          <div
                            key={item.material_id}
                            className="group p-6 rounded-xl border border-blue-300  backdrop-blur-sm shadow-xl hover:border-blue-400 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/10 hover:-translate-y-1"
                          >
                            {/* Material Header */}
                            <div className="flex items-start justify-between mb-4">
                              <div className="flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
                                  {getMaterialIcon(
                                    item.materialtype,
                                    item.file_type
                                  )}
                                </div>
                                <div>
                                  <h4 className="font-semibold text-gray-800 text-lg leading-tight">
                                    {item.title}
                                  </h4>
                                  <span className="text-xs text-blue-400 font-medium px-2 py-1 rounded-full bg-blue-500/20 mt-1 inline-block">
                                    {item.materialtype?.type_name}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <p className="text-gray-700 text-sm mb-4 leading-relaxed line-clamp-3">
                              {item.description}
                            </p>
                            <div className="flex items-center gap-4 text-xs text-gray-600 mb-4">
                              <span>{formatFileSize(item.file_size)}</span>
                              <span>•</span>
                              <span>
                                {item.file_type?.split("/")[1]?.toUpperCase()}
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-2 mb-4">
                              <button
                                onClick={() => handleViewMaterial(item)}
                                className="flex items-center justify-center gap-2 px-3 py-2 bg-blue-500 text-white hover:bg-blue-600 rounded-lg font-medium transition-all duration-200 hover:shadow-md text-sm"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDownload(item)}
                                className="flex items-center justify-center gap-2 px-3 py-2 bg-white border border-blue-500  hover:bg-blue-600 text-blue-500 hover:text-white rounded-lg font-medium transition-all duration-200 hover:shadow-md text-sm"
                              >
                                <Download className="w-4 h-4" />
                              </button>
                              {user?.role?.name === "Teacher" &&
                                teacherMaterialIds.has(item.material_id) && (
                                  <>
                                    <button
                                      onClick={() => handleEditMaterial(item)}
                                      className="flex items-center justify-center gap-2 px-3 py-2 bg-yellow-600/20 hover:bg-yellow-600/30 text-yellow-400 hover:text-yellow-300 rounded-lg font-medium transition-all duration-200 hover:shadow-md text-sm"
                                    >
                                      <Edit className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteMaterial(item)}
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
                    <MaterialListView
                      materials={filteredAndSortedItems.filter(
                        (item) => item.itemType === "material"
                      )}
                    />
                  )
                ) : (
                  <div className="text-center py-16">
                    <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gray-700/30 flex items-center justify-center">
                      <FileText className="w-12 h-12 text-gray-500" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-700 mb-2">
                      No materials found
                    </h3>
                    <p className="text-gray-500 max-w-md mx-auto">
                      Try adjusting your search terms or filters to find what
                      you&apos;re looking for.
                    </p>
                    {(materialSearchTerm || materialFilterType !== "all") && (
                      <button
                        onClick={() => {
                          setMaterialSearchTerm("");
                          setMaterialFilterType("all");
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
      </div>

      {/* Material Viewer Modal */}
      {selectedMaterial && (
        <MaterialViewerModal
          material={selectedMaterial}
          onClose={() => setSelectedMaterial(null)}
        />
      )}

      {/* Create/Edit Topic Modal */}
      {showCreateTopicModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl border border-gray-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <CreateTopic
              topicToEdit={editingTopic}
              chapter={chapter}
              subject={subject}
              user={user}
              onClose={() => {
                setShowCreateTopicModal(false);
                setEditingTopic(null);
              }}
              onSuccess={() => {
                setShowCreateTopicModal(false);
                setEditingTopic(null);
                fetchTopics(subject.subject_id, chapter.chapter_id);
              }}
            />
          </div>
        </div>
      )}

      {/* Create/Edit Material Modal */}
      {showCreateMaterialModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl border border-gray-200 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <CreateMaterial
              materialToEdit={editingMaterial}
              selectedChapter={chapter}
              selectedSubject={subject}
              user={user}
              onClose={() => {
                setShowCreateMaterialModal(false);
                setEditingMaterial(null);
              }}
              onSuccess={() => {
                setShowCreateMaterialModal(false);
                setEditingMaterial(null);
                fetchChapterOnlyMaterials(chapter.chapter_id);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ChapterDetailsPage;
