import { useEffect } from 'react';
import type { ReactNode } from 'react';

export type IconName =
  | 'hoja'
  | 'inicio'
  | 'calendario'
  | 'gorro'
  | 'carrito'
  | 'caja'
  | 'campana'
  | 'mas'
  | 'check'
  | 'reloj'
  | 'porciones'
  | 'atras'
  | 'lapiz'
  | 'cerrar'
  | 'google'
  | 'aws'
  | 'correo'
  | 'candado'
  | 'ubicacion'
  | 'adelante'
  | 'fuego'
  | 'salir'
  | 'ajustes'
  | 'basura'
  | 'compartir'
  | 'billetera'
  | 'cubiertos'
  | 'abajo'
  | 'proteina'
  | 'lacteo';

const PATHS: Record<IconName, ReactNode> = {
  hoja: (
    <>
      <path d="M10.5 22c0-7 4-13 10-19M10.5 19C9 14 6 11 3 9" />
      <path d="M13 12C11 6 16 1.5 22 2c-.5 6-4 10-9 10ZM9 17C3.5 17 1 12.5 1.5 8c5 .5 8 4 7.5 9Z" fill="currentColor" stroke="none" />
    </>
  ),
  inicio: (
    <>
      <path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19v-8.5Z" />
      <path d="M9.5 20.5v-6h5v6" />
    </>
  ),
  calendario: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
      <path d="M8 3v4M16 3v4M3.5 10h17" />
    </>
  ),
  gorro: (
    <>
      <path d="M6 13.5A5.5 5.5 0 0 1 8 3.6a5 5 0 0 1 8 0 5.5 5.5 0 0 1 2 9.9V19H6v-5.5Z" />
      <path d="M6 16h12" />
    </>
  ),
  carrito: (
    <>
      <path d="M3 4h2.2l2.3 10.5h9.8L19 7H6" />
      <circle cx="9" cy="19" r="1.4" />
      <circle cx="17" cy="19" r="1.4" />
    </>
  ),
  caja: (
    <>
      <path d="M12 3.5 20 8v8l-8 4.5L4 16V8l8-4.5Z" />
      <path d="M4 8l8 4.5L20 8M12 12.5V20.5" />
    </>
  ),
  campana: (
    <>
      <path d="M6.5 10a5.5 5.5 0 0 1 11 0c0 4 1.5 5.5 1.5 5.5H5s1.5-1.5 1.5-5.5Z" />
      <path d="M10 19a2 2 0 0 0 4 0" />
    </>
  ),
  mas: <path d="M12 5v14M5 12h14" />,
  check: <path d="M5 12.5 10 17.5 19 7" />,
  reloj: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  porciones: (
    <>
      <circle cx="9" cy="8.5" r="3.2" />
      <path d="M3.5 19.5c0-3 2.4-5.2 5.5-5.2s5.5 2.2 5.5 5.2" />
      <circle cx="17" cy="9.5" r="2.4" />
      <path d="M15 14.6c3 0 5.5 1.9 5.5 4.9" />
    </>
  ),
  atras: <path d="M14.5 5.5 8 12l6.5 6.5" />,
  adelante: <path d="M9.5 5.5 16 12l-6.5 6.5" />,
  lapiz: (
    <>
      <path d="M4.5 19.5h4L20 8a2.1 2.1 0 0 0-3-3L5.5 16.5v3Z" />
      <path d="M14.5 6.5 17.5 9.5" />
    </>
  ),
  cerrar: <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />,
  google: (
    <>
      <circle cx="12" cy="12" r="8.2" />
      <path d="M15.6 9.2A4.2 4.2 0 1 0 16.2 12h-4.4" />
    </>
  ),
  aws: (
    <>
      <path d="M4 15.5c3.6 2.4 12.4 2.4 16 0" />
      <path d="M17.5 15.2l2.6.3-.9 2.4" />
      <path d="M6.2 10.4 8 6l1.8 4.4M6.9 9.2h2.2" />
      <path d="M11.4 6v4.4M13.6 6.6c.8 0 1.4.6 1.4 1.9s-.6 1.9-1.4 1.9c-.8 0-1.4-.6-1.4-1.9s.6-1.9 1.4-1.9Z" />
    </>
  ),
  correo: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
      <path d="M3.8 7.5 12 13l8.2-5.5" />
    </>
  ),
  candado: (
    <>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2.5" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
    </>
  ),
  ubicacion: (
    <>
      <path d="M12 21s6.5-5.4 6.5-10a6.5 6.5 0 1 0-13 0C5.5 15.6 12 21 12 21Z" />
      <circle cx="12" cy="10.5" r="2.3" />
    </>
  ),
  fuego: (
    <>
      <path d="M12 3.5c3 3.5 5.5 5.6 5.5 9.2A5.5 5.5 0 0 1 12 18.2a5.5 5.5 0 0 1-5.5-5.5c0-2 1-3.6 2.4-5" />
      <path d="M12 18.2c1.4 0 2.5-1 2.5-2.5S12 12.5 12 12.5s-2.5 1.7-2.5 3.2 1.1 2.5 2.5 2.5Z" />
    </>
  ),
  salir: (
    <>
      <path d="M14 4.5H6.5A1.5 1.5 0 0 0 5 6v12a1.5 1.5 0 0 0 1.5 1.5H14" />
      <path d="M17 8.5 20.5 12 17 15.5M10.5 12h10" />
    </>
  ),
  ajustes: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3.5v2M12 18.5v2M4.9 7.5l1.7 1M17.4 15.5l1.7 1M4.9 16.5l1.7-1M17.4 8.5l1.7-1" />
    </>
  ),
  abajo: <path d="M6 9.5 12 15.5 18 9.5" />,
  proteina: (
    <>
      <path d="M15.5 8.5c1.8 0 3.5 1.6 3.5 3.6 0 2.8-2.6 5.4-6 5.4-3.3 0-6-2-6-4.6 0-1.6.9-2.9 2.2-3.4" />
      <path d="M9.2 9.5 6 5.5M9.2 9.5l1.6 3.2" />
      <circle cx="6.2" cy="4.6" r="1.6" />
    </>
  ),
  lacteo: (
    <>
      <path d="M9 3.5h6v3l1.8 2.6a3 3 0 0 1 .5 1.7v8.7a1 1 0 0 1-1 1H7.7a1 1 0 0 1-1-1v-8.7a3 3 0 0 1 .5-1.7L9 6.5v-3Z" />
      <path d="M6.7 12.5h10.6" />
    </>
  ),
  billetera: (
    <>
      <rect x="3.5" y="6.5" width="17" height="12" rx="3" />
      <path d="M3.5 10h17M15.5 14.5h2" />
    </>
  ),
  cubiertos: (
    <>
      <path d="M7 3.5v6.5a2 2 0 0 0 4 0V3.5M9 10v10.5" />
      <path d="M16.5 3.5c1.6 0 2.5 1.4 2.5 3.4 0 1.7-.8 2.8-2 3.1v10.5" />
    </>
  ),
  compartir: (
    <>
      <path d="M12 4v10M8.5 7.5 12 4l3.5 3.5" />
      <path d="M5 13.5v4.5a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5v-4.5" />
    </>
  ),
  basura: (
    <>
      <path d="M5.5 7.5h13M9.5 7.5V5.5h5v2M7 7.5l.8 12h8.4l.8-12" />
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

export function Brand({ small = false, white = false }: { small?: boolean; white?: boolean }) {
  return (
    <span className={`brand${small ? ' small' : ''}${white ? ' brand-white' : ''}`}>
      <img
        className="brand-image"
        src="/brand/menu-original.png"
        alt={small ? 'MenU' : 'MenU. Planifica. Cocina. Disfruta.'}
        fetchPriority="high"
      />
    </span>
  );
}

/** Foto del plato con respaldo neutro si el archivo no carga. */
export function Photo({
  src,
  alt,
  className = '',
  ratio,
}: {
  src?: string;
  alt: string;
  className?: string;
  ratio?: string;
}) {
  return (
    <span className={`photo ${className}`} style={ratio ? { aspectRatio: ratio } : undefined}>
      {src ? <img src={src} alt={alt} loading="lazy" /> : <span className="photo-empty" aria-hidden="true" />}
    </span>
  );
}

export function Ring({ percent, label, sub }: { percent: number; label: string; sub?: string }) {
  const value = Math.max(0, Math.min(100, percent));
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const dash = (value / 100) * circumference;
  return (
    <div className="ring" role="img" aria-label={`${percent}% ${label}`}>
      <svg viewBox="0 0 104 104" width="104" height="104" aria-hidden="true">
        <circle cx="52" cy="52" r={radius} fill="none" stroke="#e7e5d3" strokeWidth="9" />
        <circle
          cx="52"
          cy="52"
          r={radius}
          fill="none"
          stroke="#6f7f4c"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
          transform="rotate(-90 52 52)"
        />
      </svg>
      <div className="ring-center">
        <strong>{value}%</strong>
        <span>{label}</span>
        {sub && <em>{sub}</em>}
      </div>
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
  wide = false,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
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
        className={`modal${wide ? ' wide' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="modal-head">
          <h2>{title}</h2>
          <button className="icon-button" onClick={onClose} aria-label="Cerrar" type="button">
            <Icon name="cerrar" size={17} />
          </button>
        </header>
        {children}
      </div>
    </div>
  );
}

/** Ramitas dibujadas a mano, como en la referencia. */
export function Botanica({ className = '' }: { className?: string }) {
  return (
    <svg className={`botanica ${className}`} viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <path d="M60 112V52" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M60 78c-10 0-16-5-17-14 9-1 17 4 17 14Z" stroke="currentColor" strokeWidth="1.3" />
      <path d="M60 92c10 0 16-5 17-14-9-1-17 4-17 14Z" stroke="currentColor" strokeWidth="1.3" />
      <path d="M60 64c-9-1-14-6-14-14 8 0 14 5 14 14Z" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="60" cy="34" r="10" stroke="currentColor" strokeWidth="1.3" />
      <path d="M60 24v-6M50 34h-6M70 34h6M60 44v6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M53 27c4 2 10 2 14 0" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  );
}

/** Catedral de Tunja en linea, para la pantalla de ingreso. */
export function Catedral({ className = '' }: { className?: string }) {
  return (
    <svg className={`catedral ${className}`} viewBox="0 0 320 120" fill="none" aria-hidden="true">
      <path d="M10 112h300" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M40 112V70h34v42M40 70l17-16 17 16" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M96 112V54h44v58M96 54l22-14 22 14" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M140 112V40h40v72M140 40l20-16 20 16" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M160 24V12M152 18h16" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M180 112V58h38v54M180 58l19-12 19 12" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M218 112V74h30v38M218 74l15-12 15 12" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M248 112V82h30v30M248 82l15-10 15 10" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M112 76a6 6 0 0 1 12 0v10h-12zM154 64a6 6 0 0 1 12 0v10h-12zM194 80a5 5 0 0 1 10 0v8h-10z" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}
