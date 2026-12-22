/* Logi wyszukiwań bez wyników (POST /api/brak-wyniku). Wspólne dla workera podglądu i produkcyjnego.
   Zapisujemy tylko znormalizowany tekst zapytania, dzień i licznik. Bez IP, user-agenta, cookies i identyfikatorów.
   Adres IP służy wyłącznie jako klucz licznika limitu w pamięci izolata (jak w rankingu gry),
   nie trafia do bazy ani logów. */

export const LOG_PATH = '/api/brak-wyniku';
const MIN = 3, MAX = 80;
const MAX_BODY = 512; // bajtów; dłuższe żądania odrzucamy bez czytania

export function normQuery(s) {
  return String(s).normalize('NFC').toLowerCase().replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, MAX).trim();
}

// Odrzucamy oczywisty spam i dane osobowe: e-maile, telefony, linki, długie ciągi cyfr, powtórzenia.
const EMAIL = /@|\b(?:e-?mail|mail)\b/;
const URL_LIKE = /https?:|www\.|\.(?:com|pl|net|org|ru|info|xyz|shop|eu|de)\b/;
const REPEAT = /(.)\1{5,}/;
export function isSpam(q) {
  if (q.length < MIN) return true;
  if (EMAIL.test(q) || URL_LIKE.test(q) || REPEAT.test(q)) return true;
  const digits = (q.match(/\d/g) || []).length;
  if (digits >= 7) return true; // numer telefonu, PESEL, NIP itp.
  if (!/\p{L}/u.test(q)) return true; // samo z cyfr i znaków
  if (/[<>{}\\|^~`]/.test(q)) return true;
  return false;
}

// Dzień w strefie Europe/Warsaw (YYYY-MM-DD).
export function dayWarsaw(d = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Warsaw', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

// Rate limit w pamięci izolata: globalny sufit zapisu plus limit per adres IP,
// żeby jedna osoba nie zatruła logów braków ani nie wyczerpała limitu innym.
// IP jest tylko kluczem kubełka w pamięci, nic nie zapisujemy. Przy wielu
// izolatach limit jest przybliżony, to ochrona przed nadużyciem, nie rozliczenie.
const RL = { windowMs: 60_000, max: 120, start: 0, n: 0 };
const RL_IP_MAX = 10; // zgłoszeń na minutę z jednego adresu; mieszkaniec tyle nie wygeneruje
const ipBuckets = new Map();
function allow(ip) {
  const now = Date.now();
  if (now - RL.start > RL.windowMs) { RL.start = now; RL.n = 0; }
  if (++RL.n > RL.max) return false;
  if (!ip) return true;
  let b = ipBuckets.get(ip);
  if (!b || now - b.start > RL.windowMs) {
    if (ipBuckets.size >= 10_000) {
      // Zamiast zerować wszystkie liczniki, usuń wygasłe, a w ostateczności najstarsze.
      for (const [k, v] of ipBuckets) if (now - v.start > RL.windowMs) ipBuckets.delete(k);
      while (ipBuckets.size >= 10_000) ipBuckets.delete(ipBuckets.keys().next().value);
    }
    b = { start: now, n: 0 };
    ipBuckets.set(ip, b);
  }
  return ++b.n <= RL_IP_MAX;
}

const noContent = (status = 204) => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });

/** Obsługuje POST /api/brak-wyniku. Zawsze odpowiada 204 (albo 4xx przy złej metodzie), bez treści. */
export async function handleBrak(request, env) {
  if (request.method !== 'POST') return noContent(405);
  const url = new URL(request.url);
  const origin = request.headers.get('Origin');
  if (origin && origin !== url.origin) return noContent(403);
  const sfs = request.headers.get('Sec-Fetch-Site');
  if (sfs && sfs !== 'same-origin' && sfs !== 'none') return noContent(403);
  if (Number(request.headers.get('Content-Length') || 0) > MAX_BODY) return noContent();
  if (!allow(request.headers.get('CF-Connecting-IP'))) return noContent();
  if (!env.LOGI) return noContent(); // brak podpiętej bazy: nic nie zapisujemy, strona działa dalej
  let text = '';
  try { text = await request.text(); } catch { return noContent(); }
  if (text.length > MAX_BODY) return noContent();
  const q = normQuery(text);
  if (isSpam(q)) return noContent();
  try {
    await env.LOGI.prepare(
      'INSERT INTO braki (dzien, zapytanie, liczba) VALUES (?1, ?2, 1) ON CONFLICT (dzien, zapytanie) DO UPDATE SET liczba = liczba + 1'
    ).bind(dayWarsaw(), q).run();
  } catch { /* błąd zapisu nie może psuć strony */ }
  return noContent();
}

export function isLogPath(pathname) {
  return pathname === LOG_PATH || pathname === LOG_PATH + '/';
}
