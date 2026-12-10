import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { shiftsAPI, rostersAPI, attendanceRecordsAPI } from '../../api/hrCore';

// Async thunks for Shifts
export const fetchShifts = createAsyncThunk(
  'hr/fetchShifts',
  async (params, { rejectWithValue }) => {
    try {
      const response = await shiftsAPI.getAll(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch shifts');
    }
  }
);

export const fetchShift = createAsyncThunk(
  'hr/fetchShift',
  async (id, { rejectWithValue }) => {
    try {
      const response = await shiftsAPI.getById(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch shift');
    }
  }
);

export const createShift = createAsyncThunk(
  'hr/createShift',
  async (data, { rejectWithValue }) => {
    try {
      const response = await shiftsAPI.create(data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create shift');
    }
  }
);

export const updateShift = createAsyncThunk(
  'hr/updateShift',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await shiftsAPI.update(id, data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update shift');
    }
  }
);

export const deleteShift = createAsyncThunk(
  'hr/deleteShift',
  async (id, { rejectWithValue }) => {
    try {
      await shiftsAPI.delete(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete shift');
    }
  }
);

// Async thunks for Rosters
export const fetchRosters = createAsyncThunk(
  'hr/fetchRosters',
  async (params, { rejectWithValue }) => {
    try {
      const response = await rostersAPI.getAll(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch rosters');
    }
  }
);

export const fetchRoster = createAsyncThunk(
  'hr/fetchRoster',
  async (id, { rejectWithValue }) => {
    try {
      const response = await rostersAPI.getById(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch roster');
    }
  }
);

export const createRoster = createAsyncThunk(
  'hr/createRoster',
  async (data, { rejectWithValue }) => {
    try {
      const response = await rostersAPI.create(data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create roster');
    }
  }
);

export const updateRoster = createAsyncThunk(
  'hr/updateRoster',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await rostersAPI.update(id, data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update roster');
    }
  }
);

export const deleteRoster = createAsyncThunk(
  'hr/deleteRoster',
  async (id, { rejectWithValue }) => {
    try {
      await rostersAPI.delete(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete roster');
    }
  }
);

export const fetchRosterAssignments = createAsyncThunk(
  'hr/fetchRosterAssignments',
  async ({ rosterId, params }, { rejectWithValue }) => {
    try {
      const response = await rostersAPI.getAssignments(rosterId, params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch roster assignments');
    }
  }
);

export const createRosterAssignment = createAsyncThunk(
  'hr/createRosterAssignment',
  async ({ rosterId, data }, { rejectWithValue }) => {
    try {
      const response = await rostersAPI.createAssignment(rosterId, data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create roster assignment');
    }
  }
);

// Async thunks for Attendance Records
export const fetchAttendanceRecords = createAsyncThunk(
  'hr/fetchAttendanceRecords',
  async (params, { rejectWithValue }) => {
    try {
      const response = await attendanceRecordsAPI.getAll(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch attendance records');
    }
  }
);

export const fetchAttendanceRecord = createAsyncThunk(
  'hr/fetchAttendanceRecord',
  async (id, { rejectWithValue }) => {
    try {
      const response = await attendanceRecordsAPI.getById(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch attendance record');
    }
  }
);

export const createAttendanceRecord = createAsyncThunk(
  'hr/createAttendanceRecord',
  async (data, { rejectWithValue }) => {
    try {
      const response = await attendanceRecordsAPI.create(data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create attendance record');
    }
  }
);

export const updateAttendanceRecord = createAsyncThunk(
  'hr/updateAttendanceRecord',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await attendanceRecordsAPI.update(id, data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update attendance record');
    }
  }
);

export const deleteAttendanceRecord = createAsyncThunk(
  'hr/deleteAttendanceRecord',
  async (id, { rejectWithValue }) => {
    try {
      await attendanceRecordsAPI.delete(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete attendance record');
    }
  }
);

const initialState = {
  shifts: {
    data: [],
    loading: false,
    error: null,
    currentShift: null,
    stats: null
  },
  rosters: {
    data: [],
    loading: false,
    error: null,
    currentRoster: null,
    assignments: [],
    assignmentsLoading: false,
    assignmentsError: null
  },
  attendance: {
    data: [],
    loading: false,
    error: null,
    currentRecord: null,
    stats: null
  }
};

const hrSlice = createSlice({
  name: 'hr',
  initialState,
  reducers: {
    clearShiftError: (state) => {
      state.shifts.error = null;
    },
    clearRosterError: (state) => {
      state.rosters.error = null;
    },
    clearAttendanceError: (state) => {
      state.attendance.error = null;
    },
    clearAllErrors: (state) => {
      state.shifts.error = null;
      state.rosters.error = null;
      state.attendance.error = null;
    }
  },
  extraReducers: (builder) => {
    // Shifts
    builder
      .addCase(fetchShifts.pending, (state) => {
        state.shifts.loading = true;
        state.shifts.error = null;
      })
      .addCase(fetchShifts.fulfilled, (state, action) => {
        state.shifts.loading = false;
        state.shifts.data = action.payload.data?.shifts || action.payload.data || action.payload;
      })
      .addCase(fetchShifts.rejected, (state, action) => {
        state.shifts.loading = false;
        state.shifts.error = action.payload;
      })
      .addCase(fetchShift.pending, (state) => {
        state.shifts.loading = true;
        state.shifts.error = null;
      })
      .addCase(fetchShift.fulfilled, (state, action) => {
        state.shifts.loading = false;
        state.shifts.currentShift = action.payload.data?.shifts || action.payload;
      })
      .addCase(fetchShift.rejected, (state, action) => {
        state.shifts.loading = false;
        state.shifts.error = action.payload;
      })
      .addCase(createShift.fulfilled, (state, action) => {
        state.shifts.data.push(action.payload);
      })
      .addCase(updateShift.fulfilled, (state, action) => {
        const index = state.shifts.data.findIndex(shift => shift.id === action.payload.id);
        if (index !== -1) {
          state.shifts.data[index] = action.payload;
        }
        if (state.shifts.currentShift?.id === action.payload.id) {
          state.shifts.currentShift = action.payload;
        }
      })
      .addCase(deleteShift.fulfilled, (state, action) => {
        state.shifts.data = state.shifts.data.filter(shift => shift.id !== action.payload);
        if (state.shifts.currentShift?.id === action.payload) {
          state.shifts.currentShift = null;
        }
      });

    // Rosters
    builder
      .addCase(fetchRosters.pending, (state) => {
        state.rosters.loading = true;
        state.rosters.error = null;
      })
      .addCase(fetchRosters.fulfilled, (state, action) => {
        state.rosters.loading = false;
        // Handle nested response structure for list of rosters
        // action.payload.data.rosters should contain the array of rosters
        state.rosters.data = action.payload.data?.rosters || action.payload.data || action.payload;
      })
      .addCase(fetchRosters.rejected, (state, action) => {
        state.rosters.loading = false;
        state.rosters.error = action.payload;
      })
      .addCase(fetchRoster.pending, (state) => {
        state.rosters.loading = true;
        state.rosters.error = null;
      })
      .addCase(fetchRoster.fulfilled, (state, action) => {
        state.rosters.loading = false;
        // Handle nested response structure: { status: "success", data: { rosters: {...} } }
        // action.payload is response.data, so we need action.payload.data.rosters
        state.rosters.currentRoster = action.payload.data?.rosters || action.payload;
      })
      .addCase(fetchRoster.rejected, (state, action) => {
        state.rosters.loading = false;
        state.rosters.error = action.payload;
      })
      .addCase(createRoster.fulfilled, (state, action) => {
        state.rosters.data.push(action.payload);
      })
      .addCase(updateRoster.fulfilled, (state, action) => {
        const index = state.rosters.data.findIndex(roster => roster.id === action.payload.id);
        if (index !== -1) {
          state.rosters.data[index] = action.payload;
        }
        if (state.rosters.currentRoster?.id === action.payload.id) {
          state.rosters.currentRoster = action.payload;
        }
      })
      .addCase(deleteRoster.fulfilled, (state, action) => {
        state.rosters.data = state.rosters.data.filter(roster => roster.id !== action.payload);
        if (state.rosters.currentRoster?.id === action.payload) {
          state.rosters.currentRoster = null;
        }
      })
      .addCase(fetchRosterAssignments.pending, (state) => {
        state.rosters.assignmentsLoading = true;
        state.rosters.assignmentsError = null;
      })
      .addCase(fetchRosterAssignments.fulfilled, (state, action) => {
        state.rosters.assignmentsLoading = false;
        state.rosters.assignments = action.payload.data || action.payload;
      })
      .addCase(fetchRosterAssignments.rejected, (state, action) => {
        state.rosters.assignmentsLoading = false;
        state.rosters.assignmentsError = action.payload;
      })
      .addCase(createRosterAssignment.fulfilled, (state, action) => {
        state.rosters.assignments.push(action.payload);
      });

    // Attendance Records
    builder
      .addCase(fetchAttendanceRecords.pending, (state) => {
        state.attendance.loading = true;
        state.attendance.error = null;
      })
      .addCase(fetchAttendanceRecords.fulfilled, (state, action) => {
        state.attendance.loading = false;
        state.attendance.data = action.payload.data?.attendanceRecords || action.payload.data || action.payload;
      })
      .addCase(fetchAttendanceRecords.rejected, (state, action) => {
        state.attendance.loading = false;
        state.attendance.error = action.payload;
      })
      .addCase(fetchAttendanceRecord.pending, (state) => {
        state.attendance.loading = true;
        state.attendance.error = null;
      })
      .addCase(fetchAttendanceRecord.fulfilled, (state, action) => {
        state.attendance.loading = false;
        state.attendance.currentRecord = action.payload.data?.attendanceRecord || action.payload;
      })
      .addCase(fetchAttendanceRecord.rejected, (state, action) => {
        state.attendance.loading = false;
        state.attendance.error = action.payload;
      })
      .addCase(createAttendanceRecord.fulfilled, (state, action) => {
        state.attendance.data.push(action.payload);
      })
      .addCase(updateAttendanceRecord.fulfilled, (state, action) => {
        const index = state.attendance.data.findIndex(record => record.id === action.payload.id);
        if (index !== -1) {
          state.attendance.data[index] = action.payload;
        }
        if (state.attendance.currentRecord?.id === action.payload.id) {
          state.attendance.currentRecord = action.payload;
        }
      })
      .addCase(deleteAttendanceRecord.fulfilled, (state, action) => {
        state.attendance.data = state.attendance.data.filter(record => record.id !== action.payload);
        if (state.attendance.currentRecord?.id === action.payload) {
          state.attendance.currentRecord = null;
        }
      });
  }
});

export const { clearShiftError, clearRosterError, clearAttendanceError, clearAllErrors } = hrSlice.actions;
export default hrSlice.reducer;
