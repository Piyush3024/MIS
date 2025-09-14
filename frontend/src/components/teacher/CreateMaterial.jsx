import { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  PlusCircle,
  Loader,
  Upload,
  AlertCircle,
  CheckCircle,
  Edit,
  X,
  FileText,
  Save,
  Info,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { useLocation, useNavigate } from "react-router-dom";
import { useSubjectStore } from "../../stores/useSubjectStore.js";
import { useChapterStore } from "../../stores/useChapterStore.js";
import { useTopicStore } from "../../stores/useTopicStore.js";
import { useStudyMaterialStore } from "../../stores/useStudyMaterialStore.js";
import MaterialType from "../MaterialType.jsx";

// Constants
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_FILE_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
];

const FILE_TYPE_EXTENSIONS = {
  "application/pdf": "PDF",
  "application/msword": "DOC",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    "DOCX",
  "application/vnd.ms-excel": "XLS",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "XLSX",
  "application/vnd.ms-powerpoint": "PPT",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation":
    "PPTX",
};

const CreateStudyMaterial = ({
  materialToEdit,
  selectedSubject,
  selectedChapter,
  selectedTopic,
  selectedType,
  user,
  onClose,
  onSuccess,
}) => {
  const location = useLocation();
  const navigate = useNavigate();

  // Extract props from location state
  materialToEdit = location.state?.material || materialToEdit || null;
  selectedSubject = location.state?.subject || selectedSubject || null;
  selectedChapter = location.state?.chapter || selectedChapter || null;
  selectedTopic = location.state?.topic || selectedChapter || null;
  selectedType = location.state?.type || selectedType || null;
  const [subjectSearch, setSubjectSearch] = useState("");
  const [chapterSearch, setChapterSearch] = useState("");
  const [topicSearch, setTopicSearch] = useState("");
  const [isSubjectDropdownOpen, setIsSubjectDropdownOpen] = useState(false);
  const [isChapterDropdownOpen, setIsChapterDropdownOpen] = useState(false);
  const [isTopicDropdownOpen, setIsTopicDropdownOpen] = useState(false);
  // Form state
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    subject_id: selectedSubject?.subject_id || "",
    chapter_id: selectedChapter?.chapter_id || "",
    topic_id: selectedTopic?.topic_id || "",
    material_type_id: selectedType?.material_type_id || "",
    file: null,
  });

  // UI state
  const [selectedFile, setSelectedFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  // Store hooks
  const { uploadStudyMaterial, updateStudyMaterial, loading } =
    useStudyMaterialStore();
  const {
    subjects,
    fetchAllSubjects,
    loading: subjectsLoading,
  } = useSubjectStore();
  const {
    chapters,
    fetchAllChapters,
    loading: chaptersLoading,
  } = useChapterStore();
  const { topics, fetchAllTopics, loading: topicsLoading } = useTopicStore();

  // Memoized filtered data
  const filteredChapters = useMemo(() => {
    if (!formData.subject_id || !chapters?.length) return [];
    return chapters.filter(
      (chapter) =>
        chapter?.subject_id?.toString() === formData.subject_id?.toString()
    );
  }, [formData.subject_id, chapters]);

  const filteredTopics = useMemo(() => {
    if (!formData.chapter_id || !topics?.length) return [];
    return topics.filter(
      (topic) =>
        topic?.chapter_id?.toString() === formData.chapter_id?.toString()
    );
  }, [formData.chapter_id, topics]);

  // Get selected entities for display
  const selectedSubjectData = useMemo(() => {
    if (!subjects?.length || !formData.subject_id) return null;
    return subjects.find(
      (s) => s?.subject_id?.toString() === formData.subject_id?.toString()
    );
  }, [subjects, formData.subject_id]);

  const selectedChapterData = useMemo(() => {
    if (!filteredChapters?.length || !formData.chapter_id) return null;
    return filteredChapters.find(
      (c) => c?.chapter_id?.toString() === formData.chapter_id?.toString()
    );
  }, [filteredChapters, formData.chapter_id]);

  const selectedTopicData = useMemo(() => {
    if (!filteredTopics?.length || !formData.topic_id) return null;
    return filteredTopics.find(
      (t) => t?.topic_id?.toString() === formData.topic_id?.toString()
    );
  }, [filteredTopics, formData.topic_id]);

  // Filtered subjects based on search
  const filteredSubjects = useMemo(() => {
    if (!subjects?.length) return [];
    if (!subjectSearch.trim()) return subjects;

    return subjects.filter(
      (subject) =>
        subject.subject_name
          ?.toLowerCase()
          .includes(subjectSearch.toLowerCase()) ||
        subject.semester?.semester_name
          ?.toLowerCase()
          .includes(subjectSearch.toLowerCase()) ||
        subject.semester?.course?.course_code
          ?.toLowerCase()
          .includes(subjectSearch.toLowerCase())
    );
  }, [subjects, subjectSearch]);

  // Enhanced filtered chapters with search
  const searchFilteredChapters = useMemo(() => {
    if (!filteredChapters?.length) return [];
    if (!chapterSearch.trim()) return filteredChapters;

    return filteredChapters.filter(
      (chapter) =>
        chapter.chapter_name
          ?.toLowerCase()
          .includes(chapterSearch.toLowerCase()) ||
        chapter.chapter_number?.toString().includes(chapterSearch)
    );
  }, [filteredChapters, chapterSearch]);

  // Enhanced filtered topics with search
  const searchFilteredTopics = useMemo(() => {
    if (!filteredTopics?.length) return [];
   if (!(topicSearch ?? "").trim()) return filteredTopics;

    return filteredTopics.filter(
      (topic) =>
        topic.topic_name?.toLowerCase().includes(topicSearch.toLowerCase()) ||
        topic.topic_number?.toString().includes(topicSearch)
    );
  }, [filteredTopics, topicSearch]);

  // Add these new handler functions:

  // Handle subject selection with search
  const handleSubjectSelect = useCallback(
    (subjectId, subjectName) => {
      setFormData((prev) => ({ ...prev, subject_id: subjectId }));

      setSubjectSearch(subjectName);
      setIsSubjectDropdownOpen(false);

      // Clear error when field is selected
      if (errors.subject_id) {
        setErrors((prev) => ({ ...prev, subject_id: null }));
      }
    },
    [errors]
  );

  // Handle chapter selection with search
  const handleChapterSelect = useCallback((chapterId, chapterName) => {
    setFormData((prev) => ({ ...prev, chapter_id: chapterId }));
    setChapterSearch(chapterName);
    setIsChapterDropdownOpen(false);
  }, []);

  // Handle topic selection with search
  const handleTopicSelect = useCallback((topicId, topicName) => {
    setFormData((prev) => ({ ...prev, topic_id: topicId }));
    setTopicSearch(topicName);
    setIsTopicDropdownOpen(false);
  }, []);

  const handleSubjectSearchChange = useCallback(
    (e) => {
      // Don't allow changes if selectedSubject is passed as prop and not editing
      if (selectedSubject && !materialToEdit) {
        return;
      }

      setSubjectSearch(e.target.value);
      if (!e.target.value.trim()) {
        setFormData((prev) => ({ ...prev, subject_id: "" }));
      }
    },
    [selectedSubject, materialToEdit]
  );

  // Around line 170, add these new functions:
  const handleChapterSearchChange = useCallback(
    (e) => {
      // Don't allow changes if selectedChapter is passed as prop and not editing
      if (selectedChapter && !materialToEdit) {
        return;
      }

      setChapterSearch(e.target.value);
      if (!e.target.value.trim()) {
        setFormData((prev) => ({ ...prev, chapter_id: "" }));
      }
    },
    [selectedChapter, materialToEdit]
  );

  const handleTopicSearchChange = useCallback(
    (e) => {
      // Don't allow changes if selectedTopic is passed as prop and not editing
      if (selectedTopic && !materialToEdit) {
        return;
      }

      setTopicSearch(e.target.value);
      if (!e.target.value.trim()) {
        setFormData((prev) => ({ ...prev, topic_id: "" }));
      }
    },
    [selectedTopic, materialToEdit]
  );

  // Enhanced file validation with more details
  const getFileValidationDetails = useCallback((file) => {
    if (!file) return null;

    const details = {
      name: file.name,
      size: (file.size / (1024 * 1024)).toFixed(2),
      type: FILE_TYPE_EXTENSIONS[file.type] || "Unknown",
      isValid: true,
      errors: [],
    };

    if (file.size > MAX_FILE_SIZE) {
      details.isValid = false;
      details.errors.push(`File size (${details.size}MB) exceeds 10MB limit`);
    }

    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      details.isValid = false;
      details.errors.push(`File type ${details.type} is not supported`);
    }

    return details;
  }, []);

  // Enhanced file selection with better feedback
  const handleFileSelectEnhanced = useCallback(
    (file) => {
      const details = getFileValidationDetails(file);

      if (!details.isValid) {
        setErrors((prev) => ({ ...prev, file: details.errors.join(", ") }));
        return;
      }

      setSelectedFile(file);
      setFormData((prev) => ({ ...prev, file }));
      setErrors((prev) => ({ ...prev, file: null }));
    },
    [getFileValidationDetails]
  );

  // Add useEffect to initialize search values for editing
  useEffect(() => {
    if (materialToEdit) {
      // Set search values based on selected items
      if (selectedSubjectData) {
        setSubjectSearch(selectedSubjectData.subject_name);
      }
      if (selectedChapterData) {
        setChapterSearch(selectedChapterData.chapter_name);
      }
      if (selectedTopicData) {
        setTopicSearch(selectedTopicData.topic_name);
      }
    }
  }, [
    materialToEdit,
    selectedSubjectData,
    selectedChapterData,
    selectedTopicData,
  ]);

  // Add this useEffect to handle clicking outside dropdowns
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Check if click is outside any dropdown
      const dropdownElements = document.querySelectorAll("[data-dropdown]");
      let clickedOutside = true;

      dropdownElements.forEach((element) => {
        if (element.contains(event.target)) {
          clickedOutside = false;
        }
      });

      if (clickedOutside) {
        setIsSubjectDropdownOpen(false);
        setIsChapterDropdownOpen(false);
        setIsTopicDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);


