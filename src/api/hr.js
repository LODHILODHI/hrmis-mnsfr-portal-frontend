import axios from './axios';

// HR Shifts API
export const hrShiftsAPI = {
  // Get all shifts with filtering and pagination
  getAllShifts: (params = {}) => {
    return axios.get('/api/hr/shifts', { params });
  },

  // Get shift by ID
  getShift: (id) => {
    return axios.get(`/api/hr/shifts/${id}`);
  },

  // Create new shift
  createShift: (data) => {
    return axios.post('/api/hr/shifts', data);
  },

  // Update shift
  updateShift: (id, data) => {
    return axios.put(`/api/hr/shifts/${id}`, data);
  },

  // Delete shift
  deleteShift: (id) => {
    return axios.delete(`/api/hr/shifts/${id}`);
  },

  // Get shift statistics
  getShiftStats: () => {
    return axios.get('/api/hr/shifts/stats/overview');
  },

  // Get shifts by department
  getShiftsByDepartment: (departmentId) => {
    return axios.get(`/api/hr/shifts/department/${departmentId}`);
  }
};

// HR Rosters API
export const hrRostersAPI = {
  // Get all rosters with filtering and pagination
  getAllRosters: (params = {}) => {
    return axios.get('/api/hr/rosters', { params });
  },

  // Get roster by ID
  getRoster: (id) => {
    return axios.get(`/api/hr/rosters/${id}`);
  },

  // Create new roster
  createRoster: (data) => {
    return axios.post('/api/hr/rosters', data);
  },

  // Update roster
  updateRoster: (id, data) => {
    return axios.put(`/api/hr/rosters/${id}`, data);
  },

  // Delete roster
  deleteRoster: (id) => {
    return axios.delete(`/api/hr/rosters/${id}`);
  },

  // Get roster assignments
  getRosterAssignments: (rosterId, params = {}) => {
    return axios.get(`/api/hr/rosters/${rosterId}/assignments`, { params });
  },

  // Create roster assignment
  createRosterAssignment: (rosterId, data) => {
    return axios.post(`/api/hr/rosters/${rosterId}/assignments`, data);
  },

  // Update roster assignment
  updateRosterAssignment: (rosterId, assignmentId, data) => {
    return axios.put(`/api/hr/rosters/${rosterId}/assignments/${assignmentId}`, data);
  },

  // Delete roster assignment
  deleteRosterAssignment: (rosterId, assignmentId) => {
    return axios.delete(`/api/hr/rosters/${rosterId}/assignments/${assignmentId}`);
  },

  // Get roster statistics
  getRosterStats: () => {
    return axios.get('/api/hr/rosters/stats/overview');
  }
};

// HR Attendance Records API
export const hrAttendanceAPI = {
  // Get all attendance records with filtering and pagination
  getAllAttendanceRecords: (params = {}) => {
    return axios.get('/api/hr/attendance', { params });
  },

  // Get attendance record by ID
  getAttendanceRecord: (id) => {
    return axios.get(`/api/hr/attendance/${id}`);
  },

  // Create new attendance record
  createAttendanceRecord: (data) => {
    return axios.post('/api/hr/attendance', data);
  },

  // Update attendance record
  updateAttendanceRecord: (id, data) => {
    return axios.put(`/api/hr/attendance/${id}`, data);
  },

  // Delete attendance record
  deleteAttendanceRecord: (id) => {
    return axios.delete(`/api/hr/attendance/${id}`);
  },

  // Get attendance statistics
  getAttendanceStats: () => {
    return axios.get('/api/hr/attendance/stats/overview');
  },

  // Get employee attendance summary
  getEmployeeAttendanceSummary: (employeeId, params = {}) => {
    return axios.get(`/api/hr/attendance/employee/${employeeId}/summary`, { params });
  }
};

// Employee Self-Service Attendance API (Enhanced)
export const employeeAttendanceAPI = {
  // Get my attendance records
  getMyAttendanceRecords: (params = {}) => {
    return axios.get('/employee-self/attendance', { params });
  },

  // Mark attendance (check-in, check-out, break-start, break-end)
  markAttendance: (data) => {
    return axios.post('/employee-self/attendance', data);
  },

  // Get my attendance summary
  getMyAttendanceSummary: (params = {}) => {
    return axios.get('/employee-self/attendance/summary', { params });
  },

  // Get my current shift
  getMyCurrentShift: () => {
    return axios.get('/employee-self/attendance/current-shift');
  },

  // Get my roster shifts configuration
  getMyRosterShifts: (rosterId) => {
    return axios.get(`/employee-self/rosters/${rosterId}/shifts`);
  },

  // Get my shift roster for a specific period
  getMyShiftRoster: (year, month) => {
    return axios.get(`/employee-self/shifts`, { 
      params: { year, month } 
    });
  }
};

export default {
  hrShiftsAPI,
  hrRostersAPI,
  hrAttendanceAPI,
  employeeAttendanceAPI
};
