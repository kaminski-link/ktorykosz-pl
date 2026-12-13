# Procedura kluczy API v1, dokumentacja wewnętrzna

Stan na 13.12.2026, po audycie bezpieczeństwa zespołu broccoli.
Nie ma klucza demonstracyjnego na produkcji. Klucz testowy wydajemy tak samo jak klucz gminy.

## Wydanie klucza

1. Wygeneruj klucz: `node scripts/klucz-api.mjs slug-gminy [limit-na-minute]`.
   Klucz ma 24 bajty losowości z `crypto.randomBytes`. Skrypt pokazuje klucz raz
   i wpis z hashem SHA-256 do sekretu.
2. Surowy klucz wyślij gminie raz, poza czatem i poza repozytorium.
   Nie zapisuj go w pliku, notatce ani logu.
3. Dopisz hash do sekretu `API_KEYS_HASHES` workera `ktorykosz-prod`:
   `wrangler secret put API_KEYS_HASHES --config wrangler-prod.jsonc`.
   Format JSON: `{"<sha256hex>": {"gmina": "slug-gminy", "limit": 600}}`.
   W Workerze są tylko hashe, nigdy surowe klucze.
4. Sprawdź na żywo: zapytanie z kluczem daje 200, bez klucza 401,
   odpowiedź 401 ma `Cache-Control: no-store` i nie ma nagłówków CORS.

## Odwołanie klucza

1. Usuń hash gminy z JSON sekretu `API_KEYS_HASHES` i zapisz sekret ponownie
   tą samą komendą `wrangler secret put`. Nie trzeba wdrażać kodu.
2. Od razu sprawdź stary klucz na produkcji, ma dawać 401.
3. Wydaj nowy klucz według procedury wyżej. Okresu na dwa klucze nie ma:
   stary przestaje działać przy zapisie sekretu, nowy działa po dopisaniu hasha.
   Jeśli gmina potrzebuje płynnej rotacji, dopisz najpierw nowy hash, poczekaj
   na potwierdzenie przełączenia, potem usuń stary.
4. Czas od zapisu sekretu do skutku na produkcji zmierzony 13.12.2026 na kluczu
   testowym: komenda zapisu i usunięcia sekretu trwała około 4 s, a skutek był
   widoczny w pierwszym zapytaniu po jej zakończeniu, poniżej sekundy.
   Klucz testowy działał od razu po zapisie i dawał 401 od razu po usunięciu.
   Po pomiarze sekret usunięto, produkcja wróciła do stanu bez sekretu.
   KV nie jest skrótem, propagacja nie jest natychmiastowa.

## Bez sekretu

Bez `API_KEYS_HASHES` działają tylko `/api/v1/meta` i `/api/v1/openapi.json`.
Trasy z danymi gmin dają 401 dla każdego klucza. To bezpieczny stan domyślny
i alarm: produkcja bez sekretu po starcie pilotażu oznacza błąd konfiguracji.

## Monitoring i alerty

Log API zawiera tylko: czas, slug gminy, szablon ścieżki, kod statusu.
Bez zapytania `q`, adresu IP, klucza, hasha, nagłówków autoryzacji i pełnego URL.
Alerty do ustawienia po stronie logów Workera: skok 401, skok 429,
produkcja bez sekretu. Limity w kodzie są w pamięci izolata i przybliżone.
Reguła rate limiting na brzegu Cloudflare per IP na `/api/v1` jest warunkiem
pilotażu obok licznika w kodzie. Twardy limit per klucz wymaga Durable Objects
albo jednego licznika, przed rozliczaniem klucza gminy.

## Magazyn hashy

Przy wielu gminach przenieś hashe do magazynu z datą ważności i odwołaniem
bez zapisu sekretu. Surowego klucza tam nie trzymaj.
