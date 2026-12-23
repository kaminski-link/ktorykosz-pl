// Generuje api-dane.js: publiczne dane API v1 z bazy przedmiotów i pojemników.
// Uruchamiane przy buildzie (package.json). Plik wynikowy jest w .gitignore,
// bo powstaje z danych w repozytorium. Do API trafiają tylko pola publiczne kart.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { bins, pszokBin, otherBin } from '../src/data/bins.ts';
import { KIND, kindOf, labelOf } from '../src/lib/kind.ts';

const SOURCES = {
  rozp: { label: 'Rozporządzenie MKiŚ z 10 maja 2021 r. (Dz.U. 2021 poz. 906)', url: 'https://dziennikustaw.gov.pl/DU/2021/906' },
  ustawa: { label: 'Ustawa o utrzymaniu czystości i porządku w gminach, art. 3 ust. 2 pkt 6 (Dz.U. 2025 poz. 733)', url: 'https://dziennikustaw.gov.pl/DU/2025/733' },
  mkis: { label: 'gov.pl, zasady segregacji MKiŚ', url: 'https://www.gov.pl/web/klimat/segregacjaodpadow' },
  warszawa: { label: 'Warszawa, Segreguj na 5', url: 'https://segregujna5.um.warszawa.pl/' },
  krakow: { label: 'MPO Kraków, zasady segregacji', url: 'https://mpo.krakow.pl/wyszukiwarka-odpadow/' },
  zagrozenie: { label: 'gov.pl, baza zagrożeń: zagrożenie eksplozją', url: 'https://www.gov.pl/web/baza-zagrozen/zagrozenie-eksplozja' },
};
// Ta sama uczciwa data bazowa co w src/data/items.ts: źródła bazy sprawdzono
// 3.12.2026, rozbudowę kart ukończono 4.12.2026. Datę karty podbija tylko
// ponowna weryfikacja jej zasady w źródle.
const VERIFIED_BASELINE = '2026-12-04';
const verifiedOf = (i) => {
  const date = i.zweryfikowano ?? VERIFIED_BASELINE;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`))) {
    throw new Error(`Zła data weryfikacji karty ${i.slug}: ${date}`);
  }
  return date;
};
const DEFAULT_SOURCE = { label: 'Zasady ogólne: rozporządzenie MKiŚ z 10 maja 2021 r. i gov.pl', url: 'https://www.gov.pl/web/klimat/segregacjaodpadow' };

const dir = new URL('../src/data/baza/', import.meta.url);
const raw = readdirSync(dir).filter((f) => f.endsWith('.json')).sort()
  .flatMap((f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8')));

const slugs = new Set();
for (const i of raw) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(i.slug)) throw new Error(`Zły slug: ${i.slug}`);
  if (slugs.has(i.slug)) throw new Error(`Duplikat sluga: ${i.slug}`);
  slugs.add(i.slug);
}

// Powiązane jak na stronie: tylko wspólny rdzeń słowa w nazwie lub aliasie,
// nie sam wspólny pojemnik (szczypiorek nie poleca śliwki). Zgodne z src/data/items.ts.
const STOP = new Set(['opakowanie', 'opakowania', 'stary', 'stara', 'stare', 'zuzyty', 'zuzyta', 'zuzyte']);
const rdzenie = (i) => new Set(
  [i.name, ...(i.aliases ?? [])].join(' ').toLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l')
    .split(/[^a-z0-9]+/).filter((t) => t.length >= 4 && !STOP.has(t)).map((t) => t.slice(0, 5)),
);
const rawBySlug = new Map(raw.map((i) => [i.slug, i]));
const sensownePowiazane = (i) => {
  const moje = rdzenie(i);
  return (i.related ?? []).filter((s) => {
    const x = rawBySlug.get(s);
    return Boolean(x) && s !== i.slug && [...rdzenie(x)].some((r) => moje.has(r));
  });
};

const items = raw.map((i) => ({
  slug: i.slug,
  nazwa: i.name,
  aliasy: i.aliases ?? [],
  pojemnik: i.bin,
  rodzaj: kindOf(i),
  etykieta: labelOf(i),
  odpowiedz: i.answer,
  opis: i.details,
  przygotowanie: i.prep ?? [],
  bledy: i.mistakes ?? [],
  warianty: (i.variants ?? []).map((v) => ({ kiedy: v.when, pojemnik: v.bin, tekst: v.text })),
  powiazane: sensownePowiazane(i),
  roznice_lokalne: Boolean(i.local),
  zweryfikowano: verifiedOf(i),
  zrodla: (i.src ?? []).map((k) => SOURCES[k]).filter(Boolean),
  url: `https://ktorykosz.pl/gdzie-wyrzucic/${i.slug}/`,
})).sort((a, b) => a.slug.localeCompare(b.slug));

const pojemniki = [
  ...bins.map((b) => ({ id: b.id, nazwa: b.name, etykieta: b.short, kolor: b.color, tak: b.yes, nie: b.no, uwaga: b.note })),
  { id: pszokBin.id, nazwa: pszokBin.name, etykieta: pszokBin.short, kolor: pszokBin.color, tak: [], nie: [], uwaga: 'Odpady, których nie wolno wrzucać do pojemników przydomowych: gruz, farby, chemia, gabaryty. Adres i godziny sprawdź w swojej gminie.' },
  { id: otherBin.id, nazwa: otherBin.name, etykieta: otherBin.short, kolor: otherBin.color, tak: [], nie: [], uwaga: 'Zwrot do sklepu, apteki albo innego punktu zbiórki, zależnie od przedmiotu.' },
];

const wersjaDanych = createHash('sha256').update(JSON.stringify(items)).digest('hex').slice(0, 12);
const meta = {
  wersja_api: 'v1',
  wersja_danych: wersjaDanych,
  wygenerowano: new Date().toISOString(),
  liczba_przedmiotow: items.length,
  liczba_aliasow: items.reduce((n, i) => n + i.aliasy.length, 0),
  weryfikacja_kart: {
    najstarsza: items.reduce((min, i) => i.zweryfikowano < min ? i.zweryfikowano : min, items[0].zweryfikowano),
    najnowsza: items.reduce((max, i) => i.zweryfikowano > max ? i.zweryfikowano : max, items[0].zweryfikowano),
  },
  zrodlo_domyslne: DEFAULT_SOURCE,
  licencja: 'Dane można wyświetlać z podaniem źródła: Dane: Który kosz, ktorykosz.pl, z linkiem do karty przedmiotu. Masowe kopiowanie bazy wymaga umowy.',
};

const out = `// Plik generowany przez scripts/generuj-api-dane.mjs. Nie edytuj ręcznie.\nexport const META = ${JSON.stringify(meta)};\nexport const POJEMNIKI = ${JSON.stringify(pojemniki)};\nexport const PRZEDMIOTY = ${JSON.stringify(items)};\n`;
writeFileSync(new URL('../api-dane.js', import.meta.url), out);
console.log(`api-dane.js: ${items.length} przedmiotów, wersja danych ${wersjaDanych}, ${(out.length / 1024).toFixed(0)} KB`);
