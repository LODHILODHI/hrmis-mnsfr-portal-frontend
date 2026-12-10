import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

// Create axios instance with default config
const passwordAPI = axios.create({
  baseURL: `${API_BASE_URL}/auth`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include auth token
passwordAPI.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle errors
passwordAPI.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const passwordService = {
  // Set first-time password (for new users)
  setFirstTimePassword: async (newPassword, confirmPassword) => {
    const response = await passwordAPI.post('/set-first-time-password', {
      newPassword,
      confirmPassword,
    });
    return response.data;
  },

  // Change password (for existing users)
  changePassword: async (currentPassword, newPassword, confirmPassword) => {
    const response = await passwordAPI.post('/change-password', {
      currentPassword,
      newPassword,
      confirmPassword,
    });
    return response.data;
  },

  // Update password (legacy method)
  updatePassword: async (currentPassword, newPassword) => {
    const response = await passwordAPI.patch('/update-password', {
      currentPassword,
      newPassword,
    });
    return response.data;
  },
};

export default passwordService;
