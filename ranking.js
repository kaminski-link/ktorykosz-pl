/* Ranking gry "14 dni do czystego konta" (GET/POST /api/gra/ranking).
   Publiczny endpoint zapisu, projektowany defensywnie pod audyt bezpieczeństwa:
   - tylko nick (bez kont, e-maili i danych osobowych), walidacja i filtr wulgaryzmów/linków,
   - jednorazowa sesja gry wydawana przez serwer na starcie, w bazie tylko jej hash,
   - minimalny czas gry, wygaśnięcie sesji i jednorazowe zużycie tokenu,
   - serwer przelicza punkty i ocenę ze składowych wyniku, zamiast ufać samej liczbie,
   - limit zapytań per adres IP w pamięci izolata (IP nie jest zapisywane),
   - zapytania do D1 wyłącznie parametryzowane, błędy bez szczegółów wewnętrznych,
   - zapis tylko z własnej domeny (Origin / Sec-Fetch-Site), mały limit rozmiaru ciała.
   To podnosi koszt fałszowania rankingu, ale gra nadal działa w przeglądarce,
   więc zdeterminowany klient może odtworzyć poprawne żądania. Pełna integralność
   wymagałaby liczenia przebiegu gry po stronie serwera. */

export const RANKING_PATH = '/api/gra/ranking';
export const SESSION_PATH = '/api/gra/sesja';
const MAX_BODY = 1024;
const NICK_MIN = 2, NICK_MAX = 16;
const SESSION_MIN_MS = 60_000;
const SESSION_TTL_MS = 6 * 60 * 60_000;
const MODE_CONFIG = {
  dom: { startBudget: 500, grades: { S: 650, A: 500, B: 350, C: 200 } },
  firma: { startBudget: 1600, grades: { S: 820, A: 640, B: 440, C: 260 } },
};
const MODES = new Set(Object.keys(MODE_CONFIG));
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

function gradeFor(tryb, punkty) {
  const grades = MODE_CONFIG[tryb].grades;
  if (punkty >= grades.S) return 'S';
  if (punkty >= grades.A) return 'A';
  if (punkty >= grades.B) return 'B';
  if (punkty >= grades.C) return 'C';
  return 'D';
}

export function validateScore(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const nick = cleanNick(body.nick);
  if (!nick) return null;
  if (!MODES.has(body.tryb) || !GRADES.has(body.ocena)) return null;
  if (typeof body.token !== 'string' || !/^[A-Za-z0-9_-]{32,128}$/.test(body.token)) return null;

  const punkty = intIn(body.punkty, LIMITS.punkty);
  const reputacja = intIn(body.reputacja, LIMITS.reputacja);
  const poprawne = intIn(body.poprawne, [0, 6]);
  const bledne = intIn(body.bledne, [0, 6]);
  const punktyMini = intIn(body.punktyMini, [0, 240]);
  const budzet = typeof body.budzet === 'number' && Number.isFinite(body.budzet)
    && body.budzet >= LIMITS.budzet[0] && body.budzet <= LIMITS.budzet[1]
    && Math.abs(body.budzet * 100 - Math.round(body.budzet * 100)) < 0.000001
    ? body.budzet : null;
  const czas = typeof body.czas === 'number' && Number.isFinite(body.czas)
    && body.czas >= 0 && body.czas <= 20
    && Math.abs(body.czas * 10 - Math.round(body.czas * 10)) < 0.000001
    ? body.czas : null;
  if ([punkty, reputacja, poprawne, bledne, punktyMini, budzet, czas].some((v) => v === null)) return null;
  if (poprawne + bledne !== 6) return null;

  // Ta sama formuła co scoreOf() w grze. Składowe służą tylko do weryfikacji
  // i nie są zapisywane w rankingu.
  const obliczonePunkty = Math.round(
    (budzet - MODE_CONFIG[body.tryb].startBudget)
    + (reputacja - 50) * 10
    + czas * 10
    + poprawne * 20
    - bledne * 30
    + punktyMini,
  );
  if (obliczonePunkty !== punkty || gradeFor(body.tryb, punkty) !== body.ocena) return null;

  return {
    nick,
    tryb: body.tryb,
    ocena: body.ocena,
    punkty,
    budzet: Math.round(budzet),
    reputacja,
    token: body.token,
  };
}

