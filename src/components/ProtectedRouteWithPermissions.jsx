import React from 'react';
import { useLocation } from 'react-router-dom';
import PermissionGuard from './PermissionGuard';

// Route-to-permission mapping
const getRoutePermission = (pathname) => {
  // Job Management routes
  if (pathname.startsWith('/job-inventory') || pathname.startsWith('/jobs') || 
      pathname.startsWith('/applications') || pathname.startsWith('/interviews') || 
      pathname.startsWith('/shortlists') || pathname.startsWith('/offers') || 
      pathname.startsWith('/memos')) {
    return { module: 'job_management', action: 'read' };
  }

  // Personnel Management routes
  if (pathname.startsWith('/personnel/employees') || pathname.startsWith('/personnel/attendance') || 
      pathname.startsWith('/personnel/leave') || pathname.startsWith('/personnel/payroll') || 
      pathname.startsWith('/personnel/performance') || pathname.startsWith('/personnel/retirement') || 
      pathname.startsWith('/personnel/transfers') || pathname.startsWith('/personnel/promotions')) {
    return { module: 'personnel_management', action: 'read' };
  }

  // Project Management routes
  if (pathname.startsWith('/personnel/projects') || pathname.startsWith('/personnel/tasks') || 
      pathname.startsWith('/personnel/kpi')) {
    return { module: 'project_management', action: 'read' };
  }

  // Training & Development routes
  if (pathname.startsWith('/personnel/training')) {
    return { module: 'training_development', action: 'read' };
  }

  // Disciplinary Management routes
  if (pathname.startsWith('/personnel/disciplinary')) {
    return { module: 'disciplinary_management', action: 'read' };
  }

  // HR Core routes
  if (pathname.startsWith('/hr-core')) {
    return { module: 'hr_core', action: 'read' };
  }

  // Admin Management routes
  if (pathname.startsWith('/admin/ministries') || pathname.startsWith('/admin/agencies') || 
      pathname.startsWith('/admin/departments') || pathname.startsWith('/users') || 
      pathname.startsWith('/roles') || pathname.startsWith('/settings')) {
    return { module: 'admin_management', action: 'read' };
  }

  // Dashboard - always allow for admin users
  if (pathname === '/dashboard') {
    return { module: 'job_management', action: 'read' }; // Use any module, dashboard is always accessible
  }

  // Default fallback
  return { module: 'job_management', action: 'read' };
};

const ProtectedRouteWithPermissions = ({ children }) => {
  const location = useLocation();
  const permission = getRoutePermission(location.pathname);

  return (
    <PermissionGuard module={permission.module} action={permission.action}>
      {children}
    </PermissionGuard>
  );
};

export default ProtectedRouteWithPermissions;
