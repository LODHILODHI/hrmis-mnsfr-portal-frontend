import axios from "./axios";

// Travel Requests API
export const travelRequestAPI = {
  // Get all travel requests with pagination and filters
  getAllTravelRequests: async (params = {}) => {
    const response = await axios.get("/travel-requests", { params });
    return response.data;
  },

  // Get travel requests by employee ID
  getTravelRequestsByEmployee: async (employeeId, params = {}) => {
    const response = await axios.get(`/travel-requests/employee/${employeeId}`, { params });
    return response.data;
  },

  // Get single travel request by ID
  getTravelRequest: async (id) => {
    const response = await axios.get(`/travel-requests/${id}`);
    return response.data;
  },

  // Create new travel request
  createTravelRequest: async (travelRequestData) => {
    const response = await axios.post("/travel-requests", travelRequestData);
    return response.data;
  },

  // Update travel request
  updateTravelRequest: async (id, travelRequestData) => {
    const response = await axios.put(`/travel-requests/${id}`, travelRequestData);
    return response.data;
  },

  // Delete travel request
  deleteTravelRequest: async (id) => {
    const response = await axios.delete(`/travel-requests/${id}`);
    return response.data;
  },

  // Approve/reject travel request
  approveTravelRequest: async (id, approvalData) => {
    const response = await axios.patch(`/travel-requests/${id}/approve`, approvalData);
    return response.data;
  },
};
