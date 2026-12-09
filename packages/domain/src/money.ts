/** 109600 -> "$109.600" */
export function formatCOP(value: number): string {
  return `$${formatAmount(value)}`;
}

/** 109600 -> "109.600" (sin símbolo, para campos editables) */
export function formatAmount(value: number): string {
  return new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 }).format(Math.round(value));
}

/** "140.000" o "140000" -> 140000 */
export function parseAmount(input: string): number {
  const digits = input.replace(/[^\d]/g, '');
  return digits ? Number(digits) : 0;
}

const UNIT_LABEL: Record<string, string> = { g: 'g', ml: 'ml', u: '', porcion: '' };

/** 2000 g -> "2 kg", 500 g -> "500 g", 6 u -> "6", 1 porcion -> "—" */
export function formatQuantity(quantity: number, unit: string): string {
  if (unit === 'porcion') return '—';
  if (unit === 'g' && quantity >= 1000) return `${trim(quantity / 1000)} kg`;
  if (unit === 'ml' && quantity >= 1000) return `${trim(quantity / 1000)} L`;
  const label = UNIT_LABEL[unit] ?? unit;
  return label ? `${trim(quantity)} ${label}` : trim(quantity);
}

function trim(value: number): string {
  return new Intl.NumberFormat('es-CO', { maximumFractionDigits: 1 }).format(value);
}
