import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user, hasProfile } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Every protected page requires a profile to exist first, except the
  // create-profile page itself (or we'd redirect it to itself in a loop).
  if (!hasProfile && location.pathname !== "/profile/create") {
    return <Navigate to="/profile/create" state={{ from: location }} replace />;
  }

  return children;
}
