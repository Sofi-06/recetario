import { useRef, useState } from 'react';

import { useAuth } from '../auth/AuthContext';
import { Brand, Icon } from '../ui';
import { PasswordRecovery } from './PasswordRecovery';
import './Login.css';

export function Login({ onProviderNotice }: { onProviderNotice: (mensaje: string) => void }) {
  const { signIn, signUp } = useAuth();
  const [modo, setModo] = useState<'entrar' | 'crear'>('entrar');
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [recuperar, setRecuperar] = useState(false);
  const forgotButton = useRef<HTMLButtonElement>(null);

  const enviar = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setOcupado(true);
    try {
      if (modo === 'crear') await signUp(nombre, correo, clave);
      else await signIn(correo, clave);
    } catch (problema) {
      setError(problema instanceof Error ? problema.message : 'Algo salió mal. Intenta otra vez.');
    } finally {
      setOcupado(false);
    }
  };

  return (
    <main className="login-shell">
      <div className="login-card">
        <div className="login-art">
          <img className="login-art-background" src="/arte/login-collage.webp" alt="" fetchPriority="high" />
          <div className="login-brand">
            <Brand white />
          </div>
          <img className="login-town" src="/arte/login-town.svg" alt="" />
        </div>

        <section className="login-side" aria-labelledby="login-title">
          {recuperar ? (
            <PasswordRecovery
              email={correo}
              onEmailChange={setCorreo}
              onBack={() => {
                setRecuperar(false);
                requestAnimationFrame(() => forgotButton.current?.focus({ preventScroll: true }));
              }}
            />
          ) : (
            <div className="login-content">
              <header className="login-heading">
                <h1 id="login-title">{modo === 'crear' ? 'Crea tu cuenta' : 'Inicia sesión'}</h1>
                <p className="login-sub">
                  {modo === 'crear'
                    ? 'Tu recetario, con tu propia semana'
                    : 'Tu menú inteligente, siempre contigo'}
                </p>
              </header>

              <div className="login-providers">
                <button
                  className="btn-provider google"
                  type="button"
                  onClick={() =>
                    onProviderNotice('Google entra cuando conectemos el servidor. Por ahora usa tu correo.')
                  }
                >
                  <svg className="login-google-mark" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="currentColor"
                      d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-2 3.02v2.51h3.24c1.9-1.75 2.98-4.33 2.98-7.36ZM12 22c2.7 0 4.96-.9 6.62-2.41l-3.24-2.51c-.9.6-2.04.97-3.38.97-2.6 0-4.8-1.76-5.59-4.12H3.07v2.59A10 10 0 0 0 12 22ZM6.41 13.93A6 6 0 0 1 6.1 12c0-.67.11-1.32.31-1.93V7.48H3.07A10 10 0 0 0 2 12c0 1.61.39 3.14 1.07 4.52l3.34-2.59ZM12 5.95c1.47 0 2.79.51 3.83 1.52l2.88-2.88A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.93 5.48l3.34 2.59C7.2 7.71 9.4 5.95 12 5.95Z"
                    />
                  </svg>
                  Continuar con Google
                </button>
                <button
                  className="btn-provider aws"
                  type="button"
                  onClick={() => onProviderNotice('AWS entra cuando despleguemos. Por ahora usa tu correo.')}
                >
                  <span className="aws-word" aria-hidden="true">
                    aws
                    <svg viewBox="0 0 30 10" fill="none">
                      <path
                        d="M2 2c7 5 17 6 25 0M23 1l5 1-2 4"
                        stroke="#c98d3f"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  Continuar con AWS
                </button>
              </div>

              <div className="login-divider" aria-hidden="true">
                <span>o</span>
              </div>

              <form className="login-form" onSubmit={enviar} aria-busy={ocupado}>
                <fieldset disabled={ocupado} className="login-fields">
                  {modo === 'crear' && (
                    <label className="field">
                      <Icon name="porciones" size={15} />
                      <input
                        value={nombre}
                        onChange={(event) => setNombre(event.target.value)}
                        placeholder="Tu nombre"
                        aria-label="Tu nombre"
                        name="name"
                        autoComplete="name"
                        required
                      />
                    </label>
                  )}
                  <label className="field">
                    <Icon name="correo" size={15} />
                    <input
                      type="email"
                      value={correo}
                      onChange={(event) => setCorreo(event.target.value)}
                      placeholder="Correo electrónico"
                      aria-label="Correo electrónico"
                      name="email"
                      autoComplete="email"
                      required
                    />
                  </label>
                  <label className="field">
                    <Icon name="candado" size={15} />
                    <input
                      type="password"
                      value={clave}
                      onChange={(event) => setClave(event.target.value)}
                      placeholder="Contraseña"
                      aria-label="Contraseña"
                      name="password"
                      autoComplete={modo === 'crear' ? 'new-password' : 'current-password'}
                      required
                    />
                  </label>
                </fieldset>

                {error && (
                  <p className="login-error" role="alert">
                    {error}
                  </p>
                )}

                {modo === 'entrar' && (
                  <button
                    ref={forgotButton}
                    className="login-forgot"
                    type="button"
                    disabled={ocupado}
                    onClick={() => {
                      setError(null);
                      setClave('');
                      setRecuperar(true);
                    }}
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                )}

                <button className="login-submit" type="submit" disabled={ocupado}>
                  {ocupado ? 'Un momento…' : modo === 'crear' ? 'Crear cuenta' : 'Ingresar'}
                </button>
              </form>

              <div className="login-links">
                <span>{modo === 'crear' ? '¿Ya tienes cuenta?' : '¿No tienes cuenta?'}</span>{' '}
                <button
                  type="button"
                  disabled={ocupado}
                  onClick={() => {
                    setModo((prev) => (prev === 'crear' ? 'entrar' : 'crear'));
                    setError(null);
                  }}
                >
                  {modo === 'crear' ? 'Ingresa' : 'Regístrate'}
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
