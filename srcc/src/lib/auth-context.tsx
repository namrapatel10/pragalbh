'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

interface AuthContextType {
  isAuthenticated: boolean;
  user: string | null;
  login: (u: string, p: string) => boolean;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  user: null,
  login: () => false,
  logout: () => {},
  loading: true,
});

const AUTH_KEY = 'pragalbh_admin_auth_v1';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [user, setUser] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(AUTH_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.authenticated && parsed.user) {
          setIsAuthenticated(true);
          setUser(parsed.user);
        }
      }
    } catch (e) {
      console.error('Failed reading auth state from localStorage', e);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = (u: string, p: string): boolean => {
    const trimmedUser = u.trim();
    const trimmedPass = p.trim();

    if (
      (trimmedUser.toLowerCase() === 'admin' || trimmedUser.toLowerCase() === 'admin@pragalbh.com') &&
      trimmedPass === 'Pragalbh'
    ) {
      setIsAuthenticated(true);
      setUser('admin');
      if (typeof window !== 'undefined') {
        localStorage.setItem(
          AUTH_KEY,
          JSON.stringify({ authenticated: true, user: 'admin', loginTime: new Date().toISOString() })
        );
      }
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsAuthenticated(false);
    setUser(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(AUTH_KEY);
    }
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
