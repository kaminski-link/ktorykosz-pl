# ktorykosz.pl

Serwis informacyjny o segregacji odpadów w Polsce.

Wydawca: Kaminski.link. Autor: Konrad Kamiński.

## Podgląd i budowa

Astro, statyczny. `npm run build:preview` buduje wersję z noindex (meta, `_headers` X-Robots-Tag i robots Disallow). `npm run build` buduje wersję produkcyjną (bez noindex).

Wdrożenie podglądu: `wrangler deploy` (Workers i static assets, `wrangler.jsonc`). Bez DNS i bez custom domain.

Treści: `src/data/*`. Grafiki: ręczny SVG, bez AI.

## Logi wyszukiwań bez wyników

Gdy wyszukiwarka nic nie znajdzie (od 3 znaków, po 1,5 s bez zmian w polu albo po Enter), `public/search.js` wysyła `sendBeacon` POST `/api/brak-wyniku` z samym znormalizowanym tekstem zapytania (małe litery, pojedyncze spacje, max 80 znaków).

Worker (`logi-brakow.js`, wspólny dla `worker.js` i `worker-prod.js`) zapisuje w D1 licznik: tabela `braki (dzien, zapytanie, liczba)`, dzień wg Europe/Warsaw. Bez IP, user-agenta, cookies i identyfikatorów. Odrzuca e-maile, telefony i długie ciągi cyfr (7+), linki, powtórzenia znaków, zapytania bez liter, żądania z obcej domeny i nadmiar żądań (globalny limit w pamięci izolata, 120/min). Odpowiedź zawsze 204.

Magazyn: D1 na koncie kaminski.link (`c26a5eeee8913a3f4d1888d6a4a9a414`).

| Baza | ID | Podpięta do |
|---|---|---|
| `ktorykosz-logi-podglad` | `770ffe6c-9567-4d47-b36e-f27a50241bde` | `ktorykosz-podglad` (binding `LOGI`, `wrangler.jsonc`) |
| `ktorykosz-logi-prod` | `c685ad4e-f310-49c7-8435-53b0fc66a16d` | nic; przygotowana w `wrangler-prod.jsonc` jako `env.logi` |

Migracja: `migrations/0001_braki.sql` (zastosowana na obu bazach).

Raport: `npm run raport-brakow -- --dni 7 --baza podglad` zapisuje `raporty/braki-<baza>-<data>.md` (zapytanie, liczba, dni, ostatnio, sugerowana karta lub alias). Wymaga tokenu z uprawnieniem D1 Read w `CLOUDFLARE_API_TOKEN`; bez niego można podać wynik zapytania D1 z pliku: `--plik wynik.json`.

Wdrożenie na produkcję (tylko po zgodzie Konrada): zbudować produkcyjnie (`npm run build`), dopisać binding `LOGI` z bazą `ktorykosz-logi-prod` do najwyższego poziomu `wrangler-prod.jsonc`, wdrożyć `wrangler deploy --config wrangler-prod.jsonc`. workers.dev dla prod zostaje wyłączone.
