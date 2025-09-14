
import { useState, useEffect } from "react";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Edit3,
  Save,
  X,
  Camera,
  Shield,
  CheckCircle,
} from "lucide-react";
import { useAuthStore } from "../stores/useAuthStore.js";
import { useUserStore } from "../stores/useUserStore.js";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

// Move InputField component OUTSIDE of ProfilePage
const InputField = ({
  icon: Icon,
  label,
  value,
  field,
  type = "text",
  disabled = false,
  isEditing,
  editData,
  onInputChange,
}) => (
  <div className="group relative">
    <label className="block text-sm font-medium text-gray-500 mb-2 transition-colors group-focus-within:text-blue-400">
      {label}
    </label>
    <div className="relative">
      <Icon className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-600 transition-colors group-focus-within:text-blue-400" />
      <input
        type={type}
        value={isEditing ? editData[field] || "" : value}
        onChange={(e) => onInputChange(field, e.target.value)}
        disabled={!isEditing || disabled}
        className={`w-full pl-12 pr-4 py-4 bg-white/5 border border-gray-300 rounded-2xl text-gray-500 placeholder-gray-500 transition-all duration-300 backdrop-blur-sm ${isEditing && !disabled
            ? "focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 hover:bg-white/10"
            : "cursor-default"
          }`}
        placeholder={`Your ${label.toLowerCase()}`}
      />
    </div>
  </div>
);

