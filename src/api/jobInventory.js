import axios from "./axios";

const JOB_INVENTORY_API = "/job-inventory";

export const jobInventoryAPI = {
  // Get all job inventories with pagination and filters
  getAll: async (params = {}) => {
    const response = await axios.get(JOB_INVENTORY_API, { params });
    return response.data;
  },

  // Get a single job inventory by ID
  getById: async (id) => {
    const response = await axios.get(`${JOB_INVENTORY_API}/${id}`);
    return response.data;
  },

  // Create a new job inventory
  create: async (data) => {
    const response = await axios.post(JOB_INVENTORY_API, data);
    return response.data;
  },

  // Update a job inventory
  update: async (id, data) => {
    const response = await axios.put(`${JOB_INVENTORY_API}/${id}`, data);
    return response.data;
  },

  // Delete a job inventory
  delete: async (id) => {
    const response = await axios.delete(`${JOB_INVENTORY_API}/${id}`);
    return response.data;
  },

  // Update job inventory status
  updateStatus: async (id, status, comments = "") => {
    const response = await axios.patch(`${JOB_INVENTORY_API}/${id}/status`, {
      status,
      comments,
    });
    return response.data;
  },

  // Get departments for filtering
  getDepartments: async () => {
    const response = await axios.get(`${JOB_INVENTORY_API}/departments`);
    return response.data;
  },

  // Get job inventory statistics
  getStats: async () => {
    const response = await axios.get(`${JOB_INVENTORY_API}/stats`);
    return response.data;
  },
};

export default jobInventoryAPI;
