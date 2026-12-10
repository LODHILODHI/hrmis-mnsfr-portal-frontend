import axios from "./axios";

const OFFERS_API = "/offer-letters";

export const offersAPI = {
  // Get all offer letters with pagination and filters
  getAll: async (params = {}) => {
    const response = await axios.get(OFFERS_API, { params });
    return response.data;
  },

  // Get a single offer letter by ID
  getById: async (id) => {
    const response = await axios.get(`${OFFERS_API}/${id}`);
    return response.data;
  },

  // Create a new offer letter
  create: async (data) => {
    const response = await axios.post(OFFERS_API, data);
    return response.data;
  },

  // Update an offer letter
  update: async (id, data) => {
    const response = await axios.put(`${OFFERS_API}/${id}`, data);
    return response.data;
  },

  // Delete an offer letter
  delete: async (id) => {
    const response = await axios.delete(`${OFFERS_API}/${id}`);
    return response.data;
  },

  // Update offer status
  updateStatus: async (id, status, reason = "") => {
    const response = await axios.patch(`${OFFERS_API}/${id}/status`, {
      status,
      reason,
    });
    return response.data;
  },

  // Get offers by application
  getByApplication: async (applicationId) => {
    const response = await axios.get(`${OFFERS_API}/application/${applicationId}`);
    return response.data;
  },

  // Get offers by status
  getByStatus: async (status) => {
    const response = await axios.get(`${OFFERS_API}/status/${status}`);
    return response.data;
  },

  // Get offer statistics
  getStats: async () => {
    const response = await axios.get(`${OFFERS_API}/stats`);
    return response.data;
  },

  // Generate offer letter document
  generateLetter: async (id) => {
    const response = await axios.post(`${OFFERS_API}/${id}/generate-letter`);
    return response.data;
  },

  // Download offer letter
  downloadLetter: async (id) => {
    const response = await axios.get(`${OFFERS_API}/${id}/download`, {
      responseType: "blob",
    });
    return response.data;
  },

  // Accept offer
  acceptOffer: async (id) => {
    const response = await axios.post(`${OFFERS_API}/${id}/accept`);
    return response.data;
  },

  // Reject offer
  rejectOffer: async (id, reason) => {
    const response = await axios.post(`${OFFERS_API}/${id}/reject`, { reason });
    return response.data;
  },

  // Extend offer deadline
  extendDeadline: async (id, newDeadline) => {
    const response = await axios.patch(`${OFFERS_API}/${id}/extend-deadline`, {
      newDeadline,
    });
    return response.data;
  },

  // Get expiring offers
  getExpiringOffers: async (days = 7) => {
    const response = await axios.get(`${OFFERS_API}/expiring/${days}`);
    return response.data;
  },
};

export default offersAPI;
