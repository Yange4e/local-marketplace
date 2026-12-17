import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, getToken, setToken, setUnauthorizedHandler } from './api';
import { User } from './types';

export interface RegisterInput {
  firstName: string; lastName: string; phone: string; email: string; password: string; city: string; latitude: number | null; longitude: number | null;
}
interface AuthCtx {
  user: User | null; loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  updateProfile: (patch: Partial<Pick<User, 'firstName' | 'lastName' | 'phone' | 'city' | 'latitude' | 'longitude'>>) => Promise<void>;
  logout: () => void;
}
const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(!!getToken());

  const logout = useCallback(() => { setToken(null); setUser(null); }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    if (getToken()) api<{ user: User }>('/auth/me').then((r) => setUser(r.user)).catch(() => setToken(null)).finally(() => setLoading(false));
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  const login = useCallback(async (email: string, password: string) => {
    const r = await api<{ token: string; user: User }>('/auth/login', { method: 'POST', body: { email, password } });
    setToken(r.token); setUser(r.user);
  }, []);
  const register = useCallback(async (input: RegisterInput) => {
    const r = await api<{ token: string; user: User }>('/auth/register', { method: 'POST', body: input });
    setToken(r.token); setUser(r.user);
  }, []);
  const updateProfile = useCallback(async (patch: Parameters<AuthCtx['updateProfile']>[0]) => {
    const r = await api<{ user: User }>('/auth/me', { method: 'PATCH', body: patch });
    setUser(r.user);
  }, []);

  const value = useMemo(() => ({ user, loading, login, register, updateProfile, logout }), [user, loading, login, register, updateProfile, logout]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('AuthProvider missing');
  return c;
}
