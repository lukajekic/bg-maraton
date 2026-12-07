import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest, authToken } from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    let active = true;
    if (!authToken.get()) {
      setLoading(false);
      return () => { active = false; };
    }

    apiRequest('/auth/me')
      .then((profile) => { if (active) setUser(profile); })
      .catch((error) => {
        if (error.status === 401 || error.status === 403) authToken.clear();
        if (active) {
          setUser(null);
          if (!error.status) setAuthError(error.message);
        }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const authenticate = useCallback(async (path, credentials) => {
    const result = await apiRequest(path, { method: 'POST', body: credentials });
    authToken.set(result.token);
    setUser(result.user);
    setAuthError('');
    return result.user;
  }, []);

  const login = useCallback((credentials) => authenticate('/auth/login', credentials), [authenticate]);
  const register = useCallback((details) => authenticate('/auth/register', details), [authenticate]);
  const logout = useCallback(() => {
    authToken.clear();
    setUser(null);
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    authError,
    login,
    register,
    logout,
    isAdmin: user?.role === 'admin'
  }), [user, loading, authError, login, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth mora biti korišćen unutar AuthProvider komponente.');
  return context;
}
