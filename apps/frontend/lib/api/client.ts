// Axios instance shared by all frontend API calls.
// Handles token injection and auto-redirect on session expiry in one place.

import axios from "axios";
import Cookies from "js-cookie";

const TOKEN_KEY = "dealport_token"; // The cookie name used to store the JWT

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001",
  headers: { "Content-Type": "application/json" },
});

// Request interceptor — runs before every API call
// Reads the token from the cookie and attaches it as a Bearer token in the header
apiClient.interceptors.request.use((config) => {
  const token = Cookies.get(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor — runs after every API response
// If the server returns 401 (Unauthorized) on protected routes, clear the token and send user back to login
apiClient.interceptors.response.use(
  (res) => res,
  (err) => {
    // Only redirect to /login if 401 occurs on protected API calls (not during login attempt itself)
    if (
      err.response?.status === 401 &&
      typeof window !== "undefined" &&
      !window.location.pathname.startsWith("/login") &&
      !err.config?.url?.includes("/auth/login")
    ) {
      Cookies.remove(TOKEN_KEY);
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export { TOKEN_KEY };
export default apiClient;
