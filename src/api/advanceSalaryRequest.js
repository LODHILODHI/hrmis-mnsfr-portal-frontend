import axios from './axios';

const advanceSalaryRequestAPI = {
  // Get all advance salary requests with optional filters
  getAllAdvanceSalaryRequests: async (filters = {}) => {
    try {
      const response = await axios.get('/advance-salary-requests', {
        params: filters,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get advance salary requests by employee ID (system endpoint)
  getAdvanceSalaryRequestsByEmployee: async (employeeId) => {
    try {
      const response = await axios.get(`/advance-salary-requests/employee/${employeeId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get my advance salary requests (employee self-service endpoint)
  getMyAdvanceSalaryRequests: async (filters = {}) => {
    try {
      const response = await axios.get('/employee-self/advance-salary-requests', {
        params: filters,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get a single advance salary request by ID
  getAdvanceSalaryRequest: async (id) => {
    try {
      const response = await axios.get(`/advance-salary-requests/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Create a new advance salary request (system endpoint)
  createAdvanceSalaryRequest: async (data) => {
    try {
      const response = await axios.post('/advance-salary-requests', data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Create my advance salary request (employee self-service endpoint)
  createMyAdvanceSalaryRequest: async (data) => {
    try {
      const response = await axios.post('/employee-self/advance-salary-requests', data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update an existing advance salary request (system endpoint)
  updateAdvanceSalaryRequest: async (id, data) => {
    try {
      const response = await axios.put(`/advance-salary-requests/${id}`, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update my advance salary request (employee self-service endpoint)
  updateMyAdvanceSalaryRequest: async (id, data) => {
    try {
      const response = await axios.put(`/employee-self/advance-salary-requests/${id}`, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete an advance salary request (system endpoint)
  deleteAdvanceSalaryRequest: async (id) => {
    try {
      const response = await axios.delete(`/advance-salary-requests/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete my advance salary request (employee self-service endpoint)
  deleteMyAdvanceSalaryRequest: async (id) => {
    try {
      const response = await axios.delete(`/employee-self/advance-salary-requests/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Approve an advance salary request
  approveAdvanceSalaryRequest: async (id, approvalData = {}) => {
    try {
      const response = await axios.patch(`/advance-salary-requests/${id}/approve`, approvalData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Reject an advance salary request
  rejectAdvanceSalaryRequest: async (id, rejectionData = {}) => {
    try {
      const response = await axios.patch(`/advance-salary-requests/${id}/reject`, rejectionData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export { advanceSalaryRequestAPI };
