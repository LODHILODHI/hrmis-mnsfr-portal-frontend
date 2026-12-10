import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  setAuthTokens,
  clearAuthTokens,
  getAuthToken,
} from "../../utils/tokenManager";
import { authAPI, permissionsAPI } from "../../api";

export const checkAuthStatus = createAsyncThunk(
  "auth/checkAuthStatus",
  async (_, { rejectWithValue, getState }) => {
    const token = getAuthToken();

    if (!token) {
      return rejectWithValue("No token found");
    }

    try {
      // Get current state to check if we already have user info
      const state = getState();
      const currentUser = state.auth.user;
      
      // If we already have user info, use it instead of making an API call
      // This prevents unnecessary API calls for users who just logged in
      if (currentUser) {
        console.log("Using existing user data for auth check:", currentUser.role?.type);
        return currentUser;
      }

      console.log("Fetching user profile from API...");
      const response = await authAPI.getProfile();
      console.log("User profile fetched:", response);
      return response; // This should be the user object
    } catch (error) {
      console.error("Auth check failed:", error);
      console.error("Error details:", {
        status: error.response?.status,
        message: error.response?.data?.message,
        data: error.response?.data
      });
      
      // Only clear tokens if it's a 401 (unauthorized) or 403 (forbidden) error
      if (error.response?.status === 401 || error.response?.status === 403) {
        clearAuthTokens();
      }
      
      return rejectWithValue(
        error.response?.data?.message || "Auth check failed"
      );
    }
  }
);

export const logoutUser = createAsyncThunk(
  "auth/logoutUser",
  async (_, { dispatch }) => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      // Always clear tokens
      clearAuthTokens();
    }
  }
);

export const fetchUserPermissions = createAsyncThunk(
  "auth/fetchUserPermissions",
  async (_, { rejectWithValue, getState }) => {
    try {
      const state = getState();
      const user = state.auth.user;
      
      // Check if user is admin (system or hybrid role)
      const isAdminUser = user?.role?.type === 'system' || user?.role?.type === 'hybrid';
      
      if (!isAdminUser) {
        // For non-admin users, return empty permissions
        console.log('User is not admin, returning empty permissions');
        return { permissions: [], role: user?.role };
      }
      
      const response = await permissionsAPI.getUserPermissions();
      return response.data;
    } catch (error) {
      console.error("Error fetching user permissions:", error);
      
      // If it's a 403 error (access denied), it means the user is not admin
      if (error.response?.status === 403) {
        console.log('Access denied for permissions - user is not admin');
        return { permissions: [], role: null };
      }
      
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch permissions"
      );
    }
  }
);

const initialState = {
  user: null,
  token: getAuthToken(),
  isAuthenticated: false, // Start as false, will be set to true after successful login or auth check
  loading: false, // Start as false, will be set to true when needed
  error: null,
  requiresMFA: false,
  tempToken: null,
  authChecked: false, // Track if auth check has been completed
  permissions: [], // Store user permissions
  role: null, // Store user role information
  permissionUpdateNotification: null, // Notification for permission updates
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    loginStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    loginSuccess: (state, action) => {
      state.loading = false;

      if (action.payload.requiresMFA) {
        state.requiresMFA = true;
        state.tempToken = action.payload.tempToken;
        state.user = action.payload.user;
      } else {
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.requiresMFA = false;
        state.tempToken = null;
        state.authChecked = true; // Mark auth as checked after successful login
        setAuthTokens(action.payload.token, action.payload.refreshToken);
      }
    },
    refreshTokenSuccess: (state, action) => {
      state.token = action.payload.token;
      state.user = action.payload.user;
      setAuthTokens(action.payload.token, action.payload.refreshToken);
    },
    loginFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.authChecked = false;
      clearAuthTokens();
    },
    updateUser: (state, action) => {
      state.user = { ...state.user, ...action.payload };
    },
    authChecked: (state) => {
      state.authChecked = true;
    },
    setPermissions: (state, action) => {
      state.permissions = action.payload.permissions;
      state.role = action.payload.role;
    },
    clearPermissions: (state) => {
      state.permissions = [];
      state.role = null;
    },
    setPermissionUpdateNotification: (state, action) => {
      state.permissionUpdateNotification = action.payload;
    },
    clearPermissionUpdateNotification: (state) => {
      state.permissionUpdateNotification = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(checkAuthStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(checkAuthStatus.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload;
        state.authChecked = true;
      })
      .addCase(checkAuthStatus.rejected, (state, action) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.user = null;
        state.token = null;
        state.error = action.payload;
        state.authChecked = true;
        // Clear tokens if auth check failed
        clearAuthTokens();
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.requiresMFA = false;
        state.tempToken = null;
        state.error = null;
        state.authChecked = false;
        state.permissions = [];
        state.role = null;
      })
      .addCase(fetchUserPermissions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
        .addCase(fetchUserPermissions.fulfilled, (state, action) => {
          state.loading = false;
          state.permissions = action.payload.permissions;
          state.role = action.payload.role;
          // Show notification if permissions were updated (not initial load)
          if (state.permissions.length > 0) {
            state.permissionUpdateNotification = "Permissions updated successfully";
          }
        })
      .addCase(fetchUserPermissions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.permissions = [];
        state.role = null;
      });
  },
});

export const {
  loginStart,
  loginSuccess,
  loginFailure,
  logout,
  updateUser,
  refreshTokenSuccess,
  authChecked,
  setPermissions,
  clearPermissions,
  setPermissionUpdateNotification,
  clearPermissionUpdateNotification,
} = authSlice.actions;

export default authSlice.reducer;
