#!/usr/bin/env node
// Daily Globle data generator.
// - Loads globle-game.com bundles to get (a) the AES passphrase and (b) the ordered
//   197-country answer list — read live every run so a key/list change self-heals.
// - GET /answer?day=YYYY-MM-DD&list=197 returns an AES-encrypted index; decrypt with
//   Node's crypto (OpenSSL "Salted__" / EVP_BytesToKey-MD5 / AES-256-CBC, no deps),
//   then answer = names[index]. Map the Natural Earth name -> our ISO2 fact base and
//   assemble the country file + neighbours (Globle's proximity mechanic).
// - Writes src/data/globle/{N}.json and updates _today.json.
//
// Puzzle number is internal (Globle has none): days since 2022-01-01, for a stable,
// continuous archive URL. The page shows the date, not the number.
//
// Usage: node scripts/fetch-globle.mjs [--days N] [--back N] [--force]
// Exit 1 = today's answer could not be obtained (fires the Action alert).

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../src/data/globle');
const FACTS_FILE = path.resolve(__dirname, '../src/data/countries/facts.json');

const ORIGIN = 'https://globle-game.com';
const DAY_MS = 86_400_000;
const ANCHOR_MS = Date.parse('2022-01-01T00:00:00Z');

// Natural Earth abbreviated names -> ISO2 (the 13 that don't match our fact base directly).
const NE_ALIAS = {
  'S. Sudan': 'ss', 'Dem. Rep. Congo': 'cd', 'Central African Rep.': 'cf', "Côte d'Ivoire": 'ci',
  'Dominican Rep.': 'do', 'United States of America': 'us', 'Eq. Guinea': 'gq', 'St. Vin. and Gren.': 'vc',
  'Antigua and Barb.': 'ag', 'St. Kitts and Nevis': 'kn', 'Cabo Verde': 'cv', 'Solomon Is.': 'sb',
  'Marshall Is.': 'mh',
};

const args = process.argv.slice(2);
const force = args.includes('--force');
const num = (flag, def) => { const i = args.indexOf(flag); return i >= 0 ? Math.max(0, parseInt(args[i + 1] ?? String(def), 10)) : def; };
const days = Math.max(1, num('--days', 1));
const back = num('--back', 0);

const HEADERS = { 'user-agent': 'Mozilla/5.0 (hintoday-bot)', referer: `${ORIGIN}/` };
async function getText(url) { const r = await fetch(url, { headers: HEADERS }); if (!r.ok) throw new Error(`HTTP ${r.status} for ${url}`); return r.text(); }
async function getJson(url) { const r = await fetch(url, { headers: HEADERS }); if (!r.ok) throw new Error(`HTTP ${r.status} for ${url}`); return r.json(); }

function utcToday() { return new Date().toISOString().slice(0, 10); }
function numberForDate(d) { return Math.round((Date.parse(`${d}T00:00:00Z`) - ANCHOR_MS) / DAY_MS) + 1; }
function dateForNumber(n) { return new Date(ANCHOR_MS + (n - 1) * DAY_MS).toISOString().slice(0, 10); }

// ── OpenSSL-compatible AES-256-CBC decrypt (CryptoJS passphrase mode) ──
function evpKDF(passphrase, salt) {
  let derived = Buffer.alloc(0), block = Buffer.alloc(0);
  const pw = Buffer.from(passphrase, 'utf8');
  while (derived.length < 48) {
    block = crypto.createHash('md5').update(Buffer.concat([block, pw, salt])).digest();
    derived = Buffer.concat([derived, block]);
  }
  return { key: derived.slice(0, 32), iv: derived.slice(32, 48) };
}
function decryptIndex(b64, passphrase) {
  const raw = Buffer.from(b64, 'base64'); // "Salted__"(8) + salt(8) + ciphertext
  const { key, iv } = evpKDF(passphrase, raw.slice(8, 16));
  const dc = crypto.createDecipheriv('aes-256-cbc', key, iv);
  return parseInt(Buffer.concat([dc.update(raw.slice(16)), dc.final()]).toString('utf8'), 10);
}

