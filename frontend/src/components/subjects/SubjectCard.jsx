

import { BookOpenText, Code, Lock, FileText, Calendar } from "lucide-react";
import { useNavigate } from "react-router-dom";

const SubjectCard = ({ subject, onClick, showExploreButton = false, isEnrolled = false,  }) => {
  const subjectImage = subject.image || "/subjectdefault.jpeg";
  const hasChapters = subject.chapter && subject.chapter.length > 0;
  const chapterCount = hasChapters ? subject.chapter.length : 0;
  const navigate = useNavigate();

  const handleCardClick = () => {
    if (showExploreButton && onClick) {
      if (onClick) {
        // 
        navigate(`/subjects/${subject.subject_id}`, { state: { subject } });
      }
    }
  };

  const handleExploreClick = (e) => {
    e.stopPropagation();
    if (onClick) {
      // 
      navigate(`/subjects/${subject.subject_id}`, { state: { subject } });
    }
  };

  return (
    <div 
      className={`relative overflow-hidden rounded-xl border border-blue-200 bg-white backdrop-blur-sm transition-all duration-300 group shadow-sm ${
        showExploreButton ? 'hover:scale-[1.02] cursor-pointer' : ''
      } ${isEnrolled ? 'hover:border-blue-400 hover:shadow-lg' : 'hover:border-blue-300'}`}
      onClick={handleCardClick}
    >
      {/* Animated border effect on hover (only for enrolled users) */}
      {isEnrolled && (
        <div className="absolute inset-0 border-2 border-blue-400 rounded-xl opacity-0 group-hover:opacity-30 transition-opacity duration-300 pointer-events-none"></div>
      )}

      {/* Lock overlay for non-enrolled users */}
      {!isEnrolled && (
        <div className="absolute top-3 right-3 z-20">
          <div className="bg-amber-100 backdrop-blur-sm border border-amber-300 rounded-full p-2">
            <Lock size={16} className="text-amber-600" />
          </div>
        </div>
      )}

      {/* Subject image with overlay */}
      <div className="relative h-40 sm:h-48 w-full overflow-hidden">
        <img
          src={subjectImage}
          alt={subject.subject_name}
          className={`w-full h-full object-cover transition-all duration-300 ${
            isEnrolled ? 'group-hover:scale-110' : 'group-hover:scale-105 opacity-90'
          }`}
          loading="lazy"
        />
        
        {/* Subject Code Badge */}
        <div className="absolute top-3 left-3 bg-blue-600 text-gray-800 px-3 py-1 rounded-lg font-medium text-sm shadow-lg">
          {subject.subject_code}
        </div>

        {/* Chapter Count Badge */}
        {hasChapters && (
          <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm text-gray-700 px-2 py-1 rounded-md text-xs flex items-center space-x-1 border border-gray-200">
            <FileText size={12} />
            <span>{chapterCount} chapters</span>
          </div>
        )}

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-gray-100/40 via-transparent to-transparent"></div>
      </div>

      {/* Subject details */}
      <div className="p-4 sm:p-5 flex flex-col min-h-[160px] bg-emerald-50">
        <div className="flex-1 mb-4">
          <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-2 line-clamp-2 leading-tight">
            {subject.subject_name}
          </h3>
          
          {subject.description && (
            <p className="text-gray-600 text-sm line-clamp-3 leading-relaxed">
              {subject.description}
            </p>
          )}

          {/* Additional Info */}
          {subject.created_at && (
            <div className="flex items-center mt-3 text-xs text-gray-500">
              <Calendar size={12} className="mr-1" />
              <span>Added {new Date(subject.created_at).toLocaleDateString()}</span>
            </div>
          )}
        </div>

        {/* Action Section */}
        <div className="space-y-2">
          {showExploreButton ? (
            <button
              className="w-full flex items-center justify-center rounded-lg bg-gradient-to-r from-blue-500 to-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:from-blue-600 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-emerald-50 transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] shadow-sm"
              onClick={handleExploreClick}
            >
              <BookOpenText size={16} className="mr-2" />
              Explore Chapters
            </button>
          ) : (
            <div className="w-full flex items-center justify-center rounded-lg bg-gray-100 border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-500 cursor-not-allowed">
              <Lock size={16} className="mr-2" />
              Enrollment Required
            </div>
          )}
        </div>
      </div>

      {/* Enhanced hover overlay for enrolled users */}
      {isEnrolled && (
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4 sm:p-5 pointer-events-none"
          style={{
            background: `linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(59, 130, 246, 0.3) 100%)`,
            backdropFilter: "blur(8px)",
          }}
        >
          <div className="bg-white/90 backdrop-blur-md rounded-lg p-4 border border-blue-200 shadow-lg">
            <h3 className="text-lg font-bold text-gray-800 mb-2">
              {subject.subject_name}
            </h3>
            
            <div className="flex items-center mb-2 text-blue-600">
              <Code size={14} className="mr-2" />
              <span className="text-sm">{subject.subject_code}</span>
            </div>

            {hasChapters && (
              <div className="flex items-center mb-3 text-blue-700">
                <FileText size={14} className="mr-2" />
                <span className="text-sm">{chapterCount} chapters available</span>
              </div>
            )}

            <button
              className="w-full flex items-center justify-center rounded-lg bg-blue-500 hover:bg-blue-600 px-4 py-2 text-sm font-medium text-gray-800 transition-colors duration-200 pointer-events-auto transform hover:scale-[1.02] active:scale-[0.98] shadow-sm"
              onClick={handleExploreClick}
            >
              <BookOpenText size={16} className="mr-2" />
              Start Learning
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubjectCard;