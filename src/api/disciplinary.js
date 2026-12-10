import axios from './axios';

const disciplinaryAPI = {
  // Admin-side methods
  getAllCases: (params = {}) => {
    return axios.get('/disciplinary/cases', { params });
  },

  getDisciplinaryStats: () => {
    return axios.get('/disciplinary/stats');
  },

  getCase: (id) => {
    return axios.get(`/disciplinary/cases/${id}`);
  },

  createCase: (data) => {
    return axios.post('/disciplinary/cases', data);
  },

  updateCase: (id, data) => {
    return axios.put(`/disciplinary/cases/${id}`, data);
  },

  deleteCase: (id) => {
    return axios.delete(`/disciplinary/cases/${id}`);
  },

  updateCaseStatus: (id, data) => {
    return axios.put(`/disciplinary/cases/${id}/status`, data);
  },

  getCaseCategories: () => {
    return axios.get('/disciplinary/categories');
  },

  getSeverityLevels: () => {
    return axios.get('/disciplinary/severity-levels');
  },

  getCaseInvestigations: (caseId) => {
    return axios.get(`/disciplinary/cases/${caseId}/investigations`);
  },

  getCaseWitnesses: (caseId) => {
    return axios.get(`/disciplinary/cases/${caseId}/witnesses`);
  },

  addWitness: (caseId, data) => {
    return axios.post(`/disciplinary/cases/${caseId}/witnesses`, data);
  },

  updateWitness: (witnessId, data) => {
    return axios.put(`/disciplinary/witnesses/${witnessId}`, data);
  },

  deleteWitness: (witnessId) => {
    return axios.delete(`/disciplinary/witnesses/${witnessId}`);
  },

  makeDecision: (caseId, data) => {
    return axios.put(`/disciplinary/cases/${caseId}/decision`, data);
  },

  completeInvestigation: (investigationId, data) => {
    return axios.put(`/disciplinary/investigations/${investigationId}/complete`, data);
  },

  // Investigation methods
  createInvestigation: (caseId, data) => {
    return axios.post(`/disciplinary/cases/${caseId}/investigations`, data);
  },

  updateInvestigation: (caseId, investigationId, data) => {
    return axios.put(`/disciplinary/investigations/${investigationId}`, data);
  },

  deleteInvestigation: (caseId, investigationId) => {
    return axios.delete(`/disciplinary/investigations/${investigationId}`);
  },

  // Hearing methods
  updateHearing: (caseId, data) => {
    return axios.put(`/disciplinary/cases/${caseId}/hearing`, data);
  },

  scheduleHearing: (caseId, data) => {
    return axios.put(`/disciplinary/cases/${caseId}/hearing/schedule`, data);
  },

  // Decision methods
  updateDecision: (caseId, data) => {
    return axios.put(`/disciplinary/cases/${caseId}/decision`, data);
  },

  // Appeal methods
  updateAppeal: (caseId, data) => {
    return axios.put(`/disciplinary/cases/${caseId}/appeal`, data);
  },

  // Employee-side methods
  getMyDisciplinaryCases: (params = {}) => {
    return axios.get('/employee-self/disciplinary-cases', { params });
  },

  getMyDisciplinaryCase: (id) => {
    return axios.get(`/employee-self/disciplinary-cases/${id}`);
  },
};

export { disciplinaryAPI };
export default disciplinaryAPI;