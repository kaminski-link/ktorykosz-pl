import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handleRanking, cleanNick, validateScore } from '../ranking.js';

// Prosta atrapa D1: trzyma wiersze w pamięci, rozumie zapytania ranking.js.
function fakeDb() {
  const rows = [];
  const sessions = new Map();
  let id = 0;
  return {
    rows,
    sessions,
    prepare(sql) {
      let bound = [];
      const stmt = {
        bind(...args) { bound = args; return stmt; },
        async run() {
          let changes = 0;
          let lastRowId = 0;
          if (sql.startsWith('INSERT INTO ranking_gry')) {
            const row = {
              id: ++id,
              nick: bound[0],
              tryb: bound[1],
              punkty: bound[2],
              ocena: bound[3],
              budzet: bound[4],
              reputacja: bound[5],
              utworzono: new Date().toISOString().slice(0, 19).replace('T', ' '),
            };
            rows.push(row);
            changes = 1;
            lastRowId = row.id;
          } else if (sql.startsWith('INSERT INTO ranking_sesje')) {
            sessions.set(bound[0], {
              token_hash: bound[0],
              tryb: bound[1],
              utworzono_ms: bound[2],
              wygasa_ms: bound[3],
              zuzyto_ms: null,
            });
            changes = 1;
          } else if (sql.startsWith('UPDATE ranking_sesje')) {
            const [now, hash, tryb, latestStart] = bound;
            const session = sessions.get(hash);
            if (session && session.tryb === tryb && session.zuzyto_ms === null
              && session.utworzono_ms <= latestStart && session.wygasa_ms >= now) {
              session.zuzyto_ms = now;
              changes = 1;
            }
          } else if (sql.startsWith('DELETE FROM ranking_sesje WHERE token_hash')) {
            changes = sessions.delete(bound[0]) ? 1 : 0;
          } else if (sql.startsWith('DELETE FROM ranking_sesje WHERE wygasa_ms')) {
            for (const [hash, session] of sessions) {
              if (session.wygasa_ms < bound[0]) {
                sessions.delete(hash);
                changes += 1;
              }
            }
          } else if (sql.includes("nick = 'TestWdrozenia'")) {
            const before = rows.length;
            for (let i = rows.length - 1; i >= 0; i -= 1) {
              const r = rows[i];
              if (r.id === 1 && r.nick === 'TestWdrozenia' && r.punkty === 123
                && r.utworzono === '2026-12-13 09:12:54') rows.splice(i, 1);
            }
            changes = before - rows.length;
          } else if (sql.startsWith('DELETE FROM ranking_gry WHERE id NOT IN')) {
            rows.sort((a, b) => b.punkty - a.punkty || a.id - b.id);
            changes = Math.max(0, rows.length - 500);
            rows.splice(500);
          }
          return { success: true, meta: { changes, last_row_id: lastRowId } };
        },
        async all() {
          if (sql.includes("utworzono >= datetime('now', '-1 hour')")) {
            const cutoff = Date.now() - 60 * 60_000;
            return {
              results: rows.filter((r) => r.nick === bound[0] && r.tryb === bound[1]
                && r.punkty === bound[2]
                && Date.parse(`${r.utworzono.replace(' ', 'T')}Z`) >= cutoff)
                .map((r) => ({ id: r.id })),
            };
          }
          let out = rows.slice().sort((a, b) => b.punkty - a.punkty || a.id - b.id);
          if (sql.includes('WHERE tryb')) out = out.filter((r) => r.tryb === bound[0]);
          return { results: out.slice(0, 20) };
        },
      };
      return stmt;
    },
  };
}

const env = () => ({ LOGI: fakeDb() });
let ipCounter = 10;
const nextIp = () => `1.2.3.${ipCounter += 1}`;
const post = (body, headers = {}) => new Request('https://ktorykosz.pl/api/gra/ranking', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    Origin: 'https://ktorykosz.pl',
    'CF-Connecting-IP': nextIp(),
    ...headers,
  },
  body: JSON.stringify(body),
});
const sessionPost = (tryb = 'dom', headers = {}) => new Request('https://ktorykosz.pl/api/gra/sesja', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    Origin: 'https://ktorykosz.pl',
    'CF-Connecting-IP': nextIp(),
    ...headers,
  },
  body: JSON.stringify({ tryb }),
});
const get = (qs = '') => new Request('https://ktorykosz.pl/api/gra/ranking' + qs, {
  headers: { 'CF-Connecting-IP': nextIp() },
});

// Dom: (812 - 500) + (84 - 50) * 10 + 6 * 10 + 6 * 20 - 0 + 0 = 832, ocena S.
const good = {
  nick: 'Eko Kasia',
  tryb: 'dom',
  punkty: 832,
  ocena: 'S',
  budzet: 812,
  reputacja: 84,
  czas: 6,
  poprawne: 6,
  bledne: 0,
  punktyMini: 0,
  token: 'a'.repeat(43),
};
// Firma: (2400 - 1600) + (84 - 50) * 10 + 6 * 10 + 6 * 20 = 1320, ocena S.
const goodFirma = {
  ...good,
  nick: 'Firma Jan',
  tryb: 'firma',
  punkty: 1320,
  budzet: 2400,
};

async function startSession(e, tryb = 'dom', ageMs = 61_000) {
  const res = await handleRanking(sessionPost(tryb), e);
  assert.equal(res.status, 201);
  const data = await res.json();
  assert.match(data.token, /^[A-Za-z0-9_-]{43}$/);
  assert.equal(data.minimalnyCzasSekund, 60);
  for (const session of e.LOGI.sessions.values()) session.utworzono_ms -= ageMs;
  return data.token;
}

