import axios from "./axios";

// Employee Management API
export const employeeAPI = {
  // Get all employees with pagination and filters
  getAllEmployees: async (params = {}) => {
    const response = await axios.get("/employees", { params });
    return response.data;
  },

  // Get employee statistics
  getEmployeeStats: async () => {
    const response = await axios.get("/employees/stats");
    return response.data;
  },

  // Get next employee ID
  getNextEmployeeId: async () => {
    const response = await axios.get("/employees/next-id");
    return response.data;
  },

  // Get available employee roles
  getAvailableEmployeeRoles: async () => {
    const response = await axios.get("/employees/roles");
    return response.data;
  },

  // Get single employee by ID
  getEmployee: async (id) => {
    const response = await axios.get(`/employees/${id}`);
    return response.data;
  },

  // Create new employee
  createEmployee: async (employeeData) => {
    const response = await axios.post("/employees", employeeData);
    return response.data;
  },

  // Update employee
  updateEmployee: async (id, employeeData) => {
    const response = await axios.put(`/employees/${id}`, employeeData);
    return response.data;
  },

  // Delete employee
  deleteEmployee: async (id) => {
    const response = await axios.delete(`/employees/${id}`);
    return response.data;
  },

  // Employee self-service - Get my profile
  getMyProfile: async () => {
    const response = await axios.get("/employees/profile/me");
    return response.data;
  },

  // Employee self-service - Update my profile
  updateMyProfile: async (profileData) => {
    const response = await axios.put("/employees/profile/me", profileData);
    return response.data;
  },

  // Get employee by national ID (for internal job applications)
  getEmployeeByNationalId: async (nationalId) => {
    const response = await axios.get(`/employee-self/national-id/${nationalId}`);
    return response.data;
  },
};
