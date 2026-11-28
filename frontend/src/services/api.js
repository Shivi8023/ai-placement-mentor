import axios from "axios";

// Central Axios instance create karna (Pure HTTP-Only Cookie approach)
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1",
  withCredentials: true, // Browser har request ke saath HTTP-Only cookie automatically bhejega
  headers: {
    "Content-Type": "application/json",
  },
});

// Response Interceptor: Global error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    return Promise.reject(error);
  }
);

export default api;