// Limit per IP w pamięci izolata: odczyt hojnie, zapis rzadko (gra trwa kilka minut).
const buckets = new Map();
function rateOk(ip, kind, now = Date.now()) {
  const limit = kind === 'post' ? 5 : kind === 'session' ? 20 : 120;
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
  await env.LOGI.prepare(
    `CREATE TABLE IF NOT EXISTS ranking_sesje (
       token_hash TEXT PRIMARY KEY,
       tryb TEXT NOT NULL CHECK (tryb IN ('dom','firma')),
       utworzono_ms INTEGER NOT NULL,
       wygasa_ms INTEGER NOT NULL,
       zuzyto_ms INTEGER
     )`
  ).run();
  await env.LOGI.prepare(
    'CREATE INDEX IF NOT EXISTS idx_ranking_sesje_wygasa ON ranking_sesje (wygasa_ms)'
  ).run();
  // Jednorazowe sprzątanie wpisu testowego z wdrożenia gry 13.12.2026.
  // Warunki są celowo wąskie, żeby nie usuwać późniejszych wyników graczy.
  await env.LOGI.prepare(
    `DELETE FROM ranking_gry
     WHERE id = 1 AND nick = 'TestWdrozenia' AND punkty = 123
       AND utworzono = '2026-12-13 09:12:54'`
  ).run();
  await env.LOGI.prepare('DELETE FROM ranking_sesje WHERE wygasa_ms < ?1')
    .bind(Date.now()).run();
  tableReady = true;
}

async function topScores(env, tryb) {
  const sql = tryb
    ? 'SELECT id, nick, tryb, punkty, ocena, budzet, reputacja FROM ranking_gry WHERE tryb = ?1 ORDER BY punkty DESC, id ASC LIMIT 20'
    : 'SELECT id, nick, tryb, punkty, ocena, budzet, reputacja FROM ranking_gry ORDER BY punkty DESC, id ASC LIMIT 20';
  const stmt = tryb ? env.LOGI.prepare(sql).bind(tryb) : env.LOGI.prepare(sql);
  const { results } = await stmt.all();
  return results || [];
}

const publicRanking = (rows) => rows.map(({ id: _id, ...row }) => row);

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function newSessionToken() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function sameOriginPost(request, url) {
  const origin = request.headers.get('Origin');
  if (origin && origin !== url.origin) return false;
  const sfs = request.headers.get('Sec-Fetch-Site');
  if (sfs && sfs !== 'same-origin' && sfs !== 'none') return false;
  return true;
}

async function readJsonBody(request) {
  if (!(request.headers.get('Content-Type') || '').includes('application/json')) {
    return { error: json(415, { blad: 'Oczekiwano JSON.' }) };
  }
  if (Number(request.headers.get('Content-Length') || 0) > MAX_BODY) {
    return { error: json(413, { blad: 'Za duże żądanie.' }) };
  }
  try {
    const text = await request.text();
    if (text.length > MAX_BODY) return { error: json(413, { blad: 'Za duże żądanie.' }) };
    return { body: JSON.parse(text) };
  } catch {
    return { error: json(400, { blad: 'Nieprawidłowe dane.' }) };
  }
}

async function handleSession(request, env, url, ip) {
  if (request.method !== 'POST') return json(405, { blad: 'Metoda niedozwolona.' });
  if (!sameOriginPost(request, url)) return json(403, { blad: 'Niedozwolone źródło.' });
  if (!rateOk(ip, 'session')) return json(429, { blad: 'Za dużo sesji gry. Spróbuj za chwilę.' });
  const { body, error } = await readJsonBody(request);
  if (error) return error;
  if (!body || typeof body !== 'object' || Array.isArray(body) || !MODES.has(body.tryb)) {
    return json(400, { blad: 'Nieprawidłowy tryb gry.' });
  }

  try {
    await ensureTable(env);
    const now = Date.now();
    const token = newSessionToken();
    const tokenHash = await sha256Hex(token);
    await env.LOGI.prepare(
      'INSERT INTO ranking_sesje (token_hash, tryb, utworzono_ms, wygasa_ms) VALUES (?1, ?2, ?3, ?4)'
    ).bind(tokenHash, body.tryb, now, now + SESSION_TTL_MS).run();
    return json(201, {
      token,
      minimalnyCzasSekund: SESSION_MIN_MS / 1000,
      waznyDo: new Date(now + SESSION_TTL_MS).toISOString(),
    });
  } catch {
    return json(503, { blad: 'Ranking chwilowo niedostępny.' });
  }
}

