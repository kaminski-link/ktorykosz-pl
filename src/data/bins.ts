export type BinId = 'papier' | 'metale-i-tworzywa' | 'szklo' | 'bio' | 'zmieszane' | 'pszok' | 'inne';
export interface Bin { id: BinId; name: string; short: string; color: string; ink: string; lid: string; yes: string[]; no: string[]; note: string; }

export const bins: Bin[] = [
  { id: 'papier', name: 'Papier', short: 'niebieski pojemnik', color: '#2f6fb5', ink: '#fff', lid: '#255a96',
    yes: ['gazety, czasopisma, ulotki, katalogi', 'kartony i tektura (spłaszczone)', 'papier szkolny i biurowy, zadrukowane kartki', 'papierowe torby i opakowania'],
    no: ['kartony po mleku i soku (to żółty)', 'papier tłusty lub mocno zabrudzony', 'paragony z papieru termicznego', 'pieluchy i chusteczki higieniczne'],
    note: 'Papier ma być suchy i czysty. Karton warto spłaszczyć.' },
  { id: 'metale-i-tworzywa', name: 'Metale i tworzywa sztuczne', short: 'żółty pojemnik', color: '#e8b923', ink: '#241c00', lid: '#c79a10',
    yes: ['butelki PET, nakrętki, plastikowe opakowania po żywności', 'puszki, folia aluminiowa, metale kolorowe', 'opakowania wielomateriałowe, np. kartony po napojach', 'torebki i worki foliowe'],
    no: ['szkło', 'odpady niebezpieczne (farby, chemia z resztkami)', 'sprzęt elektryczny i baterie', 'zużyte opakowania z dużą ilością resztek jedzenia'],
    note: 'Opróżnij opakowanie. Mycie zwykle nie jest wymagane, ale resztki jedzenia zostaw poza pojemnikiem.' },
  { id: 'szklo', name: 'Szkło', short: 'zielony pojemnik', color: '#2e8b57', ink: '#fff', lid: '#236b43',
    yes: ['butelki i słoiki po napojach i żywności', 'butelki po alkoholu i olejach roślinnych'],
    no: ['lustra i szyby', 'szkło żaroodporne, naczynia, kryształ, ceramika', 'żarówki i świetlówki', 'butelki objęte systemem kaucyjnym (zwracasz do sklepu)'],
    note: 'Część gmin każe oddzielać szkło białe od kolorowego. Sprawdź zasady swojej gminy.' },
  { id: 'bio', name: 'Bioodpady', short: 'brązowy pojemnik', color: '#7a5230', ink: '#fff', lid: '#5e3f24',
    yes: ['obierki, resztki warzyw i owoców', 'fusy po kawie i herbacie', 'skorupki jaj', 'skoszona trawa, liście, drobne gałęzie'],
    no: ['kości i mięso w części gmin', 'oleje i tłuszcze', 'popiół z węgla', 'odchody zwierząt i żwirek'],
    note: 'Zasady dla resztek gotowanych i mięsa różnią się między gminami. Zapytaj w swoim urzędzie lub u odbiorcy odpadów.' },
  { id: 'zmieszane', name: 'Odpady zmieszane', short: 'czarny lub szary pojemnik', color: '#3b3f45', ink: '#fff', lid: '#2a2d31',
    yes: ['to, czego nie da się odzyskać: np. brudne opakowania, higiena', 'pieluchy, chusteczki higieniczne', 'żwirek i odchody zwierząt (zwykle)', 'paragony termiczne, tłusty papier'],
    no: ['odpady niebezpieczne i leki', 'baterie, elektrośmieci', 'odpady, które można posegregować', 'gruz i odpady wielkogabarytowe'],
    note: 'To pojemnik na resztę. Im mniej tam trafia, tym taniej i lepiej dla środowiska.' },
];

export const binById = (id: BinId) => bins.find((b) => b.id === id);

export const pszokBin = { id: 'pszok' as const, name: 'PSZOK lub punkt zbiórki', short: 'punkt selektywnej zbiórki', color: '#8a3ffc', ink: '#fff' };
export const otherBin = { id: 'inne' as const, name: 'Zwrot lub punkt zbiórki', short: 'poza pojemnikami', color: '#c2410c', ink: '#fff' };
