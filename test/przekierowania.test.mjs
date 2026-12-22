// Lokalny test logiki przekierowań i nagłówków (node --test). Zasoby (ASSETS) są atrapą,
// która naśladuje zachowanie Cloudflare Assets: 307 przy dokładaniu ukośnika, 307 przy /index.html.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import prod from '../worker-prod.js';
import { withSecurityHeaders } from '../przekierowania.js';
import preview from '../worker-poprawki.js';

const assets = {
  async fetch(request) {
    const u = new URL(request.url);
    if (u.pathname.endsWith('/index.html')) return new Response(null, { status: 307, headers: { Location: u.pathname.replace(/index\.html$/, '') } });
    if (!u.pathname.endsWith('/') && !/\.[a-z0-9]+$/i.test(u.pathname)) return new Response(null, { status: 307, headers: { Location: u.pathname + '/' + u.search } });
    if (u.pathname === '/nie-ma/') return new Response('404', { status: 404 });
    return new Response('<html></html>', { status: 200, headers: { 'Content-Type': 'text/html' } });
  },
};
const env = { ASSETS: assets };

const cases = [
  // [żądanie, oczekiwany status, oczekiwany Location]
  ['http://ktorykosz.pl/', 301, 'https://ktorykosz.pl/'],
  ['http://www.ktorykosz.pl/', 301, 'https://ktorykosz.pl/'],
  ['http://ktorykosz.pl/kontakt', 301, 'https://ktorykosz.pl/kontakt/'],
  ['http://www.ktorykosz.pl/kontakt', 301, 'https://ktorykosz.pl/kontakt/'],
  ['http://www.ktorykosz.pl/kontakt/', 301, 'https://ktorykosz.pl/kontakt/'],
  ['https://www.ktorykosz.pl/kontakt', 301, 'https://ktorykosz.pl/kontakt/'],
  ['https://www.ktorykosz.pl/', 301, 'https://ktorykosz.pl/'],
  ['https://ktorykosz.pl/kontakt', 301, 'https://ktorykosz.pl/kontakt/'],
  ['https://ktorykosz.pl/miasto/wroclaw', 301, 'https://ktorykosz.pl/miasto/wroclaw/'],
  ['http://www.ktorykosz.pl/gdzie-wyrzucic/paragon?utm_source=x&a=1', 301, 'https://ktorykosz.pl/gdzie-wyrzucic/paragon/?utm_source=x&a=1'],
  ['https://ktorykosz.pl/kontakt/index.html', 301, 'https://ktorykosz.pl/kontakt/'],
  ['https://www.ktorykosz.pl/kontakt/index.html', 301, 'https://ktorykosz.pl/kontakt/'],
  // pliki bez zmian
  ['https://ktorykosz.pl/sitemap.xml', 200, null],
  ['https://ktorykosz.pl/llms.txt', 200, null],
  ['https://ktorykosz.pl/', 200, null],
  ['https://ktorykosz.pl/kontakt/', 200, null],
  ['https://ktorykosz.pl/?q=abc', 200, null],
];

for (const [url, status, loc] of cases) {
  test(`prod ${url}`, async () => {
    const r = await prod.fetch(new Request(url), env);
    assert.equal(r.status, status);
    assert.equal(r.headers.get('Location'), loc);
  });
}

test('prod: HSTS na odpowiedziach https (200 i 301), brak na http', async () => {
  assert.equal((await prod.fetch(new Request('https://ktorykosz.pl/'), env)).headers.get('Strict-Transport-Security'), 'max-age=31536000');
  assert.equal((await prod.fetch(new Request('https://ktorykosz.pl/kontakt'), env)).headers.get('Strict-Transport-Security'), 'max-age=31536000');
  assert.equal((await prod.fetch(new Request('http://ktorykosz.pl/'), env)).headers.get('Strict-Transport-Security'), null);
});

