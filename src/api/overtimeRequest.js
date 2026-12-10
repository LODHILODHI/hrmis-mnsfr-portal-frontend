import axios from './axios';

const overtimeRequestAPI = {
  // Get all overtime requests with optional filters
  getAllOvertimeRequests: async (filters = {}) => {
    try {
      const response = await axios.get('/overtime-requests', {
        params: filters,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get overtime requests by employee ID (system endpoint)
  getOvertimeRequestsByEmployee: async (employeeId) => {
    try {
      const response = await axios.get(`/overtime-requests/employee/${employeeId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get my overtime requests (employee self-service endpoint)
  getMyOvertimeRequests: async (filters = {}) => {
    try {
      const response = await axios.get('/employee-self/overtime-requests', {
        params: filters,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get a single overtime request by ID
  getOvertimeRequest: async (id) => {
    try {
      const response = await axios.get(`/overtime-requests/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Create a new overtime request (system endpoint)
  createOvertimeRequest: async (data) => {
    try {
      const response = await axios.post('/overtime-requests', data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Create my overtime request (employee self-service endpoint)
  createMyOvertimeRequest: async (data) => {
    try {
      const response = await axios.post('/employee-self/overtime-requests', data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update an existing overtime request (system endpoint)
  updateOvertimeRequest: async (id, data) => {
    try {
      const response = await axios.put(`/overtime-requests/${id}`, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update my overtime request (employee self-service endpoint)
  updateMyOvertimeRequest: async (id, data) => {
    try {
      const response = await axios.put(`/employee-self/overtime-requests/${id}`, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete an overtime request (system endpoint)
  deleteOvertimeRequest: async (id) => {
    try {
      const response = await axios.delete(`/overtime-requests/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete my overtime request (employee self-service endpoint)
  deleteMyOvertimeRequest: async (id) => {
    try {
      const response = await axios.delete(`/employee-self/overtime-requests/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Approve an overtime request
  approveOvertimeRequest: async (id, approvalData = {}) => {
    try {
      const response = await axios.patch(`/overtime-requests/${id}/approve`, approvalData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Reject an overtime request
  rejectOvertimeRequest: async (id, rejectionData = {}) => {
    try {
      const response = await axios.patch(`/overtime-requests/${id}/reject`, rejectionData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export { overtimeRequestAPI };
