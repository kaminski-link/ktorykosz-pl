/* Ranking gry "14 dni do czystego konta" (GET/POST /api/gra/ranking).
   Publiczny endpoint zapisu, projektowany defensywnie pod audyt bezpieczeństwa:
   - tylko nick (bez kont, e-maili i danych osobowych), walidacja i filtr wulgaryzmów/linków,
   - wynik w rozsądnych granicach, tryb i ocena z zamkniętej listy,
   - limit zapytań per adres IP w pamięci izolata (IP nie jest zapisywane),
   - zapytania do D1 wyłącznie parametryzowane, błędy bez szczegółów wewnętrznych,
   - zapis tylko z własnej domeny (Origin / Sec-Fetch-Site), mały limit rozmiaru ciała. */

export const RANKING_PATH = '/api/gra/ranking';
const MAX_BODY = 1024;
const NICK_MIN = 2, NICK_MAX = 16;
const MODES = new Set(['dom', 'firma']);
const GRADES = new Set(['S', 'A', 'B', 'C', 'D']);
// Granice wyniku: gra daje realnie od ok. -1500 do ok. 1600 punktów.
const LIMITS = { punkty: [-2000, 2500], budzet: [-2000, 8000], reputacja: [0, 100] };

// Rdzenie wulgaryzmów i obelg (porównanie po usunięciu polskich znaków i znaków niealfanumerycznych).
const BAD_WORDS = [
  'kurw', 'chuj', 'huj', 'pierdol', 'jeb', 'cip', 'pizd', 'skurw', 'spierdal',
  'gowno', 'gowniarz', 'dupa', 'dupk', 'sukinsyn', 'suka', 'kutas', 'fiut',
  'pedal', 'cwel', 'szmat', 'dziwk', 'kurwa', 'debil', 'idiot', 'kretyn',
  'nigger', 'czarnuch', 'zyd', 'hitler', 'nazi', 'fuck', 'shit', 'bitch',
];
const LINK_LIKE = /https?:|www\.|\.(?:com|pl|net|org|ru|info|xyz|shop|eu|de|io|gg)\b|@|_/i;

export function cleanNick(raw) {
  if (typeof raw !== 'string') return null;
  const nick = raw.normalize('NFC').replace(/\s+/g, ' ').trim();
  if (nick.length < NICK_MIN || nick.length > NICK_MAX) return null;
  // Litery (też polskie), cyfry, spacja, myślnik i kropka. Nic więcej.
  if (!/^[\p{L}\p{N}][\p{L}\p{N} .-]*$/u.test(nick)) return null;
  if (LINK_LIKE.test(nick)) return null;
  if (/(.)\1{4,}/.test(nick)) return null;
  const digits = (nick.match(/\d/g) || []).length;
  if (digits >= 7) return null; // telefon, PESEL itp. to nie nick
  const flat = nick.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/ł/g, 'l').replace(/[^a-z0-9]/g, '');
  // Zamiana typowych podmian leetspeak, żeby filtr nie dał się obejść jedną cyfrą.
  const leet = flat.replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e')
    .replace(/4/g, 'a').replace(/5/g, 's').replace(/7/g, 't');
  for (const w of BAD_WORDS) if (leet.includes(w)) return null;
  return nick;
}

function intIn(v, [lo, hi]) {
  return Number.isInteger(v) && v >= lo && v <= hi ? v : null;
}

export function validateScore(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const nick = cleanNick(body.nick);
  if (!nick) return null;
  if (!MODES.has(body.tryb) || !GRADES.has(body.ocena)) return null;
  const punkty = intIn(body.punkty, LIMITS.punkty);
  const budzet = intIn(body.budzet, LIMITS.budzet);
  const reputacja = intIn(body.reputacja, LIMITS.reputacja);
  if (punkty === null || budzet === null || reputacja === null) return null;
  return { nick, tryb: body.tryb, ocena: body.ocena, punkty, budzet, reputacja };
}

// Limit per IP w pamięci izolata: odczyt hojnie, zapis rzadko (gra trwa kilka minut).
const buckets = new Map();
function rateOk(ip, kind, now = Date.now()) {
  const limit = kind === 'post' ? 5 : 120;
  const windowMs = 60_000;
  const id = kind + ':' + ip;
  let b = buckets.get(id);
  if (!b || now - b.start > windowMs) {
    if (buckets.size >= 10_000) {
      // Zamiast zerować wszystkie liczniki, usuń wygasłe, a w ostateczności najstarsze.
      for (const [k, v] of buckets) if (now - v.start > windowMs) buckets.delete(k);
      while (buckets.size >= 10_000) buckets.delete(buckets.keys().next().value);
    }
    b = { start: now, n: 0 };
    buckets.set(id, b);
  }
  b.n += 1;
  return b.n <= limit;
}

