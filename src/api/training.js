import axios from "./axios";

// Training & Development API
export const trainingAPI = {
  // Course Management
  getAllCourses: async (params = {}) => {
    const response = await axios.get("/training/courses", { params });
    return response.data;
  },

  getCourse: async (id) => {
    const response = await axios.get(`/training/courses/${id}`);
    return response.data;
  },

  createCourse: async (courseData) => {
    const response = await axios.post("/training/courses", courseData);
    return response.data;
  },

  updateCourse: async (id, courseData) => {
    const response = await axios.put(`/training/courses/${id}`, courseData);
    return response.data;
  },

  deleteCourse: async (id) => {
    const response = await axios.delete(`/training/courses/${id}`);
    return response.data;
  },

  // Session Management
  getAllSessions: async (params = {}) => {
    const response = await axios.get("/training/sessions", { params });
    return response.data;
  },

  getSession: async (id) => {
    const response = await axios.get(`/training/sessions/${id}`);
    return response.data;
  },

  createSession: async (sessionData) => {
    const response = await axios.post("/training/sessions", sessionData);
    return response.data;
  },

  updateSession: async (id, sessionData) => {
    const response = await axios.put(`/training/sessions/${id}`, sessionData);
    return response.data;
  },

  deleteSession: async (id) => {
    const response = await axios.delete(`/training/sessions/${id}`);
    return response.data;
  },

  // Employee Training Management
  getEmployeeTrainings: async (params = {}) => {
    const response = await axios.get("/training/enrollments", {
      params,
    });
    return response.data;
  },

  getEmployeeTraining: async (id) => {
    const response = await axios.get(`/training/enrollments/${id}`);
    return response.data;
  },

  enrollEmployee: async (enrollmentData) => {
    const response = await axios.post(
      "/training/enroll",
      enrollmentData
    );
    return response.data;
  },

  updateEnrollment: async (id, enrollmentData) => {
    const response = await axios.put(
      `/training/enrollments/${id}`,
      enrollmentData
    );
    return response.data;
  },

  approveEnrollment: async (id, approvalData) => {
    const response = await axios.put(
      `/training/enrollments/${id}/approve`,
      approvalData
    );
    return response.data;
  },

  rejectEnrollment: async (id, rejectionData) => {
    const response = await axios.put(
      `/training/enrollments/${id}/reject`,
      rejectionData
    );
    return response.data;
  },

  updateTrainingStatus: async (id, statusData) => {
    const response = await axios.put(
      `/training/enrollments/${id}/status`,
      statusData
    );
    return response.data;
  },

  // Statistics and Reports
  getTrainingStats: async () => {
    const response = await axios.get("/training/stats");
    return response.data;
  },

  getTrainingReports: async (params = {}) => {
    const response = await axios.get("/training/reports", { params });
    return response.data;
  },

  // Course Categories and Levels
  getCourseCategories: async () => {
    const response = await axios.get("/training/categories");
    return response.data;
  },

  getCourseLevels: async () => {
    const response = await axios.get("/training/levels");
    return response.data;
  },

  // Additional endpoints for missing functionality
  getEnrollmentById: async (id) => {
    const response = await axios.get(`/training/enrollments/${id}`);
    return response.data;
  },

  deleteEnrollment: async (id) => {
    const response = await axios.delete(`/training/enrollments/${id}`);
    return response.data;
  },

  // Employee Self-Service Training APIs
  getMyAvailableSessions: async (params = {}) => {
    const response = await axios.get("/employee-self/training/sessions", { params });
    return response.data;
  },

  getMyTrainings: async (params = {}) => {
    const response = await axios.get("/employee-self/training/enrollments", { params });
    return response.data;
  },

  enrollInSession: async (sessionId) => {
    const response = await axios.post("/employee-self/training/enroll", { sessionId });
    return response.data;
  },

  withdrawFromSession: async (enrollmentId) => {
    const response = await axios.put(`/employee-self/training/enrollments/${enrollmentId}/withdraw`);
    return response.data;
  },
};
