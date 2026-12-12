#!/usr/bin/env node
/**
 * Odświeża notowania Pink Sheet (aluminium i miedź) oraz kurs średni USD z NBP
 * w src/data/ceny.json. Przykładów skupów nie nadpisuje.
 *
 * Uruchomienie z katalogu site: npm run update-ceny
 * Bez licencji LME: nie pobiera danych z lme.com ani z Westmetall.
 */
import { inflateRawSync } from 'node:zlib';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const JSON_PATH = join(ROOT, 'src/data/ceny.json');
const MARKETS_URL = 'https://www.worldbank.org/en/research/commodity-markets';
const FALLBACK_XLSX =
  'https://thedocs.worldbank.org/en/doc/74e8be41ceb20fa0da750cda2f6b9e4e-0050012026/related/CMO-Historical-Data-Monthly.xlsx';
const NBP_URL = 'https://api.nbp.pl/api/exchangerates/rates/a/usd/?format=json';
const UA = 'ktorykosz.pl update-ceny (+https://ktorykosz.pl/kontakt/)';
const MONTHS = 12;

async function fetchBuf(url, accept) {
  const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: accept || '*/*' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} dla ${url}`);
  return Buffer.from(await res.arrayBuffer());
}

async function fetchText(url, accept) {
  return (await fetchBuf(url, accept)).toString('utf8');
}

function unzip(buf) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= 0; i--) {
    if (buf[i] === 0x50 && buf[i + 1] === 0x4b && buf[i + 2] === 0x05 && buf[i + 3] === 0x06) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error('Nie znaleziono końca archiwum XLSX');
  const cdCount = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const files = {};
  for (let n = 0; n < cdCount; n++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('Uszkodzony katalog ZIP');
    const method = buf.readUInt16LE(p + 10);
    const compSize = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const commentLen = buf.readUInt16LE(p + 32);
    const localOff = buf.readUInt32LE(p + 42);
    const name = buf.subarray(p + 46, p + 46 + nameLen).toString('utf8');
    const localNameLen = buf.readUInt16LE(localOff + 26);
    const localExtra = buf.readUInt16LE(localOff + 28);
    const dataStart = localOff + 30 + localNameLen + localExtra;
    const compressed = buf.subarray(dataStart, dataStart + compSize);
    let data;
    if (method === 0) data = compressed;
    else if (method === 8) data = inflateRawSync(compressed);
    else throw new Error(`Nieobsługiwana kompresja ZIP (${method}) w ${name}`);
    files[name] = data;
    p += 46 + nameLen + extraLen + commentLen;
  }
  return files;
}

function decodeXml(s) {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function parseSharedStrings(xml) {
  const out = [];
  const re = /<si\b[^>]*>([\s\S]*?)<\/si>/g;
  let m;
  while ((m = re.exec(xml))) {
    const texts = [...m[1].matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)].map((t) => decodeXml(t[1]));
    out.push(texts.join(''));
  }
  return out;
}

function colRow(ref) {
  const m = /^([A-Z]+)(\d+)$/.exec(ref);
  if (!m) return null;
  let col = 0;
  for (const ch of m[1]) col = col * 26 + (ch.charCodeAt(0) - 64);
  return { col: col - 1, row: Number(m[2]) - 1 };
}

function parseSheet(xml, shared) {
  const rows = [];
  const re = /<c\b([^>]*)>([\s\S]*?)<\/c>/g;
  let m;
  while ((m = re.exec(xml))) {
    const attrs = m[1];
    const body = m[2];
    const ref = /r="([A-Z]+\d+)"/.exec(attrs)?.[1];
    if (!ref) continue;
    const pos = colRow(ref);
    if (!pos) continue;
    const t = /t="([^"]+)"/.exec(attrs)?.[1] ?? '';
    let value = null;
    if (t === 's') {
      const v = /<v\b[^>]*>([\s\S]*?)<\/v>/.exec(body)?.[1];
      if (v != null) value = shared[Number(v)] ?? null;
    } else if (t === 'inlineStr') {
      const texts = [...body.matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)].map((x) => decodeXml(x[1]));
      value = texts.join('');
    } else {
      const v = /<v\b[^>]*>([\s\S]*?)<\/v>/.exec(body)?.[1];
      if (v != null) {
        const n = Number(v);
        value = Number.isFinite(n) && t !== 'str' ? n : decodeXml(v);
      }
    }
    if (!rows[pos.row]) rows[pos.row] = [];
    rows[pos.row][pos.col] = value;
  }
  return rows;
}

function sheetPath(files, name) {
  const wb = files['xl/workbook.xml'].toString('utf8');
  const rels = files['xl/_rels/workbook.xml.rels'].toString('utf8');
  const sheets = [...wb.matchAll(/<sheet\b([^>]*)\/>/g)];
  for (const s of sheets) {
    const attrs = s[1];
    const n = /name="([^"]+)"/.exec(attrs)?.[1];
    const rid = /r:id="([^"]+)"/.exec(attrs)?.[1];
    if (n !== name || !rid) continue;
    const target = new RegExp(`Id="${rid}"[^>]*Target="([^"]+)"`).exec(rels)?.[1]
      ?? new RegExp(`Target="([^"]+)"[^>]*Id="${rid}"`).exec(rels)?.[1];
    if (!target) throw new Error(`Brak ścieżki arkusza ${name}`);
    const path = target.startsWith('/') ? target.slice(1) : `xl/${target.replace(/^\.\.\//, '')}`;
    return path;
  }
  throw new Error(`Nie znaleziono arkusza ${name}`);
}

