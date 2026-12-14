import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { isLocalBackendMode, supabase } from '../lib/supabaseClient';
import { apiClient, getLocalAdminToken, setLocalAdminToken } from '../services/apiClient';
import type { AdminUser } from '../types';

interface AdminAuthContextValue {
  admin: AdminUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AdminUser>;
  logout: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  const verifySession = useCallback(async () => {
    try {
      if (isLocalBackendMode) {
        if (!getLocalAdminToken()) {
          setAdmin(null);
          return;
        }
      } else if (supabase) {
        const { data } = await supabase.auth.getSession();
        if (!data.session) {
          setAdmin(null);
          return;
        }
      }
      const res = await apiClient.adminAction<{ admin: AdminUser }>('get_dashboard');
      setAdmin(res.admin);
    } catch {
      setLocalAdminToken(null);
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void verifySession();
  }, [verifySession]);

  const login = useCallback(async (email: string, password: string) => {
    const loggedIn = await apiClient.adminLogin(email, password);
    setAdmin(loggedIn);
    return loggedIn;
  }, []);

  const logout = useCallback(async () => {
    await apiClient.adminLogout();
    setAdmin(null);
  }, []);

  return (
    <AdminAuthContext.Provider value={{ admin, loading, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used within AdminAuthProvider');
  return ctx;
}
