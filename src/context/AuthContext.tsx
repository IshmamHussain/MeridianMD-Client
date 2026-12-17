'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { apiFetch, getStoredToken, setStoredToken } from '@/lib/api';
import { authClient } from '@/lib/auth-client';
import type { AuthUser, UserRole } from '@/lib/types';

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  refreshSession: () => Promise<AuthUser | null>;
  loginWithEmail: (email: string, password: string) => Promise<AuthUser>;
  registerWithEmail: (payload: {
    name: string;
    email: string;
    password: string;
    role: 'user' | 'operator';
    image?: string;
    phone?: string;
  }) => Promise<AuthUser>;
  loginWithGoogle: (callbackPath?: string) => Promise<void>;
  logout: () => Promise<void>;
  toggleSavedDoctor: (doctorId: string) => Promise<void>;
  getDashboardPath: (role?: UserRole) => string;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function getDashboardPathForRole(role?: UserRole): string {
  if (role === 'admin') return '/dashboard/admin';
  if (role === 'operator') return '/dashboard/operator';
  return '/dashboard/patient';
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const exchangeSession = useCallback(async (sessionToken?: string): Promise<AuthUser | null> => {
    try {
      const data = await apiFetch<{ success: boolean; token: string; user: AuthUser }>(
        '/api/auth-token/exchange',
        {
          method: 'POST',
          auth: false,
          credentials: 'include',
          ...(sessionToken ? { body: JSON.stringify({ sessionToken }) } : {}),
        }
      );
      if (data?.token && data?.user) {
        setStoredToken(data.token);
        setUser(data.user);
        return data.user;
      }
      return null;
    } catch {
      return null;
    }
  }, []);

  const refreshSession = useCallback(async (): Promise<AuthUser | null> => {
    const existingToken = getStoredToken();
    if (existingToken) {
      try {
        const res = await apiFetch<{ success: boolean; user: AuthUser }>('/api/auth-token/me', {
          method: 'GET',
          auth: true,
        });
        if (res?.user) {
          setUser(res.user);
          return res.user;
        }
      } catch {
        setStoredToken(null);
      }
    }

    // Fallback to BetterAuth cookie session exchange (persists Google OAuth & reloads)
    const hydrated = await exchangeSession();
    if (!hydrated) {
      setUser(null);
      setStoredToken(null);
    }
    return hydrated;
  }, [exchangeSession]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await refreshSession();
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [refreshSession]);

  const loginWithEmail = async (email: string, password: string): Promise<AuthUser> => {
    const result = await authClient.signIn.email({
      email: email.trim().toLowerCase(),
      password,
    });
    if (result.error) {
      throw new Error(result.error.message || 'Invalid email or password.');
    }

    const sessionToken =
      (result.data as { token?: string } | null | undefined)?.token || undefined;
    const hydrated = await exchangeSession(sessionToken);
    if (!hydrated) {
      throw new Error('Signed in, but session token could not be issued. Please try again.');
    }
    return hydrated;
  };

  const registerWithEmail = async (payload: {
    name: string;
    email: string;
    password: string;
    role: 'user' | 'operator';
    image?: string;
    phone?: string;
  }): Promise<AuthUser> => {
    const signUpPayload = {
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
      image: payload.image?.trim() || undefined,
      role: payload.role,
      phone: payload.phone?.trim() || '',
    };

    const result = await authClient.signUp.email(signUpPayload as Parameters<typeof authClient.signUp.email>[0]);
    if (result.error) {
      throw new Error(result.error.message || 'Registration failed. Please verify your details.');
    }

    const sessionToken =
      (result.data as { token?: string } | null | undefined)?.token || undefined;
    const hydrated = await exchangeSession(sessionToken);
    if (!hydrated) {
      throw new Error('Account created! Please sign in to continue.');
    }
    return hydrated;
  };

  const loginWithGoogle = async (callbackPath = '/dashboard') => {
    const appUrl =
      typeof window !== 'undefined'
        ? window.location.origin
        : process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    await authClient.signIn.social({
      provider: 'google',
      callbackURL: `${appUrl}${callbackPath}`,
    });
  };

  const logout = async () => {
    try {
      await authClient.signOut();
    } catch {
      // ignore network error on signout
    }
    setStoredToken(null);
    setUser(null);
    toast.success('Signed out of MeridianMD safely.');
  };

  // Optimistic UI toggle for Saved Specialists wishlist with automatic error rollback
  const toggleSavedDoctor = async (doctorId: string) => {
    if (!user) {
      toast.info('Please sign in as a patient to bookmark specialists.');
      return;
    }

    const prevSaved = user.savedDoctors || [];
    const exists = prevSaved.includes(doctorId);
    const optimistic = exists ? prevSaved.filter((id) => id !== doctorId) : [...prevSaved, doctorId];

    setUser({ ...user, savedDoctors: optimistic });

    try {
      const res = await apiFetch<{ success: boolean; saved: boolean; savedDoctors: string[]; message: string }>(
        `/api/profile/saved-doctors/${doctorId}`,
        { method: 'POST' }
      );
      setUser((curr) => (curr ? { ...curr, savedDoctors: res.savedDoctors } : curr));
      toast.success(res.message);
    } catch (err) {
      setUser((curr) => (curr ? { ...curr, savedDoctors: prevSaved } : curr));
      toast.error(err instanceof Error ? err.message : 'Could not update saved specialists.');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        refreshSession,
        loginWithEmail,
        registerWithEmail,
        loginWithGoogle,
        logout,
        toggleSavedDoctor,
        getDashboardPath: getDashboardPathForRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
