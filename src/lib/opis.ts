/**
 * Meta description z odpowiedzi karty przedmiotu.
 * Skraca tylko wtedy, gdy tekst ma więcej niż `max` znaków, i tylko na granicy słowa, z wielokropkiem.
 * Krótkie odpowiedzi zostają w całości (wcześniej wyrażenie /\s+\S*$/ zawsze usuwało ostatnie słowo).
 */
export function opisMeta(text: string, max = 155): string {
  const t = text.trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1); // miejsce na „…”
  const sp = cut.lastIndexOf(' ');
  const base = (sp > 0 ? cut.slice(0, sp) : cut).replace(/[\s,;:.\-–]+$/, '');
  return base + '…';
}
