import axios from "./axios";

const offerLettersAPI = {
  // Get all applications with offer letters
  getApplicationsWithOffers: async (params = {}) => {
    const response = await axios.get("/offer-letters/applications", { params });
    return response.data;
  },

  // Generate offer letter for an application
  generateOfferLetter: async (applicationId, offerDetails) => {
    const response = await axios.post(`/offer-letters/generate/${applicationId}`, offerDetails);
    return response.data;
  },

  // Send offer letter email
  sendOfferLetter: async (applicationId, emailData) => {
    const response = await axios.post(`/offer-letters/send/${applicationId}`, emailData);
    return response.data;
  },

  // Update offer status
  updateOfferStatus: async (applicationId, status) => {
    const response = await axios.patch(`/offer-letters/status/${applicationId}`, { status });
    return response.data;
  },

  // Download offer letter
  downloadOfferLetter: async (applicationId) => {
    const response = await axios.get(`/offer-letters/download/${applicationId}`, {
      responseType: 'blob'
    });
    return response.data;
  }
};

export default offerLettersAPI;
