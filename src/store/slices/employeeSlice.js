import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { employeeSelfServiceAPI } from "../../api/employeeSelfService";

// Async thunks
export const fetchEmployeeProfile = createAsyncThunk(
  "employee/fetchProfile",
  async (_, { rejectWithValue }) => {
    try {
      const response = await employeeSelfServiceAPI.getMyProfile();
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch profile");
    }
  }
);

export const updateEmployeeProfile = createAsyncThunk(
  "employee/updateProfile",
  async (profileData, { rejectWithValue }) => {
    try {
      const response = await employeeSelfServiceAPI.updateMyProfile(profileData);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to update profile");
    }
  }
);

export const fetchEmployeeAttendance = createAsyncThunk(
  "employee/fetchAttendance",
  async (params, { rejectWithValue }) => {
    try {
      const response = await employeeSelfServiceAPI.getMyAttendance(params);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch attendance");
    }
  }
);

export const markAttendance = createAsyncThunk(
  "employee/markAttendance",
  async (attendanceData, { rejectWithValue }) => {
    try {
      const response = await employeeSelfServiceAPI.markAttendance(attendanceData);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to mark attendance");
    }
  }
);

export const fetchEmployeeLeaves = createAsyncThunk(
  "employee/fetchLeaves",
  async (params, { rejectWithValue }) => {
    try {
      const response = await employeeSelfServiceAPI.getMyLeaves(params);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch leaves");
    }
  }
);

export const fetchLeaveTypes = createAsyncThunk(
  "employee/fetchLeaveTypes",
  async (_, { rejectWithValue }) => {
    try {
      const response = await employeeSelfServiceAPI.getLeaveTypes();
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch leave types");
    }
  }
);

export const requestLeave = createAsyncThunk(
  "employee/requestLeave",
  async (leaveData, { rejectWithValue }) => {
    try {
      const response = await employeeSelfServiceAPI.requestLeave(leaveData);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to request leave");
    }
  }
);

export const fetchLeaveBalance = createAsyncThunk(
  "employee/fetchLeaveBalance",
  async (_, { rejectWithValue }) => {
    try {
      const response = await employeeSelfServiceAPI.getLeaveBalance();
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch leave balance");
    }
  }
);

export const fetchEmployeeShifts = createAsyncThunk(
  "employee/fetchShifts",
  async (params, { rejectWithValue }) => {
    try {
      const response = await employeeSelfServiceAPI.getMyShifts(params);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch shifts");
    }
  }
);

export const fetchEmployeePayslips = createAsyncThunk(
  "employee/fetchPayslips",
  async (params, { rejectWithValue }) => {
    try {
      const response = await employeeSelfServiceAPI.getMyPayslips(params);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch payslips");
    }
  }
);

export const fetchEmployeeTasks = createAsyncThunk(
  "employee/fetchTasks",
  async (params, { rejectWithValue }) => {
    try {
      const response = await employeeSelfServiceAPI.getMyTasks(params);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch tasks");
    }
  }
);

export const fetchEmployeeTrainings = createAsyncThunk(
  "employee/fetchTrainings",
  async (params, { rejectWithValue }) => {
    try {
      const response = await employeeSelfServiceAPI.getMyTrainings(params);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch trainings");
    }
  }
);

export const fetchEmployeePerformance = createAsyncThunk(
  "employee/fetchPerformance",
  async (params, { rejectWithValue }) => {
    try {
      const response = await employeeSelfServiceAPI.getMyPerformance(params);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch performance");
    }
  }
);

export const fetchDashboardData = createAsyncThunk(
  "employee/fetchDashboardData",
  async (_, { rejectWithValue }) => {
    try {
      const response = await employeeSelfServiceAPI.getDashboardData();
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch dashboard data");
    }
  }
);

export const changePassword = createAsyncThunk(
  "employee/changePassword",
  async (passwordData, { rejectWithValue }) => {
    try {
      const response = await employeeSelfServiceAPI.changePassword(passwordData);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to change password");
    }
  }
);

