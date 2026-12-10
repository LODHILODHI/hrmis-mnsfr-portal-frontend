import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const retirementAPI = {
  // Get all retirements
  getAllRetirements: async (filters = {}) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/retirements`, {
        params: filters,
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get retirement by ID
  getRetirement: async (id) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/retirements/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Create retirement
  createRetirement: async (data) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/retirements`, data, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update retirement
  updateRetirement: async (id, data) => {
    try {
      const response = await axios.put(`${API_BASE_URL}/retirements/${id}`, data, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update retirement status
  updateRetirementStatus: async (id, data) => {
    try {
      const response = await axios.patch(`${API_BASE_URL}/retirements/${id}/status`, data, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete retirement
  deleteRetirement: async (id) => {
    try {
      const response = await axios.delete(`${API_BASE_URL}/retirements/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get retirement statistics
  getRetirementStats: async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/retirements/stats`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export { retirementAPI };
