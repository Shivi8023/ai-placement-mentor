import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ProtectedRoute from "./ProtectedRoute";
import RoleRoute, { getDashboardPathByRole } from "./RoleRoute";

import AdminDashboard from "../pages/admin/AdminDashboard";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import CreatorDashboard from "../pages/creator/CreatorDashboard";
import StudentDashboard from "../pages/student/StudentDashboard";

const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <Routes>
      {/* Root route: Agar logged-in hai toh dashboard par, warna login par */}
      <Route
        path="/"
        element={
          user ? (
            <Navigate to={getDashboardPathByRole(user.role)} replace />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* Public Auth Routes */}
      <Route
        path="/login"
        element={
          user ? <Navigate to={getDashboardPathByRole(user.role)} replace /> : <Login />
        }
      />
      <Route
        path="/register"
        element={
          user ? <Navigate to={getDashboardPathByRole(user.role)} replace /> : <Register />
        }
      />

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        {/* Student Only */}
        <Route element={<RoleRoute allowedRoles={["student"]} />}>
          <Route path="/student/dashboard" element={<StudentDashboard />} />
        </Route>

        {/* Creator Only */}
        <Route element={<RoleRoute allowedRoles={["creator"]} />}>
          <Route path="/creator/dashboard" element={<CreatorDashboard />} />
        </Route>

        {/* Admin Only */}
        <Route element={<RoleRoute allowedRoles={["admin"]} />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
        </Route>
      </Route>

      {/* Fallback 404 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;