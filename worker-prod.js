import { canonicalTarget, redirect301, normalizeRedirectResponse, withSecurityHeaders, isCityPath } from './przekierowania.js';

// Worker produkcyjny (ktorykosz-prod): BEZ noindex globalnego.
// 1) http -> https, www -> apex, brak ukośnika -> ukośnik: jeden skok 301 na https://ktorykosz.pl/<ścieżka>/
// 2) HSTS max-age=31536000 (bez includeSubDomains i bez preload) na odpowiedziach https.
// 3) Szablonowe strony miast /miasto/*/ dostają X-Robots-Tag: noindex, follow (do czasu prawdziwych treści).
export default {
  async fetch(request, env) {
    // Najpierw przekierowania (tylko GET/HEAD), potem ewentualne endpointy (np. logi wyszukiwań z PR #6).
    const target = canonicalTarget(request);
    if (target) return withSecurityHeaders(redirect301(target), request.url);
    const res = normalizeRedirectResponse(await env.ASSETS.fetch(request), request);
    const city = isCityPath(new URL(request.url).pathname);
    return withSecurityHeaders(res, request.url, { robots: city ? 'noindex, follow' : null });
  }
};
