import axios from "./axios";

// Attendance Management API
export const attendanceAPI = {
  // Get all attendance records with pagination and filters
  getAllAttendances: async (params = {}) => {
    const response = await axios.get("/hr-core/attendance-records", { params });
    return response.data;
  },

  // Get attendance statistics
  getAttendanceStats: async () => {
    const response = await axios.get("/attendance/stats");
    return response.data;
  },

  // Get single attendance record by ID
  getAttendance: async (id) => {
    const response = await axios.get(`/attendance/${id}`);
    return response.data;
  },

  // Create new attendance record (Admin/HR)
  createAttendance: async (attendanceData) => {
    const response = await axios.post("/attendance", attendanceData);
    return response.data;
  },

  // Update attendance record (Admin/HR)
  updateAttendance: async (id, attendanceData) => {
    const response = await axios.put(`/attendance/${id}`, attendanceData);
    return response.data;
  },

  // Delete attendance record (Admin/HR)
  deleteAttendance: async (id) => {
    const response = await axios.delete(`/attendance/${id}`);
    return response.data;
  },

  // Approve attendance record (Admin/HR)
  approveAttendance: async (id, approvalData = {}) => {
    const response = await axios.patch(
      `/attendance/${id}/approve`,
      approvalData
    );
    return response.data;
  },

  // Employee self-service - Mark attendance (clock in/out)
  markAttendance: async (attendanceData) => {
    const response = await axios.post("/attendance/mark", attendanceData);
    return response.data;
  },

  // Employee self-service - Get my attendance records
  getMyAttendance: async (params = {}) => {
    const response = await axios.get("/attendance/me", { params });
    return response.data;
  },
};