function parseUpdated(rows) {
  for (const row of rows.slice(0, 8)) {
    if (!row) continue;
    for (const cell of row) {
      if (typeof cell !== 'string') continue;
      const m = /Updated on ([A-Za-z]+) (\d{1,2}), (\d{4})/.exec(cell);
      if (!m) continue;
      const months = {
        January: '01', February: '02', March: '03', April: '04', May: '05', June: '06',
        July: '07', August: '08', September: '09', October: '10', November: '11', December: '12',
      };
      const mm = months[m[1]];
      if (!mm) continue;
      return `${m[3]}-${mm}-${m[2].padStart(2, '0')}`;
    }
  }
  return null;
}

function parsePeriod(value) {
  if (typeof value === 'string') {
    const m = /^(\d{4})M(\d{1,2})$/.exec(value.trim());
    if (m) return `${m[1]}-${m[2].padStart(2, '0')}`;
  }
  return null;
}

function extractMetals(rows) {
  let headerRow = -1;
  let alCol = -1;
  let cuCol = -1;
  for (let i = 0; i < Math.min(rows.length, 12); i++) {
    const row = rows[i] || [];
    const al = row.findIndex((c) => String(c || '').trim() === 'Aluminum');
    const cu = row.findIndex((c) => String(c || '').trim() === 'Copper');
    if (al >= 0 && cu >= 0) {
      headerRow = i;
      alCol = al;
      cuCol = cu;
      break;
    }
  }
  if (headerRow < 0) throw new Error('Nie znaleziono kolumn Aluminum i Copper');
  const series = [];
  for (let i = headerRow + 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row) continue;
    const period = parsePeriod(row[0]);
    if (!period) continue;
    const al = Number(row[alCol]);
    const cu = Number(row[cuCol]);
    if (!Number.isFinite(al) || !Number.isFinite(cu)) continue;
    series.push({ period, aluminum: al, copper: cu });
  }
  if (series.length < MONTHS) throw new Error('Za mało miesięcy w Pink Sheet');
  return { published: parseUpdated(rows), series };
}

async function resolveXlsxUrl() {
  try {
    const html = await fetchText(MARKETS_URL, 'text/html');
    const hrefs = [...html.matchAll(/https:\/\/thedocs\.worldbank\.org\/[^"'>\s]+CMO-Historical-Data-Monthly\.xlsx/g)].map((m) => m[0]);
    if (hrefs[0]) return hrefs[0];
  } catch (err) {
    console.warn('Nie udało się odczytać strony Commodity Markets, używam zapisanego adresu XLSX.', err instanceof Error ? err.message : err);
  }
  return FALLBACK_XLSX;
}

async function main() {
  const current = JSON.parse(readFileSync(JSON_PATH, 'utf8'));
  const xlsxUrl = process.env.PINK_SHEET_XLSX || await resolveXlsxUrl();
  console.log('Pobieram Pink Sheet:', xlsxUrl);
  const xlsx = await fetchBuf(xlsxUrl);
  const files = unzip(xlsx);
  const path = sheetPath(files, 'Monthly Prices');
  const shared = parseSharedStrings(files['xl/sharedStrings.xml'].toString('utf8'));
  const rows = parseSheet(files[path].toString('utf8'), shared);
  const { published, series } = extractMetals(rows);
  const last = series.slice(-MONTHS);
  console.log('NBP:', NBP_URL);
  const nbp = JSON.parse((await fetchBuf(NBP_URL, 'application/json')).toString('utf8'));
  const rate = nbp.rates?.[0];
  if (!rate?.mid || !rate.effectiveDate || !rate.no) throw new Error('Niepełna odpowiedź NBP');

  const monthsOf = (key) => last.map((m) => ({ period: m.period, usdPerT: m[key] }));
  current.pinkSheet = {
    ...current.pinkSheet,
    sourceName: 'World Bank, Commodity Price Data (The Pink Sheet), monthly prices',
    sourceUrl: MARKETS_URL,
    fileUrl: xlsxUrl,
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    published: published || current.pinkSheet.published,
    unit: 'USD/t',
    disclaimer: 'To średnie miesięczne ceny metalu pierwotnego, nie ceny skupu złomu ani puszek.',
    metals: {
      aluminum: {
        ...current.pinkSheet.metals.aluminum,
        id: 'aluminum',
        namePl: 'Aluminium',
        months: monthsOf('aluminum'),
      },
      copper: {
        ...current.pinkSheet.metals.copper,
        id: 'copper',
        namePl: 'Miedź',
        months: monthsOf('copper'),
      },
    },
  };
  current.nbp = {
    sourceName: 'Narodowy Bank Polski, kurs średni tabela A',
    sourceUrl: NBP_URL,
    table: 'A',
    no: rate.no,
    date: rate.effectiveDate,
    code: nbp.code || 'USD',
    mid: rate.mid,
  };

  mkdirSync(dirname(JSON_PATH), { recursive: true });
  writeFileSync(JSON_PATH, `${JSON.stringify(current, null, 2)}\n`);
  console.log(`Zapisano ${JSON_PATH}`);
  console.log(`Pink Sheet publikacja: ${current.pinkSheet.published}`);
  console.log(`Aluminium: ${last.map((m) => `${m.period} ${m.aluminum} USD/t`).join(', ')}`);
  console.log(`Miedź: ${last.map((m) => `${m.period} ${m.copper} USD/t`).join(', ')}`);
  console.log(`NBP ${rate.no} z ${rate.effectiveDate}: ${rate.mid}`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
