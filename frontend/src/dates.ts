export const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
export const WEEKDAYS_LONG = [
  'lunes',
  'martes',
  'miércoles',
  'jueves',
  'viernes',
  'sábado',
  'domingo',
];
export const MONTHS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];
export const MONTHS_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

export function parseISO(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function todayISO(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function weekdayIndex(iso: string): number {
  const day = parseISO(iso).getDay();
  return day === 0 ? 6 : day - 1;
}

export function dayNumber(iso: string): number {
  return parseISO(iso).getDate();
}

export function shortDate(iso: string): string {
  return `${dayNumber(iso)} ${MONTHS_SHORT[parseISO(iso).getMonth()]}`;
}

export function longDate(iso: string): string {
  return `${dayNumber(iso)} de ${MONTHS[parseISO(iso).getMonth()]}`;
}

export function weekRangeLabel(weekStart: string): string {
  const start = parseISO(weekStart);
  const end = parseISO(weekStart);
  end.setDate(end.getDate() + 6);
  if (start.getMonth() === end.getMonth()) {
    return `Del ${start.getDate()} al ${end.getDate()} de ${MONTHS[start.getMonth()]}`;
  }
  return `Del ${start.getDate()} de ${MONTHS[start.getMonth()]} al ${end.getDate()} de ${MONTHS[end.getMonth()]}`;
}
