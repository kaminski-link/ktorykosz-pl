import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { handleApi } from '../api.js';

// Dawny jawny klucz demo: po audycie 13.12.2026 ma być odrzucany także na produkcji.
const DEMO = 'kk_demo_McSFRx8FscxxLxzEow31mehT';
const GMINA_KEY = 'kk_test_' + 'x'.repeat(32);
const LIMITED_KEY = 'kk_test_' + 'y'.repeat(32);
const hash = (k) => createHash('sha256').update(k).digest('hex');
const env = { API_KEYS_HASHES: JSON.stringify({
  [hash(GMINA_KEY)]: { gmina: 'testowa', limit: 600 },
  [hash(LIMITED_KEY)]: { gmina: 'limitowana', limit: 5 },
}) };
const req = (path, key, opts = {}) => new Request(`https://ktorykosz.pl${path}`, {
  ...opts,
  headers: { ...(key ? { 'X-Api-Key': key } : {}), 'CF-Connecting-IP': opts.ip || '203.0.113.1', ...(opts.headers || {}) },
});

test('meta i openapi bez klucza', async () => {
  const meta = await handleApi(req('/api/v1/meta'), env);
  assert.equal(meta.status, 200);
  const body = await meta.json();
  assert.ok(body.data.liczba_przedmiotow > 1000);
  const spec = await handleApi(req('/api/v1/openapi.json'), env);
  assert.equal(spec.status, 200);
  assert.equal((await spec.json()).openapi, '3.1.0');
});

test('brak klucza i zły klucz dają 401 bez szczegółów', async () => {
  for (const key of [null, 'kk_zly_klucz', 'x'.repeat(500)]) {
    const res = await handleApi(req('/api/v1/pojemniki', key), env);
    assert.equal(res.status, 401);
    assert.equal((await res.json()).error.code, 'unauthorized');
  }
});

test('pojemniki z kluczem gminy: bez CORS, z nagłówkami limitów i ETag', async () => {
  const res = await handleApi(req('/api/v1/pojemniki', GMINA_KEY), env);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), null);
  assert.ok(res.headers.get('X-RateLimit-Limit'));
  assert.ok(res.headers.get('ETag'));
  assert.equal((await res.json()).data.length, 7);
});

test('klucz demo wyłączony, także przy ustawionym sekrecie', async () => {
  const res = await handleApi(req('/api/v1/pojemniki', DEMO), env);
  assert.equal(res.status, 401);
  assert.equal(res.headers.get('Cache-Control'), 'no-store');
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), null);
});

test('bez sekretu: meta działa, dane gmin niedostępne', async () => {
  assert.equal((await handleApi(req('/api/v1/meta'), {})).status, 200);
  assert.equal((await handleApi(req('/api/v1/pojemniki', GMINA_KEY), {})).status, 401);
});

test('CORS tylko na trasach bez klucza, preflight trasy z kluczem bez CORS', async () => {
  const meta = await handleApi(req('/api/v1/meta'), env);
  assert.equal(meta.headers.get('Access-Control-Allow-Origin'), '*');
  const prePublic = await handleApi(req('/api/v1/meta', null, { method: 'OPTIONS' }), env);
  assert.equal(prePublic.headers.get('Access-Control-Allow-Origin'), '*');
  const preKey = await handleApi(req('/api/v1/pojemniki', null, { method: 'OPTIONS' }), env);
  assert.equal(preKey.status, 204);
  assert.equal(preKey.headers.get('Access-Control-Allow-Origin'), null);
});

test('no-store na wyszukiwaniu i 401, ETag daje 304', async () => {
  const szukaj = await handleApi(req('/api/v1/szukaj?q=styropian', GMINA_KEY), env);
  assert.equal(szukaj.headers.get('Cache-Control'), 'no-store');
  const brak = await handleApi(req('/api/v1/szukaj?q=styropian'), env);
  assert.equal(brak.status, 401);
  assert.equal(brak.headers.get('Cache-Control'), 'no-store');
  const meta = await handleApi(req('/api/v1/meta'), env);
  const etag = meta.headers.get('ETag');
  assert.ok(etag);
  const notModified = await handleApi(req('/api/v1/meta', null, { headers: { 'If-None-Match': etag } }), env);
  assert.equal(notModified.status, 304);
});

test('log API bez q, IP i klucza', async () => {
  const lines = [];
  const orig = console.log;
  console.log = (l) => lines.push(l);
  try { await handleApi(req('/api/v1/szukaj?q=tajnehaslo', GMINA_KEY), env); }
  finally { console.log = orig; }
  assert.equal(lines.length, 1);
  const entry = JSON.parse(lines[0]);
  assert.equal(entry.path, '/api/v1/szukaj');
  assert.equal(entry.gmina, 'testowa');
  assert.equal(entry.status, 200);
  assert.ok(!lines[0].includes('tajnehaslo'));
  assert.ok(!lines[0].includes('203.0.113'));
  assert.ok(!lines[0].includes(GMINA_KEY));
});

test('lista przedmiotów: paginacja i filtr pojemnika', async () => {
  const res = await handleApi(req('/api/v1/przedmioty?per_page=5&page=2&pojemnik=szklo', GMINA_KEY), env);
  const body = await res.json();
  assert.equal(res.status, 200);
  assert.equal(body.data.length, 5);
  assert.ok(body.data.every((i) => i.pojemnik === 'szklo'));
  assert.ok(body.meta.total > 5);
});

test('karta przedmiotu i 404', async () => {
  const ok = await handleApi(req('/api/v1/przedmioty/karton-po-mleku', GMINA_KEY), env);
  assert.equal(ok.status, 200);
  assert.equal((await ok.json()).data.slug, 'karton-po-mleku');
  const brak = await handleApi(req('/api/v1/przedmioty/nie-ma-takiego', GMINA_KEY), env);
  assert.equal(brak.status, 404);
});

test('wyszukiwanie po nazwie i aliasie, bez polskich znaków', async () => {
  const res = await handleApi(req('/api/v1/szukaj?q=styropian', GMINA_KEY), env);
  const body = await res.json();
  assert.equal(res.status, 200);
  assert.ok(body.data.length > 0);
  assert.ok(body.data[0].nazwa.toLowerCase().includes('styropian'));
});

test('błędne parametry dają 400', async () => {
  for (const path of ['/api/v1/przedmioty?per_page=1000', '/api/v1/przedmioty?pojemnik=nieznany', '/api/v1/przedmioty/ZLY%20SLUG', '/api/v1/szukaj?q=a', '/api/v1/szukaj?q=' + 'a'.repeat(100), '/api/v1/szukaj']) {
    const res = await handleApi(req(path, GMINA_KEY), env);
    assert.equal(res.status, 400, path);
  }
});

test('punkty leków: znana gmina pusta lista, nieznana 404', async () => {
  const ok = await handleApi(req('/api/v1/gminy/tomaszow-mazowiecki/punkty-lekow', GMINA_KEY), env);
  assert.equal(ok.status, 200);
  assert.deepEqual((await ok.json()).data, []);
  const brak = await handleApi(req('/api/v1/gminy/nieznana/punkty-lekow', GMINA_KEY), env);
  assert.equal(brak.status, 404);
});

test('limit klucza gminy: po przekroczeniu 429 z Retry-After', async () => {
  let last;
  for (let i = 0; i < 7; i++) last = await handleApi(req('/api/v1/pojemniki', LIMITED_KEY, { ip: '203.0.113.9' }), env);
  assert.equal(last.status, 429);
  assert.ok(Number(last.headers.get('Retry-After')) >= 1);
});

test('metody inne niż GET i preflight CORS', async () => {
  const post = await handleApi(req('/api/v1/pojemniki', GMINA_KEY, { method: 'POST' }), env);
  assert.equal(post.status, 405);
  const pre = await handleApi(req('/api/v1/meta', null, { method: 'OPTIONS' }), env);
  assert.equal(pre.status, 204);
  assert.equal(pre.headers.get('Access-Control-Allow-Origin'), '*');
});

test('nieznany endpoint 404 w jednolitym formacie', async () => {
  const res = await handleApi(req('/api/v1/cokolwiek', GMINA_KEY), env);
  assert.equal(res.status, 404);
  assert.equal((await res.json()).error.code, 'not_found');
});
