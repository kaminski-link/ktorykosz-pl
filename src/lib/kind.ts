import type { Item, Kind } from '../data/items';
import type { BinId } from '../data/bins';
export const BIN_KINDS: Kind[] = ['papier', 'metale', 'szklo', 'bio', 'zmieszane'];
/** Etykieta plakietki, pełna nazwa i kolor słowami (wg raportu Jeżówki). */
export const KIND: Record<Kind, { label: string; name: string; color: string }> = {
  papier: { label: 'Niebieski pojemnik', name: 'Papier', color: 'Niebieski' },
  metale: { label: 'Żółty pojemnik', name: 'Metale i tworzywa sztuczne', color: 'Żółty' },
  szklo: { label: 'Zielony pojemnik', name: 'Szkło', color: 'Zielony' },
  bio: { label: 'Brązowy pojemnik', name: 'Bioodpady', color: 'Brązowy' },
  zmieszane: { label: 'Czarny pojemnik', name: 'Odpady zmieszane', color: 'Czarny lub szary' },
  pszok: { label: 'PSZOK', name: 'Punkt selektywnej zbiórki', color: 'Fioletowy punkt' },
  elektro: { label: 'Elektrośmieci', name: 'Zbiórka sprzętu elektrycznego', color: 'Morski punkt' },
  baterie: { label: 'Baterie', name: 'Pojemnik na zużyte baterie', color: 'Czerwony punkt' },
  leki: { label: 'Leki w aptece', name: 'Pojemnik w aptece', color: 'Magenta punkt' },
  odziez: { label: 'Tekstylia', name: 'Zbiórka tekstyliów', color: 'Pomarańczowy punkt' },
};
export const binKind = (b: BinId): Kind => (b === 'metale-i-tworzywa' ? 'metale' : b === 'inne' || b === 'pszok' ? 'pszok' : b);
export const kindOf = (i: Item): Kind => i.kind ?? binKind(i.bin);
export const labelOf = (i: Item): string => (i.slug === 'kaucja-butelka' || i.slug === 'butelka-zwrotna' ? 'Zwrot do sklepu' : KIND[kindOf(i)].label);
export const first = (a: string): string => a.split(/\.(?=\s+[A-ZŁŚŻŹĆŃÓĄĘ])/)[0].replace(/\.$/, '') + '.';