// ── load AES key + ordered country list from the live bundles (self-healing) ──
async function loadBundle() {
  const html = await getText(`${ORIGIN}/`);
  const idxFile = (html.match(/assets\/(index-[\w-]+\.js)/) || [])[1];
  if (!idxFile) throw new Error('could not find index bundle in HTML');
  const idxJs = await getText(`${ORIGIN}/assets/${idxFile}`);
  const names = [...idxJs.matchAll(/"NAME":"([^"]*)","NAME_LONG"/g)].map((m) => m[1]);
  const gameFile = (idxJs.match(/(Game-[\w-]+\.js)/) || [])[1];
  if (!gameFile) throw new Error('could not find Game chunk reference');
  const gameJs = await getText(`${ORIGIN}/assets/${gameFile}`);
  const key = (gameJs.match(/["`]([a-f0-9]{32})["`]/) || [])[1];
  if (!key || names.length < 150) throw new Error(`bundle parse failed (key=${!!key}, names=${names.length}) — Globle may have changed`);
  return { key, names };
}

function shorten(list) { return (list ?? []).map((c) => ({ name: c.name, iso2: c.iso2, flag: c.flag })); }

async function generate(number, date, bundle, facts, nameToIso, answerable) {
  const file = path.join(DATA_DIR, `${number}.json`);
  if (existsSync(file) && !force) { console.log(`  #${number}: exists, keeping`); return false; }

  const { answer } = await getJson(`${ORIGIN}/answer?day=${date}&list=${bundle.names.length}`);
  const idx = decryptIndex(answer, bundle.key);
  if (!Number.isInteger(idx) || idx < 0 || idx >= bundle.names.length) {
    throw new Error(`decrypted index ${idx} out of range 0..${bundle.names.length - 1}`);
  }
  const neName = bundle.names[idx];
  const iso2 = nameToIso(neName);
  const c = iso2 && facts[iso2];
  if (!c) throw new Error(`no fact base entry for "${neName}" (idx ${idx})`);

  const neighbours = shorten(c.borders.map((b) => facts[b]).filter(Boolean));
  const nearby = shorten(
    Object.values(facts)
      .filter((x) => x.region === c.region && x.iso2 !== iso2 && !c.borders.includes(x.iso2) && answerable.has(x.iso2))
      .slice(0, 6),
  );

  const puzzle = {
    game: 'globle',
    puzzleNumber: number,
    date,
    answer: c.name,
    answerIso2: iso2,
    flag: c.flag,
    hints: { continent: c.continent, region: c.region, firstLetter: c.firstLetter, capital: c.capital },
    countryFile: {
      continent: c.continent, region: c.region, capital: c.capital,
      population: c.population, area: c.area, languages: c.languages, currencies: c.currencies,
      neighbourCount: neighbours.length,
    },
    neighbours,
    nearby,
    updatedAt: new Date().toISOString(),
  };

  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(file, JSON.stringify(puzzle, null, 2) + '\n', 'utf8');
  console.log(`  #${number}: wrote ${c.name} ${c.flag} (${date}, idx ${idx}, ${neighbours.length} neighbours)`);
  return true;
}

async function main() {
  const facts = JSON.parse(await readFile(FACTS_FILE, 'utf8'));
  const byName = new Map(Object.values(facts).map((c) => [c.name.toLowerCase(), c.iso2]));
  const nameToIso = (ne) => NE_ALIAS[ne] ?? byName.get(ne.toLowerCase()) ?? null;

  console.log('Loading Globle bundles…');
  const bundle = await loadBundle();
  const answerable = new Set(bundle.names.map(nameToIso).filter(Boolean));
  console.log(`  key ok, ${bundle.names.length} answer countries (${answerable.size} mapped)`);

  const today = utcToday();
  const todayN = numberForDate(today);
  console.log(`Today = ${today} → Globle #${todayN} (internal), generating ${back} back + ${days} forward`);

  let todayReady = false;
  for (let i = -back; i < days; i++) {
    const n = todayN + i;
    const date = dateForNumber(n);
    try {
      await generate(n, date, bundle, facts, nameToIso, answerable);
      if (i === 0) todayReady = true;
    } catch (err) {
      if (i === 0) {
        // Globle rotates after UTC midnight (and returns HTTP 404 until the
        // day's puzzle opens). If yesterday is already on disk, keep _today
        // pointing at it and let the later 08:10 UTC run advance to today.
        const isNotYetAvailable = /HTTP 404/.test(err.message);
        if (isNotYetAvailable && existsSync(path.join(DATA_DIR, `${todayN - 1}.json`))) {
          console.warn(`  #${n} (${date}): not published yet (404) — keeping _today at #${todayN - 1} until next run`);
          break;
        }
        throw err; // genuine failure for today
      }
      console.warn(`  #${n} (${date}): ${err.message} (non-fatal)`);
    }
  }

  if (todayReady) {
    await writeFile(path.join(DATA_DIR, '_today.json'), JSON.stringify({ current: todayN }) + '\n', 'utf8');
    console.log(`_today.json → { current: ${todayN} }`);
  }
}

main().catch((err) => { console.error(`FATAL: ${err.message}`); process.exit(1); });
