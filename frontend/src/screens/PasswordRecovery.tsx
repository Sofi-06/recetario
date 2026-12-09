import { useEffect, useRef } from 'react';

import { Icon } from '../ui';
import './PasswordRecovery.css';

export function PasswordRecovery({
  email,
  onEmailChange,
  onBack,
}: {
  email: string;
  onEmailChange: (email: string) => void;
  onBack: () => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="login-content login-recovery">
      <button className="recovery-back" type="button" onClick={onBack}>
        <Icon name="atras" size={18} />
        Volver
      </button>

      <header className="login-heading">
        <span className="recovery-symbol" aria-hidden="true">
          <Icon name="candado" size={30} />
          <span>
            <Icon name="hoja" size={17} />
          </span>
        </span>
        <h1 id="login-title" ref={heading} tabIndex={-1}>
          Recupera tu contraseña
        </h1>
        <p className="login-sub">Usa el correo con el que creaste tu cuenta.</p>
      </header>

      <form
        className="login-form recovery-form"
        aria-describedby="recovery-availability"
        onSubmit={(event) => event.preventDefault()}
      >
        <label className="recovery-field-label" htmlFor="recovery-email">
          Correo de tu cuenta
        </label>
        <div className="field">
          <Icon name="correo" size={19} />
          <input
            id="recovery-email"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="Correo electrónico"
            value={email}
            onChange={(event) => onEmailChange(event.target.value)}
            required
          />
        </div>
        <button
          className="login-submit recovery-submit"
          type="submit"
          disabled
          aria-describedby="recovery-availability"
        >
          Enviar instrucciones
          <Icon name="adelante" size={18} />
        </button>
        <p className="recovery-availability" id="recovery-availability">
          <Icon name="reloj" size={19} />
          <span>
            <strong>Próximamente</strong>
            El envío de instrucciones por correo aún no está disponible.
          </span>
        </p>
      </form>

      <div className="login-links recovery-links">
        <span>¿Ya recuerdas tu contraseña?</span>{' '}
        <button type="button" onClick={onBack}>
          Inicia sesión
        </button>
      </div>
    </div>
  );
}
