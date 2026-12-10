import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { isAuthenticated, user, loading, authChecked } = useSelector((state) => state.auth);
  const { isFirstTime } = useAuth();
  const location = useLocation();

  // Debug logging
  console.log("ProtectedRoute Debug:", {
    requireAdmin,
    isAuthenticated,
    roleType: user?.role?.type,
    user: user,
    loading,
    authChecked,
    pathname: location.pathname
  });

  // Wait for auth check to complete
  if (loading || !authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    console.log("ProtectedRoute: Not authenticated, redirecting to login");
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireAdmin && !["system", "hybrid"].includes(user?.role?.type)) {
    // console.log("ProtectedRoute: Not admin, redirecting to unauthorized");
    return <Navigate to="/unauthorized" replace />;
  }

  // Allow access even for first-time users - the modal will handle password change
  // console.log("ProtectedRoute: Access granted");
  return children;
};

export default ProtectedRoute;
