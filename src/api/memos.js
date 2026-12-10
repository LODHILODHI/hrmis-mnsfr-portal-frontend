import axios from "./axios";

const MEMOS_API = "/memos";

export const memosAPI = {
  // Get all memos with pagination and filters
  getAll: async (params = {}) => {
    const response = await axios.get(MEMOS_API, { params });
    return response.data;
  },

  // Get a single memo by ID
  getById: async (id) => {
    const response = await axios.get(`${MEMOS_API}/${id}`);
    return response.data;
  },

  // Create a new memo
  create: async (data) => {
    const response = await axios.post(MEMOS_API, data);
    return response.data;
  },

  // Update a memo
  update: async (id, data) => {
    const response = await axios.put(`${MEMOS_API}/${id}`, data);
    return response.data;
  },

  // Delete a memo
  delete: async (id) => {
    const response = await axios.delete(`${MEMOS_API}/${id}`);
    return response.data;
  },

  // Update memo status
  updateStatus: async (id, status, comments = "") => {
    const requestBody = { status };
    
    if (status === "rejected") {
      requestBody.rejectionReason = comments;
    } else if (status === "sent_external") {
      requestBody.externalResponse = comments;
    } else {
      requestBody.comments = comments;
    }
    
    const response = await axios.patch(`${MEMOS_API}/${id}/status`, requestBody);
    return response.data;
  },

  // Get memo statistics
  getStats: async () => {
    const response = await axios.get(`${MEMOS_API}/stats`);
    return response.data;
  },

  // Get memos by type
  getByType: async (type) => {
    const response = await axios.get(`${MEMOS_API}/type/${type}`);
    return response.data;
  },

  // Get user's memos (created or received)
  getUserMemos: async (userId) => {
    const response = await axios.get(`${MEMOS_API}/user/${userId}`);
    return response.data;
  },
};

export default memosAPI;
