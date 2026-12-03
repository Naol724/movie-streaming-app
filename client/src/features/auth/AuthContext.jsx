/**
 * AuthContext — real server-backed authentication.
 *
 * This runs alongside the existing AppContext (which manages UI state,
 * local watchlist, theme, etc.). AuthContext handles:
 *   - Current logged-in user (from /api/v1/auth/me)
 *   - Login / register / logout against the real backend
 *   - Automatic token refresh via the API client interceptor
 *
 * When MongoDB is connected and the backend is running, this context
 * replaces the localStorage fake-auth in AppContext.
 * While the backend is unavailable (e.g., during development without
 * the server running) it falls back gracefully so the app still works.
 */
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { authApi } from '../../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [loading, setLoading] = useState(true); // initial session check
  const [error,   setError]   = useState(null);

  // Check if the user is already authenticated (cookie present)
  const checkSession = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await authApi.me();
      setUser(data.data?.user || null);
    } catch {
      setUser(null); // 401 = not logged in, that's fine
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
    // Listen for auth expiry events dispatched by the API interceptor
    const handler = () => { setUser(null); };
    window.addEventListener('vyora:auth:expired', handler);
    return () => window.removeEventListener('vyora:auth:expired', handler);
  }, [checkSession]);

  const login = useCallback(async ({ email, password }) => {
    setError(null);
    const { data } = await authApi.login({ email, password });
    setUser(data.data?.user || null);
    return data.data?.user;
  }, []);

  const register = useCallback(async ({ name, email, password }) => {
    setError(null);
    const { data } = await authApi.register({ name, email, password });
    setUser(data.data?.user || null);
    return data.data?.user;
  }, []);

  const logout = useCallback(async () => {
    try { await authApi.logout(); } catch { /* ignore */ }
    setUser(null);
  }, []);

  const updateUser = useCallback((updates) => {
    setUser((prev) => prev ? { ...prev, ...updates } : prev);
  }, []);

  const value = {
    user,
    loading,
    error,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'ADMIN',
    login,
    register,
    logout,
    updateUser,
    checkSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
