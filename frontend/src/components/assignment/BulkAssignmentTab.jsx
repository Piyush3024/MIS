import { motion } from "framer-motion";

const BulkAssignmentTab = ({
  bulkAssignments,
  addBulkAssignment,
  updateBulkAssignment,
  removeBulkAssignment,
  teachers,
  subjects,
  handleBulkAssignment,
  loading
}) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Bulk Assignment</h2>
        <button
          onClick={addBulkAssignment}
          className="bg-gradient-to-r from-purple-500 to-pink-500 text-gray-800 px-4 py-2 rounded-xl font-medium hover:from-purple-600 hover:to-pink-600 transition-all duration-300"
        >
          Add Assignment
        </button>
      </div>

      <div className="space-y-4">
        {bulkAssignments.map((assignment, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gray-700/30 p-4 rounded-xl"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-end">
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-2">Teacher</label>
                <select
                  value={assignment.teacher_id}
                  onChange={(e) => updateBulkAssignment(index, 'teacher_id', e.target.value)}
                  className="w-full bg-gray-600/50 text-gray-800 p-3 rounded-lg border border-gray-500/50 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all duration-300"
                >
                  <option value="">Choose teacher...</option>
                  {teachers.map((teacher) => (
                    <option key={teacher.user_id} value={teacher.user_id}>
                      {teacher.full_name} 
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-2">Subject</label>
                <select
                  value={assignment.subject_id}
                  onChange={(e) => updateBulkAssignment(index, 'subject_id', e.target.value)}
                  className="w-full bg-gray-600/50 text-gray-800 p-3 rounded-lg border border-gray-500/50 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all duration-300"
                >
                  <option value="">Choose subject...</option>
                  {subjects.map((subject) => (
                    <option key={subject.subject_id} value={subject.subject_id}>
                      {subject.subject_name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <button
                  onClick={() => removeBulkAssignment(index)}
                  className="w-full bg-red-500/20 hover:bg-red-500/30 text-red-400 p-3 rounded-lg transition-colors duration-200"
                >
                  Remove
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {bulkAssignments.length > 0 && (
        <div className="flex justify-center">
          <button
            onClick={handleBulkAssignment}
            disabled={loading || bulkAssignments.some(a => !a.teacher_id || !a.subject_id)}
            className="bg-gradient-to-r from-purple-500 to-pink-500 text-gray-800 px-8 py-3 rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:from-purple-600 hover:to-pink-600 transition-all duration-300"
          >
            {loading ? "Processing..." : "Create Bulk Assignments"}
          </button>
        </div>
      )}

      {bulkAssignments.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-600 mb-4">No assignments added yet.</p>
          <button
            onClick={addBulkAssignment}
            className="bg-gradient-to-r from-purple-500 to-pink-500 text-gray-800 px-6 py-2 rounded-xl font-medium hover:from-purple-600 hover:to-pink-600 transition-all duration-300"
          >
            Add Your First Assignment
          </button>
        </div>
      )}
    </div>
  );
};

export default BulkAssignmentTab;