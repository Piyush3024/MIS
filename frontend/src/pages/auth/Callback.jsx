import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Loader } from "lucide-react";
import { useAuthStore } from "../../stores/useAuthStore.js";
import { toast } from "react-hot-toast";

const OAuthCallback = () => {
  const navigate = useNavigate();
  const { loginWithOAuth } = useAuthStore();

  useEffect(() => {
    const handleOAuthCallback = async () => {
      try {
        const userData = await loginWithOAuth();
        if (!userData) {
          throw new Error("No user data received");
        }
        if (userData.role_id) {
          if (userData.role?.name === "Admin") {
            navigate("/secret-dashboard");
          } else {
            navigate("/", { state: { userData } });
          }
        } else {
          // No role set, redirect to role selection
          navigate("/select-role", { state: { userData } });
        }
      } catch (error) {
        console.error("OAuth callback error:", error);
        toast.error("Authentication failed. Please try again.");
        navigate("/login");
      }
    };
    handleOAuthCallback();
  }, [navigate, loginWithOAuth]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-emerald-50">
      <Loader className="h-12 w-12 text-emerald-400 animate-spin" />
      <p className="mt-4 text-lg text-gray-700">Authenticating...</p>
    </div>
  );
};

export default OAuthCallback;
