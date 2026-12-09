export type FilledName =
  | 'inicio'
  | 'calendario'
  | 'gorro'
  | 'carrito'
  | 'caja'
  | 'billetera'
  | 'cubiertos'
  | 'campana'
  | 'ubicacion'
  | 'usuario';

const PATHS: Record<FilledName, React.ReactNode> = {
  inicio: <path d="M12 2.9 2.9 10.4a1 1 0 0 0-.4.8v9.3a1 1 0 0 0 1 1h5.4v-5.9h6.2v5.9h5.4a1 1 0 0 0 1-1v-9.3a1 1 0 0 0-.4-.8Z" />,
  calendario: (
    <>
      <path d="M4.4 5h15.2A1.9 1.9 0 0 1 21.5 6.9v12.2a1.9 1.9 0 0 1-1.9 1.9H4.4a1.9 1.9 0 0 1-1.9-1.9V6.9A1.9 1.9 0 0 1 4.4 5Z" opacity="0.28" />
      <path d="M4.4 5h15.2A1.9 1.9 0 0 1 21.5 6.9v3.3h-19V6.9A1.9 1.9 0 0 1 4.4 5Z" />
      <path d="M7.4 2.4a1 1 0 0 1 1 1V5h-2V3.4a1 1 0 0 1 1-1Zm9.2 0a1 1 0 0 1 1 1V5h-2V3.4a1 1 0 0 1 1-1Z" />
      <path d="M7 12.2h3.4v3.2H7Zm6.6 0H17v3.2h-3.4Z" opacity="0.55" />
    </>
  ),
  gorro: (
    <>
      <path d="M7.6 11.2a4.6 4.6 0 1 1 3.5-7.6 4.9 4.9 0 0 1 8.2 0 4.6 4.6 0 1 1 .7 7.6v3.4H7.6Z" />
      <path d="M7.6 15.6h11.9v3.1a1.3 1.3 0 0 1-1.3 1.3H8.9a1.3 1.3 0 0 1-1.3-1.3Z" opacity="0.62" />
    </>
  ),
  carrito: (
    <>
      <path d="M2.4 3.4h2.9l1.2 3h13.2a1.1 1.1 0 0 1 1 1.4l-2 6.2a1.6 1.6 0 0 1-1.5 1.1H9.4a1.6 1.6 0 0 1-1.5-1.1L5.6 6.9 5 5.2H2.4Z" />
      <circle cx="9.4" cy="19.6" r="1.9" />
      <circle cx="17.2" cy="19.6" r="1.9" />
    </>
  ),
  caja: (
    <>
      <path d="M12 2.4 3 6.9v10.2l9 4.5 9-4.5V6.9Z" opacity="0.32" />
      <path d="M12 2.4 3 6.9l9 4.5 9-4.5Z" />
      <path d="M11 12.1v9.2l-8-4V7.6l8 4.1Zm2 0 8-4v9.3l-8 4Z" opacity="0.62" />
    </>
  ),
  billetera: (
    <>
      <path d="M3 8.1a2.4 2.4 0 0 1 2.4-2.4h13.2A2.4 2.4 0 0 1 21 8.1v9.4a2.4 2.4 0 0 1-2.4 2.4H5.4A2.4 2.4 0 0 1 3 17.5Z" opacity="0.32" />
      <path d="M3 9.6a2.4 2.4 0 0 1 2.4-2.4h13.2A2.4 2.4 0 0 1 21 9.6v.9H3Z" />
      <path d="M3 10.5h18v7a2.4 2.4 0 0 1-2.4 2.4H5.4A2.4 2.4 0 0 1 3 17.5Zm13 3.3a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2Z" />
    </>
  ),
  cubiertos: (
    <>
      <path d="M6.1 2.4h1.9v6.2a2.7 2.7 0 0 1-2.7 2.7h-.3V4.6a2.2 2.2 0 0 1 1.1-2.2Zm3.5 0h1.9a2.2 2.2 0 0 1 1.1 2.2v6.7h-.3a2.7 2.7 0 0 1-2.7-2.7Zm1.1 11.2h.8V21.6h-2V13.6Z" />
      <path d="M15.4 2.4c2.4 1.6 3.6 3.9 3.6 6.7 0 1.8-.9 3-2.6 3.6V21.6h-2V2.4Z" />
    </>
  ),
  campana: (
    <>
      <path d="M12 2.6a5.9 5.9 0 0 0-5.9 5.9v3.1L4.4 15.4a.8.8 0 0 0 .7 1.2h13.8a.8.8 0 0 0 .7-1.2l-1.7-3.8V8.5A5.9 5.9 0 0 0 12 2.6Z" />
      <path d="M9.6 18.4h4.8a2.4 2.4 0 0 1-4.8 0Z" opacity="0.7" />
    </>
  ),
  ubicacion: (
    <>
      <path d="M12 2.4a7 7 0 0 0-7 7c0 5 7 12.2 7 12.2s7-7.2 7-12.2a7 7 0 0 0-7-7Z" />
      <circle cx="12" cy="9.2" r="2.6" fill="#fff" opacity="0.85" />
    </>
  ),
  usuario: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M12 13.6c-4 0-7.2 2.5-7.2 5.5V21h14.4v-1.9c0-3-3.2-5.5-7.2-5.5Z" opacity="0.62" />
    </>
  ),
};

export function FilledIcon({
  name,
  size = 20,
  className,
}: {
  name: FilledName;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name]}
    </svg>
  );
}
