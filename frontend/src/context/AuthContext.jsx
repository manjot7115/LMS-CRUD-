import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi, getStoredToken, setStoredToken } from '../services/api';

const AuthContext = createContext(null);

function deriveRoleFromUser(user) {
  if (!user) return null;
  if (user.employeeId) return 'faculty';
  if (user.studentId) return 'student';
  return null;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [token, setToken] = useState(() => getStoredToken());
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()));

  const clearSession = useCallback(() => {
    setStoredToken(null);
    setToken(null);
    setUser(null);
    setRole(null);
  }, []);

  const loadCurrentUser = useCallback(async () => {
    const activeToken = getStoredToken();
    if (!activeToken) {
      clearSession();
      setLoading(false);
      return null;
    }

    try {
      const data = await authApi.me();
      const fetchedUser = data?.user || null;
      const derivedRole = deriveRoleFromUser(fetchedUser);
      if (!fetchedUser || !derivedRole) {
        clearSession();
        return null;
      }
      setUser(fetchedUser);
      setRole(derivedRole);
      setToken(activeToken);
      return { user: fetchedUser, role: derivedRole };
    } catch {
      clearSession();
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    loadCurrentUser();
  }, [loadCurrentUser]);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession();
      setLoading(false);
    };
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, [clearSession]);

  const login = async (id, password) => {
    const data = await authApi.login({ id: id.trim(), password });
    setStoredToken(data.token);
    setToken(data.token);

    try {
      const meData = await authApi.me();
      const fullUser = meData?.user || data.user;
      const verifiedRole = deriveRoleFromUser(fullUser) || data.role;
      setUser(fullUser);
      setRole(verifiedRole);
      return { user: fullUser, role: verifiedRole };
    } catch {
      setUser(data.user);
      setRole(data.role);
      return { user: data.user, role: data.role };
    }
  };

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const value = {
    user,
    role,
    token,
    loading,
    isAuthenticated: Boolean(token && user && role),
    login,
    logout,
    refreshUser: loadCurrentUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
