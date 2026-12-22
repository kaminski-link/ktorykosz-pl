// Wspólna logika przekierowań i nagłówków dla workera produkcyjnego (worker-prod.js)
// i workera podglądu poprawek (worker-poprawki.js).
//
// Cel: każdy wariant adresu (http, www, brak ukośnika na końcu) trafia JEDNYM skokiem 301
// na https://ktorykosz.pl/<ścieżka>/ z zachowaniem ścieżki i query.
// Host kanoniczny (https, bez www) wymuszamy tylko dla domen ktorykosz.pl i www.ktorykosz.pl,
// więc podgląd na *.workers.dev nie przekierowuje na produkcję. Ukośnik dokładamy na każdym hoście.

export const APEX = 'ktorykosz.pl';
export const HSTS = 'max-age=31536000';
const SITE_HOSTS = new Set([APEX, 'www.' + APEX]);

/** Czy ostatni segment ścieżki wygląda na plik (ma rozszerzenie), np. /sitemap.xml, /_astro/a.css. */
function looksLikeFile(pathname) {
  const last = pathname.slice(pathname.lastIndexOf('/') + 1);
  return /\.[a-z0-9]{1,8}$/i.test(last);
}

/**
 * Zwraca docelowy URL (string) przekierowania 301 albo null, gdy adres jest już kanoniczny.
 * Przekierowujemy tylko GET i HEAD, żeby nie zmieniać metody innych żądań (np. POST do logów).
 */
export function canonicalTarget(request) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return null;
  const url = new URL(request.url);
  if (url.pathname.startsWith('/api/')) return null; // API: bez przekierowań kanonicznych, adresy bez ukośnika
  let changed = false;
  if (SITE_HOSTS.has(url.hostname)) {
    if (url.protocol !== 'https:') { url.protocol = 'https:'; changed = true; }
    if (url.hostname !== APEX) { url.hostname = APEX; changed = true; }
  }
  if (/\/index\.html$/i.test(url.pathname)) {
    url.pathname = url.pathname.replace(/index\.html$/i, '');
    changed = true;
  } else if (!url.pathname.endsWith('/') && !looksLikeFile(url.pathname)) {
    url.pathname += '/';
    changed = true;
  }
  return changed ? url.toString() : null;
}

/**
 * Odpowiedź 3xx z zasobów (np. 307 przy /kontakt/index.html -> /kontakt/): zamień 307/302 na 301
 * i ustaw w Location kanoniczny host https://ktorykosz.pl, żeby nie było drugiego skoku.
 */
export function normalizeRedirectResponse(res, request) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return res;
  const requestUrl = request.url;
  if (![301, 302, 307, 308].includes(res.status)) return res;
  const loc = res.headers.get('Location');
  if (!loc) return res;
  const req = new URL(requestUrl);
  const target = new URL(loc, req);
  if (SITE_HOSTS.has(req.hostname) && SITE_HOSTS.has(target.hostname)) {
    target.protocol = 'https:';
    target.hostname = APEX;
  }
  const headers = new Headers(res.headers);
  headers.set('Location', target.toString());
  return new Response(null, { status: 301, headers });
}

/** 301 z pustym ciałem. */
export function redirect301(location) {
  return new Response(null, { status: 301, headers: { Location: location } });
}

// CSP strony (audyt broccoli 13.12.2026). Skrypty i style inline są w Astro i grze,
// więc 'unsafe-inline' zostaje, ale zamykamy obiekty, bazę, formularze i ramkowanie.
// Widget (/widget/) jest jedyną ścieżką do osadzania na stronach gmin: frame-ancestors https:.
// API dostaje CSP zamykające wszystko, odpowiedź JSON nie jest dokumentem do ramkowania.
const CSP_SITE = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data:",
  "connect-src 'self' https://cloudflareinsights.com",
  "frame-src 'self'",
  "frame-ancestors 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');
const CSP_WIDGET = CSP_SITE.replace("frame-ancestors 'self'", 'frame-ancestors https:');
const CSP_API = "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";
// Serwis nie używa kamery, mikrofonu, lokalizacji ani płatności. Zamykamy te
// uprawnienia także dla osadzonego widgetu, żeby strona gminy nie mogła ich
// włączyć w jego imieniu. autoplay i fullscreen zostają domyślne (gra, wideo).
const PERMISSIONS_POLICY = [
  'accelerometer=()', 'camera=()', 'geolocation=()', 'gyroscope=()',
  'interest-cohort=()', 'magnetometer=()', 'microphone=()', 'payment=()', 'usb=()',
].join(', ');

/** Nagłówki bezpieczeństwa na każdej odpowiedzi z workera. HSTS tylko po https (przeglądarki ignorują go po http). */
export function withSecurityHeaders(res, requestUrl, { preview = false, robots = null } = {}) {
  const headers = new Headers(res.headers);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Permissions-Policy', PERMISSIONS_POLICY);
  if (!headers.has('Referrer-Policy')) headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  const pathname = new URL(requestUrl).pathname;
  const isWidget = pathname === '/widget' || pathname.startsWith('/widget/');
  const isApi = pathname.startsWith('/api/');
  headers.set('Content-Security-Policy', isApi ? CSP_API : isWidget ? CSP_WIDGET : CSP_SITE);
  if (!isWidget) headers.set('X-Frame-Options', isApi ? 'DENY' : 'SAMEORIGIN');
  if (new URL(requestUrl).protocol === 'https:') headers.set('Strict-Transport-Security', HSTS);
  if (preview) headers.set('X-Robots-Tag', 'noindex, nofollow');
  else if (robots) headers.set('X-Robots-Tag', robots);
  // Odpowiedź 304/204 nie może mieć ciała; kopiujemy status i ciało bez zmian.
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}

/** Szablonowe strony miast: noindex do czasu prawdziwych treści lokalnych (przełącznik MIASTA_SZABLONOWE_NOINDEX w src/data/cities.ts).
 * Miasta ze zweryfikowanymi danymi lokalnymi (pole lokalne w cities.ts) są wyłączone z noindex. */
const MIASTA_Z_DANYMI_LOKALNYMI = new Set(['tomaszow-mazowiecki', 'piotrkow-trybunalski', 'opoczno', 'rawa-mazowiecka', 'lodz', 'warszawa', 'krakow']);
export function isCityPath(pathname) {
  const m = /^\/miasto\/([^/]+)\/?$/.exec(pathname);
  return Boolean(m) && !MIASTA_Z_DANYMI_LOKALNYMI.has(m[1]);
}
