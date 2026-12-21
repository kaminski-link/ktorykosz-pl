import { items } from '../data/items';
import { cities, MIASTA_SZABLONOWE_NOINDEX, maDaneLokalne } from '../data/cities';
import { bins } from '../data/bins';
import { SITE, UPDATED } from '../data/site';

// Data ostatniej istotnej zmiany treści per ścieżka. Strony spoza mapy
// zachowują UPDATED, bo ich treść faktycznie nie zmieniła się od tej daty.
// Przy każdej większej zmianie strony dopisz tu jej ścieżkę z datą wdrożenia,
// zamiast podbijać UPDATED dla całego serwisu.
const LASTMOD: Record<string, string> = {
  '/': '2026-12-12',
  '/kaucja/': '2026-12-12',
  '/kalkulator-kaucji/': '2026-12-12',
  '/ceny-zlomu/': '2026-12-12',
  '/poradnik/': '2026-12-21',
  '/poradnik/sylwester-po-imprezie/': '2026-12-21',
  '/poradnik/choinka-po-swietach/': '2026-12-14',
  '/poradnik/opakowania-po-prezentach/': '2026-12-12',
  '/poradnik/kiedy-trzeba-miec-bdo/': '2026-12-12',
  '/dla-gmin/': '2026-12-12',
  '/dla-gmin/api/': '2026-12-12',
  '/dla-gmin/regulamin/': '2026-12-12',
  '/gra/': '2026-12-13',
  '/faq/': '2026-12-12',
  '/kontakt/': '2026-12-12',
  '/polityka-prywatnosci/': '2026-12-12',
  '/deklaracja-dostepnosci/': '2026-12-12',
  '/miasto/tomaszow-mazowiecki/': '2026-12-14',
  '/leki/tomaszow-mazowiecki/': '2026-12-14',
};

export function GET() {
  const paths = ['/', '/jak-segregowac/', '/gdzie-wyrzucic/', '/miasta/', '/kaucja/', '/kalkulator-kaucji/', '/harmonogram-wywozu/', '/ceny-zlomu/', '/tekstylia/', '/poradnik/', '/poradnik/sylwester-po-imprezie/', '/poradnik/choinka-po-swietach/', '/poradnik/opakowania-po-prezentach/', '/poradnik/kiedy-trzeba-miec-bdo/', '/dla-gmin/', '/dla-gmin/api/', '/dla-gmin/regulamin/', '/gra/', '/leki/tomaszow-mazowiecki/', '/faq/', '/o-serwisie/', '/kontakt/', '/polityka-prywatnosci/', '/deklaracja-dostepnosci/',
    ...bins.map((b) => `/pojemnik/${b.id}/`), ...items.map((i) => `/gdzie-wyrzucic/${i.slug}/`), ...cities.filter((c) => !MIASTA_SZABLONOWE_NOINDEX || maDaneLokalne(c)).map((c) => `/miasto/${c.slug}/`)];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `<url><loc>${SITE}${p}</loc><lastmod>${LASTMOD[p] ?? UPDATED}</lastmod></url>`).join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
