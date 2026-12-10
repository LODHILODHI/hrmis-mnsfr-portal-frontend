import axios from "./axios";

export const getMinistries = () => {
  return axios.get("/ministries");
};

export const getMinistry = (id) => {
  return axios.get(`/ministries/${id}`);
};

export const createMinistry = (data) => {
  return axios.post("/ministries", data);
};

export const updateMinistry = (id, data) => {
  return axios.patch(`/ministries/${id}`, data);
};

export const deleteMinistry = (id) => {
  return axios.delete(`/ministries/${id}`);
};

export const getMinistryAgencies = (id) => {
  return axios.get(`/ministries/${id}/agencies`);
};

export const getMinistryDepartments = (id) => {
  return axios.get(`/ministries/${id}/departments`);
};
