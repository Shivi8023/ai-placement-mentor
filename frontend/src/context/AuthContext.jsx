import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Page load/refresh par HTTP-only cookie se current user check karna
  const fetchCurrentUser = async () => {
    try {
      const res = await api.get("/auth/me");
      setUser(res.data?.data?.user || null);
    } catch (error) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  const login = async (emailOrCredentials, passwordArg) => {
    const payload =
      typeof emailOrCredentials === "object" && emailOrCredentials !== null
        ? emailOrCredentials
        : { email: emailOrCredentials, password: passwordArg };

    const res = await api.post("/auth/login", payload);
    setUser(res.data?.data?.user || null);
    return res.data; // { success: true, data: { user } } return karega
  };

  const register = async (formData) => {
    const res = await api.post("/auth/register", formData);
    setUser(res.data?.data?.user || null);
    return res.data; // { success: true, data: { user } } return karega
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);