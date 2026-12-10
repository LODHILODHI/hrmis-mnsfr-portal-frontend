import axios from "./axios";

const employmentHistoryAPI = {
  // Get all employment history for an employee
  getEmployeeEmploymentHistory: (employeeId, params = {}) => {
    return axios.get(`/employment-history/employees/${employeeId}/employment-history`, { params });
  },

  // Get a specific employment history record
  getEmploymentHistory: (id) => {
    return axios.get(`/employment-history/employment-history/${id}`);
  },

  // Create new employment history record
  createEmploymentHistory: (employeeId, data) => {
    return axios.post(`/employment-history/employees/${employeeId}/employment-history`, data);
  },

  // Update employment history record
  updateEmploymentHistory: (id, data) => {
    return axios.put(`/employment-history/employment-history/${id}`, data);
  },

  // Delete employment history record
  deleteEmploymentHistory: (id) => {
    return axios.delete(`/employment-history/employment-history/${id}`);
  },

  // Verify employment history record
  verifyEmploymentHistory: (id, data) => {
    return axios.patch(`/employment-history/employment-history/${id}/verify`, data);
  },

  // Get employment history statistics for an employee
  getEmploymentHistoryStats: (employeeId) => {
    return axios.get(`/employment-history/employees/${employeeId}/stats`);
  },
};

export default employmentHistoryAPI;
