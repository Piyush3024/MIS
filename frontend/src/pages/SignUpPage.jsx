// import { useState } from "react";
// import {
//   User,
//   Mail,
//   Lock,
//   Phone,
//   MapPin,
//   UserPlus,
//   Users,
//   Eye,
//   EyeOff,
// } from "lucide-react";
// import { useAuthStore } from "../stores/useAuthStore.js";
// import {  useNavigate } from "react-router-dom";
// import ImagePreviewModal from "../components/ImagePreviewModal.jsx";

// const SignUpPage = () => {
//   const [formData, setFormData] = useState({
//     username: "",
//     email: "",
//     password: "",
//     confirmPassword: "",
//     full_name: "",
//     phone: "",
//     role_id: "", // No default role
//     location: "",
//     first_name: "",
//     last_name: "",
//     confirm_password: "",
//     terms: false,
//   });
//   const { signup, loading } = useAuthStore();
//   const navigate = useNavigate();

//   const [showPassword, setShowPassword] = useState(false);
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);
//   const [errors, setErrors] = useState({});
//   const [imagePreview, setImagePreview] = useState(null);
//   const [selectedFile, setSelectedFile] = useState(null);
//   const [isModalOpen, setIsModalOpen] = useState(false);

//   // Password strength checker
//   const getPasswordStrength = (password) => {
//     let strength = 0;
//     const checks = {
//       length: password.length >= 8,
//       uppercase: /[A-Z]/.test(password),
//       lowercase: /[a-z]/.test(password),
//       number: /\d/.test(password),
//       special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
//     };

//     Object.values(checks).forEach((check) => check && strength++);
//     return { strength, checks };
//   };

//   const passwordStrength = getPasswordStrength(formData.password);

//   const validateForm = () => {
//     const newErrors = {};

//     if (!formData.username.trim()) {
//       newErrors.username = "Username is required";
//     } else if (formData.username.length < 3) {
//       newErrors.username = "Username must be at least 3 characters";
//     }

//     if (!formData.full_name.trim()) {
//       newErrors.full_name = "Full name is required";
//     }

//     if (!formData.email.trim()) {
//       newErrors.email = "Email is required";
//     } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
//       newErrors.email = "Please enter a valid email";
//     }

//     if (!formData.role_id) {
//       newErrors.role_id = "Please select a role";
//     }

//     if (!formData.password) {
//       newErrors.password = "Password is required";
//     } else if (passwordStrength.strength < 3) {
//       newErrors.password = "Password is too weak";
//     }

//     if (formData.password !== formData.confirmPassword) {
//       newErrors.confirmPassword = "Passwords do not match";
//     }

//     if (formData.phone && !/^\d{10}$/.test(formData.phone.replace(/\D/g, ""))) {
//       newErrors.phone = "Please enter a valid 10-digit phone number";
//     }

