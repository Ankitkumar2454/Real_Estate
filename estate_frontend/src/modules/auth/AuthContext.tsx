import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

import { api } from '../../services/apiClient';

type Role = 'SUPER_ADMIN' | 'BUILDER_ADMIN' | 'PROJECT_MANAGER' | 'SITE_ENGINEER' | 'INVESTOR' | 'AUDITOR';

export type AuthUser = {
  id: string;
  email: string;
  full_name?: string | null;
  roles: Role[];
};

type AuthContextValue = {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, fullName: string, password: string) => Promise<void>;
  logout: () => void;
  hasRole: (...roles: Role[]) => boolean;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const STORAGE_KEY = 'estate_auth';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as { user: AuthUser; token: string };
      setUser(parsed.user);
      setToken(parsed.token);
      api.setToken(parsed.token);
    }
  }, []);

  const persist = (nextUser: AuthUser | null, nextToken: string | null) => {
    setUser(nextUser);
    setToken(nextToken);
    if (nextUser && nextToken) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ user: nextUser, token: nextToken }));
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  };

  const login = async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password });
    if (!res.data.success) throw new Error(res.data.message ?? 'Login failed');
    const { access_token, user: u } = res.data.data;
    const authUser: AuthUser = {
      id: u.id,
      email: u.email,
      full_name: u.full_name,
      roles: u.roles
    };
    api.setToken(access_token);
    persist(authUser, access_token);
  };

  const register = async (email: string, fullName: string, password: string) => {
    const res = await api.post('/auth/register', { email, full_name: fullName, password });
    if (!res.data.success) throw new Error(res.data.message ?? 'Registration failed');
  };

  const logout = () => {
    api.setToken(null);
    persist(null, null);
  };

  const hasRole = (...roles: Role[]) => {
    if (!user) return false;
    return user.roles.some((r) => roles.includes(r));
  };

  const value: AuthContextValue = {
    user,
    token,
    isAuthenticated: !!user && !!token,
    login,
    register,
    logout,
    hasRole
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

