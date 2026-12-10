import axios from "./axios";

const authAPI = {
  login: async (credentials) => {
    const response = await axios.post("/auth/login", {
      email: credentials.email,
      password: credentials.password,
    });
    return response.data;
  },

  employeeLogin: async (credentials) => {
    const response = await axios.post("/auth/employee-login", {
      email: credentials.email,
      password: credentials.password,
    });
    return response.data;
  },

  register: async (userData) => {
    const response = await axios.post("/auth/register", userData);
    return response.data;
  },

  forgotPassword: async (email) => {
    const response = await axios.post("/auth/forgot-password", { email });
    return response.data;
  },

  resetPassword: async (token, newPassword) => {
    const response = await axios.post("/auth/reset-password", {
      token,
      newPassword,
    });
    return response.data;
  },

  verifyMFA: async (token, code) => {
    const response = await axios.post("/auth/verify-mfa", { token, code });
    return response.data;
  },

  logout: async () => {
    try {
      const response = await axios.post("/auth/logout");
      return response.data;
    } catch (error) {
      // Even if logout fails, clear local storage
      localStorage.removeItem("token");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");
      console.error("Logout API error:", error);
      // Don't throw error, just return success to ensure cleanup
      return { success: true };
    }
  },

  refreshToken: async (refreshToken) => {
    const response = await axios.post("/auth/refresh-token", { refreshToken });
    return response.data;
  },

  getProfile: async () => {
    const response = await axios.get("/users/me");
    return response.data.data.user; // Extract user from the nested response
  },

  updateProfile: async (profileData) => {
    const response = await axios.put("/auth/profile", profileData);
    return response.data;
  },

  changePassword: async (passwordData) => {
    const response = await axios.post("/auth/change-password", passwordData);
    return response.data;
  },

  getMe: async () => {
    const response = await axios.get("/users/me");
    return response.data.data.user; // Extract user from the nested response
  },
};

export default authAPI;
