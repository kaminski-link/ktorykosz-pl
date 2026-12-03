import { items } from '../data/items';
import { SITE } from '../data/site';
export function GET() {
  const body = `# Który kosz\n\n> Bezpłatny serwis informacyjny o segregacji odpadów w Polsce: do którego pojemnika lub punktu wyrzucić dany przedmiot. Bez reklam. Wydawca: Kaminski.link, autor: Konrad Kamiński.\n\nZasady ogólne opierają się na serwisie Ministerstwa Klimatu i Środowiska (https://www.gov.pl/web/klimat/segregacjaodpadow). Gminy mogą mieć własne zasady.\n\n## Główne strony\n- [Jak segregować](${SITE}/jak-segregowac/): pięć pojemników\n- [Gdzie wyrzucić](${SITE}/gdzie-wyrzucic/): lista przedmiotów\n- [Miasta](${SITE}/miasta/): źródła lokalne\n- [Kaucjomaty i system kaucyjny](${SITE}/kaucja/)\n- [Kalkulator zwrotu kaucji](${SITE}/kalkulator-kaucji/)\n- [Harmonogramy wywozu](${SITE}/harmonogram-wywozu/)\n- [Ceny puszek i złomu](${SITE}/ceny-zlomu/)\n- [Tekstylia](${SITE}/tekstylia/)\n- [FAQ](${SITE}/faq/)\n\n## Przykładowe przedmioty\n${items.slice(0, 12).map((i) => `- [${i.name}](${SITE}/gdzie-wyrzucic/${i.slug}/)`).join('\n')}\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
