import axios from "./axios";

export const getDepartments = (params = {}) => {
  return axios.get("/departments", { params });
};

export const getDepartment = (id) => {
  return axios.get(`/departments/${id}`);
};

export const createDepartment = (data) => {
  return axios.post("/departments", data);
};

export const updateDepartment = (id, data) => {
  return axios.patch(`/departments/${id}`, data);
};

export const deleteDepartment = (id) => {
  return axios.delete(`/departments/${id}`);
};

export const getDepartmentsByAgency = (agencyId) => {
  return axios.get(`/departments/agency/${agencyId}`);
};

export const getDepartmentsByMinistry = (ministryId) => {
  return axios.get(`/departments/ministry/${ministryId}`);
};

export const getDepartmentsForDropdown = () => {
  return axios.get("/departments", { params: { forDropdown: true } });
};

// Export as API object for consistency with other modules
export const departmentAPI = {
  getAllDepartments: getDepartments,
  getDepartment,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  getDepartmentsByAgency,
  getDepartmentsByMinistry,
  getDepartmentsForDropdown,
};
