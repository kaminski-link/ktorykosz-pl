import { handleBrak, isLogPath } from './logi-brakow.js';

// Worker produkcyjny (ktorykosz-prod): BEZ noindex, 301 z www na apex.
// Logi wyszukiwań zapisują się tylko, gdy do workera jest podpięta baza D1 jako LOGI (wrangler-prod.jsonc).
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === "www.ktorykosz.pl") {
      url.hostname = "ktorykosz.pl";
      return Response.redirect(url.toString(), 301);
    }
    if (isLogPath(url.pathname)) return handleBrak(request, env);
    const res = await env.ASSETS.fetch(request);
    const headers = new Headers(res.headers);
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
  }
};
