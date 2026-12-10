import axios from './axios';

const projectAPI = {
  // Get all projects with optional filters
  getAllProjects: async (filters = {}) => {
    try {
      const response = await axios.get('/projects', {
        params: filters,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get projects by employee ID (system endpoint)
  getProjectsByEmployee: async (employeeId) => {
    try {
      const response = await axios.get(`/projects/employee/${employeeId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get my projects (employee self-service endpoint)
  getMyProjects: async (filters = {}) => {
    try {
      const response = await axios.get('/employee-self/projects', {
        params: filters,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get my project by ID (employee self-service endpoint)
  getMyProjectById: async (id) => {
    try {
      const response = await axios.get(`/employee-self/projects/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get a single project by ID
  getProject: async (id) => {
    try {
      const response = await axios.get(`/projects/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Create a new project
  createProject: async (data) => {
    try {
      const response = await axios.post('/projects', data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update an existing project
  updateProject: async (id, data) => {
    try {
      const response = await axios.put(`/projects/${id}`, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete a project
  deleteProject: async (id) => {
    try {
      const response = await axios.delete(`/projects/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Assign employees to a project
  assignEmployees: async (projectId, employeeAssignments) => {
    try {
      const response = await axios.post(`/projects/${projectId}/assign-employees`, {
        employeeAssignments
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Remove employees from a project
  removeEmployees: async (projectId, employeeIds) => {
    try {
      const response = await axios.post(`/projects/${projectId}/remove-employees`, {
        employeeIds
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get project assignments
  getProjectAssignments: async (projectId) => {
    try {
      const response = await axios.get(`/projects/${projectId}/assignments`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export { projectAPI };
