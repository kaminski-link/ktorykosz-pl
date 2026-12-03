# ktorykosz.pl

Serwis informacyjny o segregacji odpadów w Polsce.

Wydawca: Kaminski.link. Autor: Konrad Kamiński.

## Podgląd i budowa

Astro, statyczny. `npm run build:preview` buduje wersję z noindex (meta, `_headers` X-Robots-Tag i robots Disallow). `npm run build` buduje wersję produkcyjną (bez noindex).

Wdrożenie podglądu: `wrangler deploy` (Workers i static assets, `wrangler.jsonc`). Bez DNS i bez custom domain.

Treści: `src/data/*`. Grafiki: ręczny SVG, bez AI.
