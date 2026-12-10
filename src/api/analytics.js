import axios from "./axios";

const analyticsAPI = {
  // Get comprehensive dashboard analytics
  getDashboardAnalytics: async () => {
    const response = await axios.get("/analytics/dashboard");
    return response.data;
  },
};

export default analyticsAPI;
