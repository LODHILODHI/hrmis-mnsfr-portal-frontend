import axios from "axios";

// Get base URL from environment or default to /api
// Remove trailing slash if present to avoid double slashes
let baseURL = import.meta.env.VITE_API_URL || "/api";
baseURL = baseURL.replace(/\/$/, "");

// Log configuration for debugging
console.log("API Base URL:", baseURL);
console.log("Environment:", import.meta.env.MODE);
console.log("VITE_API_URL from env:", import.meta.env.VITE_API_URL);

// Warn if using relative URL in production-like environment
if (baseURL.startsWith("/") && (import.meta.env.MODE === "production" || window.location.hostname !== "localhost")) {
  console.warn(
    "⚠️ Using relative API URL in non-localhost environment. " +
    "This may cause 404 errors if the server is not properly configured. " +
    "Consider setting VITE_API_URL to the full API URL (e.g., https://moha-personnel.stg.guyana2030.net/api)"
  );
}

const axiosInstance = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000, // 10 second timeout
});

// Request interceptor for URL normalization and adding auth token
axiosInstance.interceptors.request.use(
  (config) => {
    // Ensure URL doesn't start with double slashes
    if (config.url && config.url.startsWith("//")) {
      config.url = config.url.substring(1);
    }
    // Remove trailing slash from URL (except for root)
    if (config.url && config.url.length > 1 && config.url.endsWith("/")) {
      config.url = config.url.slice(0, -1);
    }
    
    // Add authentication token
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for handling errors and token refresh
axiosInstance.interceptors.response.use(
  (response) => {
    // Log the full URL being called for debugging
    const fullUrl = response.config.baseURL + response.config.url;
    console.log("API Response:", fullUrl, response.status);
    return response;
  },
  async (error) => {
    // Log detailed error information
    const fullUrl = error.config?.baseURL + error.config?.url;
    console.error(
      "API Error:",
      fullUrl,
      error.response?.status,
      error.message
    );
    
    // Check if we got HTML instead of JSON (common with 404s on misconfigured servers)
    if (error.response && error.response.headers['content-type']?.includes('text/html')) {
      console.error("Received HTML instead of JSON. This usually indicates a routing/proxy issue on the server.");
      console.error("Full URL:", fullUrl);
      console.error("Base URL:", error.config?.baseURL);
      console.error("Request URL:", error.config?.url);
    }

    const originalRequest = error.config;

    // If error is 401 and not from login/logout/refresh endpoints, try to refresh token
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !error.config.url.includes("/auth/login") &&
      !error.config.url.includes("/auth/logout") &&
      !error.config.url.includes("/auth/refresh-token")
    ) {
      originalRequest._retry = true;

      const refreshToken = localStorage.getItem("refreshToken");

      if (refreshToken) {
        try {
          const response = await axios.post(`${baseURL}/auth/refresh-token`, {
            refreshToken,
          });

          const { token, refreshToken: newRefreshToken } = response.data;
          localStorage.setItem("token", token);
          if (newRefreshToken) {
            localStorage.setItem("refreshToken", newRefreshToken);
          }

          // Retry the original request with new token
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return axiosInstance(originalRequest);
        } catch (refreshError) {
          // Refresh token failed, clear tokens
          console.error("Token refresh failed:", refreshError);
          localStorage.removeItem("token");
          localStorage.removeItem("refreshToken");
          return Promise.reject(refreshError);
        }
      } else {
        // No refresh token, clear everything
        localStorage.removeItem("token");
        localStorage.removeItem("refreshToken");
      }
    }

    // Handle network errors
    if (!error.response) {
      console.error("Network error - no response received");
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
