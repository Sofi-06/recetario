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
        <div className="login-hero">
          <img className="hero-photo" src="/fotos/login-2.jpg" alt="" />
          <span className="hero-veil" />
          <div className="login-hero-content">
            <span className="brand-mark">
              <Icon name="hoja" size={22} />
            </span>
            <span className="login-hero-title">Recetario</span>
            <span className="login-hero-tag">Planifica. Cocina. Disfruta.</span>
          </div>
          <svg className="catedral" viewBox="0 0 320 120" fill="none" aria-hidden="true">
            <path d="M10 112h300" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M40 112V70h34v42M40 70l17-16 17 16" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M96 112V54h44v58M96 54l22-14 22 14" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M140 112V40h40v72M140 40l20-16 20 16" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M160 24V12M152 18h16" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M180 112V58h38v54M180 58l19-12 19 12" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M218 112V74h30v38M218 74l15-12 15 12" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M248 112V82h30v30M248 82l15-10 15 10" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
        </div>

        <div className="login-side">
          <h1>{modo === 'crear' ? 'Crea tu cuenta' : 'Inicia sesión'}</h1>
          <p className="login-sub">
            {modo === 'crear' ? 'Tu recetario, con tu propia semana' : 'Tu menú inteligente, siempre contigo'}
          </p>

          <button
            className="btn-provider google"
            type="button"
            onClick={() => onProviderNotice('Google entra cuando conectemos AWS. Por ahora usa tu correo.')}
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
