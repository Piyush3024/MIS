import  { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAssignmentStore } from '../../stores/useAssignmentStore';   


const SubjectTeachersTab = ({
  selectedSubject,
  setSelectedSubject,
  subjects,
  getTeacherName,
  loading
}) => {
  const { subjectTeachers, fetchSubjectTeachers } = useAssignmentStore();
console.log("Subjects", subjects);
  useEffect(() => {
    if (selectedSubject) {
      fetchSubjectTeachers(selectedSubject);
    }
  }, [selectedSubject, fetchSubjectTeachers]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Subject Teachers</h2>
        
        <select
          value={selectedSubject}
          onChange={(e) => setSelectedSubject(e.target.value)}
          className="bg-white text-gray-800 px-4 py-2 rounded-xl border border-gray-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all duration-300"
        >
          <option value="">Select a subject...</option>
          {subjects.map((subject) => (
            <option key={subject.subject_id} value={subject.subject_id}>
              {subject.subject_name}
            </option>
          ))}
        </select>
      </div>

      {selectedSubject && (
        <div className="overflow-x-auto">
          <table className="w-full bg-white rounded-2xl overflow-hidden">
            <thead className="bg-white">
              <tr>
                <th className="px-6 py-4 text-left text-gray-800 font-medium">Teacher</th>
                <th className="px-6 py-4 text-left text-gray-800 font-medium">Assigned Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700/50">
              {subjectTeachers.map((assignment, index) => (
                <motion.tr
                  key={assignment.teacher_id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="hover:bg-emerald-50 transition-colors duration-200"
                >
                  <td className="px-6 py-4 text-gray-700">
                    {getTeacherName(assignment.teacher_id)}
                  </td>
                  <td className="px-6 py-4 text-gray-700">
                    {assignment.assigned_at ? new Date(assignment.assigned_at).toLocaleDateString() : 'N/A'}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedSubject && subjectTeachers.length === 0 && !loading && (
        <div className="text-center py-8">
          <p className="text-gray-600">No teachers assigned to this subject.</p>
        </div>
      )}
    </div>
  );
};

export default SubjectTeachersTab;