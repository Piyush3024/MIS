import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { PlusCircle, Loader, X } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useSubjectStore } from "../../stores/useSubjectStore.js";
import { useChapterStore } from "../../stores/useChapterStore.js";
import toast from "react-hot-toast";

const CreateChapter = ({ chapterToEdit, onClose, onSuccess,subject }) => {
  const location = useLocation();
  chapterToEdit = location.state?.chapter || chapterToEdit || null;
  const selectedSubject = location.state?.subject || null;

  console.log("Chapter: ", chapterToEdit);

  const [newChapter, setNewChapter] = useState({
    chapter_name: "",
    chapter_number: "",
    description: "",
    subject_id: selectedSubject?.subject_id || "",
  });

  const [subjectsList, setSubjectsList] = useState([]);
  const [formErrors, setFormErrors] = useState({});

  const { createChapter, updateChapter, loading } = useChapterStore();
  const { subjects, fetchAllSubjects } = useSubjectStore();

  useEffect(() => {
    fetchAllSubjects();
  }, [fetchAllSubjects]);

  useEffect(() => {
    // Set subjects list from store
    if (subjects && subjects.length > 0) {
      setSubjectsList(subjects);
    }
  }, [subjects]);

useEffect(() => {
  // If chapter is being edited, populate the form
  if (chapterToEdit) {
    setNewChapter({
      ...chapterToEdit,
      chapter_name: String(chapterToEdit.chapter_name ?? ""),
      chapter_number: String(chapterToEdit.chapter_number ?? ""),
      description: String(chapterToEdit.description ?? ""),
      subject_id: chapterToEdit.subject_id || "",
    });
  }

  // If subject was selected from SubjectsList, set it in the form
  if (selectedSubject && selectedSubject.subject_id && !chapterToEdit) {
    setNewChapter((prevState) => ({
      ...prevState,
      subject_id: selectedSubject.subject_id,
    }));
  }
}, [chapterToEdit, selectedSubject]);

  const validateForm = () => {
    const errors = {};
    if (!newChapter.chapter_name.trim()) {
      errors.chapter_name = "Chapter name is required";
    }
    if (!newChapter.chapter_number.trim()) {
      errors.chapter_number = "Chapter number is required";
    }
    if (!newChapter.subject_id) {
      errors.subject_id = "Subject selection is required";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Please fix the form errors before submitting");
      return;
    }

    try {
      const chapterData = { ...newChapter };
      const subjectId = chapterData.subject_id;

      if (chapterToEdit) {
        const result = await updateChapter(
          chapterToEdit.chapter_id,
          chapterData
        );
        if (result) {
          toast.success("Chapter updated successfully");
          onSuccess();
        }
      } else {
        const result = await createChapter(subjectId, chapterData);
        if (result) {
          toast.success("Chapter created successfully");
          onSuccess();
        }
      }

      // Reset form
      setNewChapter({
        chapter_name: "",
        chapter_number: "",
        description: "",
        subject_id: "",
      });
    } catch (error) {
      console.log("error adding/updating a chapter", error);
      toast.error("Failed to save chapter. Please try again.");
    }
  };

  const handleClose = (onClose) => {
    onClose();
  };

  return (
    <motion.div
      className="bg-white shadow-lg rounded-lg p-8 mb-8 max-w-xl mx-auto"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
    >
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-blue-300">
          {chapterToEdit ? "Edit Chapter" : "Create New Chapter"}
        </h2>
        <button
          onClick={() => handleClose(onClose)}
          className="p-2 rounded-full hover:bg-gray-300 transition-colors"
        >
          <X className="h-5 w-5 text-gray-600 hover:text-gray-800" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 gap-6">
          {/* Subject dropdown */}
          <div>
            <label
              htmlFor="subject_id"
              className="block text-sm font-semibold text-blue-300 mb-2"
            >
              Select Subject *
            </label>
            <select
              id="subject_id"
              name="subject_id"
              value={newChapter.subject_id}
              onChange={(e) =>
                setNewChapter({ ...newChapter, subject_id: e.target.value })
              }
              className={`w-full ${
                subject && !chapterToEdit
                  ? "bg-white text-gray-800 cursor-not-allowed"
                  : "bg-white text-gray-800"
              } border ${
                formErrors.subject_id ? "border-red-500" : "border-gray-300"
              } rounded-lg shadow-sm py-3 px-4 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors`}
              required
              disabled={subject && !chapterToEdit}
            >
              <option value="">Select a Subject</option>
              {subjectsList.map((subject) => (
                <option key={subject.subject_id} value={subject.subject_id}>
                  {subject.subject_name} ({subject.subject_code})
                </option>
              ))}
            </select>
            {formErrors.subject_id && (
              <p className="mt-1 text-sm text-red-500">
                {formErrors.subject_id}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label
                htmlFor="chapter_name"
                className="block text-sm font-semibold text-blue-300 mb-2"
              >
                Chapter Name *
              </label>
              <input
                type="text"
                id="chapter_name"
                name="chapter_name"
                value={newChapter.chapter_name}
                onChange={(e) =>
                  setNewChapter({ ...newChapter, chapter_name: e.target.value })
                }
                className={`w-full bg-white border ${
                  formErrors.chapter_name ? "border-red-500" : "border-gray-300"
                } rounded-lg shadow-sm py-3 px-4 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors`}
                placeholder="e.g., Introduction to Programming"
                required
              />
              {formErrors.chapter_name && (
                <p className="mt-1 text-sm text-red-500">
                  {formErrors.chapter_name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="chapter_number"
                className="block text-sm font-semibold text-blue-300 mb-2"
              >
                Chapter Number *
              </label>
              <input
                type="text"
                id="chapter_number"
                name="chapter_number"
                value={newChapter.chapter_number}
                onChange={(e) =>
                  setNewChapter({
                    ...newChapter,
                    chapter_number: e.target.value,
                  })
                }
                className={`w-full bg-white border ${
                  formErrors.chapter_number
                    ? "border-red-500"
                    : "border-gray-300"
                } rounded-lg shadow-sm py-3 px-4 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors`}
                placeholder="e.g., 1, 2, 3"
                required
              />
              {formErrors.chapter_number && (
                <p className="mt-1 text-sm text-red-500">
                  {formErrors.chapter_number}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="description"
              className="block text-sm font-semibold text-blue-300 mb-2"
            >
              Description
            </label>
            <textarea
              id="description"
              name="description"
              value={newChapter.description}
              onChange={(e) =>
                setNewChapter({ ...newChapter, description: e.target.value })
              }
              rows="3"
              className="w-full bg-white border border-gray-300 rounded-lg shadow-sm py-3 px-4 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              placeholder="Brief description of the chapter content"
            />
          </div>
        </div>

        <div className="flex gap-4 pt-4">
          <button
            type="button"
            onClick={() => handleClose(onClose)}
            className="flex-1 py-3 px-6 border border-red-500 text-red-500  rounded-lg  hover:bg-red-500 hover:text-white focus:outline-none focus:ring-2 focus:ring-gray-500 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 flex justify-center items-center py-3 px-6 border border-transparent rounded-lg text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader
                  className="mr-2 h-5 w-5 animate-spin"
                  aria-hidden="true"
                />
                Processing...
              </>
            ) : (
              <>
                <PlusCircle className="mr-2 h-5 w-5" />
                {chapterToEdit ? "Update Chapter" : "Create Chapter"}
              </>
            )}
          </button>
        </div>
      </form>
    </motion.div>
  );
};

export default CreateChapter;
