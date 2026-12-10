import axios from "./axios";

// Employee Self-Service API
export const employeeSelfServiceAPI = {
  // Profile Management
  getMyProfile: async () => {
    const response = await axios.get("/employee-self/profile");
    return response.data;
  },

  updateMyProfile: async (profileData) => {
    const response = await axios.put("/employee-self/profile", profileData);
    return response.data;
  },

  // Attendance Management
  markAttendance: async (attendanceData) => {
    const response = await axios.post("/employee-self/attendance", attendanceData);
    return response.data;
  },

  getMyAttendance: async (params = {}) => {
    const response = await axios.get("/employee-self/attendance", { params });
    return response.data;
  },

  getAttendanceStats: async () => {
    const response = await axios.get("/employee-self/attendance/stats");
    return response.data;
  },

  // Leave Management
  requestLeave: async (leaveData) => {
    const response = await axios.post("/employee-self/leaves", leaveData);
    return response.data;
  },

  getMyLeaves: async (params = {}) => {
    const response = await axios.get("/employee-self/leaves", { params });
    return response.data;
  },

  cancelLeave: async (id, cancelData = {}) => {
    const response = await axios.patch(`/employee-self/leaves/${id}/cancel`, cancelData);
    return response.data;
  },

  getLeaveBalance: async () => {
    const response = await axios.get("/employee-self/leaves/balance");
    return response.data;
  },

  getLeaveTypes: async () => {
    const response = await axios.get("/employee-self/leave-types");
    return response.data;
  },

  // Shift Management
  getMyShifts: async (params = {}) => {
    const response = await axios.get("/employee-self/shifts", { params });
    return response.data;
  },

  getCurrentShift: async () => {
    const response = await axios.get("/employee-self/shifts/current");
    return response.data;
  },

  getShiftSchedule: async (params = {}) => {
    const response = await axios.get("/employee-self/shifts/schedule", { params });
    return response.data;
  },

  // Training Management
  getMyTrainings: async (params = {}) => {
    const response = await axios.get("/employee-self/training", { params });
    return response.data;
  },

  getTrainingDetails: async (trainingId) => {
    const response = await axios.get(`/employee-self/training/${trainingId}`);
    return response.data;
  },

  enrollTraining: async (trainingId) => {
    const response = await axios.post(`/employee-self/training/${trainingId}/enroll`);
    return response.data;
  },

  completeTraining: async (trainingId, completionData) => {
    const response = await axios.post(`/employee-self/training/${trainingId}/complete`, completionData);
    return response.data;
  },

  // Performance Management
  getMyPerformance: async (params = {}) => {
    const response = await axios.get("/employee-self/performance", { params });
    return response.data;
  },

  getPerformanceGoals: async () => {
    const response = await axios.get("/employee-self/performance/goals");
    return response.data;
  },

  updatePerformanceGoal: async (goalId, goalData) => {
    const response = await axios.put(`/employee-self/performance/goals/${goalId}`, goalData);
    return response.data;
  },

  // Payslip Management
  getMyPayslips: async (params = {}) => {
    const response = await axios.get("/employee-self/payslips", { params });
    return response.data;
  },

  getPayslipDetails: async (payslipId) => {
    const response = await axios.get(`/employee-self/payslips/${payslipId}`);
    return response.data;
  },

  downloadPayslip: async (payslipId) => {
    const response = await axios.get(`/employee-self/payslips/${payslipId}/download`, {
      responseType: 'blob'
    });
    return response.data;
  },

  // Task Management
  getMyTasks: async (params = {}) => {
    const response = await axios.get("/employee-self/tasks", { params });
    return response.data;
  },

  updateTaskStatus: async (taskId, statusData) => {
    const response = await axios.patch(`/employee-self/tasks/${taskId}/status`, statusData);
    return response.data;
  },

  addTaskComment: async (taskId, commentData) => {
    const response = await axios.post(`/employee-self/tasks/${taskId}/comments`, commentData);
    return response.data;
  },

  // Document Management
  getMyDocuments: async (params = {}) => {
    const response = await axios.get("/employee-self/documents", { params });
    return response.data;
  },

  uploadDocument: async (documentData) => {
    const response = await axios.post("/employee-self/documents/upload", documentData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  deleteDocument: async (documentId) => {
    const response = await axios.delete(`/employee-self/documents/${documentId}`);
    return response.data;
  },

  // Request Management
  getMyRequests: async (params = {}) => {
    const response = await axios.get("/employee-self/requests", { params });
    return response.data;
  },

  createRequest: async (requestType, requestData) => {
    const response = await axios.post(`/employee-self/requests/${requestType}`, requestData);
    return response.data;
  },

  updateRequest: async (requestId, requestData) => {
    const response = await axios.put(`/employee-self/requests/${requestId}`, requestData);
    return response.data;
  },

  cancelRequest: async (requestId) => {
    const response = await axios.patch(`/employee-self/requests/${requestId}/cancel`);
    return response.data;
  },

  // Overtime Requests
  getMyOvertimeRequests: async (params = {}) => {
    const response = await axios.get("/employee-self/overtime-requests", { params });
    return response.data;
  },

  createOvertimeRequest: async (overtimeData) => {
    const response = await axios.post("/employee-self/overtime-requests", overtimeData);
    return response.data;
  },

  // Advance Salary Requests
  getMyAdvanceSalaryRequests: async (params = {}) => {
    const response = await axios.get("/employee-self/advance-salary-requests", { params });
    return response.data;
  },

  createAdvanceSalaryRequest: async (advanceData) => {
    const response = await axios.post("/employee-self/advance-salary-requests", advanceData);
    return response.data;
  },

  // Travel Requests
  getMyTravelRequests: async (params = {}) => {
    const response = await axios.get("/employee-self/travel-requests", { params });
    return response.data;
  },

  createTravelRequest: async (travelData) => {
    const response = await axios.post("/employee-self/travel-requests", travelData);
    return response.data;
  },

  // Notifications
  getMyNotifications: async (params = {}) => {
    const response = await axios.get("/employee-self/notifications", { params });
    return response.data;
  },

  markNotificationRead: async (notificationId) => {
    const response = await axios.patch(`/employee-self/notifications/${notificationId}/read`);
    return response.data;
  },

  markAllNotificationsRead: async () => {
    const response = await axios.patch("/employee-self/notifications/read-all");
    return response.data;
  },

  // Dashboard Data
  getDashboardData: async () => {
    const response = await axios.get("/employee-self/dashboard");
    return response.data;
  },

  // Change Password
  changePassword: async (passwordData) => {
    const response = await axios.post("/employee-self/change-password", passwordData);
    return response.data;
  },

  // Profile Picture
  updateProfilePicture: async (imageData) => {
    const response = await axios.post("/employee-self/profile-picture", imageData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Emergency Contact
  getEmergencyContacts: async () => {
    const response = await axios.get("/employee-self/emergency-contacts");
    return response.data;
  },

  updateEmergencyContacts: async (contactsData) => {
    const response = await axios.put("/employee-self/emergency-contacts", contactsData);
    return response.data;
  },

  // Bank Details
  getBankDetails: async () => {
    const response = await axios.get("/employee-self/bank-details");
    return response.data;
  },

  updateBankDetails: async (bankData) => {
    const response = await axios.put("/employee-self/bank-details", bankData);
    return response.data;
  },

  // Tax Information
  getTaxInfo: async () => {
    const response = await axios.get("/employee-self/tax-info");
    return response.data;
  },

  updateTaxInfo: async (taxData) => {
    const response = await axios.put("/employee-self/tax-info", taxData);
    return response.data;
  },

  // Resumption Management
  getMyResumptions: async () => {
    const response = await axios.get("/employee-self/resumption/my-resumptions");
    return response.data;
  },

  createResumption: async (resumptionData) => {
    const response = await axios.post("/employee-self/resumption", resumptionData);
    return response.data;
  },

  // Announcements
  getMyAnnouncements: async () => {
    const response = await axios.get("/employee-self/announcements");
    return response.data;
  },

  // Employee Status
  getMyStatus: async () => {
    const response = await axios.get("/employee-self/status");
    return response.data;
  },
};