useEffect(() => {
  if (!materialToEdit && !selectedChapter && !selectedTopic) { // Add !selectedTopic
    setChapterSearch("");
    setTopicSearch("");
  }
}, [formData.subject_id, materialToEdit, selectedChapter, selectedTopic]); // Add selectedTopic

useEffect(() => {
  if (!materialToEdit && !selectedTopic) {
    setTopicSearch("");
  }
}, [formData.chapter_id, materialToEdit, selectedTopic]);



  useEffect(() => {
    if (materialToEdit) {
      setFormData((prev) => ({
        ...prev,
        ...materialToEdit,
        file: null,
      }));
    }

    // Handle selectedSubject prop
    if (selectedSubject && !materialToEdit) {
      setFormData((prev) => ({
        ...prev,
        subject_id: selectedSubject.subject_id,
      }));
      setSubjectSearch(selectedSubject.subject_name);
    }

    // Add this for selectedChapter prop
    if (selectedChapter && !materialToEdit) {
      setFormData((prev) => ({
        ...prev,
        chapter_id: selectedChapter.chapter_id,
      }));
      setChapterSearch(selectedChapter.chapter_name);
    }

    // Add this for selectedTopic prop
    if (selectedTopic && !materialToEdit) {
      setFormData((prev) => ({
        ...prev,
        topic_id: selectedTopic.topic_id,
      }));
      setTopicSearch(selectedTopic.topic_name);
    }
  }, [materialToEdit, selectedSubject, selectedChapter, selectedTopic]);

  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      try {
        await Promise.all([
          fetchAllSubjects(),
          fetchAllChapters(),
          fetchAllTopics(),
        ]);
      } catch (error) {
        toast.error("Failed to load form data");
      }
    };
    loadData();
  }, [fetchAllSubjects, fetchAllChapters, fetchAllTopics]);

  const handleClose = (onClose) => {
    onClose();
  };

  // Reset dependent fields when parent changes
  useEffect(() => {
    if (!materialToEdit && !selectedChapter) {
      setFormData((prev) => ({
        ...prev,
        chapter_id: "",
        topic_id: "",
      }));
    }
  }, [formData.subject_id, materialToEdit, selectedChapter]);

  useEffect(() => {
    if (!materialToEdit && !selectedTopic) {
      setFormData((prev) => ({
        ...prev,
        topic_id: "",
      }));
    }
  }, [formData.chapter_id, materialToEdit, selectedTopic]);

  // Validation function
  const validateForm = useCallback(() => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
    } else if (formData.title.length > 255) {
      newErrors.title = "Title must be less than 255 characters";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Description is required";
    } else if (formData.description.length > 1000) {
      newErrors.description = "Description must be less than 1000 characters";
    }

    if (!formData.subject_id) {
      newErrors.subject_id = "Subject is required";
    }

    if (!materialToEdit && !formData.file) {
      newErrors.file = "File is required for new materials";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData, materialToEdit]);

  // File validation
  const validateFile = useCallback((file) => {
    if (!file) return null;

    if (file.size > MAX_FILE_SIZE) {
      return "File size must be less than 10MB";
    }

    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      return "Invalid file type. Please upload PDF, DOC, DOCX, XLS, XLSX, PPT or PPTX";
    }

    return null;
  }, []);

  // Handle file selection
  const handleFileSelect = useCallback(
    (file) => {
      const error = validateFile(file);

      if (error) {
        setErrors((prev) => ({ ...prev, file: error }));
        return;
      }

      setSelectedFile(file);
      setFormData((prev) => ({ ...prev, file }));
      setErrors((prev) => ({ ...prev, file: null }));
    },
    [validateFile]
  );

  // File input handlers

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setIsDragging(false);

      const file = e.dataTransfer.files?.[0];
      if (file) handleFileSelect(file);
    },
    [handleFileSelect]
  );

  // Form input handler
  const handleInputChange = useCallback(
    (e) => {
      const { name, value } = e.target;
      setFormData((prev) => ({ ...prev, [name]: value }));

      // Clear error when field is edited
      if (errors[name]) {
        setErrors((prev) => ({ ...prev, [name]: null }));
      }
    },
    [errors]
  );

  // Material type handler
  const handleMaterialTypeChange = useCallback((typeId) => {
    setFormData((prev) => ({ ...prev, material_type_id: typeId }));
  }, []);

  // Remove selected file
  const handleRemoveFile = useCallback(() => {
    setSelectedFile(null);
    setFormData((prev) => ({ ...prev, file: null }));
    setErrors((prev) => ({ ...prev, file: null }));
  }, []);

  // Form submission
  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();

      if (!validateForm()) {
        toast.error("Please fix the errors before submitting");
        return;
      }

      setIsSubmitting(true);

      try {
        const submitFormData = new FormData();

        // Add required fields
        submitFormData.append("title", formData.title.trim());
        submitFormData.append("description", formData.description.trim());
        submitFormData.append("subject_id", formData.subject_id);

        // Add optional fields
        if (formData.chapter_id) {
          submitFormData.append("chapter_id", formData.chapter_id);
        }
        if (formData.topic_id) {
          submitFormData.append("topic_id", formData.topic_id);
        }
        if (formData.material_type_id) {
          submitFormData.append("material_type_id", formData.material_type_id);
        }

        // Add file if present
        if (formData.file) {
          submitFormData.append("file", formData.file);
        }

        if (materialToEdit) {
          await updateStudyMaterial(materialToEdit.material_id, submitFormData);
          toast.success("Study material updated successfully");
        } else {
          await uploadStudyMaterial(submitFormData);
          toast.success("Study material uploaded successfully");
        }

        // Navigate back
        onSuccess();
      } catch (error) {
        console.error("Error with study material:", error);
        toast.error(
          error.response?.data?.message || "Failed to save study material"
        );
      } finally {
        setIsSubmitting(false);
      }
    },
    [
      formData,
      validateForm,
      materialToEdit,
      updateStudyMaterial,
      uploadStudyMaterial,
      navigate,
    ]
  );

  const isLoading = loading || isSubmitting;
  const dataLoading = subjectsLoading || chaptersLoading || topicsLoading;

  return (
    <motion.div
      className="min-h-screen bg-blue-50 py-8 px-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between">
          <motion.div
            className="mb-8"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-3xl font-bold text-gray-800 flex items-center">
              {materialToEdit ? (
                <>
                  <Edit className="mr-3 h-8 w-8 text-blue-400" />
                  Edit Study Material
                </>
              ) : (
                <>
                  <PlusCircle className="mr-3 h-8 w-8 text-blue-400" />
                  Upload Study Material
                </>
              )}
            </h1>

            {materialToEdit && (
              <p className="text-gray-600 mt-2">
                Editing: {materialToEdit.title}
              </p>
            )}
          </motion.div>
          <button
            onClick={() => handleClose(onClose)}
            className="p-2 rounded-full hover:bg-white transition-colors"
          >
            <X className="h-8 w-8 text-gray-600 hover:text-gray-800" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <motion.div
            className="lg:col-span-2"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
          >
            <div className="bg-white shadow-xl rounded-lg p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Subject Selection */}

                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Subject <span className="text-red-400">*</span>
                  </label>

                  <div className="relative">
                    <input
                      type="text"
                      value={subjectSearch}
                      onChange={handleSubjectSearchChange}
                      onFocus={() => setIsSubjectDropdownOpen(true)}
                      placeholder="Search for a subject..."
                      // In the input element, modify the className to show it's disabled:
                      className={`w-full bg-white border rounded-lg px-4 py-3 pr-10 text-gray-9x 00
  focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all
  ${errors.subject_id ? "border-red-500" : "border-gray-300"}
  ${dataLoading ? "opacity-50 cursor-not-allowed" : ""}
  ${selectedSubject && !materialToEdit ? "opacity-75 cursor-not-allowed" : ""}`}
                      disabled={
                        dataLoading || (selectedSubject && !materialToEdit)
                      }
                    />

                    {dataLoading ? (
                      <Loader className="absolute right-3 top-3 h-5 w-5 text-gray-600 animate-spin" />
                    ) : (
                      <div
                        className="absolute right-3 top-3 cursor-pointer"
                        onClick={() => {
                          if (selectedSubject && !materialToEdit) return;
                          setIsSubjectDropdownOpen(!isSubjectDropdownOpen);
                        }}
                      >
                        <svg
                          className="h-5 w-5 text-gray-600"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 9l-7 7-7-7"
                          />
                        </svg>
                      </div>
                    )}
                  </div>

                  <AnimatePresence>
                    {isSubjectDropdownOpen && filteredSubjects.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto"
                      >
                        {filteredSubjects.map((subject) => (
                          <div
                            key={subject.subject_id}
                            onClick={() =>
                              handleSubjectSelect(
                                subject.subject_id,
                                subject.subject_name
                              )
                            }
                            className="px-4 py-3 hover:bg-gray-100 cursor-pointer border-b border-gray-300 last:border-b-0"
                          >
                            <p className="text-gray-800 font-medium">
                              {subject.subject_name}
                            </p>
                            <p className="text-gray-600 text-sm">
                              {subject.semester?.semester_name} -{" "}
                              {subject.semester?.course?.course_code}
                            </p>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* No results message */}
                  {isSubjectDropdownOpen &&
                    subjectSearch &&
                    filteredSubjects.length === 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg p-4"
                      >
                        <p className="text-gray-600 text-center">
                          No subjects found matching &quot;{subjectSearch}&quot;
                        </p>
                      </motion.div>
                    )}

                  <AnimatePresence>
                    {errors.subject_id && (
                      <motion.p
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="mt-2 text-sm text-red-400 flex items-center"
                      >
                        <AlertCircle className="h-4 w-4 mr-1" />
                        {errors.subject_id}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>

                {/* Chapter Selection */}
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Chapter (Optional)
                  </label>

                  <div className="relative">
                    <input
                      type="text"
                      value={chapterSearch}
                      onChange={handleChapterSearchChange}
                      onFocus={() => setIsChapterDropdownOpen(true)}
                      placeholder={
                        !formData.subject_id
                          ? "Select a subject first"
                          : selectedChapter && !materialToEdit
                          ? "Chapter selected via navigation"
                          : "Search for a chapter..."
                      }
                      className={`w-full bg-white  border border-gray-300 rounded-lg px-4 py-3 pr-10 text-gray-800
    focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all
    disabled:opacity-50 disabled:cursor-not-allowed
    ${
      selectedChapter && !materialToEdit ? "opacity-75 cursor-not-allowed" : ""
    }`}
                      disabled={
                        !formData.subject_id ||
                        (selectedChapter && !materialToEdit) ||
                        dataLoading
                      }
                    />

                    <div
                      className="absolute right-3 top-3 cursor-pointer"
                      onClick={() => {
                        if (selectedChapter && !materialToEdit) return;
                        if (formData.subject_id) {
                          setIsChapterDropdownOpen(!isChapterDropdownOpen);
                        }
                      }}
                    >
                      <svg
                        className="h-5 w-5 text-gray-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </div>
                  </div>

                  <AnimatePresence>
                    {isChapterDropdownOpen &&
                      searchFilteredChapters.length > 0 && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="absolute z-40 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto"
                        >
                          <div
                            onClick={() => handleChapterSelect("", "")}
                            className="px-4 py-3 hover:bg-white cursor-pointer border-b border-gray-300 text-gray-600"
                          >
                            Clear Selection
                          </div>
                          {searchFilteredChapters.map((chapter) => (
                            <div
                              key={chapter.chapter_id}
                              onClick={() =>
                                handleChapterSelect(
                                  chapter.chapter_id,
                                  chapter.chapter_name
                                )
                              }
                              className="px-4 py-3 hover:bg-gray-100 cursor-pointer border-b border-gray-300 last:border-b-0"
                            >
                              <p className="text-gray-800 font-medium">
                                {chapter.chapter_name}
                              </p>
                              <p className="text-gray-600 text-sm">
                                Chapter {chapter.chapter_number}
                              </p>
                            </div>
                          ))}
                        </motion.div>
                      )}
                  </AnimatePresence>

                  {isChapterDropdownOpen &&
                    chapterSearch &&
                    searchFilteredChapters.length === 0 &&
                    filteredChapters.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="absolute z-40 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg p-4"
                      >
                        <p className="text-gray-600 text-center">
                          No chapters found matching &quot;{chapterSearch}&quot;
                        </p>
                      </motion.div>
                    )}
                </div>

                {/* Topic Selection */}
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Topic (Optional)
                  </label>

                  <div className="relative">
                    <input
                      type="text"
                      value={topicSearch}
                      onChange={handleTopicSearchChange}
                      onFocus={() => setIsTopicDropdownOpen(true)}
                      placeholder={
                        !formData.chapter_id
                          ? "Select a chapter first"
                          : selectedTopic && !materialToEdit
                          ? "Topic selected via navigation"
                          : "Search for a topic..."
                      }
                      className={`w-full bg-white border border-gray-300 rounded-lg px-4 py-3 pr-10 text-gray-800
    focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all
    disabled:opacity-50 disabled:cursor-not-allowed
    ${selectedTopic && !materialToEdit ? "opacity-75 cursor-not-allowed" : ""}`}
                      disabled={
                        !formData.chapter_id ||
                        (selectedTopic && !materialToEdit) ||
                        dataLoading
                      }
                    />

                    <div
                      className="absolute right-3 top-3 cursor-pointer"
                      onClick={() => {
                        if (selectedTopic && !materialToEdit) return; // Add this line
                        if (formData.chapter_id) {
                          setIsTopicDropdownOpen(!isTopicDropdownOpen);
                        }
                      }}
                    >
                      <svg
                        className="h-5 w-5 text-gray-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </div>
                  </div>

                  <AnimatePresence>
                    {isTopicDropdownOpen && searchFilteredTopics.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute z-30 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto"
                      >
                        <div
                          onClick={() => handleTopicSelect("", "")}
                          className="px-4 py-3 hover:bg-gray-100 cursor-pointer border-b border-gray-300 text-gray-600"
                        >
                          Clear Selection
                        </div>
                        {searchFilteredTopics.map((topic) => (
                          <div
                            key={topic.topic_id}
                            onClick={() =>
                              handleTopicSelect(
                                topic.topic_id,
                                topic.topic_name
                              )
                            }
                            className="px-4 py-3 hover:bg-gray-100 cursor-pointer border-b border-gray-300 last:border-b-0"
                          >
                            <p className="text-gray-800 font-medium">
                              {topic.topic_name}
                            </p>
                            <p className="text-gray-600 text-sm">
                              Topic {topic.topic_number}
                            </p>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {isTopicDropdownOpen &&
                    topicSearch &&
                    searchFilteredTopics.length === 0 &&
                    filteredTopics.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="absolute z-30 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg p-4"
                      >
                        <p className="text-gray-600 text-center">
                          No topics found matching &quot;{topicSearch}&quot;
                        </p>
                      </motion.div>
                    )}
                </div>

                {/* Material Type */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Material Type
                  </label>
                  <MaterialType
                    selectedType={formData.material_type_id}
                    onChange={handleMaterialTypeChange}
                    disabled={selectedType && !materialToEdit}
                  />
                </div>

                {/* Title */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Title <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="Enter material title..."
                    className={`w-full bg-white border rounded-lg px-4 py-3 text-gray-800
                      focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all
                      ${errors.title ? "border-red-500" : "border-gray-300"}`}
                    maxLength={255}
                  />
                  <div className="flex justify-between items-center mt-1">
                    <AnimatePresence>
                      {errors.title && (
                        <motion.p
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="text-sm text-red-400 flex items-center"
                        >
                          <AlertCircle className="h-4 w-4 mr-1" />
                          {errors.title}
                        </motion.p>
                      )}
                    </AnimatePresence>
                    <span className="text-xs text-gray-500">
                      {formData.title.length}/255
                    </span>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Description <span className="text-red-400">*</span>
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="4"
                    placeholder="Enter material description..."
                    className={`w-full bg-white border rounded-lg px-4 py-3 text-gray-800
                      focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-none
                      ${
                        errors.description
                          ? "border-red-500"
                          : "border-gray-300"
                      }`}
                    maxLength={1000}
                  />
                  <div className="flex justify-between items-center mt-1">
                    <AnimatePresence>
                      {errors.description && (
                        <motion.p
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="text-sm text-red-400 flex items-center"
                        >
                          <AlertCircle className="h-4 w-4 mr-1" />
                          {errors.description}
                        </motion.p>
                      )}
                    </AnimatePresence>
                    <span className="text-xs text-gray-500">
                      {formData.description.length}/1000
                    </span>
                  </div>
                </div>

                {/* File Upload */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Upload File{" "}
                    {!materialToEdit && <span className="text-red-400">*</span>}
                  </label>

                  {selectedFile ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-white border border-gray-300 rounded-lg p-4"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="relative">
                            <FileText className="h-8 w-8 text-blue-400" />
                            <CheckCircle className="h-4 w-4 text-green-400 absolute -top-1 -right-1 bg-white rounded-full" />
                          </div>
                          <div>
                            <p className="text-gray-800 font-medium">
                              {selectedFile.name}
                            </p>
                            <div className="flex items-center space-x-4 text-sm text-gray-600">
                              <span>
                                {(selectedFile.size / (1024 * 1024)).toFixed(2)}{" "}
                                MB
                              </span>
                              <span>•</span>
                              <span className="bg-blue-600 text-blue-100 px-2 py-1 rounded text-xs">
                                {FILE_TYPE_EXTENSIONS[selectedFile.type]}
                              </span>
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={handleRemoveFile}
                          className="text-red-400 hover:text-red-300 transition-colors p-1 rounded-full hover:bg-red-900/20"
                        >
                          <X className="h-5 w-5" />
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <div
                      className={`relative border-2 border-dashed rounded-lg transition-all
        ${
          isDragging
            ? "border-blue-500 bg-blue-900/20 scale-105"
            : "border-gray-300"
        }
        ${errors.file ? "border-red-500 bg-red-900/10" : ""}
        hover:border-blue-500 hover:bg-blue-900/10`}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                    >
                      <label
                        htmlFor="file-upload"
                        className="flex flex-col items-center justify-center w-full h-40 cursor-pointer
          transition-colors rounded-lg"
                      >
                        <div className="flex flex-col items-center justify-center">
                          <motion.div
                            animate={isDragging ? { scale: 1.1 } : { scale: 1 }}
                            transition={{ duration: 0.2 }}
                          >
                            <Upload className="w-10 h-10 mb-3 text-gray-600" />
                          </motion.div>
                          <p className="mb-2 text-sm text-gray-700">
                            <span className="font-semibold">
                              Click to upload
                            </span>{" "}
                            or drag and drop
                          </p>
                          <p className="text-xs text-gray-500 text-center">
                            PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            Maximum file size: 10MB
                          </p>
                        </div>
                        <input
                          id="file-upload"
                          type="file"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files[0];
                            if (file) handleFileSelectEnhanced(file);
                          }}
                          accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
                        />
                      </label>
                    </div>
                  )}

                  <AnimatePresence>
                    {errors.file && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="mt-2 p-3 bg-red-900/20 border border-red-500 rounded-lg"
                      >
                        <p className="text-sm text-red-400 flex items-start">
                          <AlertCircle className="h-4 w-4 mr-2 mt-0.5 flex-shrink-0" />
                          <span>{errors.file}</span>
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* File upload tips */}
                  <div className="mt-3 text-xs text-gray-500">
                    <p>
                      💡 <span className="font-medium">Tip:</span> Smaller files
                      upload faster. Consider compressing large documents.
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-center gap-4">
                  <motion.button
                    type="button"
                    onClick={() => handleClose(onClose)}
                    className="flex-1 py-3 px-6 \ rounded-lg text-red-500 border border-red-500 hover:bg-red-500 hover:text-white focus:outline-none focus:ring-2 focus:ring-gray-500 transition-colors"
                  >
                    Cancel
                  </motion.button>

                  {/* Submit Button */}
                  <motion.button
                    type="submit"
                    disabled={isLoading}
                    className="w-full flex justify-center items-center py-4 px-6 border border-transparent
                    rounded-lg shadow-lg text-sm font-semibold text-white bg-gradient-to-r 
                    from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700
                    focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500
                    disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                    whileHover={!isLoading ? { scale: 1.02 } : {}}
                    whileTap={!isLoading ? { scale: 0.98 } : {}}
                  >
                    {isLoading ? (
                      <>
                        <Loader className="mr-2 h-5 w-5 animate-spin" />
                        {materialToEdit ? "Updating..." : "Uploading..."}
                      </>
                    ) : (
                      <>
                        {materialToEdit ? (
                          <>
                            <Save className="mr-2 h-5 w-5" />
                            Update Study Material
                          </>
                        ) : (
                          <>
                            <PlusCircle className="mr-2 h-5 w-5" />
                            Upload Study Material
                          </>
                        )}
                      </>
                    )}
                  </motion.button>
                </div>
              </form>
            </div>
          </motion.div>

          {/* Sidebar - Preview */}
          <motion.div
            className="lg:col-span-1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            <div className="bg-white shadow-xl rounded-lg p-6 sticky top-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <Info className="h-5 w-5 mr-2 text-blue-400" />
                Preview
              </h3>

              <div className="space-y-4">
                {/* Subject Preview */}
                {selectedSubjectData && (
                  <div className="bg-white rounded-lg p-3">
                    <p className="text-xs text-gray-600 uppercase tracking-wide">
                      Subject
                    </p>
                    <p className="text-gray-800 font-medium">
                      {selectedSubjectData.subject_name}
                    </p>
                    <p className="text-gray-700 text-sm">
                      Semester {selectedSubjectData.semester?.semester_number}
                    </p>
                  </div>
                )}

                {/* Chapter Preview */}
                {selectedChapterData && (
                  <div className="bg-white rounded-lg p-3">
                    <p className="text-xs text-gray-600 uppercase tracking-wide">
                      Chapter
                    </p>
                    <p className="text-gray-800 font-medium">
                      {selectedChapterData.chapter_name}
                    </p>
                    <p className="text-gray-700 text-sm">
                      Chapter {selectedChapterData.chapter_number}
                    </p>
                  </div>
                )}

                {/* Topic Preview */}
                {selectedTopicData && (
                  <div className="bg-white rounded-lg p-3">
                    <p className="text-xs text-gray-600 uppercase tracking-wide">
                      Topic
                    </p>
                    <p className="text-gray-800 font-medium">
                      {selectedTopicData.topic_name}
                    </p>
                    <p className="text-gray-700 text-sm">
                      Topic {selectedTopicData.topic_number}
                    </p>
                  </div>
                )}

                {/* Title Preview */}
                {formData.title && (
                  <div className="bg-white rounded-lg p-3">
                    <p className="text-xs text-gray-600 uppercase tracking-wide">
                      Title
                    </p>
                    <p className="text-gray-800 font-medium">{formData.title}</p>
                  </div>
                )}

                {/* File Preview */}
                {selectedFile && (
                  <div className="bg-white rounded-lg p-3">
                    <p className="text-xs text-gray-600 uppercase tracking-wide">
                      File
                    </p>
                    <div className="flex items-center space-x-2">
                      <FileText className="h-4 w-4 text-blue-400" />
                      <div>
                        <p className="text-gray-800 text-sm font-medium">
                          {selectedFile.name}
                        </p>
                        <p className="text-gray-600 text-xs">
                          {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Tips */}
              <div className="mt-6 p-4 bg-white border border-blue-700 rounded-lg">
                <h4 className="text-gray-900 font-medium mb-2">Tips</h4>
                <ul className="text-sm text-gray-700 space-y-1">
                  <li>• Use descriptive titles for easy searching</li>
                  <li>• Keep file sizes under 10MB for faster uploads</li>
                  <li>
                    • Select specific chapters/topics for better organization
                  </li>
                  <li>
                    • Add detailed descriptions to help students understand the
                    content
                  </li>
                </ul>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default CreateStudyMaterial;
