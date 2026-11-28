import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = () => {
  const { user, loading } = useAuth();

  // Jab tak backend se user verify ho raha hai, loader dikhayein
  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f0a1f] flex items-center justify-center text-purple-300">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  // Agar user logged-in nahi hai toh Login page par bhej dein
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;