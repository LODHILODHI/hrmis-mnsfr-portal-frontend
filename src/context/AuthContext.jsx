import React, { createContext, useContext, useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logoutUser } from "../store/slices/authSlice";
import PasswordChangeModal from "../components/modals/PasswordChangeModal";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  // Check if user is first-time and show password change modal
  useEffect(() => {
    if (user?.isFirstTime && isAuthenticated) {
      setShowPasswordModal(true);
    }
  }, [user?.isFirstTime, isAuthenticated]);

  const handlePasswordChanged = () => {
    setShowPasswordModal(false);
    // Update user state to reflect password change
    // This will be handled by the backend response
  };

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();
      // Navigate to login after successful logout
      navigate("/login");
    } catch (err) {
      console.error("Logout error:", err);
      // Force logout even if API call fails
      navigate("/login");
    }
  };

  const value = {
    user,
    isAuthenticated,
    isAdmin: user?.role?.type === "system" || user?.role?.type === "hybrid",
    isEmployee: user?.role?.type === "employee" || user?.role?.type === "hybrid",
    isFirstTime: user?.isFirstTime,
    logout: handleLogout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
      <PasswordChangeModal 
        isOpen={showPasswordModal} 
        onPasswordChanged={handlePasswordChanged}
      />
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
