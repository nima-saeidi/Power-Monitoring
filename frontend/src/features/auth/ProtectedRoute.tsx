import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { ProtectedRouteProps } from "../../core/types/protected";
import { useAuthStore } from "@/zustand/store/authStore";

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, roles }) => {
  const token = useAuthStore((state) => state.accessToken);
  const selectedRole = useAuthStore((state) => state.user?.role)

  const location = useLocation();

  const isAuthenticated = !!token;

  if (!isAuthenticated) {
    return <Navigate to="/signin" state={{ from: location }} replace />;
  }

  if (
    roles &&
    roles.length > 0 &&
    (!selectedRole || !roles.includes(selectedRole))
  ) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
