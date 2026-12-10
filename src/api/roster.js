import axios from "./axios";

const rosterAPI = {
  // Get employee's roster for a specific year
  getEmployeeRoster: async (year) => {
    const response = await axios.get(`/roster/employee/${year}`);
    return response.data;
  },

  // Create or update roster entries
  createOrUpdateRoster: async (rosterData) => {
    const response = await axios.post("/roster/employee", rosterData);
    return response.data;
  },

  // Update actual days taken
  updateActualDays: async (actualDaysData) => {
    const response = await axios.put("/roster/employee/actual-days", actualDaysData);
    return response.data;
  },

  // Get roster analytics and warnings
  getRosterAnalytics: async (year) => {
    const response = await axios.get(`/roster/employee/${year}/analytics`);
    return response.data;
  },

  // Admin API - Get employee roster by employee ID and year
  getEmployeeRosterByAdmin: async (employeeId, year) => {
    const response = await axios.get(`/roster/admin/employee/${employeeId}/${year}`);
    return response.data;
  },
};

export default rosterAPI;
