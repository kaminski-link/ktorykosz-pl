-- Ranking gry "14 dni do czystego konta": tylko nick i wynik, bez danych osobowych.
-- Worker tworzy tę tabelę też leniwie (CREATE TABLE IF NOT EXISTS), migracja jest
-- bezpieczna i odwracalna (DROP TABLE ranking_gry).
CREATE TABLE IF NOT EXISTS ranking_gry (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nick TEXT NOT NULL,
  tryb TEXT NOT NULL CHECK (tryb IN ('dom','firma')),
  punkty INTEGER NOT NULL,
  ocena TEXT NOT NULL CHECK (ocena IN ('S','A','B','C','D')),
  budzet INTEGER NOT NULL,
  reputacja INTEGER NOT NULL,
  utworzono TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_ranking_gry_punkty ON ranking_gry (punkty DESC);
