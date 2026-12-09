import { useEffect, useId, useRef, useState } from 'react';

import { initials, useAuth } from './auth/AuthContext';
import { Icon } from './ui';
import './AccountMenu.css';

export function AccountMenu({ onOpenProfile }: { onOpenProfile: () => void }) {
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  const name = user?.name ?? 'Mi cuenta';

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: Event) => {
      if (event.target instanceof Node && !container.current?.contains(event.target)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      trigger.current?.focus();
    };
    const close = () => setOpen(false);
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    window.addEventListener('hashchange', close);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
      window.removeEventListener('hashchange', close);
    };
  }, [open]);

  const openProfile = () => {
    setOpen(false);
    onOpenProfile();
  };

  return (
    <div className="account-menu" ref={container}>
      <button className="avatar" onClick={openProfile} type="button" aria-label="Ir a mi perfil">
        {initials(name).slice(0, 1)}
      </button>
      <button
        ref={trigger}
        className="account-menu-toggle"
        type="button"
        aria-label="Opciones de cuenta"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((previous) => !previous)}
      >
        <Icon name="abajo" size={15} />
      </button>
      {open && (
        <div className="account-dropdown" id={id} role="group" aria-label="Opciones de cuenta">
          <div className="account-dropdown-identity">
            <strong>{name}</strong>
            <span>{user?.email}</span>
          </div>
          <button type="button" onClick={openProfile}>
            <Icon name="ajustes" size={18} />
            Mi perfil
          </button>
          <button
            className="account-dropdown-signout"
            type="button"
            onClick={() => {
              setOpen(false);
              signOut();
            }}
          >
            <Icon name="salir" size={18} />
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  );
}
