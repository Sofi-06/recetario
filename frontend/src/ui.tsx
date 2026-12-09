import { useEffect } from 'react';
import type { CSSProperties, ReactNode } from 'react';

type IconName =
  | 'calendario'
  | 'canasta'
  | 'billetera'
  | 'guardado'
  | 'perfil'
  | 'cambiar'
  | 'compartir'
  | 'check'
  | 'bombillo'
  | 'atras'
  | 'adelante'
  | 'hoja'
  | 'cerrar'
  | 'nevera';

const PATHS: Record<IconName, ReactNode> = {
  calendario: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
      <path d="M8 3v4M16 3v4M3.5 10h17" />
    </>
  ),
  canasta: (
    <>
      <path d="M4 9h16l-1.6 10.2a2 2 0 0 1-2 1.8H7.6a2 2 0 0 1-2-1.8L4 9Z" />
      <path d="M9 9V6.5a3 3 0 0 1 6 0V9" />
    </>
  ),
  billetera: (
    <>
      <rect x="3.5" y="6" width="17" height="13" rx="3" />
      <path d="M3.5 10h17M16 14.5h1.5" />
    </>
  ),
  guardado: (
    <>
      <path d="M6.5 3.5h11v17l-5.5-4-5.5 4v-17Z" />
    </>
  ),
  perfil: (
    <>
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6" />
    </>
  ),
  cambiar: (
    <>
      <path d="M4 8h13l-3-3M20 16H7l3 3" />
    </>
  ),
  compartir: (
    <>
      <path d="M12 4v11M8.5 7.5 12 4l3.5 3.5" />
      <path d="M5 14v4.5a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5V14" />
    </>
  ),
  check: <path d="M5 12.5 10 17.5 19 7" />,
  bombillo: (
    <>
      <path d="M9 17h6M10 20h4" />
      <path d="M12 3.5a5.5 5.5 0 0 0-3.2 9.9V17h6.4v-3.6A5.5 5.5 0 0 0 12 3.5Z" />
    </>
  ),
  atras: <path d="M14.5 6 8.5 12l6 6" />,
  adelante: <path d="M9.5 6l6 6-6 6" />,
  hoja: (
    <>
      <path d="M12 4c4.5 0 8 3.5 8 8s-3.5 8-8 8-8-3.5-8-8 3.5-8 8-8Z" />
      <path d="M12 8c2.2 0 4 1.8 4 4s-1.8 4-4 4-4-1.8-4-4 1.8-4 4-4Z" />
    </>
  ),
  cerrar: <path d="M6 6l12 12M18 6 6 18" />,
  nevera: (
    <>
      <rect x="6" y="3.5" width="12" height="17" rx="3" />
      <path d="M6 10h12M9.5 6.5v2M9.5 12.5v2" />
    </>
  ),
};

export function Icon({ name, size = 18, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[name]}
    </svg>
  );
}

const ART: Record<string, { bg: string; fg: string; kind: 'egg' | 'bowl' | 'fish' | 'bread' | 'corn' | 'plate' }> = {
  huevos: { bg: '#FAEACB', fg: '#D9961B', kind: 'egg' },
  arroz: { bg: '#F3EACF', fg: '#B08A1E', kind: 'bowl' },
  sopa: { bg: '#F6E1CC', fg: '#BC6A2C', kind: 'bowl' },
  arepa: { bg: '#F8E9C8', fg: '#C68A22', kind: 'plate' },
  pollo: { bg: '#F5DFD0', fg: '#A6543A', kind: 'plate' },
  atun: { bg: '#DDEAEF', fg: '#4C7F94', kind: 'fish' },
  pasta: { bg: '#FAEBC4', fg: '#C3961F', kind: 'bowl' },
  pan: { bg: '#F4E3CD', fg: '#A5763F', kind: 'bread' },
  avena: { bg: '#F1E8D3', fg: '#A88A4C', kind: 'bowl' },
  frijoles: { bg: '#ECE0D4', fg: '#78462F', kind: 'bowl' },
  mazorca: { bg: '#FAEEC1', fg: '#C4A11A', kind: 'corn' },
  tortilla: { bg: '#F8E9C8', fg: '#C68A22', kind: 'plate' },
  lentejas: { bg: '#EEE4D2', fg: '#8D6029', kind: 'bowl' },
  platano: { bg: '#F9EDC8', fg: '#C2921F', kind: 'plate' },
  verduras: { bg: '#EAF0E1', fg: '#6B8752', kind: 'leaf' as never },
};

