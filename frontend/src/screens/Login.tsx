import { useState } from 'react';

import { useAuth } from '../auth/AuthContext';
import { Icon } from '../ui';

export function Login({ onProviderNotice }: { onProviderNotice: (mensaje: string) => void }) {
  const { signIn, signUp } = useAuth();
  const [modo, setModo] = useState<'entrar' | 'crear'>('entrar');
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);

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
    <div className="login-shell">
      <div className="login-card">
        <div className="login-art">
          <span className="login-circle" aria-hidden="true" />
          <span className="login-circle-soft" aria-hidden="true" />
          <div className="login-brand">
            <span className="login-leaf" aria-hidden="true">
              <Icon name="hoja" size={26} />
            </span>
            <span className="login-wordmark">Recetario</span>
            <span className="login-tag">Planifica. Cocina. Disfruta.</span>
          </div>
          <img className="login-dish" src="/fotos/arroz-con-pollo.jpg" alt="" />
          <img className="login-iglesia" src="/arte/iglesia.png" alt="" />
          <img className="login-flor" src="/arte/flor.png" alt="" />
        </div>

        <div className="login-side">
          <h1>{modo === 'crear' ? 'Crea tu cuenta' : 'Inicia sesión'}</h1>
          <p className="login-sub">
            {modo === 'crear' ? 'Tu recetario, con tu propia semana' : 'Tu menú inteligente, siempre contigo'}
          </p>

          <button
            className="btn-provider google"
            type="button"
            onClick={() => onProviderNotice('Google entra cuando conectemos el servidor. Por ahora usa tu correo.')}
          >
            <Icon name="google" size={16} />
            Continuar con Google
          </button>
          <button
            className="btn-provider aws"
            type="button"
            onClick={() => onProviderNotice('AWS entra cuando despleguemos. Por ahora usa tu correo.')}
          >
            <span className="aws-word" aria-hidden="true">
              aws
            </span>
            Continuar con AWS
          </button>

          <div className="login-divider">
            <span>o</span>
          </div>

          <form onSubmit={enviar} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {modo === 'crear' && (
              <label className="field">
                <Icon name="porciones" size={15} />
                <input
                  value={nombre}
                  onChange={(event) => setNombre(event.target.value)}
                  placeholder="Tu nombre"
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
                autoComplete={modo === 'crear' ? 'new-password' : 'current-password'}
                required
              />
            </label>

            {error && <p className="login-error">{error}</p>}

            <button
              className="login-forgot"
              type="button"
              onClick={() => onProviderNotice('Cuando conectemos el servidor te mandamos el enlace al correo.')}
            >
              ¿Olvidaste tu contraseña?
            </button>

            <button className="button primary block" type="submit" disabled={ocupado}>
              {ocupado ? 'Un momento…' : modo === 'crear' ? 'Crear cuenta' : 'Ingresar'}
            </button>
          </form>

          <div className="login-links">
            <button type="button" onClick={() => setModo((prev) => (prev === 'crear' ? 'entrar' : 'crear'))}>
              {modo === 'crear' ? '¿Ya tienes cuenta? Ingresa' : '¿No tienes cuenta? Regístrate'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
