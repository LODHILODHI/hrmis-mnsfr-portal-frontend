import axios from "./axios";

// Projects API
export const projectAPI = {
  // Get all projects with pagination and filters
  getAllProjects: async (params = {}) => {
    const response = await axios.get("/projects", { params });
    return response.data;
  },

  // Get projects by employee ID
  getProjectsByEmployee: async (employeeId, params = {}) => {
    const response = await axios.get(`/projects/employee/${employeeId}`, { params });
    return response.data;
  },

  // Get single project by ID
  getProject: async (id) => {
    const response = await axios.get(`/projects/${id}`);
    return response.data;
  },

  // Create new project
  createProject: async (projectData) => {
    const response = await axios.post("/projects", projectData);
    return response.data;
  },

  // Update project
  updateProject: async (id, projectData) => {
    const response = await axios.put(`/projects/${id}`, projectData);
    return response.data;
  },

  // Delete project
  deleteProject: async (id) => {
    const response = await axios.delete(`/projects/${id}`);
    return response.data;
  },
};
