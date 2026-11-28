import api from "./api";

// New student ya creator register karne ke liye
export const registerUserAPI = async (userData) => {
  const response = await api.post("/auth/register", userData);
  return response.data;
};

// User login karne ke liye
export const loginUserAPI = async (credentials) => {
  const response = await api.post("/auth/login", credentials);
  return response.data;
};

// User logout karne ke liye
export const logoutUserAPI = async () => {
  const response = await api.post("/auth/logout");
  return response.data;
};

// Logged-in user ki profile fetch karne ke liye
export const getCurrentUserAPI = async () => {
  const response = await api.get("/auth/me");
  return response.data;
};