const ProfilePage = () => {
  const { user } = useAuthStore();
  const { updateUser } = useUserStore();

  const [userData, setUserData] = useState(user);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const [loading, setLoading] = useState(false);
  const [imageHover, setImageHover] = useState(false);
  const navigate = useNavigate()

  useEffect(() => {
    // Check if user is not authenticated
    if (!user) {
      toast.error("Please login to view profile");
      navigate("/");
    }
  }, [user, navigate]);

  // If user is not authenticated, don't render the profile page
  if (!user) {
    return null;
  }

  const handleEditToggle = () => {
    if (isEditing) {
      setEditData({});
    } else {
      setEditData({
        user_id: userData.user_id,
        image: userData.image,
        full_name: userData.full_name,
        phone: userData.phone,
        location: userData.location,
        username: userData.username,
      });
    }
    setIsEditing(!isEditing);
  };

  const handleInputChange = (field, value) => {
    setEditData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      // Pass userId as first parameter and editData as second parameter
      await updateUser(userData.user_id, editData);

      // Update local state after successful update
      setUserData(prev => ({
        ...prev,
        ...editData,
        updated_at: new Date().toISOString(),
      }));

      setIsEditing(false);
      setEditData({});
      toast.success("Profile updated successfully!");
    } catch (error) {
      toast.error("Failed to update profile");
      console.error("Profile update error:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };


  const image = userData.image;

  return (
    <div className="min-h-screen bg-emerald-50 p-4 sm:p-6 lg:p-8">


      <div className="relative max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-blue-600 mb-4 ">
            Profile Dashboard
          </h1>
          <p className="text-gray-500 text-lg">
            Manage your account information
          </p>
        </div>

        {/* Main Profile Card */}
        <div className="bg-white/10 backdrop-blur-xl rounded-3xl border border-white/20 shadow-2xl overflow-hidden">
        
          {/* Cover Section */}
          <div className="relative h-48  bg-emerald-50">
            <img src="./ai.jpg" alt="default image" className=" w-full max-h-full object-cover opacity-50" />
            <div className="absolute inset-0 bg-black/20"></div>

            {/* Edit Toggle Button */}
            <button
              onClick={handleEditToggle}
              className="absolute top-6 right-6 bg-white/20 backdrop-blur-lg border border-white/30 rounded-full p-3 text-gray-800 hover:bg-white/30 transition-all duration-300 hover:scale-110"
            >
              {isEditing ? (
                <X className="w-5 h-5" />
              ) : (
                <Edit3 className="w-5 h-5" />
              )}
            </button>

            {/* Profile Image */}
            <div className="absolute -bottom-16 left-8">
              <div
                className="relative group cursor-pointer"
                onMouseEnter={() => setImageHover(true)}
                onMouseLeave={() => setImageHover(false)}
              >
                <img
                  src={image}
                  alt={userData.full_name}
                  className="w-32 h-32 rounded-full border-4  bg-white/10 object-cover transition-transform duration-300 group-hover:scale-105"
                />
                {imageHover && (
                  <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center transition-opacity duration-300">
                    <Camera className="w-8 h-8 text-gray-800" />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Profile Info Section */}
          <div className="pt-20 p-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold text-gray-700 mb-2">
                  {userData.full_name}
                </h2>
                <div className="flex items-center gap-4 text-gray-500">
                  <span className="flex items-center gap-2">
                    <Shield className="w-4 h-4" />
                    {userData.role.name}
                  </span>
                  <span className="flex items-center gap-2">
                    <User className="w-4 h-4" />@{userData.username}
                  </span>
                  {userData.email_verified && (
                    <span className="flex items-center gap-1 text-green-500">
                      <CheckCircle className="w-4 h-4" />
                      Verified
                    </span>
                  )}
                </div>
              </div>

              {isEditing && (
                <button
                  onClick={handleSave}
                  disabled={loading}
                  className="mt-4 sm:mt-0 bg-blue-600 hover:bg-blue-700 disabled:from-gray-500 disabled:to-gray-600 text-gray-800 px-6 py-3 rounded-2xl font-medium transition-all duration-300 flex items-center gap-2 hover:scale-105 disabled:scale-100"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-5 h-5" />
                      Save Changes
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Form Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 ">
              <InputField
                icon={User}
                label="Full Name"
                value={userData.full_name ?? ""}
                field="full_name"
                isEditing={isEditing}
                editData={editData}
                onInputChange={handleInputChange}
              />

              <InputField
                icon={User}
                label="Username"
                value={userData.username}
                field="username"
                isEditing={isEditing}
                editData={editData}
                onInputChange={handleInputChange ?? ""}
              />

              <InputField
                icon={Mail}
                label="Email Address"
                value={userData.email ?? ""}
                field="email"
                type="email"
                disabled={true} // Email should not be editable
                isEditing={isEditing}
                editData={editData}
                onInputChange={handleInputChange}
              />

              <InputField
                icon={Phone}
                label="Phone Number"
                value={userData.phone ?? ""}
                field="phone"
                type="tel"
                isEditing={isEditing}
                editData={editData}
                onInputChange={handleInputChange}
              />

              <InputField
                icon={MapPin}
                label="Location"
                value={userData.location ?? ""}
                field="location"
                isEditing={isEditing}
                editData={editData}
                onInputChange={handleInputChange}
              />

              <InputField
                icon={Shield}
                label="Role"
                value={userData.role.name ?? ""}
                field="role"
                disabled={true}
                isEditing={isEditing}
                editData={editData}
                onInputChange={handleInputChange}
              />
            </div>

            {/* Account Info */}
            <div className="mt-8 pt-8 border-t border-white/10">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">
                Account Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <div className="flex items-center gap-2 text-gray-500 mb-1  text-sm font-medium  transition-colors group-focus-within:text-blue-400">
                    <Calendar className="w-4 h-4" />
                    Account Created
                  </div>
                  <div className="text-gray-500 font-medium">
                    {formatDate(userData.created_at)}
                  </div>
                </div>
                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <div className="flex items-center gap-2 text-gray-600 mb-1   text-sm font-medium  transition-colors group-focus-within:text-blue-400">
                    <Calendar className="w-4 h-4" />
                    Last Updated
                  </div>
                  <div className="text-gray-500 font-medium">
                    {formatDate(userData.updated_at)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
