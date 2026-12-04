import { canonicalTarget, redirect301, normalizeRedirectResponse, withSecurityHeaders } from './przekierowania.js';

// Worker podglądu poprawek (ktorykosz-podglad-poprawki, *.workers.dev): ta sama logika przekierowań i HSTS co prod,
// plus globalny noindex. NIE jest to wspólny podgląd ktorykosz-podglad.
export default {
  async fetch(request, env) {
    const target = canonicalTarget(request);
    if (target) return withSecurityHeaders(redirect301(target), request.url, { preview: true });
    const res = normalizeRedirectResponse(await env.ASSETS.fetch(request), request);
    return withSecurityHeaders(res, request.url, { preview: true });
  }
};
