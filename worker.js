import { handleBrak, isLogPath } from './logi-brakow.js';
import { handleApi, isApiPath } from './api.js';
import { handleRanking, isRankingPath } from './ranking.js';

// Worker podglądu (ktorykosz-podglad): noindex na wszystkim + logi wyszukiwań bez wyników do D1 podglądu.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (isLogPath(url.pathname)) return handleBrak(request, env);
    if (isRankingPath(url.pathname)) return handleRanking(request, env);
    if (isApiPath(url.pathname)) return handleApi(request, env);
    const res = await env.ASSETS.fetch(request);
    const headers = new Headers(res.headers);
    headers.set('X-Robots-Tag', 'noindex, nofollow');
    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
  }
};
