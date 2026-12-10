import axios from "./axios";

const permissionsAPI = {
  getUserPermissions: async () => {
    const response = await axios.get("/users/me/permissions");
    return response.data;
  },

  getRolePermissions: async (roleId) => {
    const response = await axios.get(`/roles/${roleId}/permissions`);
    return response.data;
  },

  getAllPermissions: async () => {
    const response = await axios.get("/permissions");
    return response.data;
  },

  createPermission: async (permissionData) => {
    const response = await axios.post("/permissions", permissionData);
    return response.data;
  },

  updatePermission: async (id, permissionData) => {
    const response = await axios.patch(`/permissions/${id}`, permissionData);
    return response.data;
  },

  deletePermission: async (id) => {
    const response = await axios.delete(`/permissions/${id}`);
    return response.data;
  },

  assignRolePermissions: async (roleId, permissionIds) => {
    const response = await axios.post(`/roles/${roleId}/permissions`, {
      permissionIds
    });
    return response.data;
  },

  removeRolePermissions: async (roleId, permissionIds) => {
    const response = await axios.delete(`/roles/${roleId}/permissions`, {
      data: { permissionIds }
    });
    return response.data;
  }
};

export default permissionsAPI;
