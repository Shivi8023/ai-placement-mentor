import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Helper: Har role ko uske sahi dashboard par bhejne ke liye
export const getDashboardPathByRole = (role) => {
  switch (role) {
    case "admin":
      return "/admin/dashboard";
    case "creator":
      return "/creator/dashboard";
    default:
      return "/student/dashboard";
  }
};

const RoleRoute = ({ allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) return null;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Agar user ka role allowedRoles mein nahi hai, toh uske apne dashboard par redirect kar dein
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={getDashboardPathByRole(user.role)} replace />;
  }

  return <Outlet />;
};

export default RoleRoute;