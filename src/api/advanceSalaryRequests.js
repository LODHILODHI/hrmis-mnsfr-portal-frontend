import axios from "./axios";

// Advance Salary Requests API
export const advanceSalaryRequestAPI = {
  // Get all advance salary requests with pagination and filters
  getAllAdvanceSalaryRequests: async (params = {}) => {
    const response = await axios.get("/advance-salary-requests", { params });
    return response.data;
  },

  // Get advance salary requests by employee ID
  getAdvanceSalaryRequestsByEmployee: async (employeeId, params = {}) => {
    const response = await axios.get(`/advance-salary-requests/employee/${employeeId}`, { params });
    return response.data;
  },

  // Get single advance salary request by ID
  getAdvanceSalaryRequest: async (id) => {
    const response = await axios.get(`/advance-salary-requests/${id}`);
    return response.data;
  },

  // Create new advance salary request
  createAdvanceSalaryRequest: async (advanceRequestData) => {
    const response = await axios.post("/advance-salary-requests", advanceRequestData);
    return response.data;
  },

  // Update advance salary request
  updateAdvanceSalaryRequest: async (id, advanceRequestData) => {
    const response = await axios.put(`/advance-salary-requests/${id}`, advanceRequestData);
    return response.data;
  },

  // Delete advance salary request
  deleteAdvanceSalaryRequest: async (id) => {
    const response = await axios.delete(`/advance-salary-requests/${id}`);
    return response.data;
  },

  // Approve/reject advance salary request
  approveAdvanceSalaryRequest: async (id, approvalData) => {
    const response = await axios.patch(`/advance-salary-requests/${id}/approve`, approvalData);
    return response.data;
  },
};
