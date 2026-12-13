import { canonicalTarget, redirect301, normalizeRedirectResponse, withSecurityHeaders, isCityPath } from './przekierowania.js';
import { handleBrak, isLogPath } from './logi-brakow.js';
import { handleApi, isApiPath } from './api.js';
import { handleRanking, isRankingPath } from './ranking.js';

// Worker produkcyjny (ktorykosz-prod): BEZ noindex globalnego.
// 1) http -> https, www -> apex, brak ukośnika -> ukośnik: jeden skok 301 na https://ktorykosz.pl/<ścieżka>/
// 2) HSTS max-age=31536000 (bez includeSubDomains i bez preload) na odpowiedziach https.
// 3) Szablonowe strony miast /miasto/*/ dostają X-Robots-Tag: noindex, follow (do czasu prawdziwych treści).
// 4) POST /api/brak-wyniku: logi wyszukiwań bez wyników do D1 (binding LOGI), gdy jest podpięty.
export default {
  async fetch(request, env) {
    // Najpierw przekierowania (tylko GET/HEAD), potem ewentualne endpointy (logi wyszukiwań).
    const target = canonicalTarget(request);
    if (target) return withSecurityHeaders(redirect301(target), request.url);
    const url = new URL(request.url);
    if (isLogPath(url.pathname)) return withSecurityHeaders(await handleBrak(request, env), request.url);
    if (isRankingPath(url.pathname)) return withSecurityHeaders(await handleRanking(request, env), request.url);
    if (isApiPath(url.pathname)) return withSecurityHeaders(await handleApi(request, env), request.url);
    const res = normalizeRedirectResponse(await env.ASSETS.fetch(request), request);
    const city = isCityPath(url.pathname);
    return withSecurityHeaders(res, request.url, { robots: city ? 'noindex, follow' : null });
  }
};
