import axios from "./axios";

const SHORTLISTS_API = "/shortlists";

export const shortlistsAPI = {
  // Get all shortlists with pagination and filters
  getAll: async (params = {}) => {
    const response = await axios.get(SHORTLISTS_API, { params });
    return response.data;
  },

  // Get a single shortlist by ID
  getById: async (id) => {
    const response = await axios.get(`${SHORTLISTS_API}/${id}`);
    return response.data;
  },

  // Create a new shortlist
  create: async (data) => {
    const response = await axios.post(SHORTLISTS_API, data);
    return response.data;
  },

  // Update a shortlist
  update: async (id, data) => {
    const response = await axios.put(`${SHORTLISTS_API}/${id}`, data);
    return response.data;
  },

  // Delete a shortlist
  delete: async (id) => {
    const response = await axios.delete(`${SHORTLISTS_API}/${id}`);
    return response.data;
  },

  // Update shortlist status
  updateStatus: async (id, status, comments = "") => {
    const response = await axios.patch(`${SHORTLISTS_API}/${id}/status`, {
      status,
      comments,
    });
    return response.data;
  },

  // Get shortlists by application
  getByApplication: async (applicationId) => {
    const response = await axios.get(`${SHORTLISTS_API}/application/${applicationId}`);
    return response.data;
  },

  // Get shortlists by job
  getByJob: async (jobId) => {
    const response = await axios.get(`${SHORTLISTS_API}/job/${jobId}`);
    return response.data;
  },

  // Get shortlists by status
  getByStatus: async (status) => {
    const response = await axios.get(`${SHORTLISTS_API}/status/${status}`);
    return response.data;
  },

  // Get shortlist statistics
  getStats: async () => {
    const response = await axios.get(`${SHORTLISTS_API}/stats`);
    return response.data;
  },

  // Cancel a shortlist
  cancel: async (id, comments) => {
    const response = await axios.post(`${SHORTLISTS_API}/${id}/cancel`, { comments });
    return response.data;
  },

  // Schedule interview for shortlisted candidate
  scheduleInterview: async (id, interviewData) => {
    const response = await axios.post(`${SHORTLISTS_API}/${id}/schedule-interview`, interviewData);
    return response.data;
  },
};

export default shortlistsAPI;
