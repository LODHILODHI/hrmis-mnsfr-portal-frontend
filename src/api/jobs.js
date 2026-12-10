import axios from "./axios";

const JOBS_API = "/jobs";

export const jobsAPI = {
  // Get all jobs with pagination and filters
  getAll: async (params = {}) => {
    const response = await axios.get(JOBS_API, { params });
    return response.data;
  },

  // Get a single job by ID
  getById: async (id) => {
    const response = await axios.get(`${JOBS_API}/${id}`);
    return response.data;
  },

  // Create a new job
  create: async (data) => {
    const response = await axios.post(JOBS_API, data);
    return response.data;
  },

  // Update a job
  update: async (id, data) => {
    const response = await axios.put(`${JOBS_API}/${id}`, data);
    return response.data;
  },

  // Delete a job
  delete: async (id) => {
    const response = await axios.delete(`${JOBS_API}/${id}`);
    return response.data;
  },

  // Update job status
  updateStatus: async (id, status) => {
    const response = await axios.patch(`${JOBS_API}/${id}/status`, { status });
    return response.data;
  },

  // Get active job postings
  getActive: async () => {
    const response = await axios.get(`${JOBS_API}/active`);
    return response.data;
  },

  // Get job statistics
  getStats: async () => {
    const response = await axios.get(`${JOBS_API}/stats`);
    return response.data;
  },

  // Get jobs by type
  getByType: async (type) => {
    const response = await axios.get(`${JOBS_API}/type/${type}`);
    return response.data;
  },

  // Get jobs by inventory
  getByInventory: async (inventoryId) => {
    const response = await axios.get(`${JOBS_API}/inventory/${inventoryId}`);
    return response.data;
  },

  // Publish a job posting
  publish: async (id) => {
    const response = await axios.post(`${JOBS_API}/${id}/publish`);
    return response.data;
  },

  // Close a job posting
  close: async (id) => {
    const response = await axios.post(`${JOBS_API}/${id}/close`);
    return response.data;
  },
};

export default jobsAPI;
