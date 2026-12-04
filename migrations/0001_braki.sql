-- Licznik wyszukiwań bez wyników: jedno zapytanie na dzień (Europe/Warsaw).
-- Bez IP, user-agenta, cookies i jakichkolwiek identyfikatorów.
CREATE TABLE IF NOT EXISTS braki (
  dzien TEXT NOT NULL,
  zapytanie TEXT NOT NULL,
  liczba INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (dzien, zapytanie)
) WITHOUT ROWID;
