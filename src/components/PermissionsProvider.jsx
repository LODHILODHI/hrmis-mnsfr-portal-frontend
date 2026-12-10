import React, { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUserPermissions } from '../store/slices/authSlice';

const PermissionsProvider = ({ children }) => {
  const dispatch = useDispatch();
  const { user, isAuthenticated, permissions, loading } = useSelector((state) => state.auth);
  const hasFetchedPermissions = useRef(false);

  useEffect(() => {
    // Only fetch permissions for admin users (system or hybrid roles)
    if (isAuthenticated && user && !loading && !hasFetchedPermissions.current) {
      const isAdminUser = user.role?.type === 'system' || user.role?.type === 'hybrid';
      
      if (isAdminUser && permissions.length === 0) {
        console.log('Fetching permissions for admin user:', user.role?.name);
        hasFetchedPermissions.current = true;
        dispatch(fetchUserPermissions());
      } else if (!isAdminUser) {
        // For non-admin users, mark as fetched to prevent further attempts
        hasFetchedPermissions.current = true;
        console.log('User is not admin, skipping permissions fetch');
      }
    }
  }, [isAuthenticated, user, loading, dispatch]);

  // Reset the flag when user changes
  useEffect(() => {
    hasFetchedPermissions.current = false;
  }, [user?.id]);

  return <>{children}</>;
};

export default PermissionsProvider;
