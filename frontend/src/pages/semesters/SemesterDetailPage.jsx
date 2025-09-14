
import { useEffect,useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { useSubjectStore } from "../../stores/useSubjectStore.js";
import SubjectCard from "../../components/subjects/SubjectCard.jsx";
import { Loader, ArrowLeft, BookOpen, Users,Home, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSemesterStore } from "../../stores/useSemesterStore.js";
import { useAuthStore } from "../../stores/useAuthStore.js"; // 


// Add this Breadcrumb component
const Breadcrumb = ({ items = [] }) => (
  <nav aria-label="Breadcrumb navigation" className="mb-6">
    <ol className="flex items-center space-x-2 text-sm">
      <li>
        <Link
          to="/"
          className="flex items-center text-gray-600 hover:text-blue-600 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
          aria-label="Navigate to homepage"
        >
          <Home size={16} className="mr-1" />
          <span>Home</span>
        </Link>
      </li>
      {items.map((item, index) => (
        <li key={index} className="flex items-center">
          <ChevronRight size={16} className="text-gray-600 mx-2" aria-hidden="true" />
          {item.href ? (
            <Link
              to={item.href}
              className="text-gray-600 hover:text-blue-600 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
            >
              {item.label}
            </Link>
          ) : (
            <span 
              className="text-gray-700 font-medium" 
              aria-current="page"
            >
              {item.label}
            </span>
          )}
        </li>
      ))}
    </ol>
  </nav>
);

const SemesterDetailPage = () => {
  const { semesterId } = useParams();
  const { subjects, fetchSubjects, loading } = useSubjectStore();
  const { fetchSemesterById, semester } = useSemesterStore();
  const { user, isAuthenticated } = useAuthStore(); // Get auth state
  const navigate = useNavigate();
  
  // Check if user is enrolled (status = 2) in this semester
  const isEnrolled = isAuthenticated && user?.enrollmentStatus === 2;
  // Add this memoized breadcrumb items
const breadcrumbItems = useMemo(() => {
  const items = [
    { label: 'Courses', href: '/courses' }
  ];
  
  if (semester?.course) {
    items.push({ 
      label: semester.course.course_code, 
      href: `/courses/${semester.course.course_id}` 
    });
    items.push({ 
      label: `${semester.semester_name}` 
    });
  }
  
  return items;
}, [semester]);

  useEffect(() => {
    const loadData = async () => {
      try {
        await fetchSubjects(semesterId);
        await fetchSemesterById(semesterId);
      } catch (error) {
        console.error("Error fetching semester details:", error);
      }
    };
    loadData();
  }, [semesterId, fetchSubjects, fetchSemesterById]);

  const handleSubjectExplore = (subject) => {
    if (isEnrolled) {
      navigate(`/subjects/${subject.subject_id}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-emerald-50">
        <div className="flex flex-col items-center space-y-4">
          <Loader className="animate-spin h-12 w-12 text-blue-600" />
          <p className="text-gray-600 text-sm">Loading semester details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-emerald-50 text-gray-900">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        
 
  <Breadcrumb items={breadcrumbItems} />
  
          <button
            className="flex items-center cursor-pointer group mb-6 text-gray-700 hover:text-blue-600 transition-colors duration-200"
            onClick={() => navigate(-1)}
            aria-label="Go back to courses"
          >
            <ArrowLeft
              size={20}
              className="mr-2 group-hover:-translate-x-1 transition-transform duration-200"
            />
            <span className="text-lg font-medium">Back to Semesters</span>
          </button>
          
          {semester && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-blue-600">
                    {semester.course?.course_name || "Course"} - {semester.semester_name}
                  </h1>
                  {semester.description && (
                    <p className="text-gray-700 mt-2 text-sm sm:text-base max-w-3xl">
                      {semester.description}
                    </p>
                  )}
                </div>
                
                {/* Enrollment Status Indicator */}
                <div className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-gray-100 border border-gray-300">
                  <Users size={16} className={isEnrolled ? "text-blue-600" : "text-gray-500"} />
                  <span className={`text-sm font-medium ${isEnrolled ? "text-blue-600" : "text-gray-500"}`}>
                    {isEnrolled ? "Enrolled" : "Not Enrolled"}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Subjects Section */}
      <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        <div className="flex items-center justify-between mb-6 sm:mb-8">
          <div className="flex items-center space-x-3">
            <BookOpen className="text-blue-600" size={24} />
            <h2 className="text-xl sm:text-2xl font-bold text-blue-600">
              Subjects ({subjects.length})
            </h2>
          </div>
          
          {!isEnrolled && subjects.length > 0 && (
            <div className="hidden sm:block">
              <p className="text-xs sm:text-sm text-amber-700 bg-amber-100 px-3 py-1 rounded-full border border-amber-300">
                Enroll to access subject content
              </p>
            </div>
          )}
        </div>

        {/* Not enrolled notice for mobile */}
        {!isEnrolled && subjects.length > 0 && (
          <div className="sm:hidden mb-4">
            <div className="bg-amber-100 border border-amber-300 rounded-lg p-3">
              <p className="text-amber-700 text-sm text-center">
                Enroll in this course to access subject content
              </p>
            </div>
          </div>
        )}
        
        {subjects.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {subjects.map((subject) => (
              <SubjectCard
                key={subject.subject_id}
                subject={subject}
                onClick={handleSubjectExplore}
                showExploreButton={isEnrolled}
                isEnrolled={isEnrolled}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 sm:py-24">
            <BookOpen className="text-gray-600 mb-4" size={48} />
            <h3 className="text-xl font-medium text-gray-600 mb-2">No Subjects Available</h3>
            <p className="text-gray-500 text-center max-w-md">
              No subjects have been added to this semester yet. Check back later for updates.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SemesterDetailPage;