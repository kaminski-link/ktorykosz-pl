# Baza przedmiotów: źródła i zasady

Każdy plik JSON to lista kart (osobne strony /gdzie-wyrzucic/{slug}/). Pole `aliases` to inne nazwy i odmiany: trafiają tylko do wyszukiwarki (/search-index.json) i do sekcji „Ta odpowiedź dotyczy też” na karcie, bez osobnych stron.

Źródła (sprawdzone 3 grudnia 2026):
- Rozporządzenie Ministra Klimatu i Środowiska z 10 maja 2021 r. w sprawie sposobu selektywnego zbierania wybranych frakcji odpadów, Dz.U. 2021 poz. 906 (zastąpiło rozporządzenie z 29 grudnia 2016 r. w sprawie szczegółowego sposobu…).
- Ustawa o utrzymaniu czystości i porządku w gminach, art. 3 ust. 2 pkt 6, t.j. Dz.U. 2025 poz. 733 (co przyjmuje PSZOK).
- gov.pl/web/klimat/segregacjaodpadow i podstrony pojemników oraz #SegregujeMYtekstylia (adres gov.pl/web/naszesmieci przekierowuje na stronę główną gov.pl).
- Warszawa, segregujna5.um.warszawa.pl (porównanie przypisań nazw z oficjalną wyszukiwarką miasta).
- MPO Kraków, mpo.krakow.pl (listy pojemników i ulotka zasad).

Gdy zasady miasta różnią się od zasad ministerstwa, karta ma `local: true` i wariant opisujący różnicę. Pozycji wątpliwych nie dodawano.

## Rozbudowa do osobnych kart (4 grudnia 2026, gałąź agrest/baza-1000-kart)

Pliki `nowe-*.json` to nowe osobne karty (każda ma własną stronę /gdzie-wyrzucic/{slug}/). Powstały z pozycji wyszukiwarki Warszawy (segregujna5.um.warszawa.pl) i z aliasów dotychczasowych kart zbiorczych. Aliasy, które dostały własną kartę, zostały usunięte z kart zbiorczych, żeby wyszukiwarka nie kierowała jednej nazwy na dwie karty.

Pominięte jako duplikaty istniejących kart lub innych nowych kart: „Śliwki” (jest „Śliwka”), „Truskawka” (jest „Truskawki”), „Powerbank” (jest karta zbiorcza), „Skorupki jajek” (jest „Skorupki jaj”), „Telefon komórkowy” i „Uszkodzony smartfon” (jest „Telefon komórkowy i smartfon”), „Kapsułka z kawą” (jest „Kapsułka po kawie”), „Baterie i przenośne akumulatory” (jest „Baterie i akumulatory”).

Przypadki sporne (karta ma `local: true`): plastikowe zabawki (ministerstwo: nie do żółtego, Warszawa: żółty), papier lakierowany (ministerstwo: nie do papieru, Warszawa: papier), puste szklane opakowania po lekach (ministerstwo: nie do szkła, Warszawa: szkło), żarówka halogenowa (Warszawa: PSZOK, inne źródła: zmieszane), biodegradowalne sztućce i opakowania (Warszawa: bio, jeśli oznaczone jako kompostowalne).

## Daty weryfikacji kart

Każda karta ma datę ostatniej weryfikacji zasady i źródeł. Brak pola `zweryfikowano` w JSON oznacza datę bazową 2026-12-04: źródła bazy sprawdzono 3 grudnia 2026 r., a rozbudowę do osobnych kart ukończono 4 grudnia 2026 r.

Pole `zweryfikowano` w formacie `YYYY-MM-DD` dopisujemy albo aktualizujemy tylko po ponownym sprawdzeniu zasady konkretnej karty w źródle. Zmiana szablonu, aliasów, powiązań ani samego sformułowania bez sprawdzenia źródła daty nie podbija. Data trafia na kartę, do wyszukiwarki, widgetu, API i sitemapy.
