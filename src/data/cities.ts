export interface Link { label: string; url: string }
/** Dane PSZOK wpisujemy dopiero po sprawdzeniu na stronie urzędu (adres, godziny, limity, źródło, data). Do tego czasu pole zostaje puste. */
export interface PszokInfo { adres: string; godziny: string; limity: string; zrodlo: string; sprawdzono: string; kontakt?: string; przyjmuje?: string[]; niePrzyjmuje?: string[] }
/** Zweryfikowane lokalne różnice zasad segregacji (tylko z oficjalnych źródeł gminy lub operatora). */
export interface LokalneInfo { sprawdzono: string; roznice: { tytul: string; tresc: string }[]; zrodla: Link[] }
export interface City { slug: string; name: string; loc: string; voivodeship: string; role: string; links: Link[]; note?: string; pszok?: PszokInfo; harmonogram?: string; harmonogramLabel?: string; lokalne?: LokalneInfo }
// Linki urzędów i harmonogramów sprawdzone żywym zapytaniem HTTP 3.12.2026 (odpowiedź 200, z wyjątkiem opisanym przy Tomaszowie).
// Dat terminów wywozu tu nie wpisujemy: pole harmonogram to tylko oficjalny URL.
export const cities: City[] = [
  { slug: 'warszawa', name: 'Warszawa', loc: 'Warszawie', voivodeship: 'mazowieckie', role: 'stolica kraju i siedziba województwa', links: [{ label: 'Segreguj na 5 (Urząd m.st. Warszawy)', url: 'https://segregujna5.um.warszawa.pl/' }, { label: 'Urząd m.st. Warszawy', url: 'https://um.warszawa.pl/' }], harmonogram: 'https://warszawa19115.pl/harmonogramy-wywozu-odpadow', harmonogramLabel: 'Wyszukiwarka harmonogramu (Warszawa 19115)' },
  { slug: 'krakow', name: 'Kraków', loc: 'Krakowie', voivodeship: 'małopolskie', role: 'stolica województwa małopolskiego', links: [{ label: 'Wyszukiwarka odpadów MPO Kraków', url: 'https://mpo.krakow.pl/wyszukiwarka-odpadow/' }, { label: 'Urząd Miasta Krakowa', url: 'https://www.krakow.pl/' }], harmonogram: 'https://mpo.krakow.pl/wyszukiwarka-adresow/', harmonogramLabel: 'Wyszukiwarka harmonogramu (MPO Kraków)' },
  { slug: 'lodz', name: 'Łódź', loc: 'Łodzi', voivodeship: 'łódzkie', role: 'stolica województwa łódzkiego', links: [{ label: 'Urząd Miasta Łodzi', url: 'https://uml.lodz.pl/' }], harmonogram: 'https://uml.lodz.pl/dla-mieszkancow/ochrona-srodowiska/czyste-miasto/gospodarka-odpadami/harmonogramy-odbioru-odpadow/', harmonogramLabel: 'Harmonogramy odbioru (Urząd Miasta Łodzi)' },
  { slug: 'wroclaw', name: 'Wrocław', loc: 'Wrocławiu', voivodeship: 'dolnośląskie', role: 'stolica województwa dolnośląskiego', links: [{ label: 'Ekosystem: gdzie wrzucić (Wrocław)', url: 'https://ekosystem.wroc.pl/segregacja-odpadow/gdzie-wrzucic/' }, { label: 'Urząd Miejski Wrocławia', url: 'https://www.wroclaw.pl/' }], harmonogram: 'https://ekosystem.wroc.pl/gospodarowanie-odpadami/harmonogram-wywozu-odpadow/', harmonogramLabel: 'Harmonogram wywozu (Ekosystem)' },
  { slug: 'poznan', name: 'Poznań', loc: 'Poznaniu', voivodeship: 'wielkopolskie', role: 'stolica województwa wielkopolskiego', links: [{ label: 'Urząd Miasta Poznania', url: 'https://www.poznan.pl/' }], harmonogram: 'https://www.poznan.pl/mim/odpady/harmonogramy.html', harmonogramLabel: 'Wyszukiwarka harmonogramu (Poznań)' },
  { slug: 'gdansk', name: 'Gdańsk', loc: 'Gdańsku', voivodeship: 'pomorskie', role: 'stolica województwa pomorskiego', links: [{ label: 'Czyste Miasto Gdańsk', url: 'https://czystemiasto.gdansk.pl/' }, { label: 'Urząd Miejski w Gdańsku', url: 'https://www.gdansk.pl/' }], harmonogram: 'https://czystemiasto.gdansk.pl/harmonogram-odbioru-odpadow/', harmonogramLabel: 'Harmonogram odbioru (Czyste Miasto Gdańsk)' },
  { slug: 'szczecin', name: 'Szczecin', loc: 'Szczecinie', voivodeship: 'zachodniopomorskie', role: 'stolica województwa zachodniopomorskiego', links: [{ label: 'Urząd Miasta Szczecin', url: 'https://szczecin.eu/' }], harmonogram: 'https://ecoszczecin.pl/', harmonogramLabel: 'Portal EcoSzczecin (harmonogram i sektory)' },
  { slug: 'bydgoszcz', name: 'Bydgoszcz', loc: 'Bydgoszczy', voivodeship: 'kujawsko-pomorskie', role: 'siedziba wojewody kujawsko-pomorskiego', links: [{ label: 'Urząd Miasta Bydgoszczy', url: 'https://www.bydgoszcz.pl/' }], harmonogram: 'https://www.czystabydgoszcz.pl/odpady-komunalne/oplaty-za-odpady/harmonogramy-odbioru-odpadow', harmonogramLabel: 'Harmonogramy odbioru (Czysta Bydgoszcz)' },
  { slug: 'lublin', name: 'Lublin', loc: 'Lublinie', voivodeship: 'lubelskie', role: 'stolica województwa lubelskiego', links: [{ label: 'Urząd Miasta Lublin', url: 'https://lublin.eu/' }], harmonogram: 'https://lublin.eu/mieszkancy/srodowisko/odpady-i-recykling/zasady-odbioru-odpadow/', harmonogramLabel: 'Zasady odbioru odpadów (Urząd Miasta Lublin)' },
  { slug: 'bialystok', name: 'Białystok', loc: 'Białymstoku', voivodeship: 'podlaskie', role: 'stolica województwa podlaskiego', links: [{ label: 'Urząd Miejski w Białymstoku', url: 'https://www.bialystok.pl/' }], harmonogram: 'https://odpady.bialystok.pl/pl/odbiorodpadow/harmonogramodbioru/', harmonogramLabel: 'Harmonogram odbioru (odpady.bialystok.pl)' },
  { slug: 'katowice', name: 'Katowice', loc: 'Katowicach', voivodeship: 'śląskie', role: 'stolica województwa śląskiego', links: [{ label: 'Urząd Miasta Katowice', url: 'https://katowice.eu/' }], harmonogram: 'https://www.mpgk.com.pl/dla-mieszkancow/harmonogram-wywozu-odpadow', harmonogramLabel: 'Wyszukiwarka harmonogramu (MPGK Katowice)' },
  { slug: 'kielce', name: 'Kielce', loc: 'Kielcach', voivodeship: 'świętokrzyskie', role: 'stolica województwa świętokrzyskiego', links: [{ label: 'Urząd Miasta Kielce', url: 'https://www.kielce.eu/' }], harmonogram: 'https://www.kielce.eu/pl/dla-mieszkanca/zalatw-sprawe/gospodarka-odpadami/sprawy-z-zakresu-gospodarki-odpadami/harmonogramy.html', harmonogramLabel: 'Harmonogramy (Urząd Miasta Kielce)' },
  { slug: 'olsztyn', name: 'Olsztyn', loc: 'Olsztynie', voivodeship: 'warmińsko-mazurskie', role: 'stolica województwa warmińsko-mazurskiego', links: [{ label: 'Urząd Miasta Olsztyna', url: 'https://olsztyn.eu/' }], harmonogram: 'https://czysty.olsztyn.eu/index.php/harmonogramy-odbioru-odpadow/', harmonogramLabel: 'Harmonogramy odbioru (Czysty Olsztyn)' },
  { slug: 'rzeszow', name: 'Rzeszów', loc: 'Rzeszowie', voivodeship: 'podkarpackie', role: 'stolica województwa podkarpackiego', links: [{ label: 'Urząd Miasta Rzeszowa', url: 'https://erzeszow.pl/' }], harmonogram: 'https://mpgk.pl/odbior-odpadow/gmina-miasto-rzeszow/harmonogram-wywozu/', harmonogramLabel: 'Harmonogram wywozu (MPGK Rzeszów)' },
  { slug: 'opole', name: 'Opole', loc: 'Opolu', voivodeship: 'opolskie', role: 'stolica województwa opolskiego', links: [{ label: 'Urząd Miasta Opola', url: 'https://www.opole.pl/' }], harmonogram: 'https://www.opole.pl/dla-mieszkanca/wywoz-odpadow', harmonogramLabel: 'Wywóz odpadów (Urząd Miasta Opola)' },
  { slug: 'torun', name: 'Toruń', loc: 'Toruniu', voivodeship: 'kujawsko-pomorskie', role: 'siedziba sejmiku kujawsko-pomorskiego', links: [{ label: 'Urząd Miasta Torunia', url: 'https://www.torun.pl/' }], harmonogram: 'https://www.mpo.torun.pl/12/torun', harmonogramLabel: 'Harmonogram odbioru (MPO Toruń)' },
  {
    slug: 'tomaszow-mazowiecki', name: 'Tomaszów Mazowiecki', loc: 'Tomaszowie Mazowieckim', voivodeship: 'łódzkie', role: 'miasto, z którego pochodzi autor serwisu',
    links: [
      { label: 'Segregacja odpadów (Urząd Miasta)', url: 'https://tomaszow-maz.pl/urzad-miasta/wydzialy/wos-segregacja' },
      { label: 'PSZOK (Urząd Miasta)', url: 'https://tomaszow-maz.pl/urzad-miasta/wos-pszok' },
      { label: 'PSZOK (ZGWiK, operator)', url: 'https://www.zgwk.pl/pszok/' },
      { label: 'Urząd Miasta Tomaszowa Mazowieckiego', url: 'https://tomaszow-maz.pl/' },
    ],
    harmonogram: 'https://www.zgwk.pl/odpady/', harmonogramLabel: 'Harmonogram odbioru (ZGWiK)',
    // Dane zweryfikowane 13.12.2026 na stronach Urzędu Miasta i operatora ZGWiK (linki w lokalne.zrodla).
    pszok: {
      adres: 'ul. Henrykowska 2/4, 97-200 Tomaszów Mazowiecki (zjazd z ul. Spalskiej w stronę Miejskiej Oczyszczalni Ścieków)',
      godziny: 'poniedziałek nieczynne; wtorek, środa i czwartek 7:30-15:00; piątek 10:30-18:00; sobota 9:00-14:00 tylko w II i IV sobotę miesiąca',
      limity: 'bezpłatnie dla mieszkańców objętych gminnym systemem; czyste odpady poremontowo-budowlane z drobnych remontów do 1 tony rocznie na gospodarstwo domowe; opony tylko z pojazdów osobowych, do średnicy 1100 mm',
      kontakt: 'tel. 607 427 976, e-mail pszok@zgwk.pl',
      zrodlo: 'https://tomaszow-maz.pl/urzad-miasta/wos-pszok',
      sprawdzono: '13.12.2026',
      przyjmuje: [
        'papier, tekturę i opakowania z papieru',
        'tworzywa sztuczne, metale i opakowania wielomateriałowe',
        'opakowania szklane (butelki, słoiki)',
        'odzież i tekstylia, także firany, koce, pościel i obuwie',
        'odpady wielkogabarytowe (meble, materace, dywany, wózki, meble ogrodowe)',
        'zużyty sprzęt elektryczny i elektroniczny, kompletne urządzenia RTV i AGD',
        'baterie, akumulatory, świetlówki, lampy fluorescencyjne i urządzenia z freonem',
        'odpady niebezpieczne z gospodarstw domowych: farby, lakiery, kleje, rozpuszczalniki, kwasy, alkalia, detergenty, środki ochrony roślin i opakowania po nich',
        'oleje i tłuszcze jadalne',
        'przeterminowane leki i termometry rtęciowe',
        'odpady biodegradowalne (trawa, liście, rozdrobnione gałęzie)',
        'drewno i odpady drewniane nieimpregnowane',
        'sadze i odpady z czyszczenia kominów',
        'zużyte opony z pojazdów osobowych do średnicy 1100 mm',
        'czyste odpady poremontowo-budowlane z drobnych remontów samodzielnych, do limitu 1 tony rocznie na gospodarstwo domowe',
        'glebę, ziemię i kamienie',
      ],
      niePrzyjmuje: [
        'niesegregowanych (zmieszanych) odpadów komunalnych',
        'materiałów z azbestem (eternit)',
        'papy, smoły i innych bitumicznych pokryć dachowych',
        'części samochodowych (zderzaki, fotele, deski rozdzielcze, reflektory, szyby samochodowe)',
        'opon z pojazdów ciężarowych i maszyn rolniczych oraz powyżej 1100 mm',
        'odpadów z działalności gospodarczej lub rolniczej',
      ],
    },
    lokalne: {
      sprawdzono: '13.12.2026',
      roznice: [
        { tytul: 'Szkło: jeden zielony pojemnik, bez podziału na kolory', tresc: 'W Tomaszowie Mazowieckim szkło opakowaniowe trafia do jednego zielonego pojemnika lub worka, bez rozdzielania na bezbarwne i kolorowe. Wrzucasz butelki i słoiki po napojach i żywności, butelki po alkoholu, szklane opakowania po kosmetykach i podstawowe naczynia szklane. Nie wrzucasz ceramiki, porcelany, żarówek, świetlówek, szkła żaroodpornego i kryształowego, szyb, luster ani szklanych opakowań po lekach i chemikaliach.' },
        { tytul: 'Bio: bez mięsa, kości i płynnych resztek', tresc: 'Do brązowego pojemnika lub worka trafiają resztki warzyw i owoców, obierki, fusy po kawie i herbacie bez torebek z tworzywa, skorupki jajek, łupiny orzechów, trawa, liście, rozdrobnione gałęzie, kwiaty oraz trociny z nieimpregnowanego drewna. Mięso, wędliny, kości, ości i odzwierzęce resztki kuchenne trafiają do odpadów zmieszanych. Do bio nie wolno wrzucać olejów spożywczych, zup, płynnych resztek jedzenia, odchodów zwierzęcych, żwirku dla kotów ani popiołu.' },
        { tytul: 'Popiół: osobna selektywna zbiórka', tresc: 'W Tomaszowie Mazowieckim obowiązuje selektywna zbiórka popiołu z pieców i palenisk domowych. Popiół gromadzisz w odrębnych pojemnikach lub workach przeznaczonych do tego celu i nie mieszasz go z innymi frakcjami, także z bio. Do pojemnika wolno wsypywać wyłącznie całkowicie przestudzony popiół, bez rozżarzonych węgli, i nie wolno zalewać go wodą.' },
        { tytul: 'Tekstylia: PSZOK albo zbiórka objazdowa, nie czarny pojemnik', tresc: 'Tekstylia są osobną frakcją i nie mogą trafiać do czarnego pojemnika na odpady zmieszane. Zniszczone ubrania, zużyte obuwie, firany, zasłony, koce, kołdry, poduszki, wykładziny, pościel i ręczniki oddasz bezpłatnie w PSZOK przy ul. Henrykowskiej 2/4. Operator ZGWiK odbiera też zapakowane tekstylia i odzież podczas objazdowych zbiórek wielkogabarytów. Tekstylia w dobrym stanie urząd zaleca przekazywać organizacjom charytatywnym, schroniskom albo do pojemników na odzież używaną.' },
        { tytul: 'Wielkogabaryty i opony: zbiórki dwa razy w roku albo PSZOK', tresc: 'Odpady wielkogabarytowe, na przykład meble, wersalki, kanapy, stoły, krzesła, karnisze, duże dywany i materace, odbierane są sprzed posesji podczas objazdowych zbiórek organizowanych dwa razy w roku. Przez cały rok oddasz je też bezpłatnie w PSZOK. Do wielkogabarytów nie zalicza się odpadów budowlanych i poremontowych ani elektrośmieci. Zużyte opony z pojazdów osobowych odbierane są przy zbiórce objazdowej albo w PSZOK, do średnicy 1100 mm.' },
        { tytul: 'Leki, baterie i chemikalia: PSZOK', tresc: 'Przeterminowane leki, termometry rtęciowe, baterie, akumulatory, świetlówki oraz domowe odpady niebezpieczne, na przykład farby, lakiery, rozpuszczalniki i środki ochrony roślin, przyjmuje PSZOK przy ul. Henrykowskiej 2/4. Na stronie urzędu nie znaleźliśmy listy aptek ani innych punktów przyjmujących leki, więc jedynym potwierdzonym punktem jest PSZOK.' },
        { tytul: 'Gruz i odpady poremontowe: limit 1 tony rocznie', tresc: 'Czysty gruz betonowy i ceglany, ceramikę, tynki, płyty gipsowo-kartonowe, armaturę sanitarną, stolarkę bez szyb oraz glebę, ziemię i kamienie z drobnych remontów prowadzonych samodzielnie oddasz bezpłatnie w PSZOK. Limit to 1 tona rocznie na gospodarstwo domowe, a przyjęcie jest potwierdzane pisemnym pokwitowaniem z ilością i rodzajem odpadu.' },
        { tytul: 'Kolory pojemników i worków', tresc: 'Papier: niebieski. Szkło: zielony. Metale i tworzywa sztuczne, także kartony po mleku i sokach: żółty. Bioodpady: brązowy. Odpady zmieszane: czarny lub grafitowy. Kartony po mleku i sokach typu Tetra Pak nie trafiają do papieru, tylko do żółtego pojemnika. Styropian, także opakowaniowy, nie trafia do żółtego pojemnika.' },
        { tytul: 'Harmonogram odbioru: operator ZGWiK', tresc: 'Aktualne harmonogramy dla zabudowy jednorodzinnej i wielorodzinnej publikuje miejski operator, Zakład Gospodarki Wodno-Kanalizacyjnej. Strona urzędu odsyła do harmonogramów ZGWiK, termin dla swojego adresu sprawdzisz pod linkiem poniżej.' },
      ],
      zrodla: [
        { label: 'Segregacja odpadów (Urząd Miasta Tomaszowa Mazowieckiego)', url: 'https://tomaszow-maz.pl/urzad-miasta/wydzialy/wos-segregacja' },
        { label: 'PSZOK: lista przyjmowanych odpadów, adres i godziny (Urząd Miasta)', url: 'https://tomaszow-maz.pl/urzad-miasta/wos-pszok' },
        { label: 'PSZOK (ZGWiK, operator)', url: 'https://www.zgwk.pl/pszok/' },
        { label: 'Harmonogramy odbioru (ZGWiK)', url: 'https://www.zgwk.pl/odpady/' },
      ],
    },
  },
];
export const cityBySlug = (s: string) => cities.find((c) => c.slug === s);

/**
 * Przyimek miejsca: „we” przed nazwami zaczynającymi się od w/f + spółgłoska (we Wrocławiu, we Włocławku, we Lwowie, we Francji),
 * w pozostałych przypadkach „w” (w Warszawie, w Szczecinie).
 */
export function prepW(loc: string): 'w' | 'we' {
  return /^(?:[wfł](?![aąeęioóuy]))/i.test(loc) || /^lw/i.test(loc) ? 'we' : 'w';
}
/** „w Warszawie”, „we Wrocławiu” */
export const wMiescie = (c: Pick<City, 'loc'>): string => `${prepW(c.loc)} ${c.loc}`;

/**
 * Szablonowe strony miast (prawie identyczne, bez sprawdzonych danych lokalnych) dostają noindex
 * i są poza sitemapą do czasu uzupełnienia prawdziwych treści. Miasto z polem lokalne i pszok
 * ma prawdziwą treść: bez noindex i w sitemapie. Wtedy trzeba też wyjąć je z isCityPath
 * w przekierowania.js (nagłówek X-Robots-Tag w worker-prod.js).
 */
export const MIASTA_SZABLONOWE_NOINDEX = true;
export const maDaneLokalne = (c: City): boolean => Boolean(c.lokalne && c.pszok);
