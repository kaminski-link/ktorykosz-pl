import { items, verifiedOf } from '../data/items';
import { kindOf, labelOf } from './kind';
/** Lekki indeks wyszukiwarki: karty i aliasy (alias wskazuje numer karty). */
export function buildIndex() {
  const c = items.map((i) => [i.slug, i.name, kindOf(i), labelOf(i), i.answer, i.local ? 1 : 0, verifiedOf(i)]);
  const a: [string, number][] = [];
  items.forEach((i, n) => i.aliases.forEach((x) => a.push([x, n])));
  return { c, a };
}
export const INDEX_VERSION = (() => { const s = JSON.stringify(buildIndex()); let h = 0; for (let k = 0; k < s.length; k++) h = (h * 31 + s.charCodeAt(k)) | 0; return (h >>> 0).toString(36); })();
