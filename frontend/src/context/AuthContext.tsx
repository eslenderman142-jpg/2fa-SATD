import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { showErrorToast, showSuccessToast } from '../components/ui/Toast';
import {
  apiFetch,
  clearStoredSession,
  getStoredToken,
  getStoredUserRaw,
  registerUnauthorizedHandler,
  setStoredSession,
} from '../lib/api';
import { AuthUser, LoginResponse } from '../types';

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function parseStoredUser(): AuthUser | null {
  const raw = getStoredUserRaw();
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const [token, setToken] = useState<string | null>(() => getStoredToken());
  const [user, setUser] = useState<AuthUser | null>(() => parseStoredUser());
  const [isInitializing, setIsInitializing] = useState<boolean>(() => Boolean(getStoredToken()));

  const handleSessionExpired = useCallback(() => {
    clearStoredSession();
    setToken(null);
    setUser(null);
    showErrorToast('Su sesión expiró. Inicie sesión nuevamente.');
    navigate('/login', { replace: true });
  }, [navigate]);

  useEffect(() => {
    registerUnauthorizedHandler(handleSessionExpired);
    return () => {
      registerUnauthorizedHandler(null);
    };
  }, [handleSessionExpired]);

  useEffect(() => {
    const existingToken = getStoredToken();
    if (!existingToken) {
      setIsInitializing(false);
      return;
    }

    let cancelled = false;
    apiFetch<AuthUser>('/auth/me', { suppressErrorToast: true })
      .then((meUser) => {
        if (!cancelled) {
          setUser(meUser);
          setStoredSession(existingToken, JSON.stringify(meUser));
        }
      })
      .catch(() => {
        if (!cancelled) {
          clearStoredSession();
          setToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsInitializing(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(
    async (username: string, password: string) => {
      const response = await apiFetch<LoginResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
        skipAuthRedirect: true,
        suppressErrorToast: true,
      });

      setStoredSession(response.token, JSON.stringify(response.usuario));
      setToken(response.token);
      setUser(response.usuario);
      showSuccessToast('Sesión iniciada.');
      navigate('/', { replace: true });
    },
    [navigate],
  );

  const logout = useCallback(async () => {
    try {
      if (getStoredToken()) {
        await apiFetch<{ message: string }>('/auth/logout', {
          method: 'POST',
          suppressErrorToast: true,
          skipAuthRedirect: true,
        });
      }
    } catch {
      // Cerrar sesión localmente incluso si el token expiró
    } finally {
      clearStoredSession();
      setToken(null);
      setUser(null);
      showSuccessToast('Sesión cerrada correctamente.');
      navigate('/login', { replace: true });
    }
  }, [navigate]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        isInitializing,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe utilizarse dentro de AuthProvider.');
  }
  return ctx;
}
