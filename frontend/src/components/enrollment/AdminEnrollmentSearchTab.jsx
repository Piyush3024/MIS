import { useState } from "react";
import { useEnrollmentStore } from "../../stores/useEnrolledStore.js";
import { useSemesterStore } from "../../stores/useSemesterStore.js";
import { motion } from "framer-motion";
import { Trash, X } from "lucide-react";

const AdminEnrollmentSearchTab = () => {
  const { fetchEnrollmentByUser, cancelEnrollmentAdmin, upgradeStudentSemester, loading } = useEnrollmentStore();
  const { fetchSemesters } = useSemesterStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [allSemesters, setAllSemesters] = useState([]);
  const [selectedSemester, setSelectedSemester] = useState({});
  const [upgradingSemester, setUpgradingSemester] = useState({});
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [upgradeData, setUpgradeData] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const handleEnrollmentSearch = async (e) => {
    e.preventDefault();
    setSearching(true);
    setSearchResults([]);
    const results = await fetchEnrollmentByUser(searchQuery);
    setSearchResults(Array.isArray(results) ? results : [results]);
    setSearching(false);
    // Preload all semesters for upgrade dropdown if result found
    if (results && results.length > 0 && results[0].course) {
      const semestersList = await fetchSemesters(results[0].course.course_id);
      setAllSemesters(semestersList || []);
    }
  };

  return (
    <div>
      <form onSubmit={handleEnrollmentSearch} className="flex flex-col sm:flex-row gap-4 mb-6 items-center">
        <input
          type="text"
          placeholder="Search by full name, email, or username..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="w-full sm:w-96 p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-md transition-colors duration-200"
          disabled={searching || !searchQuery.trim()}
        >
          {searching ? "Searching..." : "Search"}
        </button>
        {searchQuery && (
          <button type="button" onClick={() => { setSearchQuery(""); setSearchResults([]); }} className="ml-2 text-gray-400 hover:text-gray-600"><X /></button>
        )}
      </form>
      {searchResults.length === 0 && !searching && searchQuery && (
        <div className="text-center text-gray-500 py-8">No enrollment found for this user.</div>
      )}
      {searchResults.length > 0 && searchResults.map((enrollment, idx) => (
        <div key={enrollment.enrollment_id || idx} className="bg-emerald-50 rounded-xl p-6 mb-6 border border-gray-200 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-4 mb-2">
              <div className="w-12 h-12 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
                {enrollment.user?.full_name?.charAt(0)}
              </div>
              <div>
                <div className="font-bold text-lg text-gray-800">{enrollment.user?.full_name}</div>
                <div className="text-gray-600 text-sm">{enrollment.user?.email} | {enrollment.user?.username}</div>
              </div>
            </div>
            <div className="text-gray-700 mb-1"><b>Course:</b> {enrollment.course?.course_name} ({enrollment.course?.course_code})</div>
            <div className="text-gray-700 mb-1"><b>Semester:</b> {enrollment.semester?.semester_name || "-"}</div>
            <div className="text-gray-700 mb-1"><b>Enrollment Date:</b> {new Date(enrollment.enrollment_date).toLocaleDateString()}</div>
            <div className="text-gray-700 mb-1"><b>Status:</b> {enrollment.enrollmentstatus?.name}</div>
          </div>
          <div className="flex flex-col gap-2 min-w-[180px]">
            <button
              className={`px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white flex items-center gap-2 transition-colors duration-200 ${cancellingId === enrollment.enrollment_id ? 'opacity-50 cursor-wait' : ''}`}
              disabled={cancellingId === enrollment.enrollment_id}
              onClick={async () => {
                setCancellingId(enrollment.enrollment_id);
                await cancelEnrollmentAdmin(enrollment.enrollment_id);
                setSearchResults(searchResults.filter(e => e.enrollment_id !== enrollment.enrollment_id));
                setCancellingId(null);
              }}
            >
              <Trash size={16} />
              {cancellingId === enrollment.enrollment_id ? 'Cancelling...' : 'Cancel'}
            </button>
            {enrollment.course && allSemesters.length > 0 && (
              <select
                value={selectedSemester[enrollment.enrollment_id] || ""}
                onChange={e => {
                  const semesterId = parseInt(e.target.value);
                  setSelectedSemester({ ...selectedSemester, [enrollment.enrollment_id]: semesterId });
                  const selectedSemesterObj = allSemesters.find(sem => sem.semester_id === semesterId);
                  if (semesterId && selectedSemesterObj) {
                    setUpgradeData({
                      enrollmentId: enrollment.enrollment_id,
                      selectedSemesterId: semesterId,
                      selectedSemesterName: selectedSemesterObj.semester_name,
                    });
                    setShowConfirmModal(true);
                  }
                }}
                disabled={upgradingSemester[enrollment.enrollment_id]}
                className="bg-emerald-50 border border-gray-300 rounded-xl px-2 py-1 text-gray-800 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[120px]"
              >
                <option value="">Upgrade Semester</option>
                {allSemesters
                  .filter(sem => sem.semester_id !== enrollment.current_semester)
                  .map(sem => (
                    <option key={sem.semester_id} value={sem.semester_id}>{sem.semester_name}</option>
                  ))}
              </select>
            )}
          </div>
        </div>
      ))}
      {/* Upgrade confirmation modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-6 max-w-md mx-4 border border-gray-200"
          >
            <h3 className="text-xl font-bold text-gray-800 mb-4">Confirm Semester Upgrade</h3>
            <p className="text-gray-700 mb-6">Are you sure you want to upgrade this student to {upgradeData?.selectedSemesterName}?</p>
            <div className="flex space-x-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={async () => {
                  if (!upgradeData) return;
                  setUpgradingSemester(prev => ({ ...prev, [upgradeData.enrollmentId]: true }));
                  await upgradeStudentSemester(upgradeData.enrollmentId, upgradeData.selectedSemesterId);
                  setUpgradingSemester(prev => ({ ...prev, [upgradeData.enrollmentId]: false }));
                  setShowConfirmModal(false);
                  setUpgradeData(null);
                  setSelectedSemester(prev => ({ ...prev, [upgradeData.enrollmentId]: "" }));
                  // Refresh search result for this user
                  const results = await fetchEnrollmentByUser(searchQuery);
                  setSearchResults(Array.isArray(results) ? results : [results]);
                }}
                className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-500 text-white px-4 py-2 rounded-xl font-medium"
                disabled={upgradingSemester[upgradeData?.enrollmentId]}
              >
                {upgradingSemester[upgradeData?.enrollmentId] ? "Upgrading..." : "Yes, Upgrade"}
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setShowConfirmModal(false);
                  setUpgradeData(null);
                }}
                className="flex-1 bg-gray-200 text-gray-800 px-4 py-2 rounded-xl font-medium"
              >
                Cancel
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
      {loading && (
        <motion.div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div 
            className="bg-white rounded-2xl p-8 flex flex-col items-center space-y-4"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
          >
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
            <p className="text-gray-800 font-medium">Loading enrollment data...</p>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

export default AdminEnrollmentSearchTab; 