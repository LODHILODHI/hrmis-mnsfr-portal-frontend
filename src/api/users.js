import api from "./axios";

const usersAPI = {
  // Get all users
  getAll: async (params = {}) => {
    const response = await api.get("/users", { params });
    return response.data;
  },

  // Get user by ID
  getById: async (id) => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },

  // Create new user
  create: async (userData) => {
    const response = await api.post("/users", userData);
    return response.data;
  },

  // Update user
  update: async (id, userData) => {
    const response = await api.put(`/users/${id}`, userData);
    return response.data;
  },

  // Delete user
  delete: async (id) => {
    const response = await api.delete(`/users/${id}`);
    return response.data;
  },

  // Update user status
  updateStatus: async (id, status) => {
    const response = await api.put(`/users/${id}/status`, { status });
    return response.data;
  },

  // Get available roles for user creation/editing
  getAvailableRoles: async () => {
    const response = await api.get("/users/roles/available");
    return response.data;
  },

  // Get user roles
  getRoles: async (id) => {
    const response = await api.get(`/users/${id}/roles`);
    return response.data;
  },

  // Update user roles
  updateRoles: async (id, roles) => {
    const response = await api.put(`/users/${id}/roles`, { roles });
    return response.data;
  },

  updateRole: async (id, role) => {
    const response = await api.put(`/users/${id}/role`, { role });
    return response.data;
  },

  getPermissions: async (id) => {
    const response = await api.get(`/users/${id}/permissions`);
    return response.data;
  },

  updatePermissions: async (id, permissions) => {
    const response = await api.put(`/users/${id}/permissions`, {
      permissions,
    });
    return response.data;
  },

  getActivity: async (id) => {
    const response = await api.get(`/users/${id}/activity`);
    return response.data;
  },

  getAssignedRequisitions: async (id) => {
    const response = await api.get(`/users/${id}/requisitions`);
    return response.data;
  },

  assignRequisition: async (id, requisitionId) => {
    const response = await api.post(`/users/${id}/requisitions`, {
      requisitionId,
    });
    return response.data;
  },

  removeRequisition: async (id, requisitionId) => {
    const response = await api.delete(
      `/users/${id}/requisitions/${requisitionId}`
    );
    return response.data;
  },

  getAssignedProcurements: async (id) => {
    const response = await api.get(`/users/${id}/procurements`);
    return response.data;
  },

  assignProcurement: async (id, procurementId) => {
    const response = await api.post(`/users/${id}/procurements`, {
      procurementId,
    });
    return response.data;
  },

  removeProcurement: async (id, procurementId) => {
    const response = await api.delete(
      `/users/${id}/procurements/${procurementId}`
    );
    return response.data;
  },

  updateProfile: (data) => api.put("/users/profile", data),
  changePassword: (data) => api.put("/users/change-password", data),
};

export default usersAPI;
