
import { UserPlus, LogIn, LogOut,  Menu, X, ChevronDown, User, Settings, FileText, BookOpen } from "lucide-react";
import { BookLock } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useAuthStore } from "../../stores/useAuthStore.js";
import { useState, useEffect, useRef } from "react";

const AdminNavbar = () => {
  const { user, logout } = useAuthStore();
  const location = useLocation();
  const isAdmin = user?.role?.name === "Admin";
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Get user initials for avatar
  const getUserInitials = () => {
    if (user?.name) {
      const names = user.name.split(' ');
      return names.length > 1 
        ? `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase()
        : names[0][0].toUpperCase();
    }
    return 'A'; // Default for Admin
  };

  // Generate breadcrumbs based on current path
  const generateBreadcrumbs = () => {
    const pathSegments = location.pathname.split('/').filter(segment => segment);
    const breadcrumbs = [{ name: 'Dashboard', path: '/secret-dashboard' }];
    
    const routeMapping = {
      'semesters': 'Semesters',
      'subjects': 'Subjects', 
      'chapters': 'Chapters',
      'topics': 'Topics',
      'materials': 'Study Materials',
      'user': 'Users',
      'enrolled': 'Enrollments',
      'profile': 'Profile'
    };

    if (pathSegments.length > 1) {
      const currentRoute = pathSegments[pathSegments.length - 1];
      if (routeMapping[currentRoute]) {
        breadcrumbs.push({ 
          name: routeMapping[currentRoute], 
          path: location.pathname 
        });
      }
    }

    return breadcrumbs;
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const toggleProfileDropdown = () => {
    setIsProfileDropdownOpen(!isProfileDropdownOpen);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile menu when route changes
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location]);

  const navLinks = [
    { to: "/secret-dashboard", label: "Courses", icon: BookOpen },
    { to: "/secret-dashboard/semesters", label: "Semesters", icon: FileText },
    { to: "/secret-dashboard/subjects", label: "Subjects", icon: BookLock },
    { to: "/secret-dashboard/chapters", label: "Chapters", icon: FileText },
    { to: "/secret-dashboard/topics", label: "Topics", icon: FileText },
    { to: "/secret-dashboard/materials", label: "Study Materials", icon: BookOpen },
    { to: "/secret-dashboard/user", label: "Users", icon: User },
    { to: "/secret-dashboard/enrolled", label: "Enrollments", icon: BookLock },
    { to: "/secret-dashboard/assignments", label: "Assignments", icon: Settings },
  ];

  return (
    <>
      <header className="fixed top-0 left-0 w-full bg-white/95 backdrop-blur-xl shadow-lg z-50 border-b border-blue-200/30">
        <div className="container mx-auto px-4 py-3">
          <div className="flex justify-between items-center">
            {/* Logo Section */}
            <Link
              to="/"
              className="flex items-center space-x-3 group"
            >
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-lg group-hover:shadow-blue-500/25 transition-all duration-300">
                <FileText className="text-gray-800" size={20} />
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-500 bg-clip-text text-transparent">
                  Piyush
                </span>
                <span className="text-xs text-gray-600 -mt-1">Note Management</span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1">
              {navLinks.map((link, index) => {
                const Icon = link.icon;
                const isActive = location.pathname === link.to;
                
                return (
                  <Link
                    key={index}
                    to={link.to}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                      isActive 
                        ? 'bg-blue-50 text-blue-600 shadow-lg shadow-blue-500/10 border border-blue-200/50' 
                        : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50'
                    }`}
                  >
                    <Icon size={16} />
                    <span className="hidden xl:block">{link.label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* User Profile & Actions */}
            <div className="flex items-center gap-3">
              {/* User Avatar Dropdown */}
              {user && (
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={toggleProfileDropdown}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-all duration-200 group"
                  >
                    <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-gray-800 font-semibold text-sm shadow-lg">
                      {getUserInitials()}
                    </div>
                    <div className="hidden md:block text-left">
                      <p className="text-sm font-medium text-gray-800">
                        {user?.username || 'Admin'}
                      </p>
                      <p className="text-xs text-gray-500">
                        {user?.role?.name || 'Administrator'}
                      </p>
                    </div>
                    <ChevronDown 
                      size={16} 
                      className={`text-gray-500 transition-transform duration-200 ${
                        isProfileDropdownOpen ? 'rotate-180' : ''
                      }`} 
                    />
                  </button>

                  {/* Profile Dropdown */}
                  {isProfileDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white/95 backdrop-blur-xl rounded-xl shadow-2xl border border-gray-200/50 py-2 animate-in slide-in-from-top-5 duration-200">
                      <div className="px-4 py-3 border-b border-gray-200/50">
                        <p className="text-sm font-medium text-gray-800">
                          {user?.full_name || 'Admin'}
                        </p>
                        <p className="text-xs text-gray-500">
                          {user?.email || 'admin@Piyush.com'}
                        </p>
                      </div>
                      
                      <Link
                        to="/profile"
                        onClick={() => setIsProfileDropdownOpen(false)}
                        className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200"
                      >
                        <User size={16} />
                        View Profile
                      </Link>
                      
                  
                      
                      <div className="border-t border-gray-200/50 mt-1 pt-1">
                        <button
                          onClick={() => {
                            logout();
                            setIsProfileDropdownOpen(false);
                          }}
                          className="flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 transition-all duration-200 w-full text-left"
                        >
                          <LogOut size={16} />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Mobile Menu Button */}
              <button
                className="lg:hidden text-gray-700 hover:text-blue-600 focus:outline-none p-2 rounded-lg hover:bg-gray-50 transition-all duration-200"
                onClick={toggleMenu}
              >
                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="lg:hidden bg-white/98 backdrop-blur-xl border-t border-gray-200/50">
            <nav className="container mx-auto px-4 py-4 flex flex-col gap-2">
              {navLinks.map((link, index) => {
                const Icon = link.icon;
                const isActive = location.pathname === link.to;
                
                return (
                  <Link
                    key={index}
                    to={link.to}
                    onClick={() => setIsMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                      isActive 
                        ? 'bg-blue-50 text-blue-600 shadow-lg shadow-blue-500/10 border border-blue-200/50' 
                        : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50'
                    }`}
                  >
                    <Icon size={18} />
                    {link.label}
                  </Link>
                );
              })}

              {/* Mobile Auth Buttons for Non-Users */}
              {!user && (
                <div className="flex flex-col gap-3 mt-4 pt-4 border-t border-gray-200/50">
                  <Link
                    to="/signup"
                    className="bg-blue-600 hover:bg-blue-700 text-gray-800 py-3 px-4 rounded-lg flex items-center justify-center transition-all duration-200 font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <UserPlus className="mr-2" size={18} />
                    Sign Up
                  </Link>
                  <Link
                    to="/login"
                    className="bg-gray-700 hover:bg-gray-100 text-gray-800 py-3 px-4 rounded-lg flex items-center justify-center transition-all duration-200 font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <LogIn className="mr-2" size={18} />
                    Login
                  </Link>
                </div>
              )}
            </nav>
          </div>
        )}
      </header>

      {/* Breadcrumbs */}
      {location.pathname.includes('/secret-dashboard') && (
        <div className="fixed top-[73px] left-0 w-full bg-emerald-50/90 backdrop-blur-md border-b border-gray-200/30 z-40">
          <div className="container mx-auto px-4 py-2">
            <nav className="flex items-center gap-2 text-sm">
              <FileText size={16} className="text-blue-600" />
              {generateBreadcrumbs().map((crumb, index) => (
                <div key={index} className="flex items-center gap-2">
                  {index > 0 && (
                    <ChevronDown size={14} className="text-gray-600 rotate-[-90deg]" />
                  )}
                  <Link
                    to={crumb.path}
                    className={`hover:text-blue-600 transition-colors duration-200 ${
                      index === generateBreadcrumbs().length - 1
                        ? 'text-blue-600 font-medium'
                        : 'text-gray-600'
                    }`}
                  >
                    {crumb.name}
                  </Link>
                </div>
              ))}
            </nav>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminNavbar;