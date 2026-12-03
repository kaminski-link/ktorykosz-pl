export interface Link { label: string; url: string }
/** Dane PSZOK wpisujemy dopiero po sprawdzeniu na stronie urzędu (adres, godziny, limity, źródło, data). Do tego czasu pole zostaje puste. */
export interface PszokInfo { adres: string; godziny: string; limity: string; zrodlo: string; sprawdzono: string }
export interface City { slug: string; name: string; loc: string; voivodeship: string; role: string; links: Link[]; note?: string; pszok?: PszokInfo; harmonogram?: string }
// Wszystkie adresy sprawdzone żywym zapytaniem HTTP 3.12.2026 (odpowiedź 200).
// Dane lokalne (PSZOK, harmonogramy) NIE są tu wpisane: wejdą dopiero po zweryfikowaniu na stronie urzędu, z datą.
export const cities: City[] = [
  { slug: 'warszawa', name: 'Warszawa', loc: 'Warszawie', voivodeship: 'mazowieckie', role: 'stolica kraju i siedziba województwa', links: [{ label: 'Segreguj na 5 (Urząd m.st. Warszawy)', url: 'https://segregujna5.um.warszawa.pl/' }, { label: 'Urząd m.st. Warszawy', url: 'https://um.warszawa.pl/' }] },
  { slug: 'krakow', name: 'Kraków', loc: 'Krakowie', voivodeship: 'małopolskie', role: 'stolica województwa małopolskiego', links: [{ label: 'Wyszukiwarka odpadów MPO Kraków', url: 'https://mpo.krakow.pl/wyszukiwarka-odpadow/' }, { label: 'Urząd Miasta Krakowa', url: 'https://www.krakow.pl/' }] },
  { slug: 'lodz', name: 'Łódź', loc: 'Łodzi', voivodeship: 'łódzkie', role: 'stolica województwa łódzkiego', links: [{ label: 'Urząd Miasta Łodzi', url: 'https://uml.lodz.pl/' }] },
  { slug: 'wroclaw', name: 'Wrocław', loc: 'Wrocławiu', voivodeship: 'dolnośląskie', role: 'stolica województwa dolnośląskiego', links: [{ label: 'Ekosystem: gdzie wrzucić (Wrocław)', url: 'https://ekosystem.wroc.pl/segregacja-odpadow/gdzie-wrzucic/' }, { label: 'Urząd Miejski Wrocławia', url: 'https://www.wroclaw.pl/' }] },
  { slug: 'poznan', name: 'Poznań', loc: 'Poznaniu', voivodeship: 'wielkopolskie', role: 'stolica województwa wielkopolskiego', links: [{ label: 'Urząd Miasta Poznania', url: 'https://www.poznan.pl/' }] },
  { slug: 'gdansk', name: 'Gdańsk', loc: 'Gdańsku', voivodeship: 'pomorskie', role: 'stolica województwa pomorskiego', links: [{ label: 'Czyste Miasto Gdańsk', url: 'https://czystemiasto.gdansk.pl/' }, { label: 'Urząd Miejski w Gdańsku', url: 'https://www.gdansk.pl/' }] },
  { slug: 'szczecin', name: 'Szczecin', loc: 'Szczecinie', voivodeship: 'zachodniopomorskie', role: 'stolica województwa zachodniopomorskiego', links: [{ label: 'Urząd Miasta Szczecin', url: 'https://szczecin.eu/' }] },
  { slug: 'bydgoszcz', name: 'Bydgoszcz', loc: 'Bydgoszczy', voivodeship: 'kujawsko-pomorskie', role: 'siedziba wojewody kujawsko-pomorskiego', links: [{ label: 'Urząd Miasta Bydgoszczy', url: 'https://www.bydgoszcz.pl/' }] },
  { slug: 'lublin', name: 'Lublin', loc: 'Lublinie', voivodeship: 'lubelskie', role: 'stolica województwa lubelskiego', links: [{ label: 'Urząd Miasta Lublin', url: 'https://lublin.eu/' }] },
  { slug: 'bialystok', name: 'Białystok', loc: 'Białymstoku', voivodeship: 'podlaskie', role: 'stolica województwa podlaskiego', links: [{ label: 'Urząd Miejski w Białymstoku', url: 'https://www.bialystok.pl/' }] },
  { slug: 'katowice', name: 'Katowice', loc: 'Katowicach', voivodeship: 'śląskie', role: 'stolica województwa śląskiego', links: [{ label: 'Urząd Miasta Katowice', url: 'https://katowice.eu/' }] },
  { slug: 'kielce', name: 'Kielce', loc: 'Kielcach', voivodeship: 'świętokrzyskie', role: 'stolica województwa świętokrzyskiego', links: [{ label: 'Urząd Miasta Kielce', url: 'https://www.kielce.eu/' }] },
  { slug: 'olsztyn', name: 'Olsztyn', loc: 'Olsztynie', voivodeship: 'warmińsko-mazurskie', role: 'stolica województwa warmińsko-mazurskiego', links: [{ label: 'Urząd Miasta Olsztyna', url: 'https://olsztyn.eu/' }] },
  { slug: 'rzeszow', name: 'Rzeszów', loc: 'Rzeszowie', voivodeship: 'podkarpackie', role: 'stolica województwa podkarpackiego', links: [{ label: 'Urząd Miasta Rzeszowa', url: 'https://erzeszow.pl/' }] },
  { slug: 'opole', name: 'Opole', loc: 'Opolu', voivodeship: 'opolskie', role: 'stolica województwa opolskiego', links: [{ label: 'Urząd Miasta Opola', url: 'https://www.opole.pl/' }] },
  { slug: 'torun', name: 'Toruń', loc: 'Toruniu', voivodeship: 'kujawsko-pomorskie', role: 'siedziba sejmiku kujawsko-pomorskiego', links: [{ label: 'Urząd Miasta Torunia', url: 'https://www.torun.pl/' }] },
  { slug: 'tomaszow-mazowiecki', name: 'Tomaszów Mazowiecki', loc: 'Tomaszowie Mazowieckim', voivodeship: 'łódzkie', role: 'miasto, z którego pochodzi autor serwisu', links: [{ label: 'Urząd Miasta Tomaszowa Mazowieckiego', url: 'https://tomaszow-maz.pl/' }] },
];
export const cityBySlug = (s: string) => cities.find((c) => c.slug === s);
