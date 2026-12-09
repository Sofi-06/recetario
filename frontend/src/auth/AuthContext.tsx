import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import { currentUser, signIn, signInDemo, signOut, signUp } from './local';
import type { LocalUser } from './local';

interface AuthState {
  user: LocalUser | null;
  ready: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  demo: () => void;
  signOut: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<LocalUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const session = currentUser();
    if (session) {
      setUser(session);
      setReady(true);
      return;
    }
    // Enlace de demostración: ?demo=1 entra sin cuenta para probar la app.
    if (new URLSearchParams(window.location.search).get('demo') === '1') {
      setUser(signInDemo());
    }
    setReady(true);
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      user,
      ready,
      signIn: async (email, password) => setUser(await signIn(email, password)),
      signUp: async (name, email, password) => setUser(await signUp(name, email, password)),
      demo: () => setUser(signInDemo()),
      signOut: () => {
        signOut();
        setUser(null);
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

/** Se usa para reiniciar el estado cuando cambia la cuenta. */
export function useResetOnUserChange(userId: string | null, reset: () => void) {
  const callback = useCallback(reset, [reset]);
  useEffect(() => {
    callback();
  }, [userId, callback]);
}