// Initial state
const initialState = {
  profile: null,
  attendance: {
    records: [],
    stats: null,
    loading: false,
    error: null,
  },
  leaves: {
    records: [],
    balance: null,
    types: [],
    loading: false,
    error: null,
  },
  shifts: {
    records: [],
    current: null,
    schedule: [],
    loading: false,
    error: null,
  },
  payslips: {
    records: [],
    loading: false,
    error: null,
  },
  tasks: {
    records: [],
    loading: false,
    error: null,
  },
  trainings: {
    records: [],
    loading: false,
    error: null,
  },
  performance: {
    data: null,
    goals: [],
    loading: false,
    error: null,
  },
  dashboard: {
    data: null,
    loading: false,
    error: null,
  },
  loading: false,
  error: null,
};

// Slice
const employeeSlice = createSlice({
  name: "employee",
  initialState,
  reducers: {
    clearEmployeeData: (state) => {
      state.profile = null;
      state.attendance.records = [];
      state.leaves.records = [];
      state.shifts.records = [];
      state.payslips.records = [];
      state.tasks.records = [];
      state.trainings.records = [];
      state.performance.data = null;
      state.dashboard.data = null;
    },
    clearError: (state) => {
      state.error = null;
    },
    updateAttendanceRecord: (state, action) => {
      const { id, updates } = action.payload;
      const recordIndex = state.attendance.records.findIndex(record => record.id === id);
      if (recordIndex !== -1) {
        state.attendance.records[recordIndex] = { ...state.attendance.records[recordIndex], ...updates };
      }
    },
    addLeaveRecord: (state, action) => {
      state.leaves.records.unshift(action.payload);
    },
    updateLeaveRecord: (state, action) => {
      const { id, updates } = action.payload;
      const recordIndex = state.leaves.records.findIndex(record => record.id === id);
      if (recordIndex !== -1) {
        state.leaves.records[recordIndex] = { ...state.leaves.records[recordIndex], ...updates };
      }
    },
    addTaskRecord: (state, action) => {
      state.tasks.records.unshift(action.payload);
    },
    updateTaskRecord: (state, action) => {
      const { id, updates } = action.payload;
      const recordIndex = state.tasks.records.findIndex(record => record.id === id);
      if (recordIndex !== -1) {
        state.tasks.records[recordIndex] = { ...state.tasks.records[recordIndex], ...updates };
      }
    },
  },
  extraReducers: (builder) => {
    // Profile
    builder
      .addCase(fetchEmployeeProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
             .addCase(fetchEmployeeProfile.fulfilled, (state, action) => {
         state.loading = false;
         state.profile = action.payload.data?.employee || action.payload;
       })
      .addCase(fetchEmployeeProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateEmployeeProfile.fulfilled, (state, action) => {
        state.profile = action.payload;
      });

    // Attendance
    builder
      .addCase(fetchEmployeeAttendance.pending, (state) => {
        state.attendance.loading = true;
        state.attendance.error = null;
      })
                   .addCase(fetchEmployeeAttendance.fulfilled, (state, action) => {
        state.attendance.loading = false;
        // Ensure we always have an array for records
        const records = action.payload.data?.attendances || 
                       action.payload.data?.records || 
                       action.payload.records || 
                       action.payload || [];
        state.attendance.records = Array.isArray(records) ? records : [];
      })
      .addCase(fetchEmployeeAttendance.rejected, (state, action) => {
        state.attendance.loading = false;
        state.attendance.error = action.payload;
      })
      .addCase(markAttendance.fulfilled, (state, action) => {
        // Add the new attendance record to the beginning of the list
        const newRecord = action.payload.data?.attendance || action.payload;
        if (newRecord) {
          // Check if record already exists for this date
          const existingIndex = state.attendance.records.findIndex(
            record => record.workDate === newRecord.workDate
          );
          
          if (existingIndex !== -1) {
            // Update existing record
            state.attendance.records[existingIndex] = {
              ...state.attendance.records[existingIndex],
              ...newRecord
            };
          } else {
            // Add new record
            state.attendance.records.unshift(newRecord);
          }
        }
      });

    // Leaves
    builder
      .addCase(fetchEmployeeLeaves.pending, (state) => {
        state.leaves.loading = true;
        state.leaves.error = null;
      })
             .addCase(fetchEmployeeLeaves.fulfilled, (state, action) => {
         state.leaves.loading = false;
         state.leaves.records = action.payload.data?.leaves || action.payload.records || action.payload;
       })
      .addCase(fetchEmployeeLeaves.rejected, (state, action) => {
        state.leaves.loading = false;
        state.leaves.error = action.payload;
      })
             .addCase(requestLeave.fulfilled, (state, action) => {
         state.leaves.records.unshift(action.payload);
       })
       .addCase(fetchLeaveTypes.pending, (state) => {
         state.leaves.loading = true;
         state.leaves.error = null;
       })
       .addCase(fetchLeaveTypes.fulfilled, (state, action) => {
         state.leaves.loading = false;
         state.leaves.types = action.payload.data?.leaveTypes || action.payload.leaveTypes || [];
       })
       .addCase(fetchLeaveTypes.rejected, (state, action) => {
         state.leaves.loading = false;
         state.leaves.error = action.payload;
       })
       .addCase(fetchLeaveBalance.pending, (state) => {
         state.leaves.loading = true;
         state.leaves.error = null;
       })
       .addCase(fetchLeaveBalance.fulfilled, (state, action) => {
         state.leaves.loading = false;
         state.leaves.balance = action.payload.data?.leaveBalance || action.payload.leaveBalance || action.payload;
       })
       .addCase(fetchLeaveBalance.rejected, (state, action) => {
         state.leaves.loading = false;
         state.leaves.error = action.payload;
       });

    // Shifts
    builder
      .addCase(fetchEmployeeShifts.pending, (state) => {
        state.shifts.loading = true;
        state.shifts.error = null;
      })
      .addCase(fetchEmployeeShifts.fulfilled, (state, action) => {
        state.shifts.loading = false;
        state.shifts.records = action.payload.records || action.payload;
      })
      .addCase(fetchEmployeeShifts.rejected, (state, action) => {
        state.shifts.loading = false;
        state.shifts.error = action.payload;
      });

    // Payslips
    builder
      .addCase(fetchEmployeePayslips.pending, (state) => {
        state.payslips.loading = true;
        state.payslips.error = null;
      })
             .addCase(fetchEmployeePayslips.fulfilled, (state, action) => {
         state.payslips.loading = false;
         state.payslips.records = action.payload.data?.payrolls || action.payload.records || action.payload;
       })
      .addCase(fetchEmployeePayslips.rejected, (state, action) => {
        state.payslips.loading = false;
        state.payslips.error = action.payload;
      });

    // Tasks
    builder
      .addCase(fetchEmployeeTasks.pending, (state) => {
        state.tasks.loading = true;
        state.tasks.error = null;
      })
      .addCase(fetchEmployeeTasks.fulfilled, (state, action) => {
        state.tasks.loading = false;
        state.tasks.records = action.payload.records || action.payload;
      })
      .addCase(fetchEmployeeTasks.rejected, (state, action) => {
        state.tasks.loading = false;
        state.tasks.error = action.payload;
      });

    // Trainings
    builder
      .addCase(fetchEmployeeTrainings.pending, (state) => {
        state.trainings.loading = true;
        state.trainings.error = null;
      })
      .addCase(fetchEmployeeTrainings.fulfilled, (state, action) => {
        state.trainings.loading = false;
        state.trainings.records = action.payload.records || action.payload;
      })
      .addCase(fetchEmployeeTrainings.rejected, (state, action) => {
        state.trainings.loading = false;
        state.trainings.error = action.payload;
      });

    // Performance
    builder
      .addCase(fetchEmployeePerformance.pending, (state) => {
        state.performance.loading = true;
        state.performance.error = null;
      })
      .addCase(fetchEmployeePerformance.fulfilled, (state, action) => {
        state.performance.loading = false;
        state.performance.data = action.payload;
      })
      .addCase(fetchEmployeePerformance.rejected, (state, action) => {
        state.performance.loading = false;
        state.performance.error = action.payload;
      });

    // Dashboard
    builder
      .addCase(fetchDashboardData.pending, (state) => {
        state.dashboard.loading = true;
        state.dashboard.error = null;
      })
             .addCase(fetchDashboardData.fulfilled, (state, action) => {
         state.dashboard.loading = false;
         state.dashboard.data = action.payload.data || action.payload;
       })
      .addCase(fetchDashboardData.rejected, (state, action) => {
        state.dashboard.loading = false;
        state.dashboard.error = action.payload;
      });
  },
});

export const {
  clearEmployeeData,
  clearError,
  updateAttendanceRecord,
  addLeaveRecord,
  updateLeaveRecord,
  addTaskRecord,
  updateTaskRecord,
} = employeeSlice.actions;

export default employeeSlice.reducer;
