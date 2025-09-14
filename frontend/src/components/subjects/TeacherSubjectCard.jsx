import { 
  BookOpen, 
  Calendar, 
  User,
  Clock,
  ChevronRight,
} from "lucide-react";
// import { useChapterStore } from "../../stores/useChapterStore.js";
// import { useStudyMaterialStore } from "../../stores/useStudyMaterialStore.js";

const TeacherSubjectCard = ({ assignment, onClick, viewMode = "grid" }) => {
//   const { chapters } = useChapterStore();
// const { studyMaterials } = useStudyMaterialStore();
  const subject = assignment?.subjectDetails || assignment?.subject;
  const semester = subject?.semester;
  const admin = assignment?.admin;

//   const chapterCount = chapters[subject?.subject_id]?.length || 0;
// const materialCount = studyMaterials[subject?.subject_id]?.length || 0;
  
  if (!subject) {
    return null;
  }

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      return "N/A";
    }
  };

  const cardContent = (
    <>
      {/* Header */}
      <div className="mb-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-semibold text-gray-800 truncate pr-2">
            {subject.subject_name}
          </h3>
          <span className="bg-blue-500/20 text-blue-400 px-2 py-1 rounded text-xs font-medium whitespace-nowrap">
            {subject.subject_code}
          </span>
        </div>
        
        {subject.description && (
          <p className="text-gray-600 text-sm line-clamp-2">
            {subject.description}
          </p>
        )}
      </div>

      {/* Subject Details */}
      <div className="space-y-3 mb-4">
        {/* Semester Info */}
        {semester && (
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4 text-emerald-400 flex-shrink-0" />
            <div className="min-w-0 flex-1">
              <span className="text-gray-700">{semester.semester_name}</span>
              {semester.course && (
                <span className="text-gray-500 block truncate">
                  {semester.course.course_name} ({semester.course.course_code})
                </span>
              )}
            </div>
          </div>
        )}

        {/* Assignment Date */}
        <div className="flex items-center gap-2 text-sm">
          <Clock className="h-4 w-4 text-purple-400 flex-shrink-0" />
          <span className="text-gray-700">
            Assigned: {formatDate(assignment.assigned_at)}
          </span>
        </div>

        {/* Assigned By */}
        {admin && (
          <div className="flex items-center gap-2 text-sm">
            <User className="h-4 w-4 text-orange-400 flex-shrink-0" />
            <span className="text-gray-700 truncate">
              By: {admin.full_name} (@{admin.username})
            </span>
          </div>
        )}
      </div>

      {/* Status Badge */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${
            assignment.is_active ? 'bg-green-500' : 'bg-red-500'
          }`}></div>
          <span className={`text-xs font-medium ${
            assignment.is_active ? 'text-green-400' : 'text-red-400'
          }`}>
            {assignment.is_active ? 'Active' : 'Inactive'}
          </span>
        </div>

        <ChevronRight className="h-4 w-4 text-gray-600 group-hover:text-blue-400 transition-colors" />
      </div>
    </>
  );

  if (viewMode === "list") {
    return (
      <div 
        onClick={onClick}
        className="group bg-white hover:bg-white/70 border border-gray-200/50 hover:border-gray-300 rounded-xl p-4 cursor-pointer transition-all duration-200 hover:shadow-lg hover:shadow-blue-500/10"
      >
        <div className="flex items-center gap-4">
          {/* Icon */}
          <div className="bg-blue-500/20 p-3 rounded-lg flex-shrink-0">
            <BookOpen className="h-6 w-6 text-blue-400" />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between mb-2">
              <div className="min-w-0 flex-1">
                <h3 className="text-lg font-semibold text-gray-800 truncate">
                  {subject.subject_name}
                </h3>
                <p className="text-sm text-gray-600 truncate">
                  {subject.subject_code} • {semester?.semester_name}
                </p>
              </div>
              <div className="flex items-center gap-2 ml-4">
                <div className={`w-2 h-2 rounded-full ${
                  assignment.is_active ? 'bg-green-500' : 'bg-red-500'
                }`}></div>
                <span className={`text-xs font-medium ${
                  assignment.is_active ? 'text-green-400' : 'text-red-400'
                }`}>
                  {assignment.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4 text-sm text-gray-600">
              {semester?.course && (
                <span className="truncate">{semester.course.course_name}</span>
              )}
              <span>Assigned: {formatDate(assignment.assigned_at)}</span>
              {admin && (
                <span className="truncate">By: {admin.full_name}</span>
              )}
            </div>
          </div>

          {/* Arrow */}
          <ChevronRight className="h-5 w-5 text-gray-600 group-hover:text-blue-400 transition-colors flex-shrink-0" />
        </div>
      </div>
    );
  }

  // Grid view (default)
  return (
    <div 
      onClick={onClick}
      className="group bg-white hover:bg-white/70 border border-gray-200/50 hover:border-gray-300 rounded-xl p-6 cursor-pointer transition-all duration-200 hover:shadow-lg hover:shadow-blue-500/10 hover:-translate-y-1"
    >
      {/* Icon */}
      <div className="bg-blue-500/20 p-3 rounded-lg inline-flex mb-4 group-hover:bg-blue-500/30 transition-colors">
        <BookOpen className="h-6 w-6 text-blue-400" />
      </div>

      {cardContent}
    </div>
  );
};

export default TeacherSubjectCard;