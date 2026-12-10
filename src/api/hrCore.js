import axios from "./axios";

// ==================== LEAVE TYPES ====================
export const leaveTypesAPI = {
  getAll: (params) => axios.get("/hr-core/leave-types", { params }),
  getActive: () => axios.get("/hr-core/leave-types/active"),
  getById: (id) => axios.get(`/hr-core/leave-types/${id}`),
  create: (data) => axios.post("/hr-core/leave-types", data),
  update: (id, data) => axios.put(`/hr-core/leave-types/${id}`, data),
  delete: (id) => axios.delete(`/hr-core/leave-types/${id}`),
};

// ==================== CONTRACT TYPES ====================
export const contractTypesAPI = {
  getAll: (params) => axios.get("/hr-core/contract-types", { params }),
  getActive: () => axios.get("/hr-core/contract-types/active"),
  getById: (id) => axios.get(`/hr-core/contract-types/${id}`),
  create: (data) => axios.post("/hr-core/contract-types", data),
  update: (id, data) => axios.put(`/hr-core/contract-types/${id}`, data),
  delete: (id) => axios.delete(`/hr-core/contract-types/${id}`),
};

// ==================== GRADES ====================
export const gradesAPI = {
  getAll: (params) => axios.get("/hr-core/grades", { params }),
  getActive: () => axios.get("/hr-core/grades/active"),
  getById: (id) => axios.get(`/hr-core/grades/${id}`),
  create: (data) => axios.post("/hr-core/grades", data),
  update: (id, data) => axios.put(`/hr-core/grades/${id}`, data),
  delete: (id) => axios.delete(`/hr-core/grades/${id}`),
};

// ==================== PAY SCALES ====================
export const payScalesAPI = {
  getAll: (params) => axios.get("/hr-core/pay-scales", { params }),
  getActive: () => axios.get("/hr-core/pay-scales/active"),
  getById: (id) => axios.get(`/hr-core/pay-scales/${id}`),
  create: (data) => axios.post("/hr-core/pay-scales", data),
  update: (id, data) => axios.put(`/hr-core/pay-scales/${id}`, data),
  delete: (id) => axios.delete(`/hr-core/pay-scales/${id}`),
  getReport: (params) => axios.get("/hr-core/pay-scales/report", { params }),
};

// ==================== LOCATIONS ====================
export const locationsAPI = {
  getAll: (params) => axios.get("/hr-core/locations", { params }),
  getActive: () => axios.get("/hr-core/locations/active"),
  getById: (id) => axios.get(`/hr-core/locations/${id}`),
  create: (data) => axios.post("/hr-core/locations", data),
  update: (id, data) => axios.put(`/hr-core/locations/${id}`, data),
  delete: (id) => axios.delete(`/hr-core/locations/${id}`),
};

// ==================== ALLOWANCES ====================
export const allowancesAPI = {
  getAll: (params) => axios.get("/hr-core/allowances", { params }),
  getActive: () => axios.get("/hr-core/allowances/active"),
  getById: (id) => axios.get(`/hr-core/allowances/${id}`),
  create: (data) => axios.post("/hr-core/allowances", data),
  update: (id, data) => axios.put(`/hr-core/allowances/${id}`, data),
  delete: (id) => axios.delete(`/hr-core/allowances/${id}`),
};

// ==================== DEDUCTIONS ====================
export const deductionsAPI = {
  getAll: (params) => axios.get("/hr-core/deductions", { params }),
  getActive: () => axios.get("/hr-core/deductions/active"),
  getById: (id) => axios.get(`/hr-core/deductions/${id}`),
  create: (data) => axios.post("/hr-core/deductions", data),
  update: (id, data) => axios.put(`/hr-core/deductions/${id}`, data),
  delete: (id) => axios.delete(`/hr-core/deductions/${id}`),
};

// ==================== COUNTRIES ====================
export const countriesAPI = {
  getAll: (params) => axios.get("/hr-core/countries", { params }),
  getActive: () => axios.get("/hr-core/countries/active"),
  getById: (id) => axios.get(`/hr-core/countries/${id}`),
  create: (data) => axios.post("/hr-core/countries", data),
  update: (id, data) => axios.put(`/hr-core/countries/${id}`, data),
  delete: (id) => axios.delete(`/hr-core/countries/${id}`),
};

// ==================== RELIGIONS ====================
export const religionsAPI = {
  getAll: (params) => axios.get("/hr-core/religions", { params }),
  getActive: () => axios.get("/hr-core/religions/active"),
  getById: (id) => axios.get(`/hr-core/religions/${id}`),
  create: (data) => axios.post("/hr-core/religions", data),
  update: (id, data) => axios.put(`/hr-core/religions/${id}`, data),
  delete: (id) => axios.delete(`/hr-core/religions/${id}`),
};

