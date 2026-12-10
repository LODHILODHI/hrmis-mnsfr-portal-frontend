import React from "react";
import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";

const ProtectedRoute = ({ roles, permissions, redirectTo = "/login" }) => {
  const { user, token } = useSelector((state) => state.auth);

  // Not logged in
  if (!token || !user) {
    return <Navigate to={redirectTo} replace />;
  }

  // Role-based protection
  if (roles && roles.length > 0 && !roles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // Permission-based protection (if implemented)
  if (
    permissions &&
    permissions.length > 0 &&
    (!user.permissions ||
      !permissions.every((perm) => user.permissions.includes(perm)))
  ) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
