import { SITE, PREVIEW } from '../data/site';
export function GET() {
  const body = PREVIEW
    ? `# Podgląd roboczy: bez indeksowania\nUser-agent: *\nDisallow: /\n`
    : `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