// ==================== BLOOD GROUPS ====================
export const bloodGroupsAPI = {
  getAll: (params) => axios.get("/hr-core/blood-groups", { params }),
  getActive: () => axios.get("/hr-core/blood-groups/active"),
  getById: (id) => axios.get(`/hr-core/blood-groups/${id}`),
  create: (data) => axios.post("/hr-core/blood-groups", data),
  update: (id, data) => axios.put(`/hr-core/blood-groups/${id}`, data),
  delete: (id) => axios.delete(`/hr-core/blood-groups/${id}`),
};

// ==================== POLICIES ====================
export const policiesAPI = {
  getAll: (params) => axios.get("/hr-core/policies", { params }),
  getActive: () => axios.get("/hr-core/policies/active"),
  getById: (id) => axios.get(`/hr-core/policies/${id}`),
  create: (data) => axios.post("/hr-core/policies", data),
  update: (id, data) => axios.put(`/hr-core/policies/${id}`, data),
  delete: (id) => axios.delete(`/hr-core/policies/${id}`),
};

// ==================== SHIFTS ====================
export const shiftsAPI = {
  getAll: (params) => axios.get("/hr-core/shifts", { params }),
  getActive: () => axios.get("/hr-core/shifts", { params: { status: 'active' } }),
  getById: (id) => axios.get(`/hr-core/shifts/${id}`),
  create: (data) => axios.post("/hr-core/shifts", data),
  update: (id, data) => axios.put(`/hr-core/shifts/${id}`, data),
  delete: (id) => axios.delete(`/hr-core/shifts/${id}`),
  // Assignment methods
  getAssignments: (shiftId) => axios.get(`/hr-core/shifts/${shiftId}/assignments`),
  createAssignment: (shiftId, data) => axios.post(`/hr-core/shifts/${shiftId}/assignments`, data),
  removeAssignment: (shiftId, assignmentId) => axios.delete(`/hr-core/shifts/${shiftId}/assignments/${assignmentId}`),
  // Employee assignment methods
  getEmployeeAssignments: (employeeId, params) => axios.get(`/hr-core/employees/${employeeId}/shifts`, { params }),
};

// ==================== ROSTERS ====================
export const rostersAPI = {
  getAll: (params) => axios.get("/hr-core/rosters", { params }),
  getActive: () => axios.get("/hr-core/rosters", { params: { status: 'active' } }),
  getById: (id) => axios.get(`/hr-core/rosters/${id}`),
  create: (data) => axios.post("/hr-core/rosters", data),
  update: (id, data) => axios.put(`/hr-core/rosters/${id}`, data),
  delete: (id) => axios.delete(`/hr-core/rosters/${id}`),
  // Assignment methods
  getAssignments: (rosterId) => axios.get(`/hr-core/rosters/${rosterId}/assignments`),
  createAssignment: (rosterId, data) => axios.post(`/hr-core/rosters/${rosterId}/assignments`, data),
  removeAssignment: (rosterId, assignmentId) => axios.delete(`/hr-core/rosters/${rosterId}/assignments/${assignmentId}`),
  // Employee assignment methods
  getEmployeeAssignments: (employeeId, params) => axios.get(`/hr-core/employees/${employeeId}/rosters`, { params }),
};

// ==================== ATTENDANCE RECORDS ====================
export const attendanceRecordsAPI = {
  getAll: (params) => axios.get("/hr-core/attendance-records", { params }),
  getActive: () => axios.get("/hr-core/attendance-records", { params: { status: 'active' } }),
  getById: (id) => axios.get(`/hr-core/attendance-records/${id}`),
  create: (data) => axios.post("/hr-core/attendance-records", data),
  update: (id, data) => axios.put(`/hr-core/attendance-records/${id}`, data),
  delete: (id) => axios.delete(`/hr-core/attendance-records/${id}`),
};

// ==================== ANNOUNCEMENTS ====================
export const announcementsAPI = {
  getAll: (params) => axios.get("/hr-core/announcements", { params }),
  getActive: () => axios.get("/hr-core/announcements/active"),
  getById: (id) => axios.get(`/hr-core/announcements/${id}`),
  create: (data) => axios.post("/hr-core/announcements", data),
  update: (id, data) => axios.put(`/hr-core/announcements/${id}`, data),
  delete: (id) => axios.delete(`/hr-core/announcements/${id}`),
};

// Export all APIs
export const hrCoreAPI = {
  leaveTypes: leaveTypesAPI,
  contractTypes: contractTypesAPI,
  grades: gradesAPI,
  payScales: payScalesAPI,
  locations: locationsAPI,
  allowances: allowancesAPI,
  deductions: deductionsAPI,
  countries: countriesAPI,
  religions: religionsAPI,
  policies: policiesAPI,
  shifts: shiftsAPI,
  rosters: rostersAPI,
  attendanceRecords: attendanceRecordsAPI,
  announcements: announcementsAPI,
};