test('prod: brak globalnego noindex, noindex na stronach miast', async () => {
  assert.equal((await prod.fetch(new Request('https://ktorykosz.pl/'), env)).headers.get('X-Robots-Tag'), null);
  assert.equal((await prod.fetch(new Request('https://ktorykosz.pl/miasta/'), env)).headers.get('X-Robots-Tag'), null);
  assert.equal((await prod.fetch(new Request('https://ktorykosz.pl/miasto/wroclaw/'), env)).headers.get('X-Robots-Tag'), 'noindex, follow');
  // Tomaszów Mazowiecki ma zweryfikowane dane lokalne (13.12.2026), więc bez noindex.
  assert.equal((await prod.fetch(new Request('https://ktorykosz.pl/miasto/tomaszow-mazowiecki/'), env)).headers.get('X-Robots-Tag'), null);
  // Piotrków Trybunalski i Opoczno mają zweryfikowane dane lokalne (22.12.2026), więc bez noindex.
  assert.equal((await prod.fetch(new Request('https://ktorykosz.pl/miasto/piotrkow-trybunalski/'), env)).headers.get('X-Robots-Tag'), null);
  assert.equal((await prod.fetch(new Request('https://ktorykosz.pl/miasto/opoczno/'), env)).headers.get('X-Robots-Tag'), null);
  // Rawa Mazowiecka ma zweryfikowane dane lokalne (22.12.2026), więc bez noindex.
  assert.equal((await prod.fetch(new Request('https://ktorykosz.pl/miasto/rawa-mazowiecka/'), env)).headers.get('X-Robots-Tag'), null);
  // Łódź ma zweryfikowane dane lokalne (22.12.2026), więc bez noindex.
  assert.equal((await prod.fetch(new Request('https://ktorykosz.pl/miasto/lodz/'), env)).headers.get('X-Robots-Tag'), null);
  // Warszawa i Kraków mają zweryfikowane dane lokalne (22.12.2026), więc bez noindex.
  assert.equal((await prod.fetch(new Request('https://ktorykosz.pl/miasto/warszawa/'), env)).headers.get('X-Robots-Tag'), null);
  assert.equal((await prod.fetch(new Request('https://ktorykosz.pl/miasto/krakow/'), env)).headers.get('X-Robots-Tag'), null);
  const h = (await prod.fetch(new Request('https://ktorykosz.pl/'), env)).headers;
  assert.equal(h.get('X-Content-Type-Options'), 'nosniff');
  assert.equal(h.get('Referrer-Policy'), 'strict-origin-when-cross-origin');
});

test('prod: POST nie jest przekierowywany', async () => {
  const r = await prod.fetch(new Request('https://ktorykosz.pl/kontakt', { method: 'POST' }), env);
  assert.notEqual(r.status, 301);
});

test('podgląd workers.dev: ukośnik 301, bez przekierowania na produkcję, noindex i HSTS', async () => {
  const base = 'https://ktorykosz-podglad-poprawki.solitary-rain-175d.workers.dev';
  let r = await preview.fetch(new Request(base + '/kontakt'), env);
  assert.equal(r.status, 301);
  assert.equal(r.headers.get('Location'), base + '/kontakt/');
  r = await preview.fetch(new Request(base + '/kontakt/'), env);
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('X-Robots-Tag'), 'noindex, nofollow');
  assert.equal(r.headers.get('Strict-Transport-Security'), 'max-age=31536000');
});

test('CSP i frame-ancestors: strona self, widget https, API none', () => {
  const site = withSecurityHeaders(new Response('x'), 'https://ktorykosz.pl/');
  assert.match(site.headers.get('Content-Security-Policy'), /frame-ancestors 'self'/);
  assert.equal(site.headers.get('X-Frame-Options'), 'SAMEORIGIN');
  const widget = withSecurityHeaders(new Response('x'), 'https://ktorykosz.pl/widget/?gmina=tomaszow-mazowiecki');
  assert.match(widget.headers.get('Content-Security-Policy'), /frame-ancestors https:/);
  assert.equal(widget.headers.get('X-Frame-Options'), null);
  const api = withSecurityHeaders(new Response('{}'), 'https://ktorykosz.pl/api/v1/meta');
  assert.match(api.headers.get('Content-Security-Policy'), /default-src 'none'/);
  assert.equal(api.headers.get('X-Frame-Options'), 'DENY');
  const gra = withSecurityHeaders(new Response('x'), 'https://ktorykosz.pl/gra/embed/');
  assert.match(gra.headers.get('Content-Security-Policy'), /frame-ancestors 'self'/);
});
