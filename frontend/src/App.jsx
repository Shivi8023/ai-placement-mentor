import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider, useAuth } from "./context/AuthContext";

// Auth Pages
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

// Role Dashboards & Learning Pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import CreatorDashboard from "./pages/creator/CreatorDashboard";
import StudentDashboard from "./pages/student/StudentDashboard";
import TopicLearningPage from "./pages/student/TopicLearningPage";

// Root Redirect Helper: Logged-in user ko uske role dashboard par bhejta hai
const RootRedirect = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f0a1f] flex items-center justify-center text-purple-300">
        Loading AI Placement Mentor...
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  if (user.role === "admin") return <Navigate to="/admin" replace />;
  if (user.role === "creator") return <Navigate to="/creator" replace />;
  return <Navigate to="/student" replace />;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Default Root Route */}
          <Route path="/" element={<RootRedirect />} />

          {/* Public Auth Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Student Protected Routes */}
          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/topic/:topicId"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <TopicLearningPage />
              </ProtectedRoute>
            }
          />

          {/* Content Creator Protected Routes */}
          <Route
            path="/creator"
            element={
              <ProtectedRoute allowedRoles={["creator"]}>
                <CreatorDashboard />
              </ProtectedRoute>
            }
          />

          {/* Admin Protected Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Fallback 404 Route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;