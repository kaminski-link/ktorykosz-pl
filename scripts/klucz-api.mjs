// Wydawanie klucza API dla gminy: generuje klucz i jego hash SHA-256.
// Klucz wysyłamy gminie raz, bezpiecznym kanałem. W Workerze zapisujemy tylko hash
// w sekrecie API_KEYS_HASHES (JSON: {"<hash>": {"gmina": "slug", "limit": 600}}),
// przez: wrangler secret put API_KEYS_HASHES --config wrangler-prod.jsonc
// Użycie: node scripts/klucz-api.mjs slug-gminy [limit-na-minute]
import { randomBytes, createHash } from 'node:crypto';

const gmina = process.argv[2];
const limit = Number(process.argv[3] || 600);
if (!gmina || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(gmina) || !Number.isInteger(limit) || limit < 1) {
  console.error('Użycie: node scripts/klucz-api.mjs slug-gminy [limit-na-minute]');
  process.exit(1);
}
const key = `kk_${gmina.replace(/-/g, '_')}_${randomBytes(24).toString('base64url')}`;
const hash = createHash('sha256').update(key).digest('hex');
console.log(`Klucz dla gminy ${gmina} (wyślij raz, nie zapisuj w repozytorium):\n${key}\n`);
console.log('Wpis do sekretu API_KEYS_HASHES (dopisz do istniejącego JSON):');
console.log(JSON.stringify({ [hash]: { gmina, limit } }, null, 2));
