#!/usr/bin/env node
// Daily Globle: Capitals data generator.
// - Self-heals by discovering the live SolidStart asset graph on globle-capitals.com/game
//   to read (a) the 32-char AES passphrase and (b) the ordered `capital === "primary"` list.
// - Calls /answer?day=YYYY-MM-DD&list=<count>, decrypts the OpenSSL AES-256-CBC index,
//   and computes the 6 closest world capitals (Haversine distance + compass bearing) so
//   the page gives players genuine geographic triangulation hints.
// - Handles early-UTC HTTP 404 gracefully without overwriting _today.json.
//
// Usage: node scripts/fetch-globle-capitals.mjs [--days N] [--force]

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import crypto from 'node:crypto';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../src/data/globle-capitals');
const FACTS_FILE = path.resolve(__dirname, '../src/data/countries/facts.json');

const ORIGIN = 'https://globle-capitals.com';
const DAY_MS = 86_400_000;
const ANCHOR_MS = Date.parse('2023-03-01T00:00:00Z'); // internal archive counter

const args = process.argv.slice(2);
const force = args.includes('--force');
const numArg = (flag, def) => {
  const i = args.indexOf(flag);
  return i >= 0 ? Math.max(0, parseInt(args[i + 1] ?? String(def), 10)) : def;
};
const days = Math.max(1, numArg('--days', 1));

const HEADERS = { 'user-agent': 'Mozilla/5.0 (hintoday-bot)', referer: `${ORIGIN}/` };
async function getText(url) {
  const r = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(12_000) });
  if (!r.ok) throw new Error(`HTTP ${r.status} for ${url}`);
  return r.text();
}
async function getJson(url) {
  const r = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(12_000) });
  if (!r.ok) throw new Error(`HTTP ${r.status} for ${url}`);
  return r.json();
}

function utcToday() {
  return new Date().toISOString().slice(0, 10);
}
function numberForDate(d) {
  return Math.round((Date.parse(`${d}T00:00:00Z`) - ANCHOR_MS) / DAY_MS) + 1;
}
function dateForNumber(n) {
  return new Date(ANCHOR_MS + (n - 1) * DAY_MS).toISOString().slice(0, 10);
}

// ── OpenSSL AES-256-CBC decrypt (CryptoJS passphrase mode) ──
function evpKDF(passphrase, salt) {
  let derived = Buffer.alloc(0);
  let block = Buffer.alloc(0);
  const pw = Buffer.from(passphrase, 'utf8');
  while (derived.length < 48) {
    block = crypto.createHash('md5').update(Buffer.concat([block, pw, salt])).digest();
    derived = Buffer.concat([derived, block]);
  }
  return { key: derived.slice(0, 32), iv: derived.slice(32, 48) };
}
function decryptIndex(b64, passphrase) {
  const raw = Buffer.from(b64, 'base64');
  const { key, iv } = evpKDF(passphrase, raw.slice(8, 16));
  const dc = crypto.createDecipheriv('aes-256-cbc', key, iv);
  return parseInt(Buffer.concat([dc.update(raw.slice(16)), dc.final()]).toString('utf8'), 10);
}

// ── Haversine distance (km) & compass bearing ──
function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}
function bearingCompass(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const y = Math.sin(toRad(lng2 - lng1)) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(toRad(lng2 - lng1));
  const brng = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(brng / 45) % 8];
}

