import { useEffect } from "react";
import HomePage from "./pages/HomePage.jsx";
import CategoryPage from "./pages/CategoryPage";
import SignUpPage from "./pages/SignUpPage";
import LoginPage from "./pages/LoginPage";
import AdminPage from "./pages/AdminPage";
import AdminNavbar from "./components/admin/AdminNavbar.jsx";
import SemestersPage from "./pages/admin/SemestersPage.jsx";
import ChaptersPage from "./pages/admin/ChaptersPage.jsx";
import UserPage from "./pages/admin/UserPage.jsx";
import EnrolledPage from "./pages/admin/EnrolledPage.jsx";
import StudentSelfEnrollForm from "./components/enrollment/StudentSelfEnrollForm.jsx";
import ApplySuccess from "./pages/ApplySuccess.jsx";
import ApplyFailPage from "./pages/ApplyFailPage.jsx";
import CoursesPage from "./components/courses/CoursePage.jsx";
import EnrolledUsersPage from "./components/enrollment/EnrolledUserPage.jsx";
import EmailVerificationPage from "./pages/VerificationPage.jsx";
import ContactUsPage from "./pages/ContactUsPage.jsx";
import EnrollmentStatusPage from "./pages/EnrollmentStatusPage.jsx";
import RoleSelectionPage from "./pages/auth/RoleSelectionPage.jsx";
import EmailVerificationHandler from "./pages/EmailVerificationHandler.jsx";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";

import Navbar from "./components/Navbar";
import LoadingSpinner from "./components/LoadingSpinner.jsx";
import { Toaster } from "react-hot-toast";
import { useAuthStore } from "./stores/useAuthStore.js";
import { useEnrollmentStore } from "./stores/useEnrolledStore.js";
import { useCourseStore } from "./stores/useCourseStore.js";
import SubjectsPage from "./pages/admin/SubjectsPage.jsx";
import TopicsPage from "./pages/admin/TopicsPage.jsx";
import StudyMaterialsPage from "./pages/admin/StudyMaterialsPage.jsx";
import SubjectDetailsPage from "./pages/SubjectDetailsPage";
import ChapterDetailsPage from "./pages/ChapterDetailsPage.jsx";
import TopicDetailsPage from "./pages/TopicDetailsPage.jsx";
import CourseDetailPage from "./pages/courses/CourseDetailPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import SemesterDetailPage from "./pages/semesters/SemesterDetailPage.jsx"
import ProfilePage from "./pages/ProfilePage.jsx";
import AssignmentPage from "./pages/admin/AssignmentPage.jsx";
import TeacherDashboard from"./pages/TeacherDashbaord.jsx"
import ResetPasswordPage from "./pages/auth/ResetPasswordPage.jsx";


