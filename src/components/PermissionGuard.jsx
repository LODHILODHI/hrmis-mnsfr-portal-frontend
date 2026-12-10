import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import { usePermissions } from '../hooks/usePermissions';
import Unauthorized from '../pages/error/Unauthorized';

const PermissionGuard = ({ 
  module, 
  action = 'read', 
  children, 
  fallback = <Unauthorized /> 
}) => {
  const { hasPermission, isAdmin, loading } = usePermissions();
  const { isAuthenticated } = useSelector((state) => state.auth);

  // Show loading while permissions are being fetched
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // If not authenticated, redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // If not an admin user, show unauthorized
  if (!isAdmin()) {
    return fallback;
  }

  // Check if user has the required permission
  if (!hasPermission(module, action)) {
    return fallback;
  }

  // User has permission, render the protected content
  return <>{children}</>;
};

export default PermissionGuard;