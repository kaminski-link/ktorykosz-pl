#!/usr/bin/env node
// Raport wyszukiwań bez wyników z D1: top zapytań z ostatnich N dni + sugerowana karta lub alias.
// Użycie: npm run raport-brakow -- [--dni 7] [--baza podglad|prod] [--limit 100] [--out plik.md]
// Dostęp do D1: CLOUDFLARE_API_TOKEN z uprawnieniem D1 Read (konto kaminski.link) albo zalogowany `wrangler login`.
// Bez takiego tokenu: pobierz wiersze konektorem Cloudflare (D1 query) do pliku JSON i podaj --plik wynik.json.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DB = { podglad: 'ktorykosz-logi-podglad', prod: 'ktorykosz-logi-prod' };

const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 && args[i + 1] ? args[i + 1] : def; };
const dni = Math.max(1, parseInt(opt('dni', '7'), 10) || 7);
const baza = opt('baza', 'podglad');
const limit = Math.max(1, parseInt(opt('limit', '100'), 10) || 100);
if (!DB[baza]) { console.error('Nieznana baza: ' + baza + ' (podglad albo prod)'); process.exit(1); }

const day = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Warsaw', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
const today = day(new Date());
const from = day(new Date(Date.now() - (dni - 1) * 86400_000));
const plik = opt('plik', '');
const out = opt('out', join(ROOT, 'raporty', `braki-${baza}-${today}.md`));

const sql = `SELECT zapytanie, SUM(liczba) AS liczba, COUNT(*) AS dni, MAX(dzien) AS ostatnio
FROM braki WHERE dzien >= '${from}' AND dzien <= '${today}'
GROUP BY zapytanie ORDER BY liczba DESC, ostatnio DESC, zapytanie ASC LIMIT ${limit}`;

function query() {
  const env = { ...process.env };
  if (!env.CLOUDFLARE_API_TOKEN && env.CF_KV_API_TOKEN) env.CLOUDFLARE_API_TOKEN = env.CF_KV_API_TOKEN;
  const raw = execFileSync('npx', ['wrangler', 'd1', 'execute', DB[baza], '--remote', '--json', '--command', sql], { cwd: ROOT, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  const j = JSON.parse(raw.slice(raw.indexOf('[')));
  return (Array.isArray(j) ? j[0] : j).results || [];
}

// --- sugestie: porównanie z kartami i aliasami z src/data/baza/*.json ---
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const stem = (t) => (t.length >= 5 ? t.slice(0, -2) : t);
function lev(a, b) {
  const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}
const sim = (a, b) => 1 - lev(a, b) / Math.max(a.length, b.length, 1);

const entries = [];
for (const f of readdirSync(join(ROOT, 'src/data/baza')).filter((x) => x.endsWith('.json'))) {
  for (const it of JSON.parse(readFileSync(join(ROOT, 'src/data/baza', f), 'utf8'))) {
    entries.push({ card: it.name, slug: it.slug, text: it.name, alias: false });
    for (const a of it.aliases || []) entries.push({ card: it.name, slug: it.slug, text: a, alias: true });
  }
}
for (const e of entries) { e.n = norm(e.text); e.toks = e.n.split(' ').map(stem); }

const STOP = new Set(['po', 'z', 'ze', 'do', 'i', 'w', 'na', 'od', 'dla', 'czy', 'gdzie', 'wyrzucic']);
function suggest(q) {
  const nq = norm(q), qt = nq.split(' ').filter((t) => t && !STOP.has(t)).map(stem);
  const scored = [];
  // Dla każdego słowa zapytania najlepsze dopasowanie do słowa wpisu: 1 = to samo lub ten sam rdzeń, inaczej podobieństwo literówek.
  const tokSim = (t, u) => (t === u || (t.length >= 3 && u.length >= 3 && (u.startsWith(t) || t.startsWith(u))) ? 1 : t.length >= 4 && u.length >= 4 ? sim(t, u) : 0);
  for (const e of entries) {
    if (!qt.length) break;
    let sum = 0, strong = 0;
    for (const t of qt) { const b = Math.max(0, ...e.toks.map((u) => tokSim(t, u))); sum += b; if (b >= 0.75) strong++; }
    let s = sum / qt.length;
    if (nq === e.n) s = 1;
    // Kara za słowa wpisu, których nie ma w zapytaniu (krótsze wpisy są trafniejsze).
    s -= 0.03 * Math.max(0, e.toks.length - qt.length);
    if (strong >= 1 && s >= 0.5) scored.push({ s: s - (e.alias ? 0.005 : 0), e });
  }
  scored.sort((a, b) => b.s - a.s);
  const seen = new Set(), top = [];
  for (const { s, e } of scored) { if (seen.has(e.slug)) continue; seen.add(e.slug); top.push({ s, e }); if (top.length === 2) break; }
  if (!top.length) return 'nowa karta';
  return top.map(({ e }) => `karta „${e.card}” (/gdzie-wyrzucic/${e.slug}/)${e.alias ? `, alias „${e.text}”` : ''}`).join('; ');
}

const esc = (s) => String(s).replace(/\|/g, '\\|').replace(/</g, '&lt;');
let rows;
if (plik) {
  const j = JSON.parse(readFileSync(plik, 'utf8'));
  const r = j.result ?? j;
  rows = (Array.isArray(r) ? (r[0]?.results ?? r) : r.results) || [];
  rows = rows.map((x) => ({ dni: 1, ostatnio: x.dzien ?? '', ...x }));
} else try { rows = query(); } catch (e) { console.error('Nie udało się pobrać danych z D1 ' + DB[baza] + '. Sprawdź CLOUDFLARE_API_TOKEN albo `wrangler login`.'); process.exit(1); }

const lines = [
  `# Wyszukiwania bez wyników: ${DB[baza]}`,
  '',
  `Okres: ${from} do ${today} (${dni} dni, dni wg czasu polskiego). Wygenerowano: ${new Date().toLocaleString('pl-PL', { timeZone: 'Europe/Warsaw' })}.`,
  '',
  'Sugestia jest automatyczna i wymaga sprawdzenia przez człowieka. Uzupełnianie bazy to osobny krok.',
  '',
];
if (!rows.length) lines.push('Brak zapisanych wyszukiwań bez wyników w tym okresie.');
else {
  lines.push('| # | Zapytanie | Liczba | Dni | Ostatnio | Sugestia |', '|---|---|---|---|---|---|');
  rows.forEach((r, i) => lines.push(`| ${i + 1} | ${esc(r.zapytanie)} | ${r.liczba} | ${r.dni} | ${r.ostatnio} | ${esc(suggest(r.zapytanie))} |`));
}
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, lines.join('\n') + '\n');
console.log(`Zapisano ${rows.length} pozycji: ${out}`);
