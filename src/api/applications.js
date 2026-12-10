import axios from "./axios";

const applicationsAPI = {
  // Create a new job application (public route)
  create: async (applicationData) => {
    const response = await axios.post("/applications", applicationData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  // Get all applications (admin route)
  getAll: async (params = {}) => {
    const response = await axios.get("/admin/applications", { params });
    return response.data;
  },

  // Get application by ID (admin route)
  getById: async (id) => {
    const response = await axios.get(`/admin/applications/${id}`);
    return response.data;
  },

  // Update application status (admin route)
  updateStatus: async (id, status, reviewNotes = "") => {
    const response = await axios.patch(`/admin/applications/${id}/status`, {
      status,
      reviewNotes,
    });
    return response.data;
  },

  // Get application statistics (admin route)
  getStats: async () => {
    const response = await axios.get("/admin/applications/stats/overview");
    return response.data;
  },

  // Delete application (admin route)
  delete: async (id) => {
    const response = await axios.delete(`/admin/applications/${id}`);
    return response.data;
  },

  // Track application status (public route)
  track: async (nationalId, email) => {
    const response = await axios.get("/applications/track", {
      params: { nationalId, email },
    });
    return response.data;
  },

  // Schedule interview for shortlisted application (admin route)
  scheduleInterview: async (id, interviewData) => {
    const response = await axios.post(`/admin/applications/${id}/schedule-interview`, interviewData);
    return response.data;
  },

  // Employee self-service methods
  // Get my applications (employee self-service)
  getMyApplications: async (params = {}) => {
    const response = await axios.get("/employee-self/applications", { params });
    return response.data;
  },

  // Get my application by ID (employee self-service)
  getMyApplicationById: async (id) => {
    const response = await axios.get(`/employee-self/applications/${id}`);
    return response.data;
  },
};

export default applicationsAPI;
