import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handleRanking, cleanNick, validateScore } from '../ranking.js';

// Prosta atrapa D1: trzyma wiersze w pamięci, rozumie zapytania ranking.js.
function fakeDb() {
  const rows = [];
  let id = 0;
  return {
    rows,
    prepare(sql) {
      let bound = [];
      const stmt = {
        bind(...args) { bound = args; return stmt; },
        async run() {
          if (sql.startsWith('INSERT INTO ranking_gry')) {
            rows.push({ id: ++id, nick: bound[0], tryb: bound[1], punkty: bound[2], ocena: bound[3], budzet: bound[4], reputacja: bound[5] });
          } else if (sql.startsWith('DELETE FROM ranking_gry')) {
            rows.sort((a, b) => b.punkty - a.punkty || a.id - b.id);
            rows.splice(500);
          }
          return { success: true };
        },
        async all() {
          let out = rows.slice().sort((a, b) => b.punkty - a.punkty || a.id - b.id);
          if (sql.includes('WHERE tryb')) out = out.filter((r) => r.tryb === bound[0]);
          return { results: out.slice(0, 20).map(({ id: _id, ...r }) => r) };
        },
      };
      return stmt;
    },
  };
}
const env = () => ({ LOGI: fakeDb() });
const post = (body, headers = {}) => new Request('https://ktorykosz.pl/api/gra/ranking', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Origin: 'https://ktorykosz.pl', 'CF-Connecting-IP': '1.2.3.4', ...headers },
  body: JSON.stringify(body),
});
const get = (qs = '') => new Request('https://ktorykosz.pl/api/gra/ranking' + qs, {
  headers: { 'CF-Connecting-IP': '1.2.3.4' },
});
const good = { nick: 'Eko Kasia', tryb: 'dom', punkty: 640, ocena: 'A', budzet: 812, reputacja: 84 };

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

test('walidacja wyniku: granice i listy zamknięte', () => {
  assert.ok(validateScore(good));
  assert.equal(validateScore({ ...good, punkty: 99999 }), null);
  assert.equal(validateScore({ ...good, punkty: 12.5 }), null);
  assert.equal(validateScore({ ...good, tryb: 'admin' }), null);
  assert.equal(validateScore({ ...good, ocena: 'X' }), null);
  assert.equal(validateScore({ ...good, reputacja: 101 }), null);
  assert.equal(validateScore(null), null);
});

test('zapis i odczyt rankingu', async () => {
  const e = env();
  let res = await handleRanking(post(good), e);
  assert.equal(res.status, 201);
  let data = await res.json();
  assert.equal(data.pozycja, 1);
  assert.equal(data.ranking[0].nick, 'Eko Kasia');

  res = await handleRanking(post({ ...good, nick: 'Firma Jan', tryb: 'firma', punkty: 900 }), e);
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

test('odrzucenia: obce źródło, zły nick, metoda, brak bazy', async () => {
  const e = env();
  assert.equal((await handleRanking(post(good, { Origin: 'https://zla.example' }), e)).status, 403);
  assert.equal((await handleRanking(post({ ...good, nick: 'kurwa' }), e)).status, 400);
  assert.equal((await handleRanking(new Request('https://ktorykosz.pl/api/gra/ranking', { method: 'DELETE' }), e)).status, 405);
  assert.equal((await handleRanking(get(), {})).status, 503);
});
