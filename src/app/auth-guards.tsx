import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../lib/auth-context";
import { LoadingIndicator } from "../components/ui/loading-indicator";

export function RequireAuth() {
  const { session, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingIndicator />;
  }
  if (!session) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}

export function RedirectIfAuthenticated() {
  const { session, loading } = useAuth();

  if (loading) {
    return <LoadingIndicator />;
  }
  if (session) {
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
}
