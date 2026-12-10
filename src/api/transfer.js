import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const transferAPI = {
  // Get all transfers
  getAllTransfers: async (filters = {}) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/transfers`, {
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

  // Get transfer by ID
  getTransfer: async (id) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/transfers/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Create transfer
  createTransfer: async (data) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/transfers`, data, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update transfer
  updateTransfer: async (id, data) => {
    try {
      const response = await axios.put(`${API_BASE_URL}/transfers/${id}`, data, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update transfer status
  updateTransferStatus: async (id, data) => {
    try {
      const response = await axios.patch(`${API_BASE_URL}/transfers/${id}/status`, data, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete transfer
  deleteTransfer: async (id) => {
    try {
      const response = await axios.delete(`${API_BASE_URL}/transfers/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get transfer statistics
  getTransferStats: async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/transfers/stats`, {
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

export { transferAPI };
