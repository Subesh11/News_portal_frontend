import { createContext, useContext, useState, useCallback } from "react";
import { jwtDecode } from "jwt-decode";

const AuthContext = createContext(null);

export const EMPTY_GUID = "00000000-0000-0000-0000-000000000000";

// ProfileId is a non-nullable Guid on the User entity, so "no profile yet"
// is the all-zeros GUID, not null/empty string. Exported so any code
// checking a profileId (not just AuthContext) uses the same definition.
export function hasRealProfileId(profileId) {
  return !!profileId && profileId !== EMPTY_GUID;
}

// profileId is a real claim baked into every JWT the API issues (see
// Log_InService.CreateToken) - both on normal login AND on profile creation,
// which re-issues a fresh token once the profile exists. So the token itself
// is always the single source of truth for "does this user have a profile
// right now" - no separate localStorage bookkeeping needed.
function decode(token) {
  try {
    const claims = jwtDecode(token);
    return {
      token,
      userId:
        claims["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"] ||
        claims["nameid"] ||
        "",
      name:
        claims["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"] ||
        claims["unique_name"] ||
        claims["name"] ||
        "",
      role:
        claims["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] ||
        claims["role"] ||
        "",
      profileId: claims["profileId"] || "",
    };
  } catch {
    return { token, userId: "", name: "", role: "", profileId: "" };
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem("token");
    return token ? decode(token) : null;
  });

  // Call this any time the API hands back a (re-issued) token - on login,
  // and after Profile/Create, whose response carries the new token in its
  // `message` field.
  const signIn = useCallback((token) => {
    localStorage.setItem("token", token);
    const decoded = decode(token);
    setUser(decoded);
    return decoded;
  }, []);

  const signOut = useCallback(() => {
    localStorage.removeItem("token");
    setUser(null);
  }, []);

  const hasProfile = hasRealProfileId(user?.profileId);

  return (
    <AuthContext.Provider value={{ user, signIn, signOut, hasProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
