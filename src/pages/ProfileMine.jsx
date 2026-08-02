import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProfileMine() {
  const { user, hasProfile } = useAuth();
  if (!hasProfile) return <Navigate to="/profile/create" replace />;
  return <Navigate to={`/profile/${user.profileId}`} replace />;
}
