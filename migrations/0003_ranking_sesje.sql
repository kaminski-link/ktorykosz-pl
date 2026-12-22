-- Jednorazowe sesje rankingu gry: w bazie tylko hash tokenu, bez IP i danych osobowych.
-- Worker tworzy tabelę też leniwie i usuwa wygasłe sesje.
CREATE TABLE IF NOT EXISTS ranking_sesje (
  token_hash TEXT PRIMARY KEY,
  tryb TEXT NOT NULL CHECK (tryb IN ('dom','firma')),
  utworzono_ms INTEGER NOT NULL,
  wygasa_ms INTEGER NOT NULL,
  zuzyto_ms INTEGER
);
CREATE INDEX IF NOT EXISTS idx_ranking_sesje_wygasa ON ranking_sesje (wygasa_ms);

-- Jednorazowe sprzątanie wpisu testowego z wdrożenia gry 13.12.2026.
DELETE FROM ranking_gry
WHERE id = 1
  AND nick = 'TestWdrozenia'
  AND punkty = 123
  AND utworzono = '2026-12-13 09:12:54';