export function isRankingPath(pathname) {
  return pathname === RANKING_PATH || pathname === RANKING_PATH + '/'
    || pathname === SESSION_PATH || pathname === SESSION_PATH + '/';
}

export async function handleRanking(request, env) {
  const url = new URL(request.url);
  const ip = request.headers.get('CF-Connecting-IP') || 'brak-ip';
  if (!env.LOGI) return json(503, { blad: 'Ranking chwilowo niedostępny.' });

  if (url.pathname === SESSION_PATH || url.pathname === SESSION_PATH + '/') {
    return handleSession(request, env, url, ip);
  }

  if (request.method === 'GET') {
    if (!rateOk(ip, 'get')) return json(429, { blad: 'Za dużo zapytań. Spróbuj za chwilę.' });
    const tryb = url.searchParams.get('tryb');
    if (tryb !== null && !MODES.has(tryb)) return json(400, { blad: 'Nieprawidłowy tryb.' });
    try {
      await ensureTable(env);
      return json(200, { ranking: publicRanking(await topScores(env, tryb)) });
    } catch {
      return json(503, { blad: 'Ranking chwilowo niedostępny.' });
    }
  }

  if (request.method !== 'POST') return json(405, { blad: 'Metoda niedozwolona.' });
  if (!sameOriginPost(request, url)) return json(403, { blad: 'Niedozwolone źródło.' });
  if (!rateOk(ip, 'post')) return json(429, { blad: 'Za dużo zapisów. Spróbuj za chwilę.' });

  const { body, error } = await readJsonBody(request);
  if (error) return error;
  const score = validateScore(body);
  if (!score) return json(400, { blad: 'Nieprawidłowy nick albo wynik.' });

  try {
    await ensureTable(env);

    // Ten sam wynik pod tym samym nickiem w ciągu godziny traktujemy jako dublet.
    // Sprawdzamy przed zużyciem sesji, żeby uczciwy gracz nie tracił tokenu.
    const { results: duplicates } = await env.LOGI.prepare(
      `SELECT id FROM ranking_gry
       WHERE nick = ?1 AND tryb = ?2 AND punkty = ?3
         AND utworzono >= datetime('now', '-1 hour')
       LIMIT 1`
    ).bind(score.nick, score.tryb, score.punkty).all();
    if (duplicates && duplicates.length > 0) {
      return json(409, { blad: 'Ten wynik jest już zapisany w rankingu.' });
    }

    const now = Date.now();
    const tokenHash = await sha256Hex(score.token);
    const claim = await env.LOGI.prepare(
      `UPDATE ranking_sesje SET zuzyto_ms = ?1
       WHERE token_hash = ?2 AND tryb = ?3 AND zuzyto_ms IS NULL
         AND utworzono_ms <= ?4 AND wygasa_ms >= ?1`
    ).bind(now, tokenHash, score.tryb, now - SESSION_MIN_MS).run();
    if (!claim.meta || claim.meta.changes !== 1) {
      return json(403, {
        blad: 'Sesja gry jest nieprawidłowa, zużyta, wygasła albo gra trwała za krótko. Zagraj jeszcze raz.',
      });
    }

    const inserted = await env.LOGI.prepare(
      'INSERT INTO ranking_gry (nick, tryb, punkty, ocena, budzet, reputacja) VALUES (?1, ?2, ?3, ?4, ?5, ?6)'
    ).bind(score.nick, score.tryb, score.punkty, score.ocena, score.budzet, score.reputacja).run();
    await env.LOGI.prepare('DELETE FROM ranking_sesje WHERE token_hash = ?1')
      .bind(tokenHash).run();
    // Porządek: trzymamy tylko 500 najlepszych wpisów, reszta znika.
    await env.LOGI.prepare(
      'DELETE FROM ranking_gry WHERE id NOT IN (SELECT id FROM ranking_gry ORDER BY punkty DESC, id ASC LIMIT 500)'
    ).run();
    const ranking = await topScores(env, null);
    const insertedId = inserted.meta && inserted.meta.last_row_id;
    const pozycja = ranking.findIndex((r) => r.id === insertedId) + 1;
    return json(201, { ok: true, pozycja: pozycja || null, ranking: publicRanking(ranking) });
  } catch {
    return json(503, { blad: 'Ranking chwilowo niedostępny.' });
  }
}
