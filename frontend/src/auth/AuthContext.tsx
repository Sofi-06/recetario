import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import type { PublicUser } from '@recetario/domain/api';

import { api } from '../api';

interface AuthState {
  user: PublicUser | null;
  ready: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  demo: () => Promise<void>;
  signOut: () => void;
  recover: (email: string) => Promise<{ message: string; devToken?: string }>;
  reset: (token: string, password: string) => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    const demo = new URLSearchParams(window.location.search).get('demo') === '1';

    api
      .me()
      .then(async (result) => {
        if (!alive) return;
        if (result.user) {
          setUser(result.user);
          return;
        }
        if (demo) {
          const demoUser = await api.demo();
          if (alive) setUser(demoUser.user);
        }
      })
      .catch(() => {
        // sin servidor: la pantalla de ingreso muestra el aviso al intentar entrar
      })
      .finally(() => {
        if (alive) setReady(true);
      });

    return () => {
      alive = false;
    };
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      user,
      ready,
      signIn: async (email, password) => {
        const result = await api.signIn(email, password);
        setUser(result.user);
      },
      signUp: async (name, email, password) => {
        const result = await api.signUp(name, email, password);
        setUser(result.user);
      },
      demo: async () => {
        const result = await api.demo();
        setUser(result.user);
      },
      signOut: () => {
        void api.signOut();
        setUser(null);
      },
      recover: (email) => api.recover(email),
      reset: async (token, password) => {
        await api.reset(token, password);
      },
    }),
    [user, ready],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth necesita estar dentro de AuthProvider');
  return auth;
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() ?? '').join('') || 'R';
}
