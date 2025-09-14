import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { PlusCircle, Loader, XCircle, X } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useChapterStore } from "../../stores/useChapterStore.js";
import { useTopicStore } from "../../stores/useTopicStore.js";
import toast from "react-hot-toast";

const CreateTopic = ({
  topicToEdit,
  subject,
  chapter,
  user,
  onClose,
  onSuccess,
}) => {
  const location = useLocation();

  topicToEdit = location.state?.topic || topicToEdit || null;
  const selectedChapter = location.state?.chapter | chapter || null;

  const [newTopic, setNewTopic] = useState({
    topic_name: "",
    topic_number: "",
    description: "",
    chapter_id: selectedChapter?.chapter_id || "",
  });

  const [chaptersList, setChaptersList] = useState([]);
  const [errors, setErrors] = useState({});

  const { createTopic, updateTopic, loading } = useTopicStore();
  const { chapters, fetchAllChapters } = useChapterStore();

  useEffect(() => {
    fetchAllChapters();
  }, [fetchAllChapters]);

  useEffect(() => {
    // Set chapters list from store
    if (chapters && chapters.length > 0) {
      setChaptersList(chapters);
    }
  }, [chapters]);

  useEffect(() => {
    // If topic is being edited, populate the form
    if (topicToEdit) {
      setNewTopic({
        ...topicToEdit,
        topic_number: String(topicToEdit.topic_number ?? ""), // ensure string
        topic_name: String(topicToEdit.topic_name ?? ""),
        description: String(topicToEdit.description ?? ""),
      });
    }

    if (selectedChapter && selectedChapter.chapter_id) {
      setNewTopic((prevState) => ({
        ...prevState,
        chapter_id: selectedChapter.chapter_id,
      }));
    } else if (chapter && chapter.chapter_id && !topicToEdit) {
      setNewTopic((prevState) => ({
        ...prevState,
        chapter_id: chapter.chapter_id,
      }));
    }
  }, [topicToEdit, selectedChapter, chapter]);

  const validateForm = () => {
    const newErrors = {};
    if (!newTopic.topic_name.trim()) {
      newErrors.topic_name = "Topic name is required";
    }
    if (!newTopic.topic_number.trim()) {
      newErrors.topic_number = "Topic number is required";
    }
    if (!newTopic.description.trim()) {
      newErrors.description = "Description is required";
    }
    if (!newTopic.chapter_id) {
      newErrors.chapter_id = "Chapter selection is required";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Please fix the errors in the form");
      return;
    }

    try {
      const topicData = { ...newTopic };

      if (topicToEdit) {
        await updateTopic(topicToEdit.topic_id, topicData);
        toast.success("Topic updated successfully");
        onSuccess();
      } else {
        // Create new topic with the selected chapter ID
        await createTopic(newTopic.chapter_id, topicData);
        toast.success("Topic created successfully");
        onSuccess();
      }

      // Reset form
      setNewTopic({
        topic_name: "",
        topic_number: "",
        description: "",
        chapter_id: "",
      });
    } catch (error) {
      console.log("error adding/updating a topic", error);
      toast.error("Failed to save topic. Please try again.");
    }
  };

  const handleClose = (onClose) => {
    if (onClose) onClose();
  };

  return (
    <motion.div
      className="bg-white shadow-lg rounded-lg p-8 mb-8 max-w-xl mx-auto"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
    >
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold mb-6 text-blue-300">
          {topicToEdit ? "Edit Topic" : "Create New Topic"}
        </h2>
        <button
          onClick={() => handleClose(onClose)}
          className="p-2 rounded-full hover:bg-gray-300 transition-colors"
        >
          <X className="h-5 w-5 text-gray-600 hover:text-gray-800" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="chapter_id"
            className="block text-sm font-medium text-gray-700"
          >
            Select Chapter
          </label>
          <select
            id="chapter_id"
            name="chapter_id"
            value={newTopic.chapter_id}
            onChange={(e) =>
              setNewTopic({ ...newTopic, chapter_id: e.target.value })
            }
            className={`mt-1 block w-full ${
              chapter && !topicToEdit
                ? "bg-white text-gray-800 cursor-not-allowed"
                : "bg-white text-gray-800"
            } border ${
              errors.chapter_id ? "border-red-500" : "border-gray-300"
            } rounded-md shadow-sm py-2
 px-3 focus:outline-none focus:ring-2
focus:ring-blue-500 focus:border-blue-500`}
            required
            disabled={chapter && !topicToEdit}
          >
            <option value="">Select a Chapter</option>
            {chaptersList.map((chapter) => (
              <option key={chapter.chapter_id} value={chapter.chapter_id}>
                {chapter.subjects?.subject_name || "Unknown Subject"} -{" "}
                {chapter.chapter_name}
              </option>
            ))}
          </select>
          {errors.chapter_id && (
            <p className="mt-1 text-sm text-red-500 flex items-center">
              <XCircle className="h-4 w-4 mr-1" />
              {errors.chapter_id}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="topic_name"
            className="block text-sm font-medium text-gray-700"
          >
            Topic Name
          </label>
          <input
            type="text"
            id="topic_name"
            name="topic_name"
            value={newTopic.topic_name}
            onChange={(e) =>
              setNewTopic({ ...newTopic, topic_name: e.target.value })
            }
            className={`mt-1 block w-full bg-white border ${
              errors.topic_name ? "border-red-500" : "border-gray-300"
            } rounded-md shadow-sm py-2
             px-3 text-gray-800 focus:outline-none focus:ring-2
            focus:ring-blue-500 focus:border-blue-500`}
            required
          />
          {errors.topic_name && (
            <p className="mt-1 text-sm text-red-500 flex items-center">
              <XCircle className="h-4 w-4 mr-1" />
              {errors.topic_name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="topic_number"
            className="block text-sm font-medium text-gray-700"
          >
            Topic Number
          </label>
          <input
            type="text"
            id="topic_number"
            name="topic_number"
            value={newTopic.topic_number}
            onChange={(e) =>
              setNewTopic({ ...newTopic, topic_number: e.target.value })
            }
            className={`mt-1 block w-full bg-white border ${
              errors.topic_number ? "border-red-500" : "border-gray-300"
            } rounded-md shadow-sm
             py-2 px-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 
             focus:border-blue-500`}
            required
          />
          {errors.topic_number && (
            <p className="mt-1 text-sm text-red-500 flex items-center">
              <XCircle className="h-4 w-4 mr-1" />
              {errors.topic_number}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="description"
            className="block text-sm font-medium text-gray-700"
          >
            Description
          </label>
          <textarea
            id="description"
            name="description"
            value={newTopic.description}
            onChange={(e) =>
              setNewTopic({ ...newTopic, description: e.target.value })
            }
            rows="3"
            className={`mt-1 block w-full bg-white border ${
              errors.description ? "border-red-500" : "border-gray-300"
            } rounded-md shadow-sm
             py-2 px-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 
             focus:border-blue-500`}
            required
          />
          {errors.description && (
            <p className="mt-1 text-sm text-red-500 flex items-center">
              <XCircle className="h-4 w-4 mr-1" />
              {errors.description}
            </p>
          )}
        </div>

        <button
          type="submit"
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md 
          shadow-sm text-sm font-medium text-white bg-gradient-to-r from-blue-500 to-blue-700 
          hover:from-blue-600 hover:to-blue-800 
          focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader
                className="mr-2 h-5 w-5 animate-spin"
                aria-hidden="true"
              />
              Loading...
            </>
          ) : (
            <>
              <PlusCircle className="mr-2 h-5 w-5" />
              {topicToEdit ? "Update Topic" : "Create Topic"}
            </>
          )}
        </button>
      </form>
    </motion.div>
  );
};

export default CreateTopic;
