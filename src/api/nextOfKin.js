import axios from "./axios";

export const nextOfKinAPI = {
  // Get all next of kin for an employee
  getNextOfKinsByEmployee: (employeeId, params) =>
    axios.get(`/next-of-kin/employee/${employeeId}`, { params }),

  // Get emergency contact for an employee
  getEmergencyContact: (employeeId) =>
    axios.get(`/next-of-kin/employee/${employeeId}/emergency`),

  // Get a specific next of kin by ID
  getNextOfKinById: (id) => axios.get(`/next-of-kin/${id}`),

  // Create a new next of kin for an employee
  createNextOfKin: (employeeId, data) =>
    axios.post(`/next-of-kin/employee/${employeeId}`, data),

  // Update a next of kin
  updateNextOfKin: (id, data) => axios.put(`/next-of-kin/${id}`, data),

  // Set emergency contact
  setEmergencyContact: (id) => axios.patch(`/next-of-kin/${id}/emergency`),

  // Delete a next of kin
  deleteNextOfKin: (id) => axios.delete(`/next-of-kin/${id}`),
};