// ── Self-healing SolidStart bundle loader ──
async function loadBundle() {
  const html = await getText(`${ORIGIN}/game`);
  const queue = [...new Set([...html.matchAll(/\/_build\/assets\/[^"'\s)]+\.js/g)].map((m) => m[0]))];
  const visited = new Set();
  let key = null;
  let primaries = null;

  while (queue.length && (!key || !primaries)) {
    const asset = queue.shift();
    if (visited.has(asset)) continue;
    visited.add(asset);
    const js = await getText(`${ORIGIN}${asset}`);

    for (const m of js.matchAll(/["'](\.\/[^"']+\.js|\/_build\/assets\/[^"']+\.js)["']/g)) {
      const next = m[1].startsWith('/') ? m[1] : `/_build/assets/${m[1].slice(2)}`;
      if (!visited.has(next)) queue.push(next);
    }

    if (!key && js.includes('/answer?')) {
      const k = (js.match(/["'`]([a-f0-9]{32})["'`]/) || [])[1];
      if (k) key = k;
    }

    if (!primaries && js.includes('"capital":"primary"') && js.includes('"city_ascii"')) {
      const start = js.indexOf('[{"id":');
      if (start >= 0) {
        const end = js.indexOf('}];', start);
        const slice = end >= 0 ? js.slice(start, end + 2) : js.slice(start, js.lastIndexOf('}]') + 2);
        const parsed = vm.runInNewContext(`(${slice})`, {}, { timeout: 2000 });
        if (Array.isArray(parsed)) {
          primaries = parsed.filter((c) => c && c.capital === 'primary');
        }
      }
    }
  }

  if (!key || !primaries || primaries.length < 150) {
    throw new Error(`bundle parse failed (key=${!!key}, primaries=${primaries?.length ?? 0})`);
  }
  return { key, primaries };
}

function isoToFlag(iso2) {
  if (!iso2 || iso2.length !== 2) return '🌍';
  return [...iso2.toUpperCase()].map((ch) => String.fromCodePoint(127397 + ch.charCodeAt(0))).join('');
}

async function generate(number, date, bundle, facts) {
  const file = path.join(DATA_DIR, `${number}.json`);
  if (existsSync(file) && !force) {
    console.log(`  #${number}: exists, keeping`);
    return false;
  }

  const { answer } = await getJson(`${ORIGIN}/answer?day=${date}&list=${bundle.primaries.length}`);
  const idx = decryptIndex(answer, bundle.key);
  if (!Number.isInteger(idx) || idx < 0 || idx >= bundle.primaries.length) {
    throw new Error(`decrypted index ${idx} out of range 0..${bundle.primaries.length - 1}`);
  }

  const target = bundle.primaries[idx];
  const iso2 = String(target.iso2 ?? '').toLowerCase();
  const countryFact = facts[iso2] ?? null;

  const nearestCapitals = bundle.primaries
    .filter((c) => c.id !== target.id && typeof c.lat === 'number' && typeof c.lng === 'number')
    .map((c) => ({
      city: c.city,
      country: c.country,
      iso2: String(c.iso2 ?? '').toLowerCase(),
      flag: isoToFlag(c.iso2),
      distanceKm: haversineKm(target.lat, target.lng, c.lat, c.lng),
      directionFromNeighbor: bearingCompass(c.lat, c.lng, target.lat, target.lng),
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, 6);

  const hemisphereNS = target.lat >= 0 ? 'Northern' : 'Southern';
  const hemisphereEW = target.lng >= 0 ? 'Eastern' : 'Western';

  const puzzle = {
    game: 'globle-capitals',
    puzzleNumber: number,
    date,
    answer: target.city,
    answerAscii: target.city_ascii ?? target.city,
    country: target.country,
    iso2,
    flag: countryFact?.flag ?? isoToFlag(target.iso2),
    continent: target.continent ?? countryFact?.continent ?? 'World',
    region: countryFact?.region ?? target.continent ?? 'World',
    lat: target.lat,
    lng: target.lng,
    population: target.population ?? null,
    hemisphere: `${hemisphereNS} / ${hemisphereEW}`,
    hints: {
      continent: target.continent ?? countryFact?.continent ?? 'World',
      region: countryFact?.region ?? target.continent ?? 'World',
      country: target.country,
      firstLetter: String(target.city_ascii ?? target.city)[0]?.toUpperCase() ?? '',
      letters: String(target.city_ascii ?? target.city).replace(/[^a-zA-Z]/g, '').length,
      hemisphere: `${hemisphereNS} / ${hemisphereEW}`,
    },
    nearestCapitals,
    updatedAt: new Date().toISOString(),
  };

  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(file, JSON.stringify(puzzle, null, 2) + '\n', 'utf8');
  console.log(`  #${number} (${date}): wrote ${puzzle.answer}, ${puzzle.country} ${puzzle.flag} (idx ${idx})`);
  return true;
}

async function main() {
  const facts = JSON.parse(await readFile(FACTS_FILE, 'utf8'));
  console.log('Loading Globle Capitals bundles…');
  const bundle = await loadBundle();
  console.log(`  key ok, ${bundle.primaries.length} primary capitals loaded`);

  const today = utcToday();
  const todayN = numberForDate(today);
  console.log(`Today = ${today} → Globle Capitals #${todayN}, generating ${days} day[s]`);

  let pointer = null;
  // Also attempt yesterday (-1) if missing so initial bootstrap always gets a valid board
  // even when run before the UTC rollover.
  for (const offset of [-1, ...Array.from({ length: days }, (_, k) => k)]) {
    const n = todayN + offset;
    const date = dateForNumber(n);
    try {
      await generate(n, date, bundle, facts);
      if (offset <= 0 && (pointer === null || n > pointer)) pointer = n;
    } catch (err) {
      if (offset === 0) {
        const isNotYet = /HTTP 404/.test(err.message);
        if (isNotYet && existsSync(path.join(DATA_DIR, `${todayN - 1}.json`))) {
          console.warn(`  #${n} (${date}): not published yet (404) — keeping _today at #${todayN - 1} until next run`);
          pointer = todayN - 1;
          break;
        }
        throw err;
      }
      console.warn(`  #${n} (${date}): ${err.message} (non-fatal)`);
    }
  }

  if (pointer !== null && existsSync(path.join(DATA_DIR, `${pointer}.json`))) {
    await writeFile(path.join(DATA_DIR, '_today.json'), JSON.stringify({ current: pointer }) + '\n', 'utf8');
    console.log(`_today.json → { current: ${pointer} }`);
  }
}

main().catch((err) => {
  console.error(`FATAL: ${err.message}`);
  process.exit(1);
});
