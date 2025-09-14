// CourseEnrollmentsList.jsx
import { useState, useEffect } from "react";
import { useEnrollmentStore } from "../../stores/useEnrolledStore.js";
import { motion } from "framer-motion";
import {  RefreshCw, Users } from "lucide-react";

const CourseEnrollmentsList = ({ courseId }) => {
  const {
    courseEnrollments,
    loading,
    fetchCourseEnrollments,
    upgradeStudentSemester,
  } = useEnrollmentStore();
  const [upgradingSemester, setUpgradingSemester] = useState({});
  const [selectedSemester, setSelectedSemester] = useState({});
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [upgradeData, setUpgradeData] = useState(null);


  useEffect(() => {
    if (courseId) {
      fetchCourseEnrollments(courseId);
    }
  }, [courseId, fetchCourseEnrollments]);

  const handleUpgrade = (
    enrollmentId,
    selectedSemesterId,
    selectedSemesterName
  ) => {
    setUpgradeData({
      enrollmentId,
      selectedSemesterId,
      selectedSemesterName,
    });
    setShowConfirmModal(true);
  };
  const confirmUpgrade = async () => {
    if (!upgradeData) return;

    setUpgradingSemester({
      ...upgradingSemester,
      [upgradeData.enrollmentId]: true,
    });
    await upgradeStudentSemester(
      upgradeData.enrollmentId,
      upgradeData.selectedSemesterId
    );
    setUpgradingSemester({
      ...upgradingSemester,
      [upgradeData.enrollmentId]: false,
    });
    setShowConfirmModal(false);
    setUpgradeData(null);
    // Clear the selected semester after upgrade
    setSelectedSemester({
      ...selectedSemester,
      [upgradeData.enrollmentId]: "",
    });
  };

  if (!courseId) {
    return (
      <div className="text-center text-gray-700">
        Please select a course to view enrollments.
      </div>
    );
  }
 

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 space-y-4">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-emerald-500"></div>
          <div className="absolute inset-0 rounded-full border-2 border-emerald-500/20"></div>
        </div>
        <p className="text-gray-600 animate-pulse">
          Loading course enrollments...
        </p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 border border-gray-200/50 shadow-2xl"
    >
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent">
            Course Enrollments
          </h2>
          <p className="text-gray-600 mt-2">
            {courseEnrollments.length} students enrolled
          </p>
        </div>
        <button
          onClick={() => fetchCourseEnrollments(courseId)}
          className="bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/50 rounded-xl p-3"
        >
          <RefreshCw className="w-5 h-5 text-emerald-400" />
        </button>
      </div>

      {courseEnrollments.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-16"
        >
          <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6">
            <Users className="w-12 h-12 text-gray-500" />
          </div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            No Students Enrolled
          </h3>
          <p className="text-gray-500">
            This course doesn&apos;t have any enrolled students yet
          </p>
        </motion.div>
      ) : (
        <div className="bg-emerald-50/50 rounded-2xl overflow-hidden border border-gray-200/50">
          <div className="overflow-x-auto">
            <table className="min-w-full bg-gray-700 rounded-lg overflow-hidden">
              <thead className="bg-emerald-50 border-b border-gray-300">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800 uppercase tracking-wider">
                    Student
                  </th>

                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800 uppercase tracking-wider">
                    Current Semester
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800 uppercase tracking-wider">
                    Enrollment Date
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800 uppercase tracking-wider">
                    Upgrade
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-600">
                {courseEnrollments.map((student, index) => (
                  <motion.tr
                    key={student.enrollment_id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="group bg-emerald-50 hover:bg-white transition-all duration-200"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-full flex items-center justify-center text-gray-800 font-semibold">
                          {student.user.full_name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-gray-800 font-medium">
                            {student.user.full_name}
                          </p>
                          <p className="text-gray-600 text-sm">
                            {student.user.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-800">
                      {student.semester.semester_name}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-800">
                      {new Date(student.enrollment_date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-800">
                      <div className="relative">
                        <select
                          value={selectedSemester[student.enrollment_id] || ""}
                          onChange={(e) => {
                            const semesterId = parseInt(e.target.value);
                            const selectedSemesterObj =
                              student.course.semesters.find(
                                (sem) => sem.semester_id === semesterId
                              );
                            setSelectedSemester({
                              ...selectedSemester,
                              [student.enrollment_id]: semesterId,
                            });
                            if (semesterId && selectedSemesterObj) {
                              handleUpgrade(
                                student.enrollment_id,
                                semesterId,
                                selectedSemesterObj.semester_name
                              );
                            }
                          }}
                          disabled={upgradingSemester[student.enrollment_id]}
                          className="bg-emerald-50 border border-gray-300 rounded-xl px-4 py-2 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[160px]"
                        >
                          <option value="">Select Semester</option>
                          {student.course.semesters
                            .filter(
                              (sem) =>
                                sem.semester_id !== student.current_semester
                            ) // Don't show current semester
                            .map((semester) => (
                              <option
                                key={semester.semester_id}
                                value={semester.semester_id}
                              >
                                {semester.semester_name}
                              </option>
                            ))}
                        </select>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {/* Add this modal before the closing tag */}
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
              Are you sure you want to upgrade this student to{" "}
              {upgradeData?.selectedSemesterName}?
            </p>
            <div className="flex space-x-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={confirmUpgrade}
                className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-500 text-white px-4 py-2 rounded-xl font-medium"
              >
                Yes, Upgrade
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setShowConfirmModal(false);
                  setUpgradeData(null);
                }}
                className="flex-1 bg-white hover:bg-red-400 hover:text-white text-red-400 border border-red-400  px-4 py-2 rounded-xl font-medium"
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

export default CourseEnrollmentsList;
