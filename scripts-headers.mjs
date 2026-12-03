// Dopisuje _headers do dist po buildzie podglądu: X-Robots-Tag noindex na wszystkich zasobach.
import { writeFileSync } from 'node:fs';
const preview = process.env.PREVIEW === '1';
const common = `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n`;
writeFileSync('dist/_headers', common + (preview ? '  X-Robots-Tag: noindex, nofollow\n' : ''));
