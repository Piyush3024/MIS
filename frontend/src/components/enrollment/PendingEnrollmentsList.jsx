import { useState, useEffect } from "react";
import { useEnrollmentStore } from "../../stores/useEnrolledStore.js";
import { motion } from "framer-motion";
import { CheckCircle, XCircle,RefreshCw, Clock } from "lucide-react";

const PendingEnrollmentsList = () => {
  const {
    pendingEnrollments,
    loading,
    updateEnrollmentStatus,
    fetchPendingEnrollments,
  } = useEnrollmentStore();
  const [processingIds, setProcessingIds] = useState(new Set());

  useEffect(() => {
    fetchPendingEnrollments();
  }, [fetchPendingEnrollments]);

 const handleApprove = async (enrollmentId) => {
  setProcessingIds(prev => new Set(prev).add(enrollmentId));
  await updateEnrollmentStatus(enrollmentId, "Approved");
  setProcessingIds(prev => {
    const newSet = new Set(prev);
    newSet.delete(enrollmentId);
    return newSet;
  });
};
  const handleReject = async (enrollmentId) => {
    await updateEnrollmentStatus(enrollmentId, "Rejected");
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 space-y-4">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-orange-500"></div>
          <div className="absolute inset-0 rounded-full border-2 border-orange-500/20"></div>
        </div>
        <p className="text-gray-600 animate-pulse">
          Loading pending enrollments...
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
          <h2 className="text-3xl font-bold bg-gradient-to-r from-orange-400 to-red-400 bg-clip-text text-transparent">
            Pending Enrollment Requests
          </h2>
          <p className="text-gray-600 mt-2">
            {pendingEnrollments.length} requests awaiting approval
          </p>
        </div>
        <button className="bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/50 rounded-xl p-3">
          <RefreshCw className="w-5 h-5 text-orange-400" />
        </button>
      </div>
      <h2 className="text-2xl font-bold mb-6 text-emerald-400">
        Pending Enrollment Requests
      </h2>

     {pendingEnrollments.length === 0 ? (
  <motion.div 
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    className="text-center py-16"
  >
    <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6">
      <Clock className="w-12 h-12 text-gray-500" />
    </div>
    <h3 className="text-xl font-semibold text-gray-700 mb-2">No Pending Requests</h3>
    <p className="text-gray-500">All enrollment requests have been processed</p>
  </motion.div>
      ) : (
        <div className="bg-emerald-50/50 rounded-2xl overflow-hidden border border-gray-200/50">
          <div className="overflow-x-auto">
            <table className="min-w-full bg-emerald-50 rounded-lg overflow-hidden">
              <thead className="bg-white border-b border-gray-300">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800 uppercase tracking-wider">
                    Student
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800 uppercase tracking-wider">
                    Course
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800 uppercase tracking-wider">
                    Requested On
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-600">
                {pendingEnrollments.map((enrollment, index) => (
                  <motion.tr
                    key={enrollment.enrollment_id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="group hover:bg-white transition-all duration-200"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-gray-800 font-semibold">
                          {enrollment.user.full_name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-gray-800 font-medium">
                            {enrollment.user.full_name}
                          </p>
                          <p className="text-gray-600 text-sm">
                            {enrollment.user.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {enrollment.course.course_name}
                    </td>

                    <td className="px-4 py-4 text-sm text-gray-800">
                      {new Date(
                        enrollment.enrollment_date
                      ).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex space-x-3">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() =>
                            handleApprove(enrollment.enrollment_id)
                          }
                          className={`flex items-center bg-gradient-to-r from-green-500 to-emerald-500 text-gray-800 px-4 py-2 rounded-xl font-medium shadow-lg hover:shadow-green-500/25 transition-all duration-200 ${processingIds.has(enrollment.enrollment_id) ? "opacity-50 cursor-not-allowed" : ""
                            }`}
                          disabled={processingIds.has(enrollment.enrollment_id)}
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Approve
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleReject(enrollment.enrollment_id)}
                          className="flex items-center bg-gradient-to-r from-red-500 to-pink-500 text-gray-800 px-4 py-2 rounded-xl font-medium shadow-lg hover:shadow-red-500/25 transition-all duration-200"
                        >
                          <XCircle className="w-4 h-4 mr-2" />
                          Reject
                        </motion.button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default PendingEnrollmentsList;
