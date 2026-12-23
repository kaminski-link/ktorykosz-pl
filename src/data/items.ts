import type { BinId } from './bins';
import podstawowe from './baza/podstawowe.json';
import papier from './baza/papier.json';
import metale from './baza/metale.json';
import szklo from './baza/szklo.json';
import bio from './baza/bio.json';
import zmieszane from './baza/zmieszane.json';
import punkty from './baza/punkty.json';
import noweBio from './baza/nowe-bio.json';
import noweMetale from './baza/nowe-metale.json';
import nowePapier from './baza/nowe-papier.json';
import noweSzklo from './baza/nowe-szklo.json';
import noweZmieszane from './baza/nowe-zmieszane.json';
import nowePszok from './baza/nowe-pszok.json';
import noweElektro from './baza/nowe-elektro.json';
import noweOdziez from './baza/nowe-odziez.json';
import noweBaterie from './baza/nowe-baterie.json';
import noweLeki from './baza/nowe-leki.json';
import noweInne from './baza/nowe-inne.json';
/** Typ plakietki (kolor + glif). Domyślnie wyliczany z `bin`; jawny `kind` tylko tam, gdzie makieta wymaga innego. */
export type Kind = 'papier' | 'metale' | 'szklo' | 'bio' | 'zmieszane' | 'pszok' | 'elektro' | 'baterie' | 'leki' | 'odziez';
export interface Variant { when: string; bin: BinId; text: string }
export interface Item {
  slug: string; name: string; aliases: string[]; bin: BinId; answer: string; details: string; variants?: Variant[]; related?: string[]; local?: boolean;
  /** Typ plakietki; gdy brak, wylicza go kindOf() z `bin`. */ kind?: Kind;
  /** Kroki „Jak przygotować”. Opcjonalne: sekcja pokazuje się tylko, gdy są dane. */ prep?: string[];
  /** „Częste błędy”. Opcjonalne, jak `prep`. */ mistakes?: string[];
  /** Źródła szczegółowe karty (klucze z SOURCES), poza zasadami ogólnymi MKiŚ. */ src?: string[];
  /** Data ostatniej weryfikacji zasady i źródeł karty, ISO YYYY-MM-DD. Brak = data bazowa bazy. */
  zweryfikowano?: string;
}
// Dane: src/data/baza/*.json. Zasady ogólne wg Jednolitego Systemu Segregacji Odpadów
// (rozporządzenie MKiŚ z 10 maja 2021 r., Dz.U. 2021 poz. 906; gov.pl/web/klimat/segregacjaodpadow).
// Pole `local: true` = zasady bywają różne w gminach; strona pokazuje ostrzeżenie.
// Aliasy to inne nazwy i warianty tego samego przedmiotu: trafiają do wyszukiwarki, nie mają osobnych stron.
const all = [podstawowe, papier, metale, szklo, bio, zmieszane, punkty, noweBio, noweMetale, nowePapier, noweSzklo, noweZmieszane, nowePszok, noweElektro, noweOdziez, noweBaterie, noweLeki, noweInne].flat() as Item[];
const bySlug = new Map(all.map((i) => [i.slug, i]));
// „Podobne przedmioty” tylko, gdy nazwa lub alias faktycznie łączy karty wspólnym
// rdzeniem słowa (butelka szklana -> butelka po oliwie). Sam wspólny pojemnik to za
// mało: szczypiorek nie poleca już śliwki. Karta bez sensownych powiązań nie ma sekcji.
const STOP = new Set(['opakowanie', 'opakowania', 'stary', 'stara', 'stare', 'zuzyty', 'zuzyta', 'zuzyte']);
const rdzenie = (i: Item) => new Set(
  [i.name, ...(i.aliases ?? [])].join(' ').toLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l')
    .split(/[^a-z0-9]+/).filter((t) => t.length >= 4 && !STOP.has(t)).map((t) => t.slice(0, 5)),
);
const sensowneRelated = (i: Item) => {
  const moje = rdzenie(i);
  return (i.related ?? []).filter((s) => {
    const x = bySlug.get(s);
    return Boolean(x) && s !== i.slug && [...rdzenie(x!)].some((r) => moje.has(r));
  });
};
// Uczciwa data bazowa: źródła bazy sprawdzono 3.12.2026, rozbudowę do osobnych
// kart ukończono 4.12.2026 (src/data/baza/ZRODLA.md). Nie podbijamy tej daty
// przy zmianach szablonu ani aliasów. Kartę odświeża dopiero ponowne sprawdzenie
// jej zasady w źródle, zapisane jako `zweryfikowano` w JSON karty.
export const VERIFIED_BASELINE = '2026-12-04';
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
export function verifiedOf(i: Pick<Item, 'slug' | 'zweryfikowano'>): string {
  const date = i.zweryfikowano ?? VERIFIED_BASELINE;
  if (!ISO_DATE.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`))) {
    throw new Error(`Zła data weryfikacji karty ${i.slug}: ${date}`);
  }
  return date;
}
const MONTHS_PL = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca',
  'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
export function verifiedPl(i: Pick<Item, 'slug' | 'zweryfikowano'>): string {
  const [year, month, day] = verifiedOf(i).split('-').map(Number);
  return `${day} ${MONTHS_PL[month - 1]} ${year}`;
}
export const items: Item[] = all.map((i) => {
  verifiedOf(i);
  return { ...i, related: sensowneRelated(i) };
});
const itemMap = new Map(items.map((i) => [i.slug, i]));
export const itemBySlug = (s: string) => itemMap.get(s);
export const SOURCES: Record<string, { label: string; url: string }> = {
  rozp: { label: 'Rozporządzenie MKiŚ z 10 maja 2021 r. (Dz.U. 2021 poz. 906)', url: 'https://dziennikustaw.gov.pl/DU/2021/906' },
  ustawa: { label: 'Ustawa o utrzymaniu czystości i porządku w gminach, art. 3 ust. 2 pkt 6 (Dz.U. 2025 poz. 733)', url: 'https://dziennikustaw.gov.pl/DU/2025/733' },
  mkis: { label: 'gov.pl, zasady segregacji MKiŚ', url: 'https://www.gov.pl/web/klimat/segregacjaodpadow' },
  warszawa: { label: 'Warszawa, Segreguj na 5', url: 'https://segregujna5.um.warszawa.pl/' },
  krakow: { label: 'MPO Kraków, zasady segregacji', url: 'https://mpo.krakow.pl/wyszukiwarka-odpadow/' },
  zagrozenie: { label: 'gov.pl, baza zagrożeń: zagrożenie eksplozją', url: 'https://www.gov.pl/web/baza-zagrozen/zagrozenie-eksplozja' },
};
