import axios from './axios';

const travelRequestAPI = {
  // Get all travel requests with optional filters
  getAllTravelRequests: async (filters = {}) => {
    try {
      const response = await axios.get('/travel-requests', {
        params: filters,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get travel requests by employee ID (system endpoint)
  getTravelRequestsByEmployee: async (employeeId) => {
    try {
      const response = await axios.get(`/travel-requests/employee/${employeeId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get my travel requests (employee self-service endpoint)
  getMyTravelRequests: async (filters = {}) => {
    try {
      const response = await axios.get('/employee-self/travel-requests', {
        params: filters,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get a single travel request by ID
  getTravelRequest: async (id) => {
    try {
      const response = await axios.get(`/travel-requests/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Create a new travel request (system endpoint)
  createTravelRequest: async (data) => {
    try {
      const response = await axios.post('/travel-requests', data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Create my travel request (employee self-service endpoint)
  createMyTravelRequest: async (data) => {
    try {
      const response = await axios.post('/employee-self/travel-requests', data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update an existing travel request (system endpoint)
  updateTravelRequest: async (id, data) => {
    try {
      const response = await axios.put(`/travel-requests/${id}`, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update my travel request (employee self-service endpoint)
  updateMyTravelRequest: async (id, data) => {
    try {
      const response = await axios.put(`/employee-self/travel-requests/${id}`, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete a travel request (system endpoint)
  deleteTravelRequest: async (id) => {
    try {
      const response = await axios.delete(`/travel-requests/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete my travel request (employee self-service endpoint)
  deleteMyTravelRequest: async (id) => {
    try {
      const response = await axios.delete(`/employee-self/travel-requests/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Approve a travel request
  approveTravelRequest: async (id, approvalData = {}) => {
    try {
      const response = await axios.patch(`/travel-requests/${id}/approve`, approvalData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Reject a travel request
  rejectTravelRequest: async (id, rejectionData = {}) => {
    try {
      const response = await axios.patch(`/travel-requests/${id}/reject`, rejectionData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export { travelRequestAPI };
