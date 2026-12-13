import { items } from '../data/items';
import { cities, MIASTA_SZABLONOWE_NOINDEX, maDaneLokalne } from '../data/cities';
import { bins } from '../data/bins';
import { SITE, UPDATED } from '../data/site';
export function GET() {
  const paths = ['/', '/jak-segregowac/', '/gdzie-wyrzucic/', '/miasta/', '/kaucja/', '/kalkulator-kaucji/', '/harmonogram-wywozu/', '/ceny-zlomu/', '/tekstylia/', '/poradnik/', '/poradnik/opakowania-po-prezentach/', '/poradnik/kiedy-trzeba-miec-bdo/', '/dla-gmin/', '/dla-gmin/api/', '/dla-gmin/regulamin/', '/gra/', '/faq/', '/o-serwisie/', '/kontakt/', '/polityka-prywatnosci/', '/deklaracja-dostepnosci/',
    ...bins.map((b) => `/pojemnik/${b.id}/`), ...items.map((i) => `/gdzie-wyrzucic/${i.slug}/`), ...cities.filter((c) => !MIASTA_SZABLONOWE_NOINDEX || maDaneLokalne(c)).map((c) => `/miasto/${c.slug}/`)];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `<url><loc>${SITE}${p}</loc><lastmod>${UPDATED}</lastmod></url>`).join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
