import { useEffect } from "react";
import { useEnrollmentStore } from "../../stores/useEnrolledStore.js";
import { motion } from "framer-motion";
import { BarChart as BarChartIcon, RefreshCw, TrendingUp } from "lucide-react";

const SemesterDistributionChart = ({ courseId }) => {
  const { semesterDistribution, loading, fetchSemesterDistribution } =
    useEnrollmentStore();

  useEffect(() => {
    if (courseId) {
      fetchSemesterDistribution(courseId);
    }
  }, [courseId, fetchSemesterDistribution]);

  console.log("Semester Distribution Data:", semesterDistribution);

  if (!courseId) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 border border-gray-200/50 shadow-2xl text-center"
      >
        <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6">
          <BarChartIcon className="w-12 h-12 text-gray-500" />
        </div>
        <h3 className="text-xl font-semibold text-gray-700 mb-2">
          Select a Course
        </h3>
        <p className="text-gray-500">
          Please select a course to view semester distribution
        </p>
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
        <p className="text-gray-600 animate-pulse">
          Loading semester distribution...
        </p>
      </div>
    );
  }

  // Calculate the maximum count for scaling
  const maxCount = Math.max(
    ...semesterDistribution.map((item) => item.total_students),
    1
  );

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
            <BarChartIcon className="mr-3 text-emerald-400" size={28} />
            Semester Distribution
          </h2>
          <p className="text-gray-600 mt-2">
            {semesterDistribution.length > 0
              ? `${semesterDistribution.reduce(
                  (total, item) => total + item.total_students,
                  0
                )} total students across ${
                  semesterDistribution.length
                } semesters`
              : "No distribution data available"}
          </p>
        </div>
        <button
          onClick={() => fetchSemesterDistribution(courseId)}
          className="bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/50 rounded-xl p-3"
        >
          <RefreshCw className="w-5 h-5 text-emerald-400" />
        </button>
      </div>
      {semesterDistribution.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-16"
        >
          <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6">
            <TrendingUp className="w-12 h-12 text-gray-500" />
          </div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            No Distribution Data
          </h3>
          <p className="text-gray-500">
            No semester data available for this course
          </p>
        </motion.div>
      ) : (
        <div className="bg-emerald-50/50 rounded-2xl p-6 border border-gray-200/50">
          <div className="pt-10 pb-4">
            <div className="flex items-end h-64 space-x-8 justify-around">
              {semesterDistribution.map((item, index) => (
                <motion.div
                  key={item.semester_number}
                  className="flex flex-col items-center group"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <motion.div
                    className="text-sm text-gray-700 mb-2 px-2 py-1 bg-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                    whileHover={{ scale: 1.05 }}
                  >
                    {item.total_students} students
                  </motion.div>
                  <motion.div
                    className="bg-gradient-to-t from-emerald-500 to-emerald-400 rounded-t-lg w-16 shadow-lg hover:shadow-emerald-500/25 transition-all duration-500 cursor-pointer relative overflow-hidden"
                    style={{
                      height: `${(item.total_students / maxCount) * 200 + 20}px`,
                      minHeight: "20px",
                    }}
                    whileHover={{ scale: 1.05, y: -5 }}
                    initial={{ height: 0 }}
                    animate={{
                      height: `${(item.total_students / maxCount) * 200 + 20}px`,
                    }}
                    transition={{ duration: 0.8, delay: index * 0.1 }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-transparent to-white/10"></div>
                    <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 text-gray-800 font-bold text-sm">
                      {item.total_students}
                    </div>
                  </motion.div>
                  <motion.div
                    className="mt-3 text-gray-200 font-medium text-center"
                    whileHover={{ scale: 1.1, color: "#10b981" }}
                  >
                    Sem {item.semester_number}
                  </motion.div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default SemesterDistributionChart;
