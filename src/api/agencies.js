import axios from "./axios";

export const getAgencies = () => {
  return axios.get("/agencies");
};

export const getAgency = (id) => {
  return axios.get(`/agencies/${id}`);
};

export const createAgency = (data) => {
  return axios.post("/agencies", data);
};

export const updateAgency = (id, data) => {
  return axios.patch(`/agencies/${id}`, data);
};

export const deleteAgency = (id) => {
  return axios.delete(`/agencies/${id}`);
};

export const getAgencyDepartments = (id) => {
  return axios.get(`/agencies/${id}/departments`);
};

export const getAgenciesByMinistry = (ministryId) => {
  return axios.get(`/agencies/ministry/${ministryId}`);
};

// Export as API object for consistency with other modules
export const agencyAPI = {
  getAllAgencies: getAgencies,
  getAgency,
  createAgency,
  updateAgency,
  deleteAgency,
  getAgencyDepartments,
  getAgenciesByMinistry,
};