const json = (status, obj) => new Response(JSON.stringify(obj), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
});

let tableReady = false;
async function ensureTable(env) {
  if (tableReady) return;
  await env.LOGI.prepare(
    `CREATE TABLE IF NOT EXISTS ranking_gry (
       id INTEGER PRIMARY KEY AUTOINCREMENT,
       nick TEXT NOT NULL,
       tryb TEXT NOT NULL CHECK (tryb IN ('dom','firma')),
       punkty INTEGER NOT NULL,
       ocena TEXT NOT NULL CHECK (ocena IN ('S','A','B','C','D')),
       budzet INTEGER NOT NULL,
       reputacja INTEGER NOT NULL,
       utworzono TEXT NOT NULL DEFAULT (datetime('now'))
     )`
  ).run();
  await env.LOGI.prepare(
    'CREATE INDEX IF NOT EXISTS idx_ranking_gry_punkty ON ranking_gry (punkty DESC)'
  ).run();
  tableReady = true;
}

async function topScores(env, tryb) {
  const sql = tryb
    ? 'SELECT nick, tryb, punkty, ocena, budzet, reputacja FROM ranking_gry WHERE tryb = ?1 ORDER BY punkty DESC, id ASC LIMIT 20'
    : 'SELECT nick, tryb, punkty, ocena, budzet, reputacja FROM ranking_gry ORDER BY punkty DESC, id ASC LIMIT 20';
  const stmt = tryb ? env.LOGI.prepare(sql).bind(tryb) : env.LOGI.prepare(sql);
  const { results } = await stmt.all();
  return results || [];
}

export function isRankingPath(pathname) {
  return pathname === RANKING_PATH || pathname === RANKING_PATH + '/';
}

export async function handleRanking(request, env) {
  const url = new URL(request.url);
  const ip = request.headers.get('CF-Connecting-IP') || 'brak-ip';
  if (!env.LOGI) return json(503, { blad: 'Ranking chwilowo niedostępny.' });

  if (request.method === 'GET') {
    if (!rateOk(ip, 'get')) return json(429, { blad: 'Za dużo zapytań. Spróbuj za chwilę.' });
    const tryb = url.searchParams.get('tryb');
    if (tryb !== null && !MODES.has(tryb)) return json(400, { blad: 'Nieprawidłowy tryb.' });
    try {
      await ensureTable(env);
      return json(200, { ranking: await topScores(env, tryb) });
    } catch {
      return json(503, { blad: 'Ranking chwilowo niedostępny.' });
    }
  }

  if (request.method !== 'POST') return json(405, { blad: 'Metoda niedozwolona.' });

  // Zapis tylko z własnej strony gry.
  const origin = request.headers.get('Origin');
  if (origin && origin !== url.origin) return json(403, { blad: 'Niedozwolone źródło.' });
  const sfs = request.headers.get('Sec-Fetch-Site');
  if (sfs && sfs !== 'same-origin' && sfs !== 'none') return json(403, { blad: 'Niedozwolone źródło.' });
  if (!(request.headers.get('Content-Type') || '').includes('application/json')) {
    return json(415, { blad: 'Oczekiwano JSON.' });
  }
  if (Number(request.headers.get('Content-Length') || 0) > MAX_BODY) {
    return json(413, { blad: 'Za duże żądanie.' });
  }
  if (!rateOk(ip, 'post')) return json(429, { blad: 'Za dużo zapisów. Spróbuj za chwilę.' });

  let body;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY) return json(413, { blad: 'Za duże żądanie.' });
    body = JSON.parse(text);
  } catch {
    return json(400, { blad: 'Nieprawidłowe dane.' });
  }
  const score = validateScore(body);
  if (!score) return json(400, { blad: 'Nieprawidłowy nick albo wynik.' });

  try {
    await ensureTable(env);
    await env.LOGI.prepare(
      'INSERT INTO ranking_gry (nick, tryb, punkty, ocena, budzet, reputacja) VALUES (?1, ?2, ?3, ?4, ?5, ?6)'
    ).bind(score.nick, score.tryb, score.punkty, score.ocena, score.budzet, score.reputacja).run();
    // Porządek: trzymamy tylko 500 najlepszych wpisów, reszta znika.
    await env.LOGI.prepare(
      'DELETE FROM ranking_gry WHERE id NOT IN (SELECT id FROM ranking_gry ORDER BY punkty DESC, id ASC LIMIT 500)'
    ).run();
    const ranking = await topScores(env, null);
    const pozycja = ranking.findIndex((r) => r.nick === score.nick && r.punkty === score.punkty) + 1;
    return json(201, { ok: true, pozycja: pozycja || null, ranking });
  } catch {
    return json(503, { blad: 'Ranking chwilowo niedostępny.' });
  }
}
