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
  {
    slug: 'lodz', name: 'Łódź', loc: 'Łodzi', voivodeship: 'łódzkie', role: 'stolica województwa łódzkiego',
    links: [
      { label: 'PSZOK: punkty, godziny i limity (Urząd Miasta Łodzi)', url: 'https://uml.lodz.pl/dla-mieszkancow/ochrona-srodowiska/czyste-miasto/gospodarka-odpadami/punkty-selektywnego-zbierania-odpadow-komunalnych-pszok/' },
      { label: 'Selektywna zbiórka odpadów (Urząd Miasta Łodzi)', url: 'https://uml.lodz.pl/dla-mieszkancow/ochrona-srodowiska/czyste-miasto/gospodarka-odpadami/selektywna-zbiorka-odpadow/' },
      { label: 'Harmonogramy odbioru odpadów (Urząd Miasta Łodzi)', url: 'https://uml.lodz.pl/dla-mieszkancow/ochrona-srodowiska/czyste-miasto/gospodarka-odpadami/harmonogramy-odbioru-odpadow/' },
      { label: 'Odzież i tekstylia (Urząd Miasta Łodzi)', url: 'https://uml.lodz.pl/dla-mieszkancow/ochrona-srodowiska/czyste-miasto/gospodarka-odpadami/elektrosmieci-baterie-leki-i-termometry/odziez-i-tekstylia/' },
    ],
    harmonogram: 'https://uml.lodz.pl/dla-mieszkancow/ochrona-srodowiska/czyste-miasto/gospodarka-odpadami/harmonogramy-odbioru-odpadow/', harmonogramLabel: 'Harmonogramy odbioru wg dzielnic i zabudowy (Urząd Miasta Łodzi)',
    // Dane zweryfikowane 22.12.2026 na stronach Urzędu Miasta, BIP i operatora MPO Łódź (linki w lokalne.zrodla).
    // Cztery PSZOK-i prowadzi MPO Łódź; Kasprowicza ma węższy zakres i niejednoznaczny status po modernizacji.
    pszok: {
      adres: 'cztery punkty MPO Łódź: ul. Zamiejska 1 (teren Sortowni), ul. Graniczna 2, ul. Wersalska 39, ul. Kasprowicza 10 (węższy zakres przyjmowanych odpadów)',
      godziny: 'poniedziałek-piątek 7:00-19:30; sobota 7:00-14:30; przerwa 10:00-10:15',
      limity: 'bezpłatnie tylko dla mieszkańców Łodzi, odpady z gospodarstw domowych, własnym transportem i posortowane rodzajowo, obsługa może zweryfikować miejsce zamieszkania; odpady budowlane i rozbiórkowe do 1500 kg miesięcznie; meble i inne wielkogabaryty do 1500 kg miesięcznie; zużyte opony samochodowe do 4 sztuk rocznie; sprzęt elektryczny i elektroniczny bez limitu liczbowego w źródłach',
      kontakt: 'Zamiejska tel. 663 353 190; Graniczna tel. 603 500 505; Wersalska tel. 663 355 470; Kasprowicza tel. 663 662 227',
      zrodlo: 'https://uml.lodz.pl/dla-mieszkancow/ochrona-srodowiska/czyste-miasto/gospodarka-odpadami/punkty-selektywnego-zbierania-odpadow-komunalnych-pszok/',
      sprawdzono: '22.12.2026',
      przyjmuje: [
        'zużyty sprzęt elektryczny i elektroniczny oraz urządzenia z freonami, świetlówki i odpady z rtęcią (Zamiejska, Graniczna i Wersalska; Kasprowicza nie przyjmuje)',
        'baterie i akumulatory (Zamiejska, Graniczna i Wersalska)',
        'przeterminowane leki w szczelnych, oznaczonych opakowaniach oraz igły i strzykawki (Zamiejska, Graniczna i Wersalska)',
        'chemikalia domowe w oryginalnych, szczelnych opakowaniach z etykietą, farby, kleje, żywice i opakowania po nich (Zamiejska, Graniczna i Wersalska)',
        'odpady wielkogabarytowe, meble, wersalki, fotele i szafki, do 1500 kg miesięcznie',
        'zużyte opony samochodowe, do 4 sztuk rocznie',
        'drobny gruz ceglany i betonowy oraz zmieszane odpady z budowy, remontów i demontażu, do 1500 kg miesięcznie',
        'materiały izolacyjne, wełnę mineralną, styropian budowlany, ondulinę, płyty karton-gips i papę odpadową (Zamiejska, Graniczna i Wersalska)',
        'drewno, ramy okienne i drzwiowe, palety, deski i skrzynki',
        'szkło okienne niezbrojone i opakowania ze szkła, butelki i słoiki',
        'tworzywa sztuczne, ramy okienne, siding, rynny, rury, zabawki i meble ogrodowe',
        'opakowania z papieru i tektury, makulaturę, opakowania z tworzyw i metali',
        'odzież we wszystkich punktach, tekstylia na listach Zamiejskiej, Wersalskiej i Kasprowicza',
        'trawę i liście, a kuchenne odpady ulegające biodegradacji w Zamiejskiej, Granicznej i Wersalskiej',
        'metale, butle turystyczne gazowe i gaśnice bez zaworu',
        'oleje silnikowe, przekładniowe i smarowe oraz panele fotowoltaiczne tylko w Zamiejskiej',
      ],
      niePrzyjmuje: [
        'niesegregowanych (zmieszanych) odpadów komunalnych',
        'materiałów zawierających azbest (eternit)',
        'szyb samochodowych, części samochodowych i szkła zbrojonego lub hartowanego',
        'opon pojazdów rolniczych i ciężarowych',
        'gałęzi, krzewów i ściętych drzew',
        'kwasy, alkalia, odczynniki fotograficzne, płyny chłodnicze i hamulcowe, smoły i lepiku',
        'gliny, piasku, ziemi, kamieni i odpadów gruzowych zbrojonych',
        'odpadów nieoznaczonych, bez etykiet, oraz w cieknących opakowaniach',
        'odpadów z działalności gospodarczej',
        'w Kasprowicza dodatkowo: elektrośmieci, baterii, świetlówek, leków, chemikaliów, farb, papy, materiałów izolacyjnych i płyt karton-gips',
      ],
    },
    lokalne: {
      sprawdzono: '22.12.2026',
      roznice: [
        { tytul: 'Cztery PSZOK-i, Kasprowicza węższy i do potwierdzenia', tresc: 'W Łodzi działają cztery punkty selektywnego zbierania odpadów komunalnych, wszystkie prowadzi MPO Łódź: Zamiejska 1, Graniczna 2, Wersalska 39 i Kasprowicza 10, czynne poniedziałek-piątek 7:00-19:30 i w sobotę 7:00-14:30. Kasprowicza ma wyraźnie węższy zakres: nie przyjmuje między innymi elektrośmieci, baterii, leków, chemikaliów, farb, papy ani materiałów izolacyjnych. Punkt był zamknięty od 2 stycznia 2026 roku na czas modernizacji, a operator podaje go znów jako czynny, bez oficjalnej daty wznowienia, więc przed przyjazdem potwierdź telefonicznie pod numerem 663 662 227.' },
        { tytul: 'Szkło: jeden zielony pojemnik', tresc: 'W Łodzi szkło opakowaniowe trafia do jednego zielonego pojemnika lub worka, urząd nie ogłasza podziału na szkło bezbarwne i kolorowe. PSZOK-i przyjmują opakowania ze szkła oraz szkło okienne niezbrojone, nie przyjmują szkła zbrojonego i hartowanego ani szyb samochodowych. Szczegółowej listy wolno i nie wolno dla zielonego pojemnika urząd nie publikuje w dostępnych źródłach, więc przy ceramice, lustrach i szkle żaroodpornym kieruj się zasadą ogólną z kart przedmiotów.' },
        { tytul: 'Bio: brązowy pojemnik, szczegóły nieopublikowane', tresc: 'Bioodpady trafiają w Łodzi do brązowego pojemnika lub worka. PSZOK-i przyjmują trawę i liście, a Zamiejska, Graniczna i Wersalska także kuchenne odpady ulegające biodegradacji; gałęzi, krzewów i ściętych drzew PSZOK nie przyjmuje. Urząd nie publikuje wprost zasady o mięsie, kościach, resztkach dań, popiele i oleju jadalnym w bio, więc tych resztek nie wrzucaj do brązowego pojemnika bez potwierdzenia w urzędzie.' },
        { tytul: 'Popiół: urząd nie ogłasza zasady', tresc: 'W oficjalnych źródłach Urzędu Miasta, BIP i MPO nie znaleźliśmy informacji, czy popiół z palenisk domowych jest w Łodzi osobną frakcją, czy trafia do odpadów zmieszanych, ani jaki kolor pojemnika lub worka go dotyczy. Nie mieszaj popiołu z bio i potwierdź zasadę w Urzędzie Miasta przed sezonem grzewczym.' },
        { tytul: 'Tekstylia: pojemniki na odzież, Ekozwroty albo PSZOK', tresc: 'Od 1 stycznia 2025 roku odzieży i tekstyliów nie wolno wyrzucać do pojemników na odpady resztkowe. Odzież nadającą się do ponownego użycia wrzucasz do pojemników na odzież używaną rozstawionych w mieście, ich lokalizacje pokazuje mapa urzędu. Niepotrzebną odzież, książki i zabawki przekażesz też bezpłatnie przez paczkomat w projekcie Ekozwroty, a przy zgłoszeniu odbioru gabarytowych elektroodpadów pod numerem 572 102 102 MB Recycling może odebrać je razem ze sprzętem. Tekstylia nienadające się do ponownego użycia oddasz do PSZOK.' },
        { tytul: 'Wielkogabaryty: harmonogram dzielnicy albo PSZOK', tresc: 'Wielkogabaryty to między innymi meble, materace, dywany, wykładziny, rowery, wózki dziecięce i karnisze. Nie zaliczają się do nich odpady budowlane i poremontowe, elektrośmieci ani części samochodowe, w tym opony. Terminy odbioru dla dzielnicy i zabudowy podaje harmonogram urzędu, a przez cały rok gabaryty przyjmuje PSZOK, do 1500 kg miesięcznie. Częstotliwości wystawki i zasad wystawiania urząd nie podaje w dostępnych źródłach wprost, sprawdź je w harmonogramie swojego adresu.' },
        { tytul: 'Elektrośmieci: czerwone pojemniki, PSZOK albo odbiór na zgłoszenie', tresc: 'Elektroodpadów nie wolno wyrzucać do zwykłego śmietnika. Na osiedlach stoi około 150 czerwonych pojemników na małe elektroodpady do 50 cm, między innymi żarówki, baterie, golarki, tostery i ładowarki. Większy sprzęt przyjmują PSZOK-i Zamiejska, Graniczna i Wersalska, a gabarytowe elektroodpady, na przykład lodówkę lub pralkę, MB Recycling odbiera nieodpłatnie po zgłoszeniu pod numerem 572 102 102. Kasprowicza elektrośmieci nie przyjmuje.' },
        { tytul: 'Leki: wytypowane apteki albo PSZOK', tresc: 'Przeterminowane leki oddasz nieodpłatnie w wytypowanych łódzkich aptekach z czerwonymi metalowymi pojemnikami, część aptek przyjmuje też termometry rtęciowe. Do pojemników aptecznych wolno wrzucać tylko pastylki, drażetki, maści, leki płynne w szczelnych opakowaniach i aerozole, bez igieł, strzykawek i materiałów opatrunkowych. Leki w szczelnych, oznaczonych opakowaniach oraz igły i strzykawki przyjmują też PSZOK-i Zamiejska, Graniczna i Wersalska. Aktualnej listy aptek nie udało się zweryfikować, urząd odsyła do wykazu i mapy na swojej stronie.' },
        { tytul: 'Baterie i chemikalia: PSZOK i czerwone pojemniki', tresc: 'Baterie i akumulatory przyjmują PSZOK-i Zamiejska, Graniczna i Wersalska, a małe baterie wrzucisz też do czerwonych pojemników na małe elektroodpady. Chemikalia domowe, rozpuszczalniki, zmywacze i środki ochrony roślin przyjmują te trzy PSZOK-i tylko w oryginalnych, szczelnych opakowaniach z etykietą. PSZOK nie przyjmie kwasów, alkaliów, odczynników fotograficznych, płynów chłodniczych i hamulcowych ani odpadów bez etykiet.' },
        { tytul: 'Gruz i odpady poremontowe: PSZOK, limit 1500 kg miesięcznie', tresc: 'Odpady budowlane i rozbiórkowe oddasz bezpłatnie w PSZOK, do 1500 kg miesięcznie. Zamiejska, Graniczna i Wersalska przyjmują też papę odpadową, materiały izolacyjne, wełnę mineralną, styropian budowlany i płyty karton-gips, Kasprowicza tylko drobny gruz i zmieszane odpady poremontowe. PSZOK nie przyjmie azbestu, odpadów gruzowych zbrojonych, gliny, piasku, ziemi ani kamieni. Usługa kontenera MPO była w grudniu 2026 roku tymczasowo zawieszona.' },
        { tytul: 'Kolory pojemników', tresc: 'Papier: niebieski. Szkło: zielony. Metale i tworzywa sztuczne: żółty. Bioodpady: brązowy. Koloru pojemnika na odpady zmieszane urząd nie podaje wprost w sprawdzonych źródłach. Obowiązek zaopatrzenia nieruchomości w pojemniki i worki należy do właściciela nieruchomości.' },
        { tytul: 'Harmonogram odbioru: pięć sektorów, trzej operatorzy', tresc: 'Miasto jest podzielone na pięć sektorów: Bałuty obsługuje Remondis, Śródmieście PreZero Service Centrum, a Górną, Polesie i Widzew MPO Łódź, przy czym Widzew przeszedł do MPO od 1 lipca 2026 roku. Harmonogramy dla dzielnic, rodzaju nieruchomości i zabudowy publikuje centralnie Urząd Miasta, termin dla swojego adresu sprawdzisz pod linkiem poniżej.' },
      ],
      zrodla: [
        { label: 'PSZOK: punkty, godziny i limity (Urząd Miasta Łodzi)', url: 'https://uml.lodz.pl/dla-mieszkancow/ochrona-srodowiska/czyste-miasto/gospodarka-odpadami/punkty-selektywnego-zbierania-odpadow-komunalnych-pszok/' },
        { label: 'Selektywna zbiórka odpadów (Urząd Miasta Łodzi)', url: 'https://uml.lodz.pl/dla-mieszkancow/ochrona-srodowiska/czyste-miasto/gospodarka-odpadami/selektywna-zbiorka-odpadow/' },
        { label: 'Harmonogramy odbioru odpadów (Urząd Miasta Łodzi)', url: 'https://uml.lodz.pl/dla-mieszkancow/ochrona-srodowiska/czyste-miasto/gospodarka-odpadami/harmonogramy-odbioru-odpadow/' },
        { label: 'Odzież i tekstylia (Urząd Miasta Łodzi)', url: 'https://uml.lodz.pl/dla-mieszkancow/ochrona-srodowiska/czyste-miasto/gospodarka-odpadami/elektrosmieci-baterie-leki-i-termometry/odziez-i-tekstylia/' },
        { label: 'Elektrośmieci (Urząd Miasta Łodzi)', url: 'https://uml.lodz.pl/dla-mieszkancow/ochrona-srodowiska/czyste-miasto/gospodarka-odpadami/elektrosmieci-baterie-leki-i-termometry/elektrosmieci/' },
        { label: 'Przeterminowane leki i termometry rtęciowe (Urząd Miasta Łodzi)', url: 'https://uml.lodz.pl/dla-mieszkancow/ochrona-srodowiska/czyste-miasto/gospodarka-odpadami/elektrosmieci-baterie-leki-i-termometry/przeterminowane-leki-i-termometry-rteciowe/' },
        { label: 'PSZOK Zamiejska 1: regulamin i przyjmowane odpady (MPO Łódź)', url: 'https://mpolodz.pl/sortownia/pszok-oddaj-odpady-za-darmo/' },
        { label: 'PSZOK Kasprowicza 10: węższy zakres (MPO Łódź)', url: 'https://mpolodz.pl/sortownia/pszok-oddaj-odpady-za-darmo-3-2/' },
      ],
    },
  },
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
  {
    slug: 'piotrkow-trybunalski', name: 'Piotrków Trybunalski', loc: 'Piotrkowie Trybunalskim', voivodeship: 'łódzkie', role: 'miasto powiatowe w województwie łódzkim',
    links: [
      { label: 'Segregacja odpadów (Urząd Miasta)', url: 'https://www.piotrkow.pl/gospodarka-t71/gospodarka-odpadami-t97/segregacja-odpadow-t189' },
      { label: 'PSZOK: zbiórka odpadów (Urząd Miasta)', url: 'https://www.piotrkow.pl/gospodarka-t71/gospodarka-odpadami-t97/pszok-zbiorka-odpadow-t191' },
      { label: 'Odbiory odpadów 2026: harmonogramy wg sektorów i ulic (Urząd Miasta)', url: 'https://www.piotrkow.pl/pl/gospodarka-t71/gospodarka-odpadami-t97/odbiory-odpadow-2026-t278' },
      { label: 'Informacje ogólne, stawki i podstawy prawne (Urząd Miasta)', url: 'https://www.piotrkow.pl/gospodarka-t71/gospodarka-odpadami-t97/akty-prawne-i-stawki-t188' },
    ],
    harmonogram: 'https://www.piotrkow.pl/pl/gospodarka-t71/gospodarka-odpadami-t97/odbiory-odpadow-2026-t278', harmonogramLabel: 'Harmonogramy odbioru 2026 wg sektorów i ulic (Urząd Miasta)',
    // Dane zweryfikowane 22.12.2026 na stronach Urzędu Miasta i operatorów sektorów (linki w lokalne.zrodla).
    pszok: {
      adres: 'ul. Orla 11, 97-300 Piotrków Trybunalski (teren Ciepłowni C1, wjazd od ul. Żelaznej)',
      godziny: 'wtorek 9:00-17:00; czwartek 9:00-17:00; sobota 10:00-15:00',
      limity: 'dla mieszkańców miasta, w ramach opłaty za gospodarowanie odpadami; opony do 4 sztuk rocznie z nieruchomości zamieszkałej, tylko z rowerów, motorowerów, motocykli, wózków i samochodów osobowych niewykorzystywanych do działalności gospodarczej; sprzęt elektryczny i elektroniczny tylko kompletny; odpady budowlane tylko z remontów prowadzonych samodzielnie (urząd nie podaje limitu wagowego)',
      zrodlo: 'https://www.piotrkow.pl/gospodarka-t71/gospodarka-odpadami-t97/pszok-zbiorka-odpadow-t191',
      sprawdzono: '22.12.2026',
      przyjmuje: [
        'przeterminowane leki',
        'zużyte baterie i akumulatory',
        'zużyty sprzęt elektryczny i elektroniczny, tylko kompletny',
        'odpady niebezpieczne powstające w gospodarstwie domowym',
        'odpady wielkogabarytowe',
        'odpady budowlane i rozbiórkowe z remontów prowadzonych samodzielnie',
        'zużyte opony, do 4 sztuk rocznie z nieruchomości zamieszkałej',
        'odpady ulegające biodegradacji, w tym zielone (poza domami jednorodzinnymi z zadeklarowanym kompostownikiem)',
        'opakowania ze szkła, papier i tekturę, tworzywa sztuczne i opakowania z tworzyw, opakowania wielomateriałowe, metale',
        'tekstylia i odzież',
        'igły i strzykawki z domowego leczenia',
      ],
      niePrzyjmuje: [
        'odpadów komunalnych zmieszanych',
        'papy, smoły, waty szklanej, odpadów zawierających azbest, materiałów z pokryć dachowych i do ociepleń domów',
        'odpadów z rozbiórek budynków gospodarczych, wiat, altan, szklarni, ganków i oranżerii',
        'bioodpadów i odpadów zielonych z domów jednorodzinnych z zadeklarowanym kompostownikiem',
        'elementów ogrodzeń',
        'butli gazowych i gaśnic',
        'części z demontażu pojazdów (szyby, zderzaki, reflektory, fotele, karoseria, akumulatory samochodowe)',
        'odpadów w cieknących opakowaniach i wskazujących na pochodzenie inne niż gospodarstwo domowe',
      ],
    },
    lokalne: {
      sprawdzono: '22.12.2026',
      roznice: [
        { tytul: 'Szkło: jeden zielony pojemnik, bez podziału na kolory', tresc: 'W Piotrkowie Trybunalskim szkło opakowaniowe trafia do jednego zielonego pojemnika lub worka, bez rozdzielania na bezbarwne i kolorowe. Wrzucasz butelki i słoiki po napojach i żywności, butelki po alkoholu oraz szklane opakowania po kosmetykach. Nie wrzucasz szkła żaroodpornego, ceramiki, zniczy z woskiem, żarówek, luster ani szyb.' },
        { tytul: 'Bio: bez mięsa, kości i popiołu', tresc: 'Do brązowego pojemnika lub worka trafiają gałęzie, liście, kwiaty, skoszona trawa, trociny, kora oraz owoce i warzywa. Nie wrzucasz kości zwierząt, mięsa, oleju jadalnego, drewna impregnowanego, płyt wiórowych i MDF, leków, odchodów zwierząt ani popiołu z węgla kamiennego. Domy jednorodzinne z kompostownikiem mają 1 zł miesięcznie zwolnienia na mieszkańca, ale ich bioodpadów nie przyjmie PSZOK.' },
        { tytul: 'Popiół: osobna frakcja od 1 stycznia 2027', tresc: 'W 2026 roku nie ma w Piotrkowie osobnego odbioru popiołu i nie wolno wrzucać go do bio. Uchwały Rady Miasta z 26 sierpnia 2026 roku wprowadzają od 1 stycznia 2027 roku popiół z palenisk domowych jako osobną frakcję: pojemniki lub worki koloru szarego z napisem „Popiół”, odbierane razem z odpadami zmieszanymi i bio. Kto nie wytwarza popiołu, nie musi mieć pojemnika ani worka.' },
        { tytul: 'Tekstylia: wystawka według harmonogramu albo PSZOK', tresc: 'Od stycznia 2025 roku tekstylia, odzież i obuwie zbierane są selektywnie. W Piotrkowie odbierane są zgodnie z harmonogramem dla sektora i zabudowy, a przez cały rok oddasz je też w PSZOK przy ul. Orlej 11.' },
        { tytul: 'Wielkogabaryty i elektrośmieci: wystawka kilka razy w roku', tresc: 'Odpady wielkogabarytowe, zużyty sprzęt elektryczny i elektroniczny oraz tekstylia odbierane są sprzed posesji w terminach z harmonogramu sektora. W zabudowie jednorodzinnej w 2026 roku były to trzy terminy w roku, w zabudowie wielorodzinnej wielkogabaryty odbierano dwa razy w miesiącu, a sprzęt i tekstylia raz w miesiącu. Opony nie są objęte wystawką, oddasz je w PSZOK, do 4 sztuk rocznie z nieruchomości zamieszkałej. Odpady wystawiasz przed posesję w dniu odbioru do godz. 6:00.' },
        { tytul: 'Leki: PSZOK i apteki z pojemnikami', tresc: 'Przeterminowane leki przyjmuje PSZOK przy ul. Orlej 11. Pojemniki na leki mają też wybrane apteki, między innymi w sektorze I: Apteka Farma i Prima przy ul. Leonarda 13/17, Jacek Dudek przy ul. Słowackiego 21, Na Starówce 2 przy Rynku Trybunalskim 3 i Dbam o Zdrowie przy ul. Garbarskiej 10/12, a w sektorze III między innymi Prima przy ul. Słowackiego 155/157, Dr Max przy ul. Wojska Polskiego 121 i Dbam o Zdrowie przy ul. Polnej 13/13a. Pełne listy dla sektorów podają harmonogramy operatorów.' },
        { tytul: 'Baterie i chemikalia: PSZOK', tresc: 'Zużyte baterie i akumulatory, odpady niebezpieczne z gospodarstwa domowego oraz igły i strzykawki z domowego leczenia przyjmuje PSZOK przy ul. Orlej 11. Urząd nie wskazuje innych oficjalnych punktów na te odpady.' },
        { tytul: 'Gruz i odpady poremontowe: PSZOK, bez podanego limitu wagowego', tresc: 'Odpady budowlane i rozbiórkowe z remontów prowadzonych samodzielnie oddasz w PSZOK przy ul. Orlej 11. Urząd nie podaje limitu wagowego dla tych odpadów. PSZOK nie przyjmie między innymi papy, smoły, waty szklanej, odpadów z azbestem, materiałów z pokryć dachowych i ociepleń ani odpadów z rozbiórek budynków gospodarczych, wiat i altan.' },
        { tytul: 'Kolory pojemników i worków', tresc: 'Metale i tworzywa sztuczne: żółty. Papier: niebieski. Szkło: zielony. Bioodpady: brązowy. Odpady zmieszane: czarny lub szary. W zabudowie jednorodzinnej segregacja odbywa się w workach w tych kolorach, a odpady zmieszane trafiają do pojemników. Kartony po mleku i napojach trafiają do żółtego, nie do papieru. Styropian opakowaniowy trafia do żółtego, styropian budowlany nie.' },
        { tytul: 'Harmonogram odbioru: trzy sektory, dwaj operatorzy', tresc: 'Miasto jest podzielone na trzy sektory. Sektory I i II obsługuje konsorcjum PUK TAMAX i EcoTech, sektor III firma EKOM. Harmonogramy dla sektorów, rejonów i ulic publikuje Urząd Miasta, termin dla swojego adresu sprawdzisz pod linkiem poniżej. PSZOK prowadzi samo miasto.' },
      ],
      zrodla: [
        { label: 'PSZOK: adres, godziny, przyjmowane odpady i limity (Urząd Miasta)', url: 'https://www.piotrkow.pl/gospodarka-t71/gospodarka-odpadami-t97/pszok-zbiorka-odpadow-t191' },
        { label: 'Segregacja odpadów (Urząd Miasta)', url: 'https://www.piotrkow.pl/gospodarka-t71/gospodarka-odpadami-t97/segregacja-odpadow-t189' },
        { label: 'Odbiory odpadów 2026: harmonogramy wg sektorów i ulic (Urząd Miasta)', url: 'https://www.piotrkow.pl/pl/gospodarka-t71/gospodarka-odpadami-t97/odbiory-odpadow-2026-t278' },
        { label: 'Informacje ogólne, stawki i podstawy prawne (Urząd Miasta)', url: 'https://www.piotrkow.pl/gospodarka-t71/gospodarka-odpadami-t97/akty-prawne-i-stawki-t188' },
      ],
    },
  },
  {
    slug: 'opoczno', name: 'Opoczno', loc: 'Opocznie', voivodeship: 'łódzkie', role: 'miasto i gmina w województwie łódzkim',
    links: [
      { label: 'Gospodarka odpadami: aktualności (Urząd Miejski)', url: 'https://www.opoczno.pl/srodowisko/gospodarka-odpadami/' },
      { label: 'Harmonogram odbioru odpadów w gminie Opoczno 2026 (Urząd Miejski)', url: 'https://www.opoczno.pl/srodowisko/gospodarka-odpadami/n,398250,harmonogram-odbioru-odpadow-komunalnych-w-gminie-opoczno-w-2026-r.html' },
      { label: 'Odbiór wielkogabarytów, elektroodpadów, odpadów niebezpiecznych i tekstylnych (Urząd Miejski)', url: 'https://www.opoczno.pl/srodowisko/gospodarka-odpadami/n,399754,odbior-odpadow-wielkogabarytowych-na-terenie-gminy-opoczno.html' },
      { label: 'Zakład Unieszkodliwiania Odpadów w Różannie i PSZOK (PGK)', url: 'https://pgkopoczno.pl/zuo-p/' },
    ],
    harmonogram: 'https://www.opoczno.pl/srodowisko/gospodarka-odpadami/n,398250,harmonogram-odbioru-odpadow-komunalnych-w-gminie-opoczno-w-2026-r.html', harmonogramLabel: 'Harmonogram odbioru 2026: miasto, wieś i wielkogabaryty (Urząd Miejski)',
    // Dane zweryfikowane 22.12.2026 na stronach Urzędu Miejskiego i operatora PGK (linki w lokalne.zrodla).
    pszok: {
      adres: 'Różanna 98, 26-300 Opoczno (Zakład Unieszkodliwiania Odpadów, gmina Opoczno)',
      godziny: 'poniedziałek-czwartek 7:00-15:00; piątek 7:00-18:00; dodatkowo jedna wyznaczona sobota w miesiącu, termin ogłasza co miesiąc Urząd Miejski',
      limity: 'bezpłatnie dla właścicieli nieruchomości zamieszkałych z terenu miasta i gminy Opoczno, własnym transportem; odpady budowlane, rozbiórkowe i remontowe do 1000 kg rocznie na gospodarstwo domowe według harmonogramu PGK na 2026 rok i komunikatu urzędu z grudnia 2026 roku (uchwała z 2020 roku mówiła o 2 m³ rocznie, warto potwierdzić w urzędzie); zużyte opony do 4 sztuk na gospodarstwo domowe',
      kontakt: 'tel. 44 754 76 06 (Zakład Unieszkodliwiania Odpadów w Różannie)',
      zrodlo: 'https://www.opoczno.pl/srodowisko/gospodarka-odpadami/n,265942,wznowienie-przyjmowania-odpadow-bio-do-pszok-w-rozannej.html',
      sprawdzono: '22.12.2026',
      przyjmuje: [
        'makulaturę, opakowania z papieru i tektury, gazety, katalogi, zeszyty i książki',
        'tworzywa sztuczne, butelki po napojach, płynach, szamponach i chemii gospodarczej',
        'szkło, słoiki i butelki',
        'opakowania wielomateriałowe, kartoniki po mleku i sokach',
        'opakowania z metali, puszki aluminiowe po napojach i produktach spożywczych',
        'odpady wielkogabarytowe, meble, szafki, regały, łóżka, wersalki i kanapy',
        'zużyty sprzęt elektryczny i elektroniczny',
        'zużyte opony, do 4 sztuk na gospodarstwo domowe',
        'odpady budowlane, rozbiórkowe i remontowe, w limicie opisanym powyżej',
        'odpady niebezpieczne: baterie, akumulatory, świetlówki, żarówki, lampy i chemikalia',
        'przeterminowane leki, tabletki i syropy',
        'tekstylia i zużytą odzież',
        'bioodpady ulegające biodegradacji (przyjmowanie wznowione we wrześniu 2026 roku)',
        'igły i strzykawki z domowego leczenia',
      ],
      niePrzyjmuje: [
        'odpadów z działalności gospodarczej',
        'w systemie gminnym nie są zabierane: opony ciężarowe i rolnicze, styropian budowlany, papa, wełna mineralna, części samochodowe, eternit i ondulina',
      ],
    },
    lokalne: {
      sprawdzono: '22.12.2026',
      roznice: [
        { tytul: 'Szkło: jeden zielony pojemnik, bez podziału na kolory', tresc: 'W Opocznie szkło trafia do jednego zielonego pojemnika, bez rozdzielania na bezbarwne i kolorowe. Wrzucasz szklane butelki bez nakrętek i kapsli, słoiki bez zakrętek, stłuczkę szklaną bez zanieczyszczeń i szklane opakowania po kosmetykach. Nie wrzucasz ceramiki, doniczek, porcelany, szkła żaroodpornego, zniczy z woskiem, żarówek, świetlówek, luster, szyb ani opakowań po lekach i rozpuszczalnikach. Szyby okienne oddasz do PSZOK jako odpad budowlany.' },
        { tytul: 'Bio: bez mięsa i kości', tresc: 'Do brązowego worka trafiają skoszona trawa, liście, drobne gałęzie, odpadki z owoców i warzyw, skorupki jaj, fusy po kawie i herbacie oraz resztki kwiatów. Mięso i kości trafiają do odpadów zmieszanych. Do bio nie wrzucasz odchodów zwierząt, ziemi, kamieni, drewna impregnowanego, oleju jadalnego ani popiołu z węgla kamiennego. PSZOK w Różannie od września 2026 roku znów przyjmuje bioodpady ulegające biodegradacji.' },
        { tytul: 'Popiół: do odpadów zmieszanych', tresc: 'W gminie Opoczno popiół jest wymieniany wśród odpadów zmieszanych i nie wolno wrzucać go do bio. Urząd nie ogłasza osobnej zbiórki popiołu.' },
        { tytul: 'Tekstylia: bezbarwny worek, odbiór kwartalny albo PSZOK', tresc: 'Tekstylia, między innymi zużytą odzież, obuwie, pościel, zasłony, ręczniki, koce, firany, bieliznę, torebki, plecaki, pluszowe zabawki i dywany, wystawiasz w bezbarwnym worku w terminie kwartalnego odbioru. Worki odbierzesz u zarządcy wspólnoty, w siedzibie PGK albo w Urzędzie Miejskim. Poza terminem tekstylia przyjmuje PSZOK w Różannie.' },
        { tytul: 'Wielkogabaryty, elektrośmieci i opony: odbiór sprzed posesji raz na kwartał', tresc: 'Odpady wielkogabarytowe, zużyty sprzęt elektryczny i elektroniczny, zużyte opony, odpady niebezpieczne i tekstylia odbierane są sprzed posesji raz na kwartał, osobno dla miasta i terenu wiejskiego. Odpady wystawiasz przed posesję do godz. 7:00 w dniu odbioru, meble powinny być rozmontowane na mniejsze elementy. Terminy dla swojego adresu sprawdzisz w harmonogramie urzędu. Przez cały rok te odpady oddasz też w PSZOK, opony do 4 sztuk na gospodarstwo domowe.' },
        { tytul: 'Leki, baterie i chemikalia: czerwony worek albo PSZOK', tresc: 'Odpady niebezpieczne, między innymi przeterminowane leki, farby, kleje, baterie, zużyte świetlówki, odpady zawierające rtęć, aerozole, rozpuszczalniki i lakiery, wystawiasz w czerwonym worku w kwartalnym terminie odbioru albo oddajesz do PSZOK w Różannie. Czerwone worki odbierzesz u zarządcy wspólnoty, w siedzibie PGK albo w Urzędzie Miejskim. Urząd nie ogłasza listy aptek przyjmujących leki.' },
        { tytul: 'Gruz i odpady remontowe: PSZOK, limit 1000 kg rocznie', tresc: 'Odpady budowlane, rozbiórkowe i remontowe z robót niewymagających pozwolenia na budowę ani zgłoszenia oddasz własnym transportem w PSZOK w Różannie. Harmonogram PGK na 2026 rok i komunikat urzędu z grudnia 2026 roku podają limit 1000 kg rocznie na gospodarstwo domowe. Starsza uchwała z 2020 roku mówiła o 2 m³ rocznie, więc przed większym remontem warto potwierdzić limit w Urzędzie Miejskim.' },
        { tytul: 'Kolory pojemników i worków', tresc: 'Papier i tektura: niebieski pojemnik. Szkło: zielony pojemnik. Metale i tworzywa sztuczne: żółty pojemnik. Bioodpady: brązowy worek. Odpady zmieszane: czarny lub szary pojemnik. Odpady niebezpieczne: czerwony worek. Tekstylia: bezbarwny worek. Kartony po mleku i sokach trafiają do żółtego pojemnika, nie do papieru. Czysty styropian opakowaniowy trafia do żółtego pojemnika, styropian budowlany nie jest zabierany.' },
        { tytul: 'Harmonogram odbioru: operator PGK', tresc: 'Odpady w mieście i gminie Opoczno obsługuje Przedsiębiorstwo Gospodarki Komunalnej, które prowadzi też PSZOK w Różannie. Harmonogramy na 2026 rok dla miasta, terenu wiejskiego i odbiorów kwartalnych publikuje Urząd Miejski, termin dla swojego adresu sprawdzisz pod linkiem poniżej. Dodatkowe soboty PSZOK i zmiany godzin urząd ogłasza w aktualnościach gospodarki odpadami.' },
      ],
      zrodla: [
        { label: 'PSZOK: godziny i wznowienie przyjmowania bioodpadów (Urząd Miejski)', url: 'https://www.opoczno.pl/srodowisko/gospodarka-odpadami/n,265942,wznowienie-przyjmowania-odpadow-bio-do-pszok-w-rozannej.html' },
        { label: 'Odbiór wielkogabarytów, elektroodpadów, odpadów niebezpiecznych i tekstylnych (Urząd Miejski)', url: 'https://www.opoczno.pl/srodowisko/gospodarka-odpadami/n,399754,odbior-odpadow-wielkogabarytowych-na-terenie-gminy-opoczno.html' },
        { label: 'Harmonogram odbioru odpadów w gminie Opoczno 2026 (Urząd Miejski)', url: 'https://www.opoczno.pl/srodowisko/gospodarka-odpadami/n,398250,harmonogram-odbioru-odpadow-komunalnych-w-gminie-opoczno-w-2026-r.html' },
        { label: 'Zakład Unieszkodliwiania Odpadów w Różannie i PSZOK (PGK)', url: 'https://pgkopoczno.pl/zuo-p/' },
      ],
    },
  },
  {
    slug: 'rawa-mazowiecka', name: 'Rawa Mazowiecka', loc: 'Rawie Mazowieckiej', voivodeship: 'łódzkie', role: 'miasto powiatowe w województwie łódzkim',
    links: [
      { label: 'PSZOK w Pukininie (ZGO AQUARIUM, operator)', url: 'https://zgoaquarium.pl/skladowisko/pszok/' },
      { label: 'Zasady przyjmowania odpadów do PSZOK (ZGO AQUARIUM)', url: 'https://zgoaquarium.pl/skladowisko/pszok/zasady-przyjmowania-odpadow-do-pszok/' },
      { label: 'Harmonogram odbioru 2026/2027, zabudowa jednorodzinna (Urząd Miasta)', url: 'https://www.rawamazowiecka.pl/plik,20265,harmonogram-2026-2027-zabudowa-jednorodzinna-pdf.pdf' },
      { label: 'Regulamin utrzymania czystości i porządku (Urząd Miasta)', url: 'https://www.rawamazowiecka.pl/plik,16986,regulamin-utrzymania-czystosci-i-porzadku-na-terenie-miasta-rawa-mazowiecka.pdf' },
    ],
    harmonogram: 'https://www.rawamazowiecka.pl/plik,20265,harmonogram-2026-2027-zabudowa-jednorodzinna-pdf.pdf', harmonogramLabel: 'Harmonogram odbioru 2026/2027, zabudowa jednorodzinna, rejony ulic (Urząd Miasta)',
    // Dane zweryfikowane 22.12.2026 na stronach Urzędu Miasta, BIP i operatora ZGO AQUARIUM (linki w lokalne.zrodla).
    // Uwaga: miasto i gmina wiejska Rawa Mazowiecka to osobne samorządy, karta dotyczy miasta.
    pszok: {
      adres: 'Pukinin 140, 96-200 Rawa Mazowiecka (Zakład ZGO Pukinin, poza granicami miasta, w gminie wiejskiej Rawa Mazowiecka)',
      godziny: 'poniedziałek-piątek 7:00-18:00; sobota 7:00-15:00',
      limity: 'bezpłatnie dla mieszkańców miasta oraz gmin wiejskiej Rawa Mazowiecka, Regnów i Kowiesy w ramach limitu z uchwały miasta; powyżej limitu przyjęcie odpłatne według cennika ZGO AQUARIUM; operator nie podaje liczbowego limitu dla opon, gruzu ani wielkogabarytów, obsługa może żądać dokumentu tożsamości lub oświadczenia o zamieszkaniu',
      kontakt: 'tel. (46) 814 24 24 (Zakład ZGO Pukinin), e-mail odpady@zgoaquarium.pl',
      zrodlo: 'https://zgoaquarium.pl/skladowisko/pszok/',
      sprawdzono: '22.12.2026',
      przyjmuje: [
        'papier i tekturę',
        'tworzywa sztuczne, metale i opakowania wielomateriałowe',
        'szkło',
        'drewno',
        'zużyte opony',
        'odpady betonu, gruz betonowy i ceglany z rozbiórek i remontów, odpady ceramiczne i elementy wyposażenia',
        'środki ochrony roślin, farby, tusze drukarskie, kleje, lepiszcze, żywice i detergenty',
        'przeterminowane leki',
        'baterie i akumulatory',
        'zużyty sprzęt elektryczny i elektroniczny',
        'odpady tekstyliów i odzieży',
        'odpady wielkogabarytowe (meble, skrzynie, wózki), opróżnione z zawartości',
        'bioodpady zielone: trawę, liście, ścinki gałęzi i żywopłotów, w workach foliowych lub big bagach',
      ],
      niePrzyjmuje: [
        'odpadów zawierających azbest',
        'papy',
        'zmieszanych odpadów komunalnych i odpadów zagrażających zdrowiu lub życiu',
        'odpadów nieoznaczonych, bez możliwości wiarygodnej identyfikacji',
        'odpadów w cieknących opakowaniach',
        'odpadów wskazujących na pochodzenie z działalności gospodarczej',
      ],
    },
    lokalne: {
      sprawdzono: '22.12.2026',
      roznice: [
        { tytul: 'Szkło: jeden zielony worek, w PSZOK podział na białe i kolorowe', tresc: 'W Rawie Mazowieckiej szkło opakowaniowe odbierane jest sprzed posesji jedną frakcją, w zabudowie jednorodzinnej w zielonym worku, bez rozdzielania na bezbarwne i kolorowe. Przy dostawie do PSZOK w Pukininie operator dopuszcza podział opakowań szklanych na kolorowe i białe.' },
        { tytul: 'Bio: brązowy worek, zielone odpady także do PSZOK', tresc: 'Odpady ulegające biodegradacji i odpady zielone to osobna frakcja, w zabudowie jednorodzinnej w brązowym worku, z osobną kolumną w harmonogramie. Zielone odpady, trawę, liście i ścinki gałęzi, przyjmuje też PSZOK w Pukininie, w workach foliowych lub big bagach. Urząd nie publikuje wprost zasady o mięsie i kościach w bio, więc przed wrzuceniem resztek kuchennych warto potwierdzić zasadę w urzędzie.' },
        { tytul: 'Popiół: osobna frakcja', tresc: 'Popiół z palenisk domowych jest w Rawie Mazowieckiej osobną frakcją systemu, a harmonogram 2026/2027 dla zabudowy jednorodzinnej ma osobną kolumnę na popiół. Nie mieszaj go z bio ani z odpadami zmieszanymi. Koloru pojemnika na popiół urząd nie podaje wprost w sprawdzonych źródłach.' },
        { tytul: 'Tekstylia: fioletowy worek raz w miesiącu albo PSZOK', tresc: 'Odzież i tekstylia odbierane są nie rzadziej niż raz w miesiącu: w zabudowie jednorodzinnej w fioletowych workach zgodnie z harmonogramem, w zabudowie wielorodzinnej z pojemników z napisem „Odzież i Tekstylia”. Tekstylia i odzież przyjmuje też PSZOK w Pukininie.' },
        { tytul: 'Wielkogabaryty, opony i elektrośmieci: wystawka w czerwcu i listopadzie albo PSZOK', tresc: 'Harmonogram 2026/2027 dla zabudowy jednorodzinnej ma wspólną kolumnę „GABARYTY, OPONY, ELEKTRO” z terminami w czerwcu i listopadzie, dokładny dzień zależy od rejonu ulicy. Odpady wystawione po godzinie 7:00 mogą nie zostać odebrane. Przez cały rok wielkogabaryty, opony i sprzęt elektryczny i elektroniczny przyjmuje PSZOK w Pukininie.' },
        { tytul: 'Leki, baterie i chemikalia: PSZOK', tresc: 'Przeterminowane leki, baterie i akumulatory, środki ochrony roślin, farby, kleje i detergenty przyjmuje PSZOK w Pukininie. Odpady płynne oddajesz tylko w szczelnych, nieuszkodzonych pojemnikach z etykietą. Urząd nie publikuje listy aptek przyjmujących leki, więc jedynym potwierdzonym punktem jest PSZOK.' },
        { tytul: 'Gruz i odpady budowlane: PSZOK, bez podanego limitu liczbowego', tresc: 'Gruz betonowy i ceglany, odpady betonu, ceramiki i elementów wyposażenia oddasz w PSZOK w Pukininie. Operator nie podaje liczbowego limitu dla mieszkańców: bezpłatnie w ramach limitu z uchwały miasta, powyżej limitu przyjęcie jest odpłatne według cennika. PSZOK nie przyjmie azbestu ani papy.' },
        { tytul: 'Kolory worków', tresc: 'W zabudowie jednorodzinnej worki do segregacji mają kolorystykę: papier niebieski, szkło zielony, metale i tworzywa sztuczne żółty, bio brązowy, a odzież i tekstylia fioletowy. Kolorów pojemników na odpady zmieszane i popiół urząd nie podaje wprost w sprawdzonych źródłach.' },
        { tytul: 'Harmonogram odbioru: operator Eneris, miasto a gmina wiejska', tresc: 'Odbiór sprzed posesji w mieście obsługuje Eneris, harmonogram 2026/2027 dla zabudowy jednorodzinnej dzieli miasto na rejony ulic, termin dla swojego adresu sprawdzisz pod linkiem poniżej. Uwaga: miasto Rawa Mazowiecka i otaczająca je gmina wiejska to osobne samorządy z osobnymi harmonogramami i stawkami, wspólny jest PSZOK w Pukininie.' },
      ],
      zrodla: [
        { label: 'PSZOK w Pukininie: adres i godziny (ZGO AQUARIUM)', url: 'https://zgoaquarium.pl/skladowisko/pszok/' },
        { label: 'Zasady przyjmowania odpadów do PSZOK (ZGO AQUARIUM)', url: 'https://zgoaquarium.pl/skladowisko/pszok/zasady-przyjmowania-odpadow-do-pszok/' },
        { label: 'Harmonogram odbioru 2026/2027, zabudowa jednorodzinna (Urząd Miasta)', url: 'https://www.rawamazowiecka.pl/plik,20265,harmonogram-2026-2027-zabudowa-jednorodzinna-pdf.pdf' },
        { label: 'Regulamin utrzymania czystości i porządku (Urząd Miasta)', url: 'https://www.rawamazowiecka.pl/plik,16986,regulamin-utrzymania-czystosci-i-porzadku-na-terenie-miasta-rawa-mazowiecka.pdf' },
        { label: 'Uchwała o tekstyliach w fioletowym worku (BIP Miasta)', url: 'https://bip.rawamazowiecka.pl/plik,20088,uchwala-nr-xx-145-26-z-dnia-29-stycznia-2026-r-pdf.pdf' },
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
