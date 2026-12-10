import axios from './axios';

const performanceAPI = {
  // Get all performance reviews (system endpoint)
  getAllPerformances: async (filters = {}) => {
    try {
      const response = await axios.get('/performances', {
        params: filters,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get my performance reviews (employee self-service endpoint)
  getMyPerformances: async (filters = {}) => {
    try {
      const response = await axios.get('/employee-self/performance', {
        params: filters,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get my performance goals (employee self-service endpoint)
  getMyPerformanceGoals: async () => {
    try {
      const response = await axios.get('/employee-self/performance/goals');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get performance by ID (system endpoint)
  getPerformance: async (id) => {
    try {
      const response = await axios.get(`/performances/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Create performance review (system endpoint)
  createPerformance: async (data) => {
    try {
      const response = await axios.post('/performances', data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update performance review (system endpoint)
  updatePerformance: async (id, data) => {
    try {
      const response = await axios.put(`/performances/${id}`, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Submit self-assessment (employee self-service endpoint)
  submitSelfAssessment: async (performanceId, data) => {
    try {
      const response = await axios.post(`/employee-self/performance/${performanceId}/self-assessment`, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete performance review (system endpoint)
  deletePerformance: async (id) => {
    try {
      const response = await axios.delete(`/performances/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update performance status (system endpoint)
  updatePerformanceStatus: async (id, data) => {
    try {
      const response = await axios.patch(`/performances/${id}/status`, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get performance statistics (system endpoint)
  getPerformanceStats: async (filters = {}) => {
    try {
      const response = await axios.get('/performances/stats', {
        params: filters,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export { performanceAPI };