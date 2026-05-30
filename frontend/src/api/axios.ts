import axios from "axios";

const api = axios.create({
  baseURL: "${import.meta.env.VITE_API_URL}/api/",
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

    // Only attempt refresh if we actually have a refresh token
    // This prevents login attempts (which have no refresh token) from triggering a redirect
    const refresh = localStorage.getItem("refresh_token");

    if (error.response?.status === 401 && !originalRequest._retry && refresh) {
      originalRequest._retry = true;

      try {
        const res = await axios.post("${import.meta.env.VITE_API_URL}/api/token/refresh/", {
          refresh,
        });

        const newToken = res.data.access;
        localStorage.setItem("token", newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;

        return api(originalRequest);
      } catch {
        // Refresh expired — user was logged in but session ended, force logout
        localStorage.removeItem("token");
        localStorage.removeItem("refresh_token");
        window.location.href = "/"; // go to homepage, not /login (you have no /login route)
      }
    }

    // For ALL other errors (including failed login with 401/400)
    // just reject normally so the calling code can handle it
    return Promise.reject(error);
  }
);

export default api;