/** Ficha del plato: ilustración cálida; reemplazable por foto real. */
export function DishTile({ icon, size = 44 }: { icon: string; size?: number }) {
  const art = ART[icon] ?? ART.arroz;
  const style: CSSProperties = { width: size, height: size, background: art.bg, borderRadius: size * 0.26 };
  return (
    <div className="dish-tile" style={style} aria-hidden="true">
      <svg viewBox="0 0 32 32" width={size * 0.66} height={size * 0.66}>
        {art.kind === 'egg' && (
          <>
            <ellipse cx="16" cy="17" rx="10" ry="8" fill="#FFFDF6" />
            <circle cx="16" cy="16.5" r="4" fill={art.fg} />
          </>
        )}
        {art.kind === 'bowl' && (
          <>
            <path d="M5 15h22c0 6-4.9 10-11 10S5 21 5 15Z" fill="#FFFDF6" />
            <path d="M7.5 15c1.6-2.6 4.6-4 8.5-4s6.9 1.4 8.5 4H7.5Z" fill={art.fg} opacity="0.85" />
            <circle cx="13" cy="13" r="1.1" fill="#FFFDF6" />
            <circle cx="18" cy="12.5" r="1" fill="#FFFDF6" />
          </>
        )}
        {art.kind === 'fish' && (
          <>
            <ellipse cx="16" cy="16" rx="9" ry="5.5" fill={art.fg} />
            <path d="M25 16l4-4v8l-4-4Z" fill={art.fg} opacity="0.8" />
            <circle cx="11" cy="15" r="1.2" fill="#FFFDF6" />
          </>
        )}
        {art.kind === 'bread' && (
          <>
            <rect x="5" y="11" width="22" height="12" rx="5" fill={art.fg} />
            <path d="M9 14v6M13.5 14v6M18 14v6M22.5 14v6" stroke="#FFFDF6" strokeWidth="1.2" opacity="0.7" />
          </>
        )}
        {art.kind === 'corn' && (
          <>
            <ellipse cx="16" cy="16" rx="6" ry="9" fill={art.fg} />
            <path d="M16 7c-4 2-6 5-6 9" stroke="#FFFDF6" strokeWidth="1.1" opacity="0.6" fill="none" />
            <path d="M16 7c4 2 6 5 6 9" stroke="#FFFDF6" strokeWidth="1.1" opacity="0.6" fill="none" />
            <path d="M11 12h10M10.5 16h11M11.5 20h9" stroke="#FFFDF6" strokeWidth="1.1" opacity="0.5" />
          </>
        )}
        {art.kind === 'plate' && (
          <>
            <circle cx="16" cy="16" r="10" fill="#FFFDF6" stroke="#00000010" />
            <circle cx="16" cy="16" r="6.4" fill={art.fg} opacity="0.85" />
            <circle cx="14" cy="15" r="1.1" fill="#FFFDF6" opacity="0.8" />
          </>
        )}
        {(art.kind as string) === 'leaf' && (
          <>
            <circle cx="16" cy="16" r="10" fill="#FFFDF6" />
            <path d="M11 21c0-6 4-10 10-10 0 6-4 10-10 10Z" fill={art.fg} />
          </>
        )}
      </svg>
    </div>
  );
}

export function ProgressBar({ percent }: { percent: number }) {
  const width = Math.max(0, Math.min(100, percent));
  return (
    <div className="bar" role="progressbar" aria-valuenow={width} aria-valuemin={0} aria-valuemax={100}>
      <span style={{ width: `${width}%` }} />
    </div>
  );
}

export function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="modal-head">
          <h2>{title}</h2>
          <button className="icon-button" onClick={onClose} aria-label="Cerrar">
            <Icon name="cerrar" size={18} />
          </button>
        </header>
        {children}
      </div>
    </div>
  );
}
