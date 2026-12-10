import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const departmentAPI = {
  // Get all departments
  getAllDepartments: async (filters = {}) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/departments`, {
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

  // Get departments by agency
  getDepartmentsByAgency: async (agencyId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/departments/agency/${agencyId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get department by ID
  getDepartment: async (id) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/departments/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Create new department
  createDepartment: async (data) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/departments`, data, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update department
  updateDepartment: async (id, data) => {
    try {
      const response = await axios.put(`${API_BASE_URL}/departments/${id}`, data, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete department
  deleteDepartment: async (id) => {
    try {
      const response = await axios.delete(`${API_BASE_URL}/departments/${id}`, {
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

export { departmentAPI };