function App() {
  const { user, checkingAuth } = useAuthStore();
  const { fetchEnrollmentStatus } = useEnrollmentStore();
  const { fetchAllCourses } = useCourseStore();
  const navigate = useNavigate();

  // Handle initial login actions
  useEffect(() => {
    const fromLogin = sessionStorage.getItem("fromLogin");
    
    if (user && !checkingAuth && fromLogin === "true") {
      // Fetch enrollment status only on initial login
      fetchEnrollmentStatus();
      
      // Direct admin users to admin dashboard
      if (user.role?.name === "Admin") {
        navigate("/secret-dashboard");
      }
      
      // Clean up
      sessionStorage.removeItem("fromLogin");
    }
  }, [user, checkingAuth, navigate, fetchEnrollmentStatus]);

  // Fetch courses only once when the app initializes
  useEffect(() => {
    const coursesInitialized = sessionStorage.getItem("courses-initialized");
    
    if (!coursesInitialized) {
      fetchAllCourses();
      sessionStorage.setItem("courses-initialized", "true");
    }
    
    // Clean up on unmount
    return () => {
      // Only remove in development to prevent clearing during hot reloads
      if (import.meta.env.DEV) {
        // Keep the flag to prevent refetching during development hot reloads
      } else {
        sessionStorage.removeItem("courses-initialized");
      }
    };
  }, [fetchAllCourses]);

  // Function to check if user is an admin
  const isAdmin = () => {
    return user?.role?.name === "Admin";
  };

  if (checkingAuth) {
    return <LoadingSpinner />;
  }

  return (
    <>
      <div className="min-h-screen bg-emerald-50 text-gray-800 relative overflow-hidden ">
       
      

        <div className="relative z-50 pt-20">
          {isAdmin() ? <AdminNavbar /> : <Navbar />}

          <Routes>
            <Route path="/" element={<HomePage />} />

            <Route path="/dashboard" element={user ? <DashboardPage /> : <Navigate to="/login" />} />
            <Route path="//teacher-dashboard" element={user ? <TeacherDashboard /> : <Navigate to="/login" />} />

            <Route
              path="/signup"
              element={!user ? <SignUpPage /> : <Navigate to="/" />}
            />
            <Route
              path="/reset-password/:token"
              element={<ResetPasswordPage />}
            />
            <Route path="/verify-email" element={<EmailVerificationPage />} />
            <Route path="/verify/:token" element={<EmailVerificationHandler />} />
            <Route
              path="/login"
              element={
                !user ? (
                  <LoginPage />
                ) : isAdmin() ? (
                  <Navigate to="/secret-dashboard" />
                ) : (
                  <Navigate to="/" />
                )
              }
            />

            {/* Admin routes - protected with role check */}
            <Route
              path="/secret-dashboard"
              element={isAdmin() ? <AdminPage /> : <Navigate to="/" />}
            />
            <Route
              path="/secret-dashboard/semesters"
              element={isAdmin() ? <SemestersPage /> : <Navigate to="/" />}
            />
            <Route
              path="/secret-dashboard/subjects"
              element={isAdmin() ? <SubjectsPage /> : <Navigate to="/" />}
            />
            <Route
              path="/secret-dashboard/chapters"
              element={isAdmin() ? <ChaptersPage /> : <Navigate to="/" />}
            />
            <Route
              path="/secret-dashboard/topics"
              element={isAdmin() ? <TopicsPage /> : <Navigate to="/" />}
            />
            <Route
              path="/secret-dashboard/materials"
              element={isAdmin() ? <StudyMaterialsPage /> : <Navigate to="/" />}
            />
            <Route
              path="/secret-dashboard/user"
              element={isAdmin() ? <UserPage /> : <Navigate to="/" />}
            />
            <Route
              path="/secret-dashboard/enrolled"
              element={isAdmin() ? <EnrolledPage /> : <Navigate to="/" />}
            />
            <Route
              path="/secret-dashboard/assignments"
              element={isAdmin() ? <AssignmentPage /> : <Navigate to="/" />}
            />
            <Route
              path="/courses"
              element={isAdmin() ? <CoursesPage /> : <Navigate to="/" />}
            />
            <Route
              path="/role-selection"
              element={<RoleSelectionPage />}
            />
            <Route
              path="/courses/:courseId/users"
              element={isAdmin() ? <EnrolledUsersPage /> : <Navigate to="/" />}
            />
            <Route
              path="/self-enroll"
              element={
                user ? <StudentSelfEnrollForm /> : <Navigate to="/login" />
              }
            />

            {/* Regular routes */}
            <Route path="/category/:category" element={<CategoryPage />} />
            <Route
              path="/apply-fail"
              element={user ? <ApplyFailPage /> : <Navigate to="/login" />}
            />
            <Route
              path="/enrollment-status"
              element={
                user ? <EnrollmentStatusPage /> : <Navigate to="/login" />
              }
            />
            <Route
              path="/apply-success"
              element={user ? <ApplySuccess /> : <Navigate to="/login" />}
            />
            <Route path="/contact" element={<ContactUsPage />} />
            <Route path="/subjects/:subjectId" element={user ? <SubjectDetailsPage /> : <Navigate to="/" />} />
            <Route path="/chapters/:chapterId" element={user ?<ChapterDetailsPage /> : <Navigate to="/" />} />
            <Route path="/topics/:topicId" element={user ?<TopicDetailsPage />: <Navigate to="/" /> } />
            <Route path="/courses/:courseId" element={<CourseDetailPage />} />
            <Route path="/semesters/:semesterId" element={<SemesterDetailPage />} />
            <Route path="/profile" element={user ? <ProfilePage /> : <Navigate to="/" />} />
            
          </Routes>
        </div>
        <Toaster />
      </div>
    </>
  );
}

export default App;


