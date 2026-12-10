import axios from "./axios";

// Leave Management API
export const leaveAPI = {
  // Get all leave records with pagination and filters
  getAllLeaves: async (params = {}) => {
    const response = await axios.get("/leave", { params });
    return response.data;
  },

  // Get leave statistics
  getLeaveStats: async () => {
    const response = await axios.get("/leave/stats");
    return response.data;
  },

  // Get single leave record by ID
  getLeave: async (id) => {
    const response = await axios.get(`/leave/${id}`);
    return response.data;
  },

  // Create new leave request (Admin/HR)
  createLeave: async (leaveData) => {
    const response = await axios.post("/leave", leaveData);
    return response.data;
  },

  // Update leave request (Admin/HR)
  updateLeave: async (id, leaveData) => {
    const response = await axios.put(`/leave/${id}`, leaveData);
    return response.data;
  },

  // Delete leave request (Admin/HR)
  deleteLeave: async (id) => {
    const response = await axios.delete(`/leave/${id}`);
    return response.data;
  },

  // Approve/reject leave request (Admin/HR)
  approveLeave: async (id, approvalData) => {
    const response = await axios.patch(`/leave/${id}/status`, approvalData);
    return response.data;
  },

  // Employee self-service - Request leave
  requestLeave: async (leaveData) => {
    const response = await axios.post("/leave/request", leaveData);
    return response.data;
  },

  // Employee self-service - Get my leave records
  getMyLeaves: async (params = {}) => {
    const response = await axios.get("/leave/me", { params });
    return response.data;
  },

  // Employee self-service - Cancel leave request
  cancelLeave: async (id, cancelData = {}) => {
    const response = await axios.patch(`/leave/${id}/cancel`, cancelData);
    return response.data;
  },

  // Get leave types (Admin/HR)
  getLeaveTypes: async () => {
    const response = await axios.get("/leave/types");
    return response.data;
  },

  // Get leave types (Employee self-service)
  getMyLeaveTypes: async () => {
    const response = await axios.get("/employee-self/leave-types");
    return response.data;
  },

  // Get leave balance for employee
  getLeaveBalance: async (employeeId) => {
    const response = await axios.get(`/leave/balance/${employeeId}`);
    return response.data;
  },
};
