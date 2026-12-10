import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const kpiAPI = {
  // Get all KPIs with optional filters (using project API with type=kpi)
  getAllKPIs: async (filters = {}) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/projects`, {
        params: {
          ...filters,
          projectType: 'kpi'
        },
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get KPIs by employee ID (system endpoint)
  getKPIsByEmployee: async (employeeId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/projects/employee/${employeeId}`, {
        params: {
          projectType: 'kpi'
        },
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get my KPIs (employee self-service endpoint)
  getMyKPIs: async (filters = {}) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/employee-self/projects`, {
        params: {
          ...filters,
          projectType: 'kpi'
        },
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get my KPI by ID (employee self-service endpoint)
  getMyKPIBById: async (id) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/employee-self/projects/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get a single KPI by ID
  getKPI: async (id) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/projects/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Create a new KPI
  createKPI: async (data) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/projects`, {
        ...data,
        projectType: 'kpi'
      }, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update an existing KPI
  updateKPI: async (id, data) => {
    try {
      const response = await axios.put(`${API_BASE_URL}/projects/${id}`, {
        ...data,
        projectType: 'kpi'
      }, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete a KPI
  deleteKPI: async (id) => {
    try {
      const response = await axios.delete(`${API_BASE_URL}/projects/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Assign employees to a KPI
  assignEmployees: async (kpiId, employeeAssignments) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/projects/${kpiId}/assign-employees`, {
        employeeAssignments
      }, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Remove employees from a KPI
  removeEmployees: async (kpiId, employeeIds) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/projects/${kpiId}/remove-employees`, {
        employeeIds
      }, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get KPI assignments
  getKPIAssignments: async (kpiId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/projects/${kpiId}/assignments`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export { kpiAPI };
