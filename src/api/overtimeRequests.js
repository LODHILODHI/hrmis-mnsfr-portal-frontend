import axios from "./axios";

// Overtime Requests API
export const overtimeRequestAPI = {
  // Get all overtime requests with pagination and filters
  getAllOvertimeRequests: async (params = {}) => {
    const response = await axios.get("/overtime-requests", { params });
    return response.data;
  },

  // Get overtime requests by employee ID
  getOvertimeRequestsByEmployee: async (employeeId, params = {}) => {
    const response = await axios.get(`/overtime-requests/employee/${employeeId}`, { params });
    return response.data;
  },

  // Get single overtime request by ID
  getOvertimeRequest: async (id) => {
    const response = await axios.get(`/overtime-requests/${id}`);
    return response.data;
  },

  // Create new overtime request
  createOvertimeRequest: async (overtimeRequestData) => {
    const response = await axios.post("/overtime-requests", overtimeRequestData);
    return response.data;
  },

  // Update overtime request
  updateOvertimeRequest: async (id, overtimeRequestData) => {
    const response = await axios.put(`/overtime-requests/${id}`, overtimeRequestData);
    return response.data;
  },

  // Delete overtime request
  deleteOvertimeRequest: async (id) => {
    const response = await axios.delete(`/overtime-requests/${id}`);
    return response.data;
  },

  // Approve/reject overtime request
  approveOvertimeRequest: async (id, approvalData) => {
    const response = await axios.patch(`/overtime-requests/${id}/approve`, approvalData);
    return response.data;
  },
};