test('nick: poprawne i odrzucane', () => {
  assert.equal(cleanNick('Eko Kasia'), 'Eko Kasia');
  assert.equal(cleanNick('  Żaba-7 '), 'Żaba-7');
  assert.equal(cleanNick('x'), null);
  assert.equal(cleanNick('a'.repeat(17)), null);
  assert.equal(cleanNick('www.zly.pl'), null);
  assert.equal(cleanNick('jan@przyklad.pl'), null);
  assert.equal(cleanNick('kurwa123'), null);
  assert.equal(cleanNick('k u r w a'), null);
  assert.equal(cleanNick('600100200'), null);
  assert.equal(cleanNick('<script>'), null);
  assert.equal(cleanNick(42), null);
});

test('walidacja wyniku: granice, formuła i ocena', () => {
  assert.ok(validateScore(good));
  assert.equal(validateScore({ ...good, punkty: 99999 }), null);
  assert.equal(validateScore({ ...good, punkty: 831 }), null);
  assert.equal(validateScore({ ...good, ocena: 'A' }), null);
  assert.equal(validateScore({ ...good, poprawne: 5, bledne: 0 }), null);
  assert.equal(validateScore({ ...good, punktyMini: 241 }), null);
  assert.equal(validateScore({ ...good, czas: 6.15 }), null);
  assert.equal(validateScore({ ...good, token: 'krotki' }), null);
  assert.equal(validateScore({ ...good, tryb: 'admin' }), null);
  assert.equal(validateScore({ ...good, reputacja: 101 }), null);
  assert.equal(validateScore(null), null);
});

test('sesja jest wymagana, jednorazowa i ma minimalny czas gry', async () => {
  const e = env();

  let res = await handleRanking(post(good), e);
  assert.equal(res.status, 403);

  const token = await startSession(e, 'dom', 0);
  res = await handleRanking(post({ ...good, token }), e);
  assert.equal(res.status, 403);
  assert.equal(e.LOGI.rows.length, 0);

  for (const session of e.LOGI.sessions.values()) session.utworzono_ms -= 61_000;
  res = await handleRanking(post({ ...good, token }), e);
  assert.equal(res.status, 201);
  assert.equal(e.LOGI.sessions.size, 0);

  res = await handleRanking(post({ ...good, nick: 'Inna Kasia', token }), e);
  assert.equal(res.status, 403);
  assert.equal(e.LOGI.rows.length, 1);
});

test('zapis i odczyt rankingu', async () => {
  const e = env();
  let token = await startSession(e, 'dom');
  let res = await handleRanking(post({ ...good, token }), e);
  assert.equal(res.status, 201);
  let data = await res.json();
  assert.equal(data.pozycja, 1);
  assert.equal(data.ranking[0].nick, 'Eko Kasia');
  assert.equal(data.ranking[0].id, undefined);

  token = await startSession(e, 'firma');
  res = await handleRanking(post({ ...goodFirma, token }), e);
  assert.equal(res.status, 201);
  res = await handleRanking(get(), e);
  data = await res.json();
  assert.deepEqual(data.ranking.map((r) => r.nick), ['Firma Jan', 'Eko Kasia']);
  res = await handleRanking(get('?tryb=dom'), e);
  data = await res.json();
  assert.deepEqual(data.ranking.map((r) => r.nick), ['Eko Kasia']);
  res = await handleRanking(get('?tryb=zly'), e);
  assert.equal(res.status, 400);
});

test('dublet w ciągu godziny nie zużywa sesji', async () => {
  const e = env();
  let token = await startSession(e, 'dom');
  assert.equal((await handleRanking(post({ ...good, token }), e)).status, 201);

  token = await startSession(e, 'dom');
  const res = await handleRanking(post({ ...good, token }), e);
  assert.equal(res.status, 409);
  assert.equal(e.LOGI.sessions.size, 1);
  assert.equal(e.LOGI.rows.length, 1);
});

test('sprzątanie usuwa tylko dokładny wpis TestWdrozenia', async () => {
  // Świeży moduł symuluje nowy izolat Workera po wdrożeniu.
  const fresh = await import('../ranking.js?cleanup-test');
  const e = env();
  e.LOGI.rows.push(
    { id: 1, nick: 'TestWdrozenia', tryb: 'dom', punkty: 123, ocena: 'B', budzet: 700, reputacja: 75, utworzono: '2026-12-13 09:12:54' },
    { id: 2, nick: 'TestWdrozenia', tryb: 'dom', punkty: 123, ocena: 'B', budzet: 700, reputacja: 75, utworzono: '2026-12-22 16:00:00' },
  );
  const res = await fresh.handleRanking(get(), e);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.ranking.length, 1);
  assert.equal(e.LOGI.rows[0].id, 2);
});

test('odrzucenia: obce źródło, zły nick, metoda, brak bazy', async () => {
  const e = env();
  assert.equal((await handleRanking(post(good, { Origin: 'https://zla.example' }), e)).status, 403);
  assert.equal((await handleRanking(sessionPost('dom', { Origin: 'https://zla.example' }), e)).status, 403);
  assert.equal((await handleRanking(post({ ...good, nick: 'kurwa' }), e)).status, 400);
  assert.equal((await handleRanking(new Request('https://ktorykosz.pl/api/gra/ranking', { method: 'DELETE' }), e)).status, 405);
  assert.equal((await handleRanking(get(), {})).status, 503);
});
