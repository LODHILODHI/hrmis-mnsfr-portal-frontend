import axios from "./axios";

// Awards API
export const awardAPI = {
  // Get all awards with pagination and filters
  getAllAwards: async (params = {}) => {
    const response = await axios.get("/awards", { params });
    return response.data;
  },

  // Get awards by employee ID
  getAwardsByEmployee: async (employeeId, params = {}) => {
    const response = await axios.get(`/awards/employee/${employeeId}`, { params });
    return response.data;
  },

  // Get single award by ID
  getAward: async (id) => {
    const response = await axios.get(`/awards/${id}`);
    return response.data;
  },

  // Create new award
  createAward: async (awardData) => {
    const response = await axios.post("/awards", awardData);
    return response.data;
  },

  // Update award
  updateAward: async (id, awardData) => {
    const response = await axios.put(`/awards/${id}`, awardData);
    return response.data;
  },

  // Delete award
  deleteAward: async (id) => {
    const response = await axios.delete(`/awards/${id}`);
    return response.data;
  },
};
