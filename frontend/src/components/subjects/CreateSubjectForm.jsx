


import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { PlusCircle, Loader, XCircle } from "lucide-react"; // Added XCircle
import { useLocation, useNavigate } from "react-router-dom";
import { useSubjectStore } from "../../stores/useSubjectStore.js";
import { useSemesterStore } from "../../stores/useSemesterStore.js";
import toast from 'react-hot-toast'; // Added toast for better feedback

const CreateSubjectForm = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const subjectToEdit = location.state?.subject || null;
  const selectedSemesterProp = location.state?.semester || null; // Renamed to avoid conflict

  const [newSubject, setNewSubject] = useState({
    subject_name: "",
    subject_code: "",
    description: "",
    semester_id: selectedSemesterProp?.semester_id || "",
  });

  const [semestersList, setSemestersList] = useState([]);
  const { createSubject, updateSubject, loading: subjectLoading } = useSubjectStore(); // Renamed loading
  const { semesters, fetchAllSemesters, loading: semestersLoading } = useSemesterStore(); // Renamed loading

  useEffect(() => {
    fetchAllSemesters();
  }, [fetchAllSemesters]);

  useEffect(() => {
    if (semesters && semesters.length > 0) {
      // Map semesters to include course code and semester number for display
      const formattedSemesters = semesters.map(sem => ({
        ...sem,
        displayName: `${sem.course?.course_code || 'N/A'} - ${sem.semester_name} (Sem ${sem.semester_number || 'N/A'})`
      }));
      setSemestersList(formattedSemesters);
    }
  }, [semesters]);

  useEffect(() => {
    if (subjectToEdit) {
      setNewSubject({
        subject_name: subjectToEdit.subject_name || "",
        subject_code: subjectToEdit.subject_code || "",
        description: subjectToEdit.description || "",
        semester_id: subjectToEdit.semester_id || "",
      });
    }
    // If a semester was passed as a prop (e.g., from SemestersList), set it.
    // This is useful when clicking "Add Subject" from a specific semester.
    else if (selectedSemesterProp && selectedSemesterProp.semester_id) {
      setNewSubject((prevState) => ({
        ...prevState,
        semester_id: selectedSemesterProp.semester_id,
      }));
    }
  }, [subjectToEdit, selectedSemesterProp]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewSubject((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newSubject.semester_id) {
      toast.error("Please select a semester.");
      return;
    }
    
    try {
      const subjectData = { ...newSubject };
      let success = false;

      if (subjectToEdit) {
        const result = await updateSubject(subjectToEdit.subject_id, subjectData);
        if (result) success = true;
      } else {
        // The createSubject in store expects semesterId as first param, then subjectData
        const result = await createSubject(newSubject.semester_id, subjectData);
        if (result) success = true;
      }

      if (success) {
        toast.success(`Subject ${subjectToEdit ? 'updated' : 'created'} successfully!`);
        navigate("/secret-dashboard/subjects", {
          state: { activeTab: "subjects" },
        });
        // Reset form only on successful creation, not edit
        if (!subjectToEdit) {
            setNewSubject({
                subject_name: "",
                subject_code: "",
                description: "",
                semester_id: selectedSemesterProp?.semester_id || "", // Keep selected semester if prop exists
            });
        }
      } else {
        // Error toast is handled by the store
      }
    } catch (error) {
      console.error("Error submitting subject form:", error);
      toast.error("An unexpected error occurred.");
    }
  };

  return (
    <motion.div
      className="bg-white shadow-xl rounded-xl p-6 md:p-8 mb-8 max-w-2xl mx-auto"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
    >
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl md:text-2xl font-semibold text-blue-400">
          {subjectToEdit ? "Edit Subject" : "Create New Subject"}
        </h2>
        <button 
          onClick={() => navigate("/secret-dashboard/subjects", { state: { activeTab: "subjects" } })}
          className="text-gray-600 hover:text-gray-200 transition-colors"
          title="Close form"
        >
          <XCircle size={24} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="semester_id"
            className="block text-sm font-medium text-gray-700 mb-1.5"
          >
            Select Semester <span className="text-red-500">*</span>
          </label>
          <select
            id="semester_id"
            name="semester_id"
            value={newSubject.semester_id}
            onChange={handleInputChange}
            className="mt-1 block w-full bg-emerald-50 border border-gray-300 rounded-lg shadow-sm py-2.5 px-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            required
            disabled={(selectedSemesterProp && !subjectToEdit) || semestersLoading} // Disable if semester is pre-selected for new subject or semesters are loading
          >
            <option value="">{semestersLoading ? 'Loading semesters...' : 'Select a Semester'}</option>
            {semestersList.map((semester) => (
              <option key={semester.semester_id} value={semester.semester_id}>
                {semester.displayName}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
            <label
                htmlFor="subject_name"
                className="block text-sm font-medium text-gray-700 mb-1.5"
            >
                Subject Name <span className="text-red-500">*</span>
            </label>
            <input
                type="text"
                id="subject_name"
                name="subject_name"
                value={newSubject.subject_name}
                onChange={handleInputChange}
                className="mt-1 block w-full bg-emerald-50 border border-gray-300 rounded-lg shadow-sm py-2.5 px-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                placeholder="e.g., Introduction to Programming"
                required
            />
            </div>

            <div>
            <label
                htmlFor="subject_code"
                className="block text-sm font-medium text-gray-700 mb-1.5"
            >
                Subject Code <span className="text-red-500">*</span>
            </label>
            <input
                type="text"
                id="subject_code"
                name="subject_code"
                value={newSubject.subject_code}
                onChange={handleInputChange}
                className="mt-1 block w-full bg-emerald-50 border border-gray-300 rounded-lg shadow-sm py-2.5 px-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                placeholder="e.g., CS101"
                required
            />
            </div>
        </div>
        
        <div>
          <label
            htmlFor="description"
            className="block text-sm font-medium text-gray-700 mb-1.5"
          >
            Description <span className="text-gray-500">(Optional)</span>
          </label>
          <textarea
            id="description"
            name="description"
            value={newSubject.description}
            onChange={handleInputChange}
            rows="3"
            className="mt-1 block w-full bg-emerald-50 border border-gray-300 rounded-lg shadow-sm py-2.5 px-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-none"
            placeholder="A brief description of the subject..."
          />
        </div>

        <div className="pt-3">
            <button
            type="submit"
            className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-blue-500 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 active:scale-100"
            disabled={subjectLoading || semestersLoading}
            >
            {subjectLoading ? (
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
                {subjectToEdit ? "Update Subject" : "Create Subject"}
                </>
            )}
            </button>
        </div>
      </form>
    </motion.div>
  );
};
export default CreateSubjectForm;
