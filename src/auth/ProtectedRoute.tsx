import {
  Navigate,
  useLocation,
} from "react-router";

import type { ReactNode } from "react";

import { useAuth } from "./AuthContext";
import type { UserRole } from "../types/auth";


interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}


export default function ProtectedRoute({
  children,
  allowedRoles,
}: ProtectedRouteProps) {

  const { user, loading } = useAuth();

  const location = useLocation();


  if (loading) {
    return (
      <div className="loading-screen">
        Loading application...
      </div>
    );
  }


  if (!user) {

    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }


  if (
    allowedRoles &&
    !allowedRoles.includes(user.role)
  ) {

    return (
      <Navigate
        to="/warehouse"
        replace
      />
    );
  }


  return <>{children}</>;
}