import axios from "./axios";

const INTERVIEWS_API = "/interviews";

export const interviewsAPI = {
  // Interview Panels
  // Get all interview panels
  getAllPanels: async (params = {}) => {
    const response = await axios.get(`${INTERVIEWS_API}/panels`, { params });
    return response.data;
  },

  // Get a single interview panel by ID
  getPanelById: async (id) => {
    const response = await axios.get(`${INTERVIEWS_API}/panels/${id}`);
    return response.data;
  },

  // Create a new interview panel
  createPanel: async (data) => {
    const response = await axios.post(`${INTERVIEWS_API}/panels`, data);
    return response.data;
  },

  // Update an interview panel
  updatePanel: async (id, data) => {
    const response = await axios.put(`${INTERVIEWS_API}/panels/${id}`, data);
    return response.data;
  },

  // Delete an interview panel
  deletePanel: async (id) => {
    const response = await axios.delete(`${INTERVIEWS_API}/panels/${id}`);
    return response.data;
  },

  // Get panels by job
  getPanelsByJob: async (jobId) => {
    const response = await axios.get(`${INTERVIEWS_API}/panels/job/${jobId}`);
    return response.data;
  },

  // Generate evaluation sheet
  generateEvalSheet: async (panelId) => {
    const response = await axios.post(`${INTERVIEWS_API}/panels/${panelId}/eval-sheet`);
    return response.data;
  },

  // Generate attendance sheet
  generateAttendanceSheet: async (panelId) => {
    const response = await axios.post(`${INTERVIEWS_API}/panels/${panelId}/attendance-sheet`);
    return response.data;
  },

  // Interview Results
  // Get all interview results
  getAllResults: async (params = {}) => {
    const response = await axios.get(`${INTERVIEWS_API}/results`, { params });
    return response.data;
  },

  // Get a single interview result by ID
  getResultById: async (id) => {
    const response = await axios.get(`${INTERVIEWS_API}/results/${id}`);
    return response.data;
  },

  // Create a new interview result
  createResult: async (data) => {
    const response = await axios.post(`${INTERVIEWS_API}/results`, data);
    return response.data;
  },

  // Update an interview result
  updateResult: async (id, data) => {
    const response = await axios.put(`${INTERVIEWS_API}/results/${id}`, data);
    return response.data;
  },

  // Delete an interview result
  deleteResult: async (id) => {
    const response = await axios.delete(`${INTERVIEWS_API}/results/${id}`);
    return response.data;
  },

  // Get results by panel
  getResultsByPanel: async (panelId) => {
    const response = await axios.get(`${INTERVIEWS_API}/results/panel/${panelId}`);
    return response.data;
  },

  // Get results by application
  getResultsByApplication: async (applicationId) => {
    const response = await axios.get(`${INTERVIEWS_API}/results/application/${applicationId}`);
    return response.data;
  },

  // Upload physical evaluation sheet
  uploadPhysicalSheet: async (resultId, formData) => {
    const response = await axios.post(`${INTERVIEWS_API}/results/${resultId}/physical-sheet`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  // Get interview statistics
  getStats: async () => {
    const response = await axios.get(`${INTERVIEWS_API}/stats`);
    return response.data;
  },
};

export default interviewsAPI;
