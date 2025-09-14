import { useEffect } from "react";
import { motion } from "framer-motion";
import { useAssignmentStore } from "../../stores/useAssignmentStore";


const TeacherAssignmentsTab = ({
  selectedTeacher,
  setSelectedTeacher,
  teachers,
  getSubjectName,
  handleRemoveAssignment,
  loading
}) => {
  const { teacherAssignments, fetchTeacherAssignments } = useAssignmentStore();

  useEffect(() => {
    if (selectedTeacher) {
      fetchTeacherAssignments(selectedTeacher);
    }
  }, [selectedTeacher, fetchTeacherAssignments]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Teacher Assignments</h2>
        
        <select
          value={selectedTeacher}
          onChange={(e) => setSelectedTeacher(e.target.value)}
          className="bg-white text-gray-800 px-4 py-2 rounded-xl border border-gray-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all duration-300"
        >
          <option value="">Select a teacher...</option>
          {teachers.map((teacher) => (
            <option key={teacher.user_id} value={teacher.user_id}>
              {teacher.full_name}
            </option>
          ))}
        </select>
      </div>

      {selectedTeacher && (
        <div className="overflow-x-auto">
          <table className="w-full bg-white rounded-2xl overflow-hidden">
            <thead className="bg-white">
              <tr>
                <th className="px-6 py-4 text-left text-gray-800 font-medium">Subject</th>
                <th className="px-6 py-4 text-left text-gray-800 font-medium">Assigned Date</th>
                <th className="px-6 py-4 text-center text-gray-800 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700/50">
              {teacherAssignments.map((assignment, index) => (
                <motion.tr
                  key={assignment.subject_id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="hover:bg-emerald-50 transition-colors duration-200"
                >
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
      )}

      {selectedTeacher && teacherAssignments.length === 0 && !loading && (
        <div className="text-center py-8">
          <p className="text-gray-600">No subjects assigned to this teacher.</p>
        </div>
      )}
    </div>
  );
};

export default TeacherAssignmentsTab;