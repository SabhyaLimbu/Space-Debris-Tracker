/// <reference types="vite/client" />
import axios from "axios";

const api = axios.create({
  baseURL: "https://space-debris-tracker-o6u9.onrender.com/api/",
});

// Attach access token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auto-refresh token on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const refresh = localStorage.getItem("refresh_token");
    if (error.response?.status === 401 && !originalRequest._retry && refresh) {
      originalRequest._retry = true;
      try {
        const res = await axios.post("https://space-debris-tracker-o6u9.onrender.com/api/token/refresh/", {
          refresh,
        });
        const newToken = res.data.access;
        localStorage.setItem("token", newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch {
        localStorage.removeItem("token");
        localStorage.removeItem("refresh_token");
        window.location.href = "/";
      }
    }
    return Promise.reject(error);
  }
);

export default api;