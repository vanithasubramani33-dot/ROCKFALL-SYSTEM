// components/ProtectedRoute.jsx
// -----------------------------------------------------------------------
// Wraps routes that require authentication. Optionally restricts access
// to a specific role (e.g. "admin") for RBAC-protected pages like the
// Admin Control Panel.
// -----------------------------------------------------------------------

import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Loader from "./Loader";

const ProtectedRoute = ({ children, requireRole }) => {
  const { user, loading } = useAuth();

  if (loading) return <Loader fullScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (requireRole && user.role !== requireRole) return <Navigate to="/dashboard" replace />;

  return children;
};

export default ProtectedRoute;
