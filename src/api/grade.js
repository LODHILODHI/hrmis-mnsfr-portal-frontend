import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const gradeAPI = {
  // Get all grades
  getAllGrades: async (filters = {}) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/hr-core/grades`, {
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

  // Get grade by ID
  getGrade: async (id) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/hr-core/grades/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Create grade
  createGrade: async (data) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/hr-core/grades`, data, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update grade
  updateGrade: async (id, data) => {
    try {
      const response = await axios.put(`${API_BASE_URL}/hr-core/grades/${id}`, data, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete grade
  deleteGrade: async (id) => {
    try {
      const response = await axios.delete(`${API_BASE_URL}/hr-core/grades/${id}`, {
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

export { gradeAPI };
