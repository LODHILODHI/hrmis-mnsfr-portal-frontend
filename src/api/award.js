import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const awardAPI = {
  // Get all awards with optional filters
  getAllAwards: async (filters = {}) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/awards`, {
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

  // Get awards by employee ID (system endpoint)
  getAwardsByEmployee: async (employeeId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/awards/employee/${employeeId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get my awards (employee self-service endpoint)
  getMyAwards: async (filters = {}) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/employee-self/awards`, {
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

  // Get a single award by ID
  getAward: async (id) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/awards/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Create a new award
  createAward: async (data) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/awards`, data, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update an existing award
  updateAward: async (id, data) => {
    try {
      const response = await axios.put(`${API_BASE_URL}/awards/${id}`, data, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete an award
  deleteAward: async (id) => {
    try {
      const response = await axios.delete(`${API_BASE_URL}/awards/${id}`, {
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

export { awardAPI };
