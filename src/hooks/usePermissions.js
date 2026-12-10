import { useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useLocation } from 'react-router-dom';
import { fetchUserPermissions } from '../store/slices/authSlice';

export const usePermissions = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const { user, isAuthenticated, permissions, role, loading, error } = useSelector((state) => state.auth);
  const hasFetchedPermissions = useRef(false);

  useEffect(() => {
    // Only fetch permissions for admin users (system or hybrid roles)
    if (isAuthenticated && user && !loading && !hasFetchedPermissions.current) {
      const isAdminUser = user.role?.type === 'system' || user.role?.type === 'hybrid';
      
      if (isAdminUser && permissions.length === 0) {
        console.log('Fetching user permissions for admin user:', user.role?.name);
        hasFetchedPermissions.current = true;
        dispatch(fetchUserPermissions());
      } else if (!isAdminUser) {
        // For non-admin users, mark as fetched to prevent further attempts
        hasFetchedPermissions.current = true;
        console.log('User is not admin, skipping permissions fetch in usePermissions');
      }
    }
  }, [isAuthenticated, user, loading, dispatch]);

  // Reset the flag when user changes
  useEffect(() => {
    hasFetchedPermissions.current = false;
  }, [user?.id]);

  // Auto-refresh removed to prevent disruption to user workflow
  // Permissions are fetched once on login and can be manually refreshed if needed

  // Manual refresh function
  const refreshPermissions = () => {
    if (isAuthenticated && user) {
      console.log('Manually refreshing permissions...');
      hasFetchedPermissions.current = false; // Reset flag to allow refetch
      dispatch(fetchUserPermissions());
    }
  };

  // Helper functions for permission checking
  const hasPermission = (module, action) => {
    if (!permissions || permissions.length === 0) return false;
    
    return permissions.some(permission => 
      permission.module === module && permission.action === action
    );
  };

  const hasModulePermission = (module) => {
    if (!permissions || permissions.length === 0) return false;
    
    return permissions.some(permission => 
      permission.module === module
    );
  };

  const hasAnyPermission = (permissionList) => {
    if (!permissions || permissions.length === 0) return false;
    
    return permissionList.some(({ module, action }) => 
      hasPermission(module, action)
    );
  };

  const getModulePermissions = (module) => {
    if (!permissions || permissions.length === 0) return [];
    
    return permissions.filter(permission => 
      permission.module === module
    );
  };

  // Check if user has admin access (system or hybrid role)
  const isAdmin = () => {
    return role?.type === 'system' || role?.type === 'hybrid';
  };

  // Check if user has employee access
  const isEmployee = () => {
    return role?.type === 'employee' || role?.type === 'hybrid';
  };

  return {
    permissions,
    role,
    loading,
    error,
    hasPermission,
    hasModulePermission,
    hasAnyPermission,
    getModulePermissions,
    isAdmin,
    isEmployee,
    refreshPermissions,
    // Permission constants for easy reference
    PERMISSIONS: {
      // Job Management
      JOB_MANAGEMENT_VIEW: 'job_management',
      JOB_MANAGEMENT_ACTION: 'job_management',
      JOB_MANAGEMENT_EDIT: 'job_management',
      JOB_MANAGEMENT_DELETE: 'job_management',
      
      // Personnel Management
      PERSONNEL_MANAGEMENT_VIEW: 'personnel_management',
      PERSONNEL_MANAGEMENT_ACTION: 'personnel_management',
      PERSONNEL_MANAGEMENT_EDIT: 'personnel_management',
      PERSONNEL_MANAGEMENT_DELETE: 'personnel_management',
      
      // Project Management
      PROJECT_MANAGEMENT_VIEW: 'project_management',
      PROJECT_MANAGEMENT_ACTION: 'project_management',
      PROJECT_MANAGEMENT_EDIT: 'project_management',
      PROJECT_MANAGEMENT_DELETE: 'project_management',
      
      // Training Development
      TRAINING_DEVELOPMENT_VIEW: 'training_development',
      TRAINING_DEVELOPMENT_ACTION: 'training_development',
      TRAINING_DEVELOPMENT_EDIT: 'training_development',
      TRAINING_DEVELOPMENT_DELETE: 'training_development',
      
      // Disciplinary Management
      DISCIPLINARY_MANAGEMENT_VIEW: 'disciplinary_management',
      DISCIPLINARY_MANAGEMENT_ACTION: 'disciplinary_management',
      DISCIPLINARY_MANAGEMENT_EDIT: 'disciplinary_management',
      DISCIPLINARY_MANAGEMENT_DELETE: 'disciplinary_management',
      
      // HR Core
      HR_CORE_VIEW: 'hr_core',
      HR_CORE_ACTION: 'hr_core',
      HR_CORE_EDIT: 'hr_core',
      HR_CORE_DELETE: 'hr_core',
      
      // Admin Management
      ADMIN_MANAGEMENT_VIEW: 'admin_management',
      ADMIN_MANAGEMENT_ACTION: 'admin_management',
      ADMIN_MANAGEMENT_EDIT: 'admin_management',
      ADMIN_MANAGEMENT_DELETE: 'admin_management',
    },
    ACTIONS: {
      VIEW: 'read',
      ACTION: 'action',
      EDIT: 'update',
      DELETE: 'delete',
    }
  };
};

export default usePermissions;
