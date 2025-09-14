import { useState, useEffect } from "react";
import { useEnrollmentStore } from "../../stores/useEnrolledStore.js";
import { motion } from "framer-motion";
import { School, RefreshCw, Users, Trash } from "lucide-react";
import { useSemesterStore } from "../../stores/useSemesterStore.js";
import { useAuthStore } from "../../stores/useAuthStore.js";

const SemesterStudentsList = ({ courseId, semester }) => {
  const { loading, fetchStudentsBySemester, cancelEnrollmentAdmin, upgradeStudentSemester } = useEnrollmentStore();
  const [students, setStudents] = useState([]);
  const [semesterData, setsemesterData] = useState(null);
  const { fetchSemesterById, fetchSemesters } = useSemesterStore();
  const { user } = useAuthStore();
  const isAdmin = user?.role?.name === "Admin";
  const [cancellingId, setCancellingId] = useState(null);
  const [allSemesters, setAllSemesters] = useState([]);
  const [upgradingSemester, setUpgradingSemester] = useState({});
  const [selectedSemester, setSelectedSemester] = useState({});
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [upgradeData, setUpgradeData] = useState(null);

  useEffect(() => {
    const loadStudents = async () => {
      if (courseId && semester) {
        const data = await fetchStudentsBySemester(courseId, semester);

        if (data && data.students) {
          setStudents(data.students);
        } else {
          setStudents([]);
        }
        const semesterData = await fetchSemesterById(semester);
        if (semesterData) {
          setsemesterData(semesterData);
        }
        // Fetch all semesters for the course for upgrade dropdown
        const semestersList = await fetchSemesters(courseId);
        setAllSemesters(semestersList || []);
      }
    };

    loadStudents();
  }, [courseId, semester, fetchStudentsBySemester, fetchSemesterById, fetchSemesters]);

  if (!courseId) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 border border-gray-200/50 shadow-2xl text-center"
      >
        <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6">
          <School className="w-12 h-12 text-gray-500" />
        </div>
        <h3 className="text-xl font-semibold text-gray-700 mb-2">
          Select a Course
        </h3>
        <p className="text-gray-500">Please select a course to view students</p>
      </motion.div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 space-y-4">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-emerald-500"></div>
          <div className="absolute inset-0 rounded-full border-2 border-emerald-500/20"></div>
        </div>
        <p className="text-gray-600 animate-pulse">Loading students...</p>
      </div>
    );
  }

  console.log("Students: ",students)

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 border border-gray-200/50 shadow-2xl"
    >
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent flex items-center">
            <School className="mr-3 text-emerald-400" size={28} />
            Students in Semester {semesterData?.semester_number}
          </h2>
          <p className="text-gray-600 mt-2">
            {students.length > 0
              ? `${students.length} students enrolled in semester ${semesterData?.semester_number}`
              : "No students found in this semester"}
          </p>
        </div>
        <button
          onClick={() => fetchStudentsBySemester(courseId, semester)}
          className="bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/50 rounded-xl p-3"
        >
          <RefreshCw className="w-5 h-5 text-emerald-400" />
        </button>
      </div>

      {students.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-16"
        >
          <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6">
            <Users className="w-12 h-12 text-gray-500" />
          </div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            No Students Found
          </h3>
          <p className="text-gray-500">
            No students found in semester {semesterData?.semester_number}
          </p>
        </motion.div>
      ) : (
        <div className="bg-emerald-50/50 rounded-2xl overflow-hidden border border-gray-200/50">
          <div className="overflow-x-auto">
            <table className="min-w-full bg-emerald-50 rounded-lg overflow-hidden">
              <thead className="bg-emerald-50 border-gray-300">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800 uppercase tracking-wider">
                    Student
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800 uppercase tracking-wider">
                    Enrollment Date
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-600">
                {students.map((student, index) => (
                  <motion.tr
                    key={student.enrollment_id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="group hover:bg-white transition-all duration-200"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-full flex items-center justify-center text-gray-800 font-semibold">
                          {student.user.full_name?.charAt(0)}
                        </div>
                        <div>
                          <p className="text-gray-900 font-medium">
                            {student.user.full_name}
                          </p>
                          <p className="text-gray-600 text-sm">
                            {student.user.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-800">
                      {new Date(student.enrollment_date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-800 flex items-center gap-2">
                      <motion.span
                        className="px-3 py-1 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 text-gray-800 font-medium shadow-lg"
                        whileHover={{ scale: 1.05 }}
                      >
                        Active
                      </motion.span>
                      {isAdmin && (
                        <button
                          className={`ml-2 px-3 py-1 rounded-xl bg-red-500 hover:bg-red-600 text-white flex items-center gap-1 transition-colors duration-200 ${cancellingId === student.enrollment_id ? 'opacity-50 cursor-wait' : ''}`}
                          disabled={cancellingId === student.enrollment_id}
                          title="Cancel Enrollment"
                          onClick={async () => {
                            setCancellingId(student.enrollment_id);
                            await cancelEnrollmentAdmin(student.enrollment_id);
                            // Refresh list after cancel
                            const data = await fetchStudentsBySemester(courseId, semester);
                            setStudents(data && data.students ? data.students : []);
                            setCancellingId(null);
                          }}
                        >
                          <Trash size={16} />
                          {cancellingId === student.enrollment_id ? 'Cancelling...' : 'Cancel'}
                        </button>
                      )}
                      {isAdmin && allSemesters.length > 0 && (
                        <div className="ml-2">
                          <select
                            value={selectedSemester[student.enrollment_id] || ""}
                            onChange={(e) => {
                              const semesterId = parseInt(e.target.value);
                              setSelectedSemester({
                                ...selectedSemester,
                                [student.enrollment_id]: semesterId,
                              });
                              const selectedSemesterObj = allSemesters.find(
                                (sem) => sem.semester_id === semesterId
                              );
                              if (semesterId && selectedSemesterObj) {
                                setUpgradeData({
                                  enrollmentId: student.enrollment_id,
                                  selectedSemesterId: semesterId,
                                  selectedSemesterName: selectedSemesterObj.semester_name,
                                });
                                setShowConfirmModal(true);
                              }
                            }}
                            disabled={upgradingSemester[student.enrollment_id]}
                            className="bg-emerald-50 border border-gray-300 rounded-xl px-2 py-1 text-gray-800 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[120px]"
                          >
                            <option value="">Upgrade Semester</option>
                            {allSemesters
                              .filter((sem) => sem.semester_id !== student.current_semester)
                              .map((sem) => (
                                <option key={sem.semester_id} value={sem.semester_id}>
                                  {sem.semester_name}
                                </option>
                              ))}
                          </select>
                        </div>
                      )}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Upgrade confirmation modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-6 max-w-md mx-4 border border-gray-200"
          >
            <h3 className="text-xl font-bold text-gray-800 mb-4">
              Confirm Semester Upgrade
            </h3>
            <p className="text-gray-700 mb-6">
              Are you sure you want to upgrade this student to {upgradeData?.selectedSemesterName}?
            </p>
            <div className="flex space-x-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={async () => {
                  if (!upgradeData) return;
                  setUpgradingSemester((prev) => ({ ...prev, [upgradeData.enrollmentId]: true }));
                  await upgradeStudentSemester(upgradeData.enrollmentId, upgradeData.selectedSemesterId);
                  setUpgradingSemester((prev) => ({ ...prev, [upgradeData.enrollmentId]: false }));
                  setShowConfirmModal(false);
                  setUpgradeData(null);
                  setSelectedSemester((prev) => ({ ...prev, [upgradeData.enrollmentId]: "" }));
                  // Refresh list after upgrade
                  const data = await fetchStudentsBySemester(courseId, semester);
                  setStudents(data && data.students ? data.students : []);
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
    </motion.div>
  );
};

export default SemesterStudentsList;
