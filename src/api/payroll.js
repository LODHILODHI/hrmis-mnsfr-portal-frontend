import axios from "./axios";

// Payroll Management API
export const payrollAPI = {
  // Get all payroll records with pagination and filters
  getAllPayrolls: async (params = {}) => {
    const response = await axios.get("/payroll", { params });
    return response.data;
  },

  // Get payroll statistics
  getPayrollStats: async () => {
    const response = await axios.get("/payroll/stats");
    return response.data;
  },

  // Get single payroll record by ID
  getPayroll: async (id) => {
    const response = await axios.get(`/payroll/${id}`);
    return response.data;
  },

  // Create new payroll record (Admin/HR)
  createPayroll: async (payrollData) => {
    const response = await axios.post("/payroll", payrollData);
    return response.data;
  },

  // Update payroll record (Admin/HR)
  updatePayroll: async (id, payrollData) => {
    const response = await axios.put(`/payroll/${id}`, payrollData);
    return response.data;
  },

  // Delete payroll record (Admin/HR)
  deletePayroll: async (id) => {
    const response = await axios.delete(`/payroll/${id}`);
    return response.data;
  },

  // Approve payroll record (Admin/HR)
  approvePayroll: async (id, approvalData = {}) => {
    const response = await axios.patch(`/payroll/${id}/approve`, approvalData);
    return response.data;
  },

  // Update payroll status (Admin/HR)
  updatePayrollStatus: async (id, statusData) => {
    const response = await axios.patch(`/payroll/${id}/status`, statusData);
    return response.data;
  },

  // Process payroll for a period (Admin/HR)
  processPayroll: async (payrollData) => {
    const response = await axios.post("/payroll/process", payrollData);
    return response.data;
  },

  // Employee self-service - Get my payroll records
  getMyPayrolls: async (params = {}) => {
    const response = await axios.get("/payroll/me", { params });
    return response.data;
  },

  // Employee self-service - Get my payslip
  getMyPayslip: async (payrollId) => {
    const response = await axios.get(`/payroll/me/payslip/${payrollId}`);
    return response.data;
  },

  // Get payroll periods
  getPayrollPeriods: async () => {
    const response = await axios.get("/payroll/periods");
    return response.data;
  },

  // Generate payroll report
  generatePayrollReport: async (params = {}) => {
    const response = await axios.get("/payroll/report", { params });
    return response.data;
  },
};
