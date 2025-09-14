
import CourseSelector from "../courses/CourseSelector";
import SemesterSelector from "../semester/SemesterSelector";

const AssignSubjectsTab = ({
  selectedTeacher,
  setSelectedTeacher,
  selectedSubjects,
  setSelectedSubjects,
  teachers,
  subjects,
  handleAssignSubjects,
  loading,
  selectedCourse,
  setSelectedCourse,
  selectedSemester,
  setSelectedSemester,
  semesters,
  onCourseSelect,
  onSemesterSelect
}) => {

  // console.log("Selected semester:", selectedSemester);
  const handleSubjectToggle = (subjectId) => {
    if (selectedSubjects.includes(subjectId)) {
      setSelectedSubjects(selectedSubjects.filter(id => id !== subjectId));
    } else {
      setSelectedSubjects([...selectedSubjects, subjectId]);
    }
  };

  
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Assign Subjects to Teacher</h2>
      
      <div className="space-y-8">
        {/* Course Selection */}
        <div className="flex justify-center">
          <CourseSelector 
            onCourseSelect={onCourseSelect}
            selectedCourse={selectedCourse}
          />
        </div>

        {/* Semester Selection - only show if course is selected */}
        {selectedCourse && (
          <div className="flex justify-center">
            <SemesterSelector 
              onSemesterSelect={onSemesterSelect}
              selectedSemester={selectedSemester}
              semesters={semesters}
            />
          </div>
        )}

        {/* Teacher and Subject Selection - only show if both course and semester are selected */}
        {selectedCourse && selectedSemester && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Teacher Selection */}
            <div className="space-y-4">
              <label className="block text-gray-700 text-lg font-medium">Select Teacher</label>
              <select
                value={selectedTeacher}
                onChange={(e) => setSelectedTeacher(e.target.value)}
                className="w-full bg-white text-gray-800 p-4 rounded-xl border border-gray-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all duration-300"
              >
                <option value="">Choose a teacher...</option>
                {teachers.map((teacher) => (
                  <option key={teacher.user_id} value={teacher.user_id}>
                    {teacher.full_name}
                  </option>
                ))}
              </select>
            </div>

            {/* Subject Selection */}
            <div className="space-y-4">
              <label className="block text-gray-700 text-lg font-medium">Select Subjects</label>
              <div className="bg-emerald-50 rounded-xl p-4 max-h-64 overflow-y-auto">
                {subjects.length > 0 ? (
                  subjects.map((subject) => (
                    <label key={subject.subject_id} className="flex items-center space-x-3 p-2 hover:bg-gray-100/30 rounded-lg cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedSubjects.includes(subject.subject_id)}
                        onChange={() => handleSubjectToggle(subject.subject_id)}
                        className="w-4 h-4 text-emerald-500 bg-white border-gray-500 rounded focus:ring-emerald-500"
                      />
                      <span className="text-gray-700">{subject.subject_name}</span>
                    </label>
                  ))
                ) : (
                  <div className="text-gray-600 text-center py-4">
                    No subjects available for the selected course and semester
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Assign Button - only show when all selections are made */}
      {selectedCourse && selectedSemester && (
        <div className="flex justify-center">
          <button
            onClick={handleAssignSubjects}
            disabled={!selectedTeacher || selectedSubjects.length === 0 || loading}
            className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-8 py-3 rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:from-emerald-600 hover:to-teal-600 transition-all duration-300"
          >
            {loading ? "Assigning..." : "Assign Subjects"}
          </button>
        </div>
      )}

      {/* Progress Indicator */}
      <div className="flex justify-center space-x-4 mt-8">
        <div className={`flex items-center space-x-2 ${selectedCourse ? 'text-emerald-400' : 'text-gray-500'}`}>
          <div className={`w-3 h-3 rounded-full ${selectedCourse ? 'bg-emerald-400' : 'bg-gray-500'}`}></div>
          <span className="text-sm">Course</span>
        </div>
        <div className="w-8 h-px bg-gray-600 mt-1.5"></div>
        <div className={`flex items-center space-x-2 ${selectedSemester ? 'text-emerald-400' : 'text-gray-500'}`}>
          <div className={`w-3 h-3 rounded-full ${selectedSemester ? 'bg-emerald-400' : 'bg-gray-500'}`}></div>
          <span className="text-sm">Semester</span>
        </div>
        <div className="w-8 h-px bg-gray-600 mt-1.5"></div>
        <div className={`flex items-center space-x-2 ${selectedTeacher && selectedSubjects.length > 0 ? 'text-emerald-400' : 'text-gray-500'}`}>
          <div className={`w-3 h-3 rounded-full ${selectedTeacher && selectedSubjects.length > 0 ? 'bg-emerald-400' : 'bg-gray-500'}`}></div>
          <span className="text-sm">Assignment</span>
        </div>
      </div>
    </div>
  );
};

export default AssignSubjectsTab;