export interface Link { label: string; url: string }
/** Dane PSZOK wpisujemy dopiero po sprawdzeniu na stronie urzędu (adres, godziny, limity, źródło, data). Do tego czasu pole zostaje puste. */
export interface PszokInfo { adres: string; godziny: string; limity: string; zrodlo: string; sprawdzono: string }
export interface City { slug: string; name: string; loc: string; voivodeship: string; role: string; links: Link[]; note?: string; pszok?: PszokInfo; harmonogram?: string; harmonogramLabel?: string }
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
  { slug: 'tomaszow-mazowiecki', name: 'Tomaszów Mazowiecki', loc: 'Tomaszowie Mazowieckim', voivodeship: 'łódzkie', role: 'miasto, z którego pochodzi autor serwisu', links: [{ label: 'Urząd Miasta Tomaszowa Mazowieckiego', url: 'https://tomaszow-maz.pl/' }], harmonogram: 'https://tomaszow-maz.pl/urzad-miasta/wydzialy/wydzial-organizacyjno-prawny/wos-harmonogram-odbioru-odpadow-miasto', harmonogramLabel: 'Harmonogram odbioru (Urząd Miasta)' },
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
 * i są poza sitemapą do czasu uzupełnienia prawdziwych treści. false = miasto ma już prawdziwą treść.
 * Wtedy trzeba też zdjąć noindex z nagłówka w worker-prod.js (isCityPath w przekierowania.js).
 */
export const MIASTA_SZABLONOWE_NOINDEX = true;
