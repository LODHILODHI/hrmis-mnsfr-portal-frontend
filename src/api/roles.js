import api from "./axios";

const rolesAPI = {
  // Get all roles
  getAll: async () => {
    const response = await api.get("/roles");
    return response.data;
  },

  // Get role by ID
  getById: async (id) => {
    const response = await api.get(`/roles/${id}`);
    return response.data;
  },

  // Create new role
  create: async (roleData) => {
    const response = await api.post("/roles", roleData);
    return response.data;
  },

  // Update role
  update: async (id, roleData) => {
    const response = await api.patch(`/roles/${id}`, roleData);
    return response.data;
  },

  // Delete role
  delete: async (id) => {
    const response = await api.delete(`/roles/${id}`);
    return response.data;
  },

  // Get all available permissions
  getAllPermissions: async () => {
    const response = await api.get("/roles/permissions/all");
    return response.data;
  },

  // Get permissions for a specific role
  getPermissions: async (roleId) => {
    const response = await api.get(`/roles/${roleId}/permissions`);
    return response.data;
  },

  // Update permissions for a role
  updatePermissions: async (roleId, permissions) => {
    const response = await api.patch(`/roles/${roleId}/permissions`, {
      permissions,
    });
    return response.data;
  },

  // Export roles to CSV
  exportRoles: async (filters = {}) => {
    const response = await api.get("/roles/export", {
      params: filters,
      responseType: "blob",
    });
    return response.data;
  },

  // Get role statistics
  getStats: async () => {
    const response = await api.get("/roles/stats");
    return response.data;
  },

  // Get role audit logs
  getAuditLogs: async (roleId) => {
    const response = await api.get(`/roles/${roleId}/audit-logs`);
    return response.data;
  },

  // Get users assigned to a role
  getRoleUsers: async (roleId) => {
    const response = await api.get(`/roles/${roleId}/users`);
    return response.data;
  },

  // Assign users to a role
  assignUsers: async (roleId, userIds) => {
    const response = await api.post(`/roles/${roleId}/users`, {
      userIds,
    });
    return response.data;
  },

  // Remove users from a role
  removeUsers: async (roleId, userIds) => {
    const response = await api.delete(`/roles/${roleId}/users`, {
      data: { userIds },
    });
    return response.data;
  },
};

export default rolesAPI;