//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const handleRoleChange = (e) => {
//     const role = e.target.value;
//     setFormData({
//       ...formData,
//       role_id: role === "teacher" ? 2 : role === "student" ? 3 : "",
//     });
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     if (!validateForm()) {
//       return;
//     }

//     try {
//       // Simulate API call
//       await new Promise((resolve) => setTimeout(resolve, 2000));

//       const signupData = {
//         username: formData.username,
//         full_name: formData.full_name,
//         email: formData.email,
//         phone: formData.phone,
//         location: formData.location,
//         password: formData.password,
//         confirmPassword: formData.confirmPassword,
//         role_id: formData.role_id,
//       };

//       if (selectedFile) {
//         signupData.image = selectedFile;
//       }

//       // Here you would call your actual signup function
//       await signup(signupData);
//       navigate("/verify-email");
//     } catch (error) {
//       console.error("Signup error:", error);
//     } finally {
//       // setLoading(false);
//     }
//   };

//   const getStrengthColor = (strength) => {
//     if (strength <= 2) return "text-red-500";
//     if (strength <= 3) return "text-yellow-500";
//     return "text-green-500";
//   };

//   const getStrengthText = (strength) => {
//     if (strength <= 2) return "Weak";
//     if (strength <= 3) return "Medium";
//     return "Strong";
//   };

//   const handleImageChange = (e) => {
//     const file = e.target.files[0];
//     if (file) {
//       // Validate file type
//       const allowedTypes = [
//         "image/jpeg",
//         "image/jpg",
//         "image/png",
//         "image/gif",
//         "image/webp",
//       ];
//       if (!allowedTypes.includes(file.type)) {
//         // You might want to add a toast notification here
//         console.error(
//           "Please select a valid image file (JPEG, PNG, GIF, WebP)"
//         );
//         return;
//       }

//       // Validate file size (10MB limit)
//       if (file.size > 10 * 1024 * 1024) {
//         console.error("File size should be less than 10MB");
//         return;
//       }

//       setSelectedFile(file);

//       // Create preview
//       const reader = new FileReader();
//       reader.onloadend = () => {
//         setImagePreview(reader.result);
//       };
//       reader.readAsDataURL(file);
//     }
//   };

//   const handleCloseModal = () => {
//     setIsModalOpen(false);
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 -mt-10">
//       <div className="min-h-screen">
//         <div className="px-4 sm:px-6 lg:px-8 pt-16 pb-8">
//           <div className="max-w-2xl mx-auto">
            
//             {/* Header */}
//             <div className="text-center mb-8">
//               <h1 className="text-3xl font-bold text-gray-800 mb-2">Create Your Account</h1>
//               <p className="text-gray-600">Join our learning community today</p>
//             </div>

//             {/* Sign Up Form */}
//             <div className="bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
//               <div className="p-6 sm:p-8">
//                 <form onSubmit={handleSubmit} className="space-y-8">
                  
//                   {/* Personal Information */}
//                   <div className="space-y-4">
//                     <h2 className="text-xl font-semibold text-gray-800 mb-1">Personal Information</h2>
                    
//                     {/* Profile Image Upload */}
//                     <div className="flex items-center space-x-6">
//                       <div className="shrink-0">
//                         <img
//                           className="h-16 w-16 object-cover rounded-full border-2 border-blue-200 shadow-sm"
//                           src={imagePreview || "/scholar.png"}
//                           alt="Profile preview"
//                         />
//                       </div>
//                       <label className="block">
//                         <span className="sr-only">Choose profile photo</span>
//                         <input
//                           type="file"
//                           accept="image/*"
//                           onChange={handleImageChange}
//                           className="block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition-colors duration-200"
//                         />
//                       </label>
//                     </div>

//                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//                       <div>
//                         <label className="block text-sm font-medium text-gray-700 mb-1">
//                           Username
//                         </label>
//                         <div className="relative">
//                           <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 w-5 h-5" />
//                           <input
//                             type="text"
//                             name="username"
//                             value={formData.username}
//                             onChange={(e) => setFormData({ ...formData, username: e.target.value })}
//                             className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-lg text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
//                             placeholder="Enter username"
//                           />
//                         </div>
//                         {errors.username && <p className="text-red-500 text-sm mt-1">{errors.username}</p>}
//                       </div>
                      
//                       <div>
//                         <label className="block text-sm font-medium text-gray-700 mb-1">
//                           Full Name
//                         </label>
//                         <input
//                           type="text"
//                           name="full_name"
//                           value={formData.full_name}
//                           onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
//                           className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
//                           placeholder="Enter full name"
//                         />
//                         {errors.full_name && <p className="text-red-500 text-sm mt-1">{errors.full_name}</p>}
//                       </div>
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-1">
//                         Role
//                       </label>
//                       <div className="relative">
//                         <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 w-5 h-5" />
//                         <select
//                           value={formData.role_id === 2 ? "teacher" : formData.role_id === 3 ? "student" : ""}
//                           onChange={handleRoleChange}
//                           className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
//                         >
//                           <option value="">Select your role</option>
//                           <option value="student">Student</option>
//                           <option value="teacher">Teacher</option>
//                         </select>
//                       </div>
//                       {errors.role_id && <p className="text-red-500 text-sm mt-1">{errors.role_id}</p>}
//                     </div>
//                   </div>

//                   {/* Contact Information */}
//                   <div className="space-y-4">
//                     <h2 className="text-xl font-semibold text-gray-800 mb-1">Contact Information</h2>
                    
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-1">
//                         Email Address
//                       </label>
//                       <div className="relative">
//                         <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 w-5 h-5" />
//                         <input
//                           type="email"
//                           name="email"
//                           value={formData.email}
//                           onChange={(e) => setFormData({ ...formData, email: e.target.value })}
//                           className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-lg text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
//                           placeholder="Enter email address"
//                         />
//                       </div>
//                       {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
//                     </div>
                    
//                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//                       <div>
//                         <label className="block text-sm font-medium text-gray-700 mb-1">
//                           Phone Number
//                         </label>
//                         <div className="relative">
//                           <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 w-5 h-5" />
//                           <input
//                             type="tel"
//                             name="phone"
//                             value={formData.phone}
//                             onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
//                             className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-lg text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
//                             placeholder="Enter phone number"
//                           />
//                         </div>
//                         {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
//                       </div>

//                       <div>
//                         <label className="block text-sm font-medium text-gray-700 mb-1">
//                           Location
//                         </label>
//                         <div className="relative">
//                           <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 w-5 h-5" />
//                           <input
//                             type="text"
//                             name="location"
//                             value={formData.location}
//                             onChange={(e) => setFormData({ ...formData, location: e.target.value })}
//                             className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-lg text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
//                             placeholder="Enter location"
//                           />
//                         </div>
//                       </div>
//                     </div>
//                   </div>

//                   {/* Account Security */}
//                   <div className="space-y-4">
//                     <h2 className="text-xl font-semibold text-gray-800 mb-1">Account Security</h2>
                    
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-1">
//                         Password
//                       </label>
//                       <div className="relative">
//                         <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 w-5 h-5" />
//                         <input
//                           type={showPassword ? "text" : "password"}
//                           name="password"
//                           value={formData.password}
//                           onChange={(e) => setFormData({ ...formData, password: e.target.value })}
//                           className="w-full pl-10 pr-12 py-2.5 bg-white border border-gray-300 rounded-lg text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
//                           placeholder="Enter password"
//                         />
//                         <button
//                           type="button"
//                           onClick={() => setShowPassword(!showPassword)}
//                           className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors duration-200"
//                         >
//                           {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
//                         </button>
//                       </div>
                      
//                       {/* Password Strength Indicator */}
//                       {formData.password && (
//                         <div className="mt-2">
//                           <div className="flex items-center space-x-2">
//                             <div className="flex-1 bg-gray-200 rounded-full h-2">
//                               <div
//                                 className={`h-2 rounded-full transition-all duration-300 ${
//                                   passwordStrength.strength <= 2
//                                     ? "bg-red-500"
//                                     : passwordStrength.strength <= 3
//                                     ? "bg-yellow-500"
//                                     : "bg-green-500"
//                                 }`}
//                                 style={{ width: `${(passwordStrength.strength / 5) * 100}%` }}
//                               ></div>
//                             </div>
//                             <span className={`text-sm font-medium ${getStrengthColor(passwordStrength.strength)}`}>
//                               {getStrengthText(passwordStrength.strength)}
//                             </span>
//                           </div>
//                         </div>
//                       )}
                      
//                       {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
//                     </div>
                    
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-1">
//                         Confirm Password
//                       </label>
//                       <div className="relative">
//                         <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600 w-5 h-5" />
//                         <input
//                           type={showConfirmPassword ? "text" : "password"}
//                           name="confirmPassword"
//                           value={formData.confirmPassword}
//                           onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
//                           className="w-full pl-10 pr-12 py-2.5 bg-white border border-gray-300 rounded-lg text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
//                           placeholder="Confirm password"
//                         />
//                         <button
//                           type="button"
//                           onClick={() => setShowConfirmPassword(!showConfirmPassword)}
//                           className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors duration-200"
//                         >
//                           {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
//                         </button>
//                       </div>
//                       {errors.confirmPassword && <p className="text-red-500 text-sm mt-1">{errors.confirmPassword}</p>}
//                     </div>
//                   </div>

//                   {/* Terms and Conditions */}
//                   <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
//                     <div className="flex items-start">
//                       <div className="flex items-center h-5">
//                         <input
//                           type="checkbox"
//                           name="terms"
//                           checked={formData.terms}
//                           onChange={(e) => setFormData({ ...formData, terms: e.target.checked })}
//                           className="w-4 h-4 text-blue-600 bg-white border-gray-300 rounded focus:ring-blue-500"
//                         />
//                       </div>
//                       <div className="ml-3 text-sm">
//                         <label className="text-gray-700">
//                           I agree to the{" "}
//                           <a href="#" className="text-blue-600 hover:text-blue-700 font-medium transition-colors duration-200">
//                             Terms of Service
//                           </a>{" "}
//                           and{" "}
//                           <a href="#" className="text-blue-600 hover:text-blue-700 font-medium transition-colors duration-200">
//                             Privacy Policy
//                           </a>
//                         </label>
//                       </div>
//                     </div>
//                   </div>

//                   {/* Submit Button */}
//                   <div>
//                     <button
//                       type="submit"
//                       disabled={loading || !formData.terms}
//                       className="w-full bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center shadow-lg hover:shadow-blue-500/25"
//                     >
//                       {loading ? (
//                         <>
//                           <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
//                           Creating Account...
//                         </>
//                       ) : (
//                         <>
//                           <UserPlus className="w-5 h-5 mr-2" />
//                           Create Account
//                         </>
//                       )}
//                     </button>
//                   </div>

//                   {/* OAuth Options */}
//                   <div className="relative">
//                     <div className="absolute inset-0 flex items-center">
//                       <div className="w-full border-t border-gray-300" />
//                     </div>
//                     <div className="relative flex justify-center text-sm">
//                       <span className="bg-white text-gray-500 px-2">Or continue with</span>
//                     </div>
//                   </div>
//                 </form>

//               </div>
//             </div>

//             {/* Additional Info */}
//             <div className="mt-8 text-center">
//               <p className="text-sm text-gray-500">
//                 By creating an account, you&apos;re joining a community of learners and educators.
//               </p>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Image Preview Modal */}
//       {isModalOpen && (
//         <ImagePreviewModal
//           imageUrl={imagePreview}
//           onClose={handleCloseModal}
//         />
//       )}
//     </div>
//   );
// };

// export default SignUpPage;

import { useState, useEffect } from "react";
import {
  User,
  Mail,
  Phone,
  MapPin,
  FileText,
  Calendar,
  GraduationCap,
  Building,
  Search,
  ChevronRight,
  Upload,
  X,
  Check
} from "lucide-react";

const SignUpPage = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    // Academic Selection
    university_id: "",
    college_id: "",
    course_id: "",
    semester_batch: "",
    
    // Personal Information
    full_name: "",
    fathers_name: "",
    date_of_birth: "",
    gender: "",
    phone: "",
    email: "",
    
    // Contact Address
    contact_address: {
      province: "",
      district: "",
      city: "",
      area: "",
      search_term: ""
    },
    
    // Permanent Address
    permanent_address: {
      province: "",
      district: "",
      city: "",
      area: "",
      search_term: "",
      same_as_contact: false
    },
    
    // SEE Details
    see_details: {
      school_name: "",
      board: "",
      marks_gpa: "",
      completion_year: "",
      documents: {
        marksheet: null,
        transfer_certificate: null,
        character_certificate: null
      }
    },
    
    // High School Details
    high_school_details: {
      school_name: "",
      board_university: "",
      marks_gpa: "",
      completion_year: "",
      documents: {
        marksheet: null,
        transfer_certificate: null,
        character_certificate: null
      }
    },
    
    // Citizenship Documents
    citizenship_documents: {
      front: null,
      back: null
    }
  });

  const [errors, setErrors] = useState({});
  const [documentPreviews, setDocumentPreviews] = useState({});
  const [loading, setLoading] = useState(false);

  // Mock data - replace with API calls
  const universities = [
    { id: 1, name: "Tribhuvan University" },
    { id: 2, name: "Kathmandu University" },
    { id: 3, name: "Pokhara University" }
  ];

  const colleges = {
    1: [
      { id: 1, name: "Institute of Engineering" },
      { id: 2, name: "Institute of Medicine" },
      { id: 3, name: "Institute of Science and Technology" }
    ],
    2: [
      { id: 4, name: "School of Engineering" },
      { id: 5, name: "School of Management" },
      { id: 6, name: "School of Medical Sciences" }
    ],
    3: [
      { id: 7, name: "School of Engineering" },
      { id: 8, name: "School of Business" }
    ]
  };

  const courses = {
    1: [
      { id: 1, name: "Computer Engineering", semesters: ["1st Semester", "2nd Semester", "3rd Semester"] },
      { id: 2, name: "Civil Engineering", semesters: ["1st Semester", "2nd Semester", "3rd Semester"] }
    ],
    4: [
      { id: 3, name: "Software Engineering", semesters: ["1st Semester", "2nd Semester", "3rd Semester"] },
      { id: 4, name: "Computer Science", semesters: ["1st Semester", "2nd Semester", "3rd Semester"] }
    ]
  };

  const provinces = [
    "Province 1", "Madhesh Province", "Bagmati Province", "Gandaki Province",
    "Lumbini Province", "Karnali Province", "Sudurpashchim Province"
  ];

  const districts = {
    "Bagmati Province": ["Kathmandu", "Lalitpur", "Bhaktapur", "Chitwan", "Dhading"],
    "Province 1": ["Jhapa", "Morang", "Sunsari", "Dhankuta"],
    "Gandaki Province": ["Kaski", "Syangja", "Parbat", "Baglung"]
  };

  const cities = {
    "Kathmandu": ["Kathmandu Metropolitan", "Kirtipur", "Madhyapur Thimi"],
    "Lalitpur": ["Lalitpur Metropolitan", "Godawari", "Mahalaxmi"],
    "Kaski": ["Pokhara Metropolitan", "Annapurna", "Machhapuchchhre"]
  };

  const areas = {
    "Kathmandu Metropolitan": ["Thamel", "New Baneshwor", "Putalisadak", "Maharajgunj"],
    "Lalitpur Metropolitan": ["Patan", "Jawalakhel", "Pulchowk", "Satdobato"]
  };

  const steps = [
    { id: 1, title: "Academic Selection", icon: GraduationCap },
    { id: 2, title: "Personal Info", icon: User },
    { id: 3, title: "Address Details", icon: MapPin },
    { id: 4, title: "SEE Details", icon: FileText },
    { id: 5, title: "High School", icon: Building },
    { id: 6, title: "Documents", icon: Upload }
  ];

  const handleDocumentChange = (e, section, documentType) => {
    const file = e.target.files[0];
    if (file) {
      const allowedTypes = ["image/jpeg", "image/png", "application/pdf"];
      if (!allowedTypes.includes(file.type)) {
        setErrors({
          ...errors,
          [`${section}_${documentType}`]: "Please upload JPEG, PNG, or PDF files only",
        });
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setErrors({
          ...errors,
          [`${section}_${documentType}`]: "File size should be less than 5MB",
        });
        return;
      }

      if (section === 'citizenship') {
        setFormData({
          ...formData,
          citizenship_documents: {
            ...formData.citizenship_documents,
            [documentType]: file
          }
        });
      } else {
        setFormData({
          ...formData,
          [section]: {
            ...formData[section],
            documents: {
              ...formData[section].documents,
              [documentType]: file
            }
          }
        });
      }

      // Create preview for images
      if (file.type !== "application/pdf") {
        const reader = new FileReader();
        reader.onloadend = () => {
          setDocumentPreviews({
            ...documentPreviews,
            [`${section}_${documentType}`]: reader.result
          });
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const removeDocument = (section, documentType) => {
    if (section === 'citizenship') {
      setFormData({
        ...formData,
        citizenship_documents: {
          ...formData.citizenship_documents,
          [documentType]: null
        }
      });
    } else {
      setFormData({
        ...formData,
        [section]: {
          ...formData[section],
          documents: {
            ...formData[section].documents,
            [documentType]: null
          }
        }
      });
    }
    
    setDocumentPreviews({
      ...documentPreviews,
      [`${section}_${documentType}`]: null
    });
  };

  const handleAddressChange = (type, field, value) => {
    setFormData({
      ...formData,
      [type]: {
        ...formData[type],
        [field]: value,
        // Reset dependent fields when parent changes
        ...(field === 'province' && { district: '', city: '', area: '' }),
        ...(field === 'district' && { city: '', area: '' }),
        ...(field === 'city' && { area: '' })
      }
    });
  };

  const copyContactToPermanent = () => {
    if (formData.permanent_address.same_as_contact) {
      setFormData({
        ...formData,
        permanent_address: {
          ...formData.contact_address,
          same_as_contact: true
        }
      });
    } else {
      setFormData({
        ...formData,
        permanent_address: {
          province: "",
          district: "",
          city: "",
          area: "",
          search_term: "",
          same_as_contact: false
        }
      });
    }
  };

  useEffect(() => {
    copyContactToPermanent();
  }, [formData.permanent_address.same_as_contact]);

  const nextStep = () => {
    if (currentStep < 6) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      alert("Application submitted successfully!");
    }, 2000);
  };

  const renderStepIndicator = () => (
    <div className="mb-8">
      <div className="flex justify-between items-center">
        {steps.map((step, index) => {
          const Icon = step.icon;
          const isActive = currentStep === step.id;
          const isCompleted = currentStep > step.id;
          
          return (
            <div key={step.id} className="flex items-center">
              <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-300 ${
                isActive ? 'bg-blue-600 border-blue-600 text-white' :
                isCompleted ? 'bg-green-500 border-green-500 text-white' :
                'bg-white border-gray-300 text-gray-400'
              }`}>
                {isCompleted ? <Check className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
              </div>
              <div className="ml-2 hidden sm:block">
                <p className={`text-sm font-medium ${isActive ? 'text-blue-600' : isCompleted ? 'text-green-600' : 'text-gray-500'}`}>
                  {step.title}
                </p>
              </div>
              {index < steps.length - 1 && (
                <ChevronRight className="w-4 h-4 text-gray-400 mx-2 hidden sm:block" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderAcademicSelection = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Academic Selection</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">University</label>
          <select
            value={formData.university_id}
            onChange={(e) => setFormData({...formData, university_id: e.target.value, college_id: "", course_id: "", semester_batch: ""})}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Select University</option>
            {universities.map(uni => (
              <option key={uni.id} value={uni.id}>{uni.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">College</label>
          <select
            value={formData.college_id}
            onChange={(e) => setFormData({...formData, college_id: e.target.value, course_id: "", semester_batch: ""})}
            disabled={!formData.university_id}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
          >
            <option value="">Select College</option>
            {formData.university_id && colleges[formData.university_id]?.map(college => (
              <option key={college.id} value={college.id}>{college.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Course</label>
          <select
            value={formData.course_id}
            onChange={(e) => setFormData({...formData, course_id: e.target.value, semester_batch: ""})}
            disabled={!formData.college_id}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
          >
            <option value="">Select Course</option>
            {formData.college_id && courses[formData.college_id]?.map(course => (
              <option key={course.id} value={course.id}>{course.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Semester/Batch</label>
          <select
            value={formData.semester_batch}
            onChange={(e) => setFormData({...formData, semester_batch: e.target.value})}
            disabled={!formData.course_id}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
          >
            <option value="">Select Semester/Batch</option>
            {formData.course_id && courses[formData.college_id]?.find(c => c.id == formData.course_id)?.semesters.map(semester => (
              <option key={semester} value={semester}>{semester}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );

  const renderPersonalInfo = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Personal Information</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              value={formData.full_name}
              onChange={(e) => setFormData({...formData, full_name: e.target.value})}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter full name"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Father&apos;s Name</label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              value={formData.fathers_name}
              onChange={(e) => setFormData({...formData, fathers_name: e.target.value})}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter father's name"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth</label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="date"
              value={formData.date_of_birth}
              onChange={(e) => setFormData({...formData, date_of_birth: e.target.value})}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
          <select
            value={formData.gender}
            onChange={(e) => setFormData({...formData, gender: e.target.value})}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Select Gender</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter phone number"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter email address"
            />
          </div>
        </div>
      </div>
    </div>
  );

  const renderAddressDetails = () => (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Address Details</h2>
      
      {/* Contact Address */}
      <div className="bg-gray-50 p-6 rounded-lg">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Contact Address</h3>
        
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              value={formData.contact_address.search_term}
              onChange={(e) => handleAddressChange('contact_address', 'search_term', e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Search for specific area or select hierarchically below"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Province</label>
            <select
              value={formData.contact_address.province}
              onChange={(e) => handleAddressChange('contact_address', 'province', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select Province</option>
              {provinces.map(province => (
                <option key={province} value={province}>{province}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">District</label>
            <select
              value={formData.contact_address.district}
              onChange={(e) => handleAddressChange('contact_address', 'district', e.target.value)}
              disabled={!formData.contact_address.province}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
            >
              <option value="">Select District</option>
              {formData.contact_address.province && districts[formData.contact_address.province]?.map(district => (
                <option key={district} value={district}>{district}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
            <select
              value={formData.contact_address.city}
              onChange={(e) => handleAddressChange('contact_address', 'city', e.target.value)}
              disabled={!formData.contact_address.district}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
            >
              <option value="">Select City</option>
              {formData.contact_address.district && cities[formData.contact_address.district]?.map(city => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Area</label>
            <select
              value={formData.contact_address.area}
              onChange={(e) => handleAddressChange('contact_address', 'area', e.target.value)}
              disabled={!formData.contact_address.city}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
            >
              <option value="">Select Area</option>
              {formData.contact_address.city && areas[formData.contact_address.city]?.map(area => (
                <option key={area} value={area}>{area}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Permanent Address */}
      <div className="bg-gray-50 p-6 rounded-lg">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800">Permanent Address</h3>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={formData.permanent_address.same_as_contact}
              onChange={(e) => setFormData({
                ...formData,
                permanent_address: {
                  ...formData.permanent_address,
                  same_as_contact: e.target.checked
                }
              })}
              className="mr-2"
            />
            <span className="text-sm text-gray-600">Same as contact address</span>
          </label>
        </div>

        {!formData.permanent_address.same_as_contact && (
          <>
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  value={formData.permanent_address.search_term}
                  onChange={(e) => handleAddressChange('permanent_address', 'search_term', e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Search for specific area or select hierarchically below"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Province</label>
                <select
                  value={formData.permanent_address.province}
                  onChange={(e) => handleAddressChange('permanent_address', 'province', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select Province</option>
                  {provinces.map(province => (
                    <option key={province} value={province}>{province}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">District</label>
                <select
                  value={formData.permanent_address.district}
                  onChange={(e) => handleAddressChange('permanent_address', 'district', e.target.value)}
                  disabled={!formData.permanent_address.province}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
                >
                  <option value="">Select District</option>
                  {formData.permanent_address.province && districts[formData.permanent_address.province]?.map(district => (
                    <option key={district} value={district}>{district}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                <select
                  value={formData.permanent_address.city}
                  onChange={(e) => handleAddressChange('permanent_address', 'city', e.target.value)}
                  disabled={!formData.permanent_address.district}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
                >
                  <option value="">Select City</option>
                  {formData.permanent_address.district && cities[formData.permanent_address.district]?.map(city => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Area</label>
                <select
                  value={formData.permanent_address.area}
                  onChange={(e) => handleAddressChange('permanent_address', 'area', e.target.value)}
                  disabled={!formData.permanent_address.city}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
                >
                  <option value="">Select Area</option>
                  {formData.permanent_address.city && areas[formData.permanent_address.city]?.map(area => (
                    <option key={area} value={area}>{area}</option>
                  ))}
                </select>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );

  const renderEducationSection = (title, section, sectionKey) => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">{title}</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">School Name</label>
          <input
            type="text"
            value={section.school_name}
            onChange={(e) => setFormData({
              ...formData,
              [sectionKey]: {...section, school_name: e.target.value}
            })}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter school name"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {sectionKey === 'see_details' ? 'Board' : 'Board/University'}
          </label>
          <input
            type="text"
            value={sectionKey === 'see_details' ? section.board : section.board_university}
            onChange={(e) => setFormData({
              ...formData,
              [sectionKey]: {
                ...section,
                [sectionKey === 'see_details' ? 'board' : 'board_university']: e.target.value
              }
            })}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder={`Enter ${sectionKey === 'see_details' ? 'board' : 'board/university'} name`}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Marks/GPA</label>
          <input
            type="text"
            value={section.marks_gpa}
            onChange={(e) => setFormData({
              ...formData,
              [sectionKey]: {...section, marks_gpa: e.target.value}
            })}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter marks or GPA"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Completion Year</label>
          <input
            type="number"
            value={section.completion_year}
            onChange={(e) => setFormData({
              ...formData,
              [sectionKey]: {...section, completion_year: e.target.value}
            })}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter completion year"
            min="1990"
            max="2030"
          />
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800">Required Documents</h3>
        
        {['marksheet', 'transfer_certificate', 'character_certificate'].map((docType) => (
          <div key={docType} className="bg-gray-50 p-4 rounded-lg">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {docType.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </label>
            
            <div className="flex items-center space-x-4">
              <div className="flex-1">
                <input
                  type="file"
                  accept="image/jpeg,image/png,application/pdf"
                  onChange={(e) => handleDocumentChange(e, sectionKey, docType)}
                  className="w-full p-2 border border-gray-300 rounded-lg file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>
              
              {section.documents[docType] && (
                <button
                  type="button"
                  onClick={() => removeDocument(sectionKey, docType)}
                  className="p-2 text-red-500 hover:text-red-700 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
            
            {documentPreviews[`${sectionKey}_${docType}`] && (
              <div className="mt-2">
                <img
                  src={documentPreviews[`${sectionKey}_${docType}`]}
                  alt={`${docType} preview`}
                  className="h-24 w-24 object-cover rounded-lg border"
                />
              </div>
            )}
            
            {section.documents[docType] && (
              <div className="mt-2 flex items-center text-green-600">
                <Check className="w-4 h-4 mr-2" />
                <span className="text-sm">{section.documents[docType].name}</span>
              </div>
            )}
            
            {errors[`${sectionKey}_${docType}`] && (
              <p className="text-red-500 text-sm mt-1">{errors[`${sectionKey}_${docType}`]}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  const renderCitizenshipDocuments = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Citizenship Documents</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {['front', 'back'].map((side) => (
          <div key={side} className="bg-gray-50 p-6 rounded-lg">
            <label className="block text-lg font-medium text-gray-700 mb-4">
              Citizenship {side.charAt(0).toUpperCase() + side.slice(1)}
            </label>
            
            <div className="flex items-center space-x-4 mb-4">
              <div className="flex-1">
                <input
                  type="file"
                  accept="image/jpeg,image/png,application/pdf"
                  onChange={(e) => handleDocumentChange(e, 'citizenship', side)}
                  className="w-full p-3 border border-gray-300 rounded-lg file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>
              
              {formData.citizenship_documents[side] && (
                <button
                  type="button"
                  onClick={() => removeDocument('citizenship', side)}
                  className="p-2 text-red-500 hover:text-red-700 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
            
            {documentPreviews[`citizenship_${side}`] && (
              <div className="mb-4">
                <img
                  src={documentPreviews[`citizenship_${side}`]}
                  alt={`Citizenship ${side} preview`}
                  className="h-32 w-48 object-cover rounded-lg border mx-auto"
                />
              </div>
            )}
            
            {formData.citizenship_documents[side] && (
              <div className="flex items-center text-green-600 justify-center">
                <Check className="w-4 h-4 mr-2" />
                <span className="text-sm">{formData.citizenship_documents[side].name}</span>
              </div>
            )}
            
            {errors[`citizenship_${side}`] && (
              <p className="text-red-500 text-sm mt-2 text-center">{errors[`citizenship_${side}`]}</p>
            )}
          </div>
        ))}
      </div>
      
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start">
          <FileText className="w-5 h-5 text-blue-600 mt-0.5 mr-3" />
          <div>
            <h4 className="font-medium text-blue-800 mb-1">Document Requirements</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Upload clear, readable images of both front and back of your citizenship</li>
              <li>• Accepted formats: JPEG, PNG, PDF</li>
              <li>• Maximum file size: 5MB per document</li>
              <li>• Ensure all text and details are clearly visible</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return renderAcademicSelection();
      case 2:
        return renderPersonalInfo();
      case 3:
        return renderAddressDetails();
      case 4:
        return renderEducationSection("SEE Details", formData.see_details, "see_details");
      case 5:
        return renderEducationSection("High School Details", formData.high_school_details, "high_school_details");
      case 6:
        return renderCitizenshipDocuments();
      default:
        return renderAcademicSelection();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Student Registration</h1>
            <p className="text-gray-600">Complete your application in simple steps</p>
          </div>

          {renderStepIndicator()}

          <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
            <div className="p-8">
              <form onSubmit={handleSubmit}>
                {renderCurrentStep()}

                <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={prevStep}
                    disabled={currentStep === 1}
                    className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                  >
                    Previous
                  </button>

                  {currentStep < 6 ? (
                    <button
                      type="button"
                      onClick={nextStep}
                      className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center"
                    >
                      Next
                      <ChevronRight className="w-4 h-4 ml-2" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 flex items-center"
                    >
                      {loading ? (
                        <>
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                          Submitting...
                        </>
                      ) : (
                        <>
                          <Upload className="w-5 h-5 mr-2" />
                          Submit Application
                        </>
                      )}
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>

          <div className="mt-8 text-center">
            <p className="text-sm text-gray-500">
              After submission, you will receive login credentials via email.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUpPage;