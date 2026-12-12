/* Publiczne API v1 Który kosz: tylko odczyt, bez danych osobowych.
   Endpointy danych wymagają klucza gminy w nagłówku X-Api-Key (albo Authorization: Bearer).
   W środowisku trzymamy wyłącznie hashe SHA-256 kluczy (sekret API_KEYS_HASHES, JSON:
   {"<sha256hex>": {"gmina": "slug-gminy", "limit": 600}}). Klucz demonstracyjny jest jawny
   w dokumentacji, ma niski limit i służy tylko do testów.
   Limity: okno 60 s, per klucz i per adres IP, w pamięci izolata Workera.
   To ochrona przed nadużyciem, nie rozliczenie: przy wielu izolatach limit jest przybliżony. */
import { META, POJEMNIKI, PRZEDMIOTY } from './api-dane.js';

export const API_PREFIX = '/api/v1';
const DEMO_HASH = '0b195feff8b46ef2c64dea2bab9f1ff9436ecd3bc5db15fd0c3f3fa48615bad2';
const DEMO_LIMIT = 60; // zapytań na minutę
const DEFAULT_LIMIT = 600;
const IP_LIMIT = 300;
const WINDOW_MS = 60_000;
const MAX_BUCKETS = 10_000;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const POJEMNIK_IDS = new Set(POJEMNIKI.map((p) => p.id));
// Gminy z danymi lokalnymi. Puste, dopóki dane nie zostaną zweryfikowane z urzędem.
const GMINY = { 'tomaszow-mazowiecki': { nazwa: 'Tomaszów Mazowiecki', punkty_lekow: [] } };

const bySlug = new Map(PRZEDMIOTY.map((i) => [i.slug, i]));
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').replace(/[^a-z0-9]+/g, ' ').trim();
const searchIndex = PRZEDMIOTY.map((i) => ({
  item: i,
  name: norm(i.nazwa),
  aliases: i.aliasy.map(norm),
}));

const buckets = new Map();
function rateLimit(id, limit, now = Date.now()) {
  let b = buckets.get(id);
  if (!b || now - b.start > WINDOW_MS) {
    if (buckets.size >= MAX_BUCKETS) buckets.clear();
    b = { start: now, n: 0 };
    buckets.set(id, b);
  }
  b.n += 1;
  return { ok: b.n <= limit, limit, remaining: Math.max(0, limit - b.n), reset: Math.ceil((b.start + WINDOW_MS) / 1000) };
}

async function sha256hex(s) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
// Porównanie w stałym czasie dla hashy o tej samej długości.
function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

function parseKeys(env) {
  try {
    const parsed = JSON.parse(env.API_KEYS_HASHES || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch { return {}; }
}

async function authenticate(request, env) {
  const header = request.headers.get('X-Api-Key') || '';
  const bearer = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  const key = (header || bearer).trim();
  if (!key || key.length > 200) return null;
  const hash = await sha256hex(key);
  if (safeEqual(hash, DEMO_HASH)) return { gmina: 'demo', limit: DEMO_LIMIT, demo: true };
  for (const [h, info] of Object.entries(parseKeys(env))) {
    if (safeEqual(hash, h.toLowerCase())) {
      const limit = Number(info?.limit);
      return { gmina: String(info?.gmina || 'gmina').slice(0, 64), limit: Number.isFinite(limit) && limit > 0 ? Math.min(limit, 100_000) : DEFAULT_LIMIT, demo: false };
    }
  }
  return null;
}

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'X-Api-Key, Authorization, Content-Type',
  'Access-Control-Max-Age': '86400',
};
function json(status, body, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'private, max-age=300',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      ...CORS, ...extra,
    },
  });
}
const error = (status, code, message, extra) => json(status, { error: { code, message } }, extra);

function intParam(url, name, def, min, max) {
  const raw = url.searchParams.get(name);
  if (raw === null) return def;
  if (!/^\d+$/.test(raw)) return null;
  const n = Number(raw);
  return n >= min && n <= max ? n : null;
}

function search(q, limit) {
  const nq = norm(q);
  const tokens = nq.split(' ').filter(Boolean);
  const scored = [];
  for (const { item, name, aliases } of searchIndex) {
    let score = 0;
    if (name === nq) score = 100;
    else if (aliases.includes(nq)) score = 95;
    else if (name.startsWith(nq)) score = 80;
    else if (aliases.some((a) => a.startsWith(nq))) score = 75;
    else if (name.includes(nq)) score = 60;
    else if (aliases.some((a) => a.includes(nq))) score = 55;
    else if (tokens.length > 1 && tokens.every((t) => name.includes(t) || aliases.some((a) => a.includes(t)))) score = 40;
    if (score) scored.push({ score, item });
  }
  return scored.sort((a, b) => b.score - a.score || a.item.nazwa.localeCompare(b.item.nazwa, 'pl'))
    .slice(0, limit)
    .map(({ item }) => ({ slug: item.slug, nazwa: item.nazwa, pojemnik: item.pojemnik, etykieta: item.etykieta, odpowiedz: item.odpowiedz, roznice_lokalne: item.roznice_lokalne, url: item.url }));
}

const OPENAPI = {
  openapi: '3.1.0',
  info: { title: 'Który kosz API', version: '1.0.0', description: 'Baza przedmiotów i zasad segregacji odpadów, tylko do odczytu. Dokumentacja: https://ktorykosz.pl/dla-gmin/api/' },
  servers: [{ url: 'https://ktorykosz.pl/api/v1' }],
  paths: {
    '/meta': { get: { summary: 'Wersja danych i licencja', security: [], responses: { 200: { description: 'OK' } } } },
    '/pojemniki': { get: { summary: 'Pojemniki i kategorie zbiórki', responses: { 200: { description: 'OK' }, 401: { description: 'Brak lub zły klucz' }, 429: { description: 'Limit zapytań' } } } },
    '/przedmioty': { get: { summary: 'Lista przedmiotów z paginacją i filtrem po pojemniku', parameters: [
      { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1, default: 1 } },
      { name: 'per_page', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100, default: 50 } },
      { name: 'pojemnik', in: 'query', schema: { type: 'string', enum: [...POJEMNIK_IDS] } },
    ], responses: { 200: { description: 'OK' }, 400: { description: 'Złe parametry' }, 401: { description: 'Brak lub zły klucz' }, 429: { description: 'Limit zapytań' } } } },
    '/przedmioty/{slug}': { get: { summary: 'Pełna karta przedmiotu', parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'OK' }, 404: { description: 'Brak przedmiotu' }, 401: { description: 'Brak lub zły klucz' } } } },
    '/szukaj': { get: { summary: 'Wyszukiwanie po nazwach i aliasach', parameters: [
      { name: 'q', in: 'query', required: true, schema: { type: 'string', minLength: 2, maxLength: 80 } },
      { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 50, default: 10 } },
    ], responses: { 200: { description: 'OK' }, 400: { description: 'Złe parametry' }, 401: { description: 'Brak lub zły klucz' }, 429: { description: 'Limit zapytań' } } } },
    '/gminy/{slug}/punkty-lekow': { get: { summary: 'Punkty oddawania leków w gminie (dane lokalne, na start puste)', parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'OK' }, 404: { description: 'Nieznana gmina' }, 401: { description: 'Brak lub zły klucz' } } } },
  },
  components: { securitySchemes: { ApiKey: { type: 'apiKey', in: 'header', name: 'X-Api-Key' } } },
  security: [{ ApiKey: [] }],
};

export function isApiPath(pathname) {
  return pathname === API_PREFIX || pathname.startsWith(API_PREFIX + '/');
}

export async function handleApi(request, env = {}) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || API_PREFIX;
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...CORS, 'Cache-Control': 'no-store' } });
  if (request.method !== 'GET' && request.method !== 'HEAD') return error(405, 'method_not_allowed', 'API działa tylko do odczytu, używaj GET.');

  // Endpointy publiczne: metadane i specyfikacja, bez klucza.
  if (path === `${API_PREFIX}/meta`) return json(200, { data: META }, { 'Cache-Control': 'public, max-age=3600' });
  if (path === `${API_PREFIX}/openapi.json`) return json(200, OPENAPI, { 'Cache-Control': 'public, max-age=3600' });

  const auth = await authenticate(request, env);
  if (!auth) return error(401, 'unauthorized', 'Brak lub nieprawidłowy klucz API. Klucz gminy dodaj w nagłówku X-Api-Key.');

  const ip = request.headers.get('CF-Connecting-IP') || 'brak-ip';
  const rlKey = rateLimit(`klucz:${auth.gmina}`, auth.limit);
  const rlIp = rateLimit(`ip:${ip}`, IP_LIMIT);
  const rlHeaders = {
    'X-RateLimit-Limit': String(rlKey.limit),
    'X-RateLimit-Remaining': String(rlKey.remaining),
    'X-RateLimit-Reset': String(rlKey.reset),
  };
  if (!rlKey.ok || !rlIp.ok) {
    const reset = Math.max(rlKey.reset, rlIp.reset);
    return error(429, 'rate_limited', 'Przekroczony limit zapytań. Spróbuj ponownie za chwilę.', { ...rlHeaders, 'Retry-After': String(Math.max(1, reset - Math.ceil(Date.now() / 1000))) });
  }
  const ok = (body) => json(200, body, rlHeaders);

  if (path === `${API_PREFIX}/pojemniki`) return ok({ data: POJEMNIKI });

  if (path === `${API_PREFIX}/przedmioty`) {
    const page = intParam(url, 'page', 1, 1, 100_000);
    const perPage = intParam(url, 'per_page', 50, 1, 100);
    const pojemnik = url.searchParams.get('pojemnik');
    if (page === null || perPage === null) return error(400, 'bad_request', 'Parametry page i per_page muszą być liczbami całkowitymi, per_page maksymalnie 100.', rlHeaders);
    if (pojemnik !== null && !POJEMNIK_IDS.has(pojemnik)) return error(400, 'bad_request', 'Nieznany pojemnik.', rlHeaders);
    const all = pojemnik ? PRZEDMIOTY.filter((i) => i.pojemnik === pojemnik) : PRZEDMIOTY;
    const start = (page - 1) * perPage;
    return ok({
      data: all.slice(start, start + perPage).map((i) => ({ slug: i.slug, nazwa: i.nazwa, pojemnik: i.pojemnik, etykieta: i.etykieta, odpowiedz: i.odpowiedz, roznice_lokalne: i.roznice_lokalne, url: i.url })),
      meta: { page, per_page: perPage, total: all.length, pages: Math.ceil(all.length / perPage) },
    });
  }

  const itemMatch = path.match(new RegExp(`^${API_PREFIX}/przedmioty/([^/]+)$`));
  if (itemMatch) {
    const slug = decodeURIComponent(itemMatch[1]);
    if (!SLUG_RE.test(slug)) return error(400, 'bad_request', 'Nieprawidłowy slug przedmiotu.', rlHeaders);
    const item = bySlug.get(slug);
    if (!item) return error(404, 'not_found', 'Nie ma takiego przedmiotu w bazie.', rlHeaders);
    return ok({ data: item });
  }

  if (path === `${API_PREFIX}/szukaj`) {
    const q = (url.searchParams.get('q') || '').trim();
    const limit = intParam(url, 'limit', 10, 1, 50);
    if (q.length < 2 || q.length > 80) return error(400, 'bad_request', 'Parametr q musi mieć od 2 do 80 znaków.', rlHeaders);
    if (limit === null) return error(400, 'bad_request', 'Parametr limit musi być liczbą od 1 do 50.', rlHeaders);
    return ok({ data: search(q, limit), meta: { q, limit } });
  }

  const lekiMatch = path.match(new RegExp(`^${API_PREFIX}/gminy/([^/]+)/punkty-lekow$`));
  if (lekiMatch) {
    const slug = decodeURIComponent(lekiMatch[1]);
    if (!SLUG_RE.test(slug)) return error(400, 'bad_request', 'Nieprawidłowy slug gminy.', rlHeaders);
    const gmina = GMINY[slug];
    if (!gmina) return error(404, 'not_found', 'Nie mamy jeszcze danych lokalnych tej gminy.', rlHeaders);
    return ok({ data: gmina.punkty_lekow, meta: { gmina: slug, nazwa: gmina.nazwa, status: 'dane w weryfikacji z urzędem, lista punktów jeszcze pusta' } });
  }

  return error(404, 'not_found', 'Nie ma takiego endpointu. Dokumentacja: https://ktorykosz.pl/dla-gmin/api/', rlHeaders);
}
