import React from 'react';
import PermissionGuard from './PermissionGuard';

const RouteWithPermission = ({ 
  module, 
  action = 'read', 
  children 
}) => {
  return (
    <PermissionGuard module={module} action={action}>
      {children}
    </PermissionGuard>
  );
};

export default RouteWithPermission;
