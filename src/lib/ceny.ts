import type cenyJson from '../data/ceny.json';

export type Ceny = typeof cenyJson;

const MONTHS_NOMINATIVE = [
  'styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec',
  'lipiec', 'sierpień', 'wrzesień', 'październik', 'listopad', 'grudzień',
];
const MONTHS_GENITIVE = [
  'stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca',
  'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia',
];

export function plNumber(n: number, digits = 0): string {
  return n.toLocaleString('pl-PL', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export function formatDayPl(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return `${d} ${MONTHS_GENITIVE[m - 1]} ${y}`;
}

export function formatMonthPl(iso: string): string {
  const [y, m] = iso.split('-').map(Number);
  if (!y || !m) return iso;
  return `${MONTHS_NOMINATIVE[m - 1]} ${y}`;
}

export function zlPerKg(usdPerT: number, mid: number): number {
  return (usdPerT * mid) / 1000;
}
