import axios from './axios';

const agencyAPI = {
  // Get all agencies
  getAllAgencies: async (filters = {}) => {
    try {
      const response = await axios.get('/agencies', {
        params: filters,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get agency by ID
  getAgency: async (id) => {
    try {
      const response = await axios.get(`/agencies/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Create new agency
  createAgency: async (data) => {
    try {
      const response = await axios.post('/agencies', data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update agency
  updateAgency: async (id, data) => {
    try {
      const response = await axios.put(`/agencies/${id}`, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete agency
  deleteAgency: async (id) => {
    try {
      const response = await axios.delete(`/agencies/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export { agencyAPI };
