import { useState } from 'react';

import { useAuth } from './auth/AuthContext';
import { Icon } from './ui';

type Mode = 'entrar' | 'crear';

export function LoginPage() {
  const { signIn, signUp, demo } = useAuth();
  const [mode, setMode] = useState<Mode>('entrar');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (mode === 'crear') await signUp(name, email, password);
      else await signIn(email, password);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Algo salió mal. Intenta otra vez.');
    } finally {
      setBusy(false);
    }
  };

  const enterDemo = () => {
    setError(null);
    try {
      demo();
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Algo salió mal. Intenta otra vez.');
    }
  };

  return (
    <div className="auth-shell">
      <section className="auth-brand">
        <div className="brand">
          <span className="brand-mark">
            <Icon name="hoja" size={17} />
          </span>
          <span className="brand-name">Recetario</span>
        </div>
        <h1 className="auth-title">
          Come rico toda la semana
          <br />
          sin pasarte del presupuesto.
        </h1>
        <p className="auth-sub">
          Arma el menú, mira cuánto cuesta cada plato y sal al mercado con la lista exacta, descontando lo
          que ya tienes en la nevera.
        </p>
        <ul className="auth-points">
          <li>
            <strong>21 comidas</strong> con su costo, de lunes a domingo.
          </li>
          <li>
            <strong>Lista del mercado</strong> que suma igual que el menú, al peso.
          </li>
          <li>
            <strong>Tu nevera</strong> descuenta lo que ya tienes en casa.
          </li>
        </ul>
        <p className="auth-note">Precios de referencia en Tunja · 1 persona</p>
      </section>

      <section className="auth-card">
        <div className="auth-tabs">
          <button
            className={mode === 'entrar' ? 'on' : ''}
            onClick={() => {
              setMode('entrar');
              setError(null);
            }}
            type="button"
          >
            Entrar
          </button>
          <button
            className={mode === 'crear' ? 'on' : ''}
            onClick={() => {
              setMode('crear');
              setError(null);
            }}
            type="button"
          >
            Crear cuenta
          </button>
        </div>

        <form onSubmit={submit} className="auth-form">
          {mode === 'crear' && (
            <label>
              <span>Tu nombre</span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
                placeholder="Sofi Torres"
                required
              />
            </label>
          )}
          <label>
            <span>Correo</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              placeholder="tucorreo@ejemplo.com"
              required
            />
          </label>
          <label>
            <span>Contraseña</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete={mode === 'crear' ? 'new-password' : 'current-password'}
              placeholder="Mínimo 6 caracteres"
              required
            />
          </label>

          {error && <p className="auth-error">{error}</p>}

          <button className="button primary block" type="submit" disabled={busy}>
            {busy ? 'Un momento…' : mode === 'crear' ? 'Crear mi cuenta' : 'Entrar'}
          </button>
        </form>

        <div className="auth-divider">
          <span>o</span>
        </div>

        <button className="button ghost block" onClick={enterDemo} type="button" disabled={busy}>
          Entrar en modo demo
        </button>
        <p className="auth-fine">
          Las cuentas de esta versión se guardan en este navegador. Cuando conectemos el backend de AWS,
          entras con el mismo correo y tu semana queda en la nube.
        </p>
      </section>
    </div>
  );
}
