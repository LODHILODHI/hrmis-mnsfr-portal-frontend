import axios from './axios';

export const rewardAPI = {
  // Get all rewards with pagination and filters
  getAllRewards: async (params = {}) => {
    try {
      const response = await axios.get('/rewards', {
        params,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get reward by ID
  getRewardById: async (id) => {
    try {
      const response = await axios.get(`/rewards/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Create new reward
  createReward: async (rewardData) => {
    try {
      const response = await axios.post('/rewards', rewardData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update reward
  updateReward: async (id, rewardData) => {
    try {
      const response = await axios.put(`/rewards/${id}`, rewardData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete reward
  deleteReward: async (id) => {
    try {
      const response = await axios.delete(`/rewards/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Assign reward to employees
  assignRewardToEmployees: async (rewardId, employeeAssignments) => {
    try {
      const response = await axios.post(`/rewards/${rewardId}/assign`, {
        employeeAssignments
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update reward assignment status
  updateRewardAssignment: async (rewardId, assignmentId, assignmentData) => {
    try {
      const response = await axios.put(`/rewards/${rewardId}/assignments/${assignmentId}`, assignmentData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Remove reward assignment
  removeRewardAssignment: async (rewardId, assignmentId) => {
    try {
      const response = await axios.delete(`/rewards/${rewardId}/assignments/${assignmentId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get reward statistics
  getRewardStats: async () => {
    try {
      const response = await axios.get('/rewards/stats');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get rewards assigned to current employee (employee self-service)
  getMyRewards: async () => {
    try {
      const response = await axios.get('/employee-self/rewards');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get rewards assigned to specific employee (admin view)
  getRewardsByEmployee: async (employeeId) => {
    try {
      const response = await axios.get(`/rewards/employee/${employeeId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};
