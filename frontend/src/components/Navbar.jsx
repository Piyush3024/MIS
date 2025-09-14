

import {
  UserPlus,
  LogIn,
  LogOut,
  Lock,
  Menu,
  X,
  User,
  BookOpen

} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuthStore } from "../stores/useAuthStore.js";
import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import LoadingSpinner from "./LoadingSpinner";

const Navbar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const isAdmin = user?.role?.name === "Admin";
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const profileRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleLogout = async () => {
    setIsLoading(true);
    logout();

    await new Promise(resolve => setTimeout(resolve, 1000));

    navigate('/');
    window.location.reload();
  };




  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <header className="fixed top-0 left-0 w-full bg-emerald-50 backdrop-blur-lg shadow-xl z-50 border-b border-emerald-500/30">
      <div className="container mx-auto px-4 py-3">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center space-x-3 group transition-all duration-300 hover:scale-105"
          >
            <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-emerald-500/25 transition-all duration-300">
              <BookOpen className="text-gray-800" size={20} />
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-bold bg-blue-500 bg-clip-text text-transparent">

                Piyush
              </span>
              <span className="text-xs text-blue-950 -mt-1">Note Management</span>
            </div>
          </Link>

          {/* Mobile menu button */}
          <button
            className="md:hidden text-gray-700  focus:outline-none transition-colors duration-200 p-2 rounded-lg "
            onClick={toggleMenu}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          {/* Desktop navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <Link
              to="/"
              className="text-gray-700 hover:text-blue-500 transition-all duration-300 ease-in-out font-medium relative group"
            >
              Home
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-500 transition-all duration-300 group-hover:w-full"></span>
            </Link>


            {isAdmin && (
              <Link
                className="bg-gradient-to-r from-emerald-600 to-emerald-700 hover:bg-blue-600 text-gray-800 px-4 py-2 rounded-lg font-medium transition-all duration-300 ease-in-out flex items-center shadow-lg hover:shadow-emerald-500/25 transform hover:scale-105"
                to="/secret-dashboard"
              >
                <Lock className="mr-2" size={18} />
                Dashboard
              </Link>
            )}

            {user ? (
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center -space-x-2 text-gray-700 hover:text-emerald-400 transition-all duration-300 p-2 rounded-lggroup"
                >


                  <img
                    src={user?.image || "./scholar.png"}
                    alt="User"
                    className="w-10 h-10 rounded-full border-2 border-white mr-4"
                  />

                  <div className="hidden lg:block text-left">
                    <p className="text-sm font-semibold text-gray-700">{user?.username || 'User'}</p>
                    <p className="text-xs text-gray-500">{user?.email}</p>
                  </div>
                </button>

                {/* Profile Dropdown */}
                {isProfileOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-emerald-50 rounded-xl shadow-2xl border border-gray-400  z-50 animate-in slide-in-from-top-2 duration-200">
                    <div className="px-4 py-3 border-b border-gray-300">
                      <div className="flex items-center -space-x-1">
                        <img
                          src={user?.image || "./scholar.png"}
                          alt="User"
                          className="w-10 h-10 rounded-full border-2 border-white mr-4"
                        />
                        <div>
                          <p className="text-gray-700 font-semibold">{user?.full_name || 'User'}</p>
                          <p className="text-gray-500 text-sm -mt-1">{user?.email}</p>
                          <p className="text-blue-600 text-xs font-medium m-1">{user?.role?.name}</p>
                        </div>
                      </div>
                    </div>

                    <div className="py-2">
                      <Link
                        to="/profile"
                        className="flex items-center px-4 py-2 text-gray-700 hover:text-gray-800 hover:bg-gray-300 transition-all duration-200"
                        onClick={() => setIsProfileOpen(false)}
                      >
                        <User className="mr-3" size={18} />
                        View Profile
                      </Link>


                      <hr className="my-2 border-gray-300" />

                      <button
                        onClick={() => {
                          setIsProfileOpen(false);
                          handleLogout();
                        }}
                        className="flex items-center w-full px-4 py-2 text-red-400 font-semibold  hover:bg-gray-300 transition-all duration-200"
                      >
                        <LogOut className="mr-3" size={18} />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/signup"
                  className="bg-blue-600 text-white py-2 px-4 rounded-lg flex items-center transition-all duration-300 ease-in-out font-medium shadow-lg hover:shadow-emerald-500/25 transform hover:scale-105"
                >
                  <UserPlus className="mr-2" size={18} />
                  Sign Up
                </Link>
                <Link
                  to="/login"
                  className=" text-gray-800 hover:text-white py-2 px-4 rounded-lg flex items-center transition-all duration-300 ease-in-out font-medium border border-blue-600 hover:border-blue-700 hover:bg-blue-600 "
                >
                  <LogIn className="mr-2" size={18} />
                  Login
                </Link>
              </div>
            )}
          </nav>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <nav className="md:hidden pt-4 pb-2 flex flex-col gap-2 border-t border-gray-200 mt-4 animate-in slide-in-from-top-2 duration-200">
            <Link
              to="/"
              className="text-gray-700  transition-all duration-300 ease-in-out py-2 px-2 rounded-lg hover:bg-gray-300"
              onClick={() => setIsMenuOpen(false)}
            >
              Home
            </Link>



            {user && (
              <div className="border-t border-gray-200/50 pt-3 mt-2">

                <Link
                  to="/profile"
                  className="flex items-center text-gray-700 0 transition-all duration-300 py-1 px-2 rounded-lg hover:bg-gray-300"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <User className="mr-2" size={18} />
                  Profile
                </Link>
                <div className="border-t border-gray-200/50 pt-3 mt-2"></div>

                <div className="flex items-center space-x-0 px-2 py-1 mb-3">


                  <img
                    src={user?.image || "./scholar.png"}
                    alt="User"
                    className="w-10 h-10 rounded-full border-2 border-white/30 mr-4"
                  />

                  <div>
                    <p className="text-gray-800 font-medium text-sm">{user?.full_name || 'User'}</p>
                    <p className="text-gray-500 text-xs">{user?.email}</p>
                  </div>
                </div>




              </div>
            )}

            {isAdmin && (
              <Link
                className="bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-gray-800 px-4 py-2 rounded-lg font-medium transition-all duration-300 ease-in-out flex items-center justify-center shadow-lg"
                to="/secret-dashboard"
                onClick={() => setIsMenuOpen(false)}
              >
                <Lock className="mr-2" size={18} />
                Dashboard
              </Link>
            )}

            {user ? (
              <button
                className="bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg flex items-center justify-center transition-all duration-300 ease-in-out font-medium mt-2"
                onClick={() => {
                  handleLogout();
                  setIsMenuOpen(false);
                }}
              >
                <LogOut size={18} className="mr-2" />
                Sign Out
              </button>
            ) : (
              <div className="flex flex-col gap-3 pt-3 border-t border-gray-200/50">
                <Link
                  to="/signup"
                  className="bg-blue-600 hover:bg-blue-700  text-white py-2 px-4 rounded-lg flex items-center justify-center transition-all duration-300 ease-in-out font-medium shadow-lg"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <UserPlus className="mr-2" size={18} />
                  Sign Up
                </Link>
                <Link
                  to="/login"
                  className="bg-white hover:bg-blue-600 hover:text-white text-gray-800 py-2 px-4 rounded-lg flex items-center justify-center transition-all duration-300 ease-in-out font-medium border border-gray-300"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <LogIn className="mr-2" size={18} />
                  Login
                </Link>
              </div>
            )}
          </nav>
        )}
      </div>
    </header>
  );
};

export default Navbar;