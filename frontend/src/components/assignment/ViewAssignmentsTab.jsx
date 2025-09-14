
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

const ViewAssignmentsTab = ({
  assignments,
  pagination,
  searchTerm,
  setSearchTerm,
  selectedTeacherFilter,
  setSelectedTeacherFilter,
  selectedSubjectFilter,
  setSelectedSubjectFilter,
  currentPage,
  handlePageChange,
  teachers,
  subjects,
  getTeacherName,
  getSubjectName,
  handleRemoveAssignment,
}) => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">All Assignments</h2>
        
        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 h-4 w-4" />
            <input
              type="text"
              placeholder="Search assignments..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-white text-gray-800 pl-10 pr-4 py-2 rounded-xl border border-gray-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all duration-300 w-full sm:w-64"
            />
          </div>
          
          {/* Teacher Filter */}
          <select
            value={selectedTeacherFilter}
            onChange={(e) => setSelectedTeacherFilter(e.target.value)}
            className="bg-white text-gray-800 px-4 py-2 rounded-xl border border-gray-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all duration-300"
          >
            <option value="">All Teachers</option>
            {teachers.map((teacher) => (
              <option key={teacher.user_id} value={teacher.user_id}>
                {teacher.full_name}
              </option>
            ))}
          </select>
          
          {/* Subject Filter */}
          <select
            value={selectedSubjectFilter}
            onChange={(e) => setSelectedSubjectFilter(e.target.value)}
            className="bg-white text-gray-800 px-4 py-2 rounded-xl border border-gray-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all duration-300"
          >
            <option value="">All Subjects</option>
            {subjects.map((subject) => (
              <option key={subject.subject_id} value={subject.subject_id}>
                {subject.subject_name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Assignments Table */}
      <div className="overflow-x-auto">
        <table className="w-full bg-white rounded-2xl overflow-hidden">
          <thead className="bg-white">
            <tr>
              <th className="px-6 py-4 text-left text-gray-800 font-medium">Teacher</th>
              <th className="px-6 py-4 text-left text-gray-800 font-medium">Subject</th>
              <th className="px-6 py-4 text-left text-gray-800 font-medium">Assigned Date</th>
              <th className="px-6 py-4 text-center text-gray-800 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700/50">
            {assignments.map((assignment, index) => (
              <motion.tr
                key={`${assignment.teacher_id}-${assignment.subject_id}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="hover:bg-emerald-50 transition-colors duration-200"
              >
                <td className="px-6 py-4 text-gray-700">
                  {getTeacherName(assignment.teacher_id)}
                </td>
                <td className="px-6 py-4 text-gray-700">
                  {getSubjectName(assignment.subject_id)}
                </td>
                <td className="px-6 py-4 text-gray-700">
                  {assignment.assigned_at ? new Date(assignment.assigned_at).toLocaleDateString() : 'N/A'}
                </td>
                <td className="px-6 py-4 text-center">
                  <button
                    onClick={() => handleRemoveAssignment(assignment.teacher_id, assignment.subject_id)}
                    className="bg-white text-red-400 border border-red-400 hover:bg-red-400 hover:text-white px-3 py-1 rounded-lg transition-colors duration-200"
                  >
                    Remove
                  </button>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center space-x-2">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={!pagination.hasPrev}
            className="flex items-center px-3 py-2 bg-white text-gray-800 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100/50 transition-colors duration-200"
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Previous
          </button>
          
          <span className="text-gray-700">
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>
          
          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={!pagination.hasNext}
            className="flex items-center px-3 py-2 bg-white text-gray-800 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100/50 transition-colors duration-200"
          >
            Next
            <ChevronRight className="h-4 w-4 ml-1" />
          </button>
        </div>
      )}
    </div>
  );
};

export default ViewAssignmentsTab;