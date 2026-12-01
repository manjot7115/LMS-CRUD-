import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../services/api';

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
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    localStorage.removeItem('lms_token');
    setUser(null);
    setRole(null);
  }, []);

  const loadCurrentUser = useCallback(async () => {
    localStorage.removeItem('lms_token');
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

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Clear client auth state even if the network request fails
    }
    clearSession();
  }, [clearSession]);

  const value = {
    user,
    role,
    loading,
    isAuthenticated: Boolean(user && role),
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
