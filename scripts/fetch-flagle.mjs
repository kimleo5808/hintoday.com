#!/usr/bin/env node
// Daily Flagle data generator.
// Flagle (flagle.io, by teuteuf) reveals a country's FLAG six tiles at a time and
// you guess the country; wrong guesses give distance + direction like Worldle.
// Same plaintext teuteuf CDN as Worldle, so the pipeline mirrors fetch-worldle.
//
// Our differentiator is the real FLAG: we self-host the answer's flag SVG under
// public/flags/{iso2}.svg (from lipis/flag-icons, downloaded once) and extract its
// colour palette at build time. We also reuse the shared outline builder for the
// bonus "shape round" panel, and the shared country fact base.
//
// Flagle has no puzzle number; puzzleNumber is our internal day-count (archive URL).
// The page shows the date. Usage: node scripts/fetch-flagle.mjs [--days N] [--back N] [--force]

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildOutline } from './lib/outline.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../src/data/flagle');
const FLAGS_DIR = path.resolve(__dirname, '../public/flags');
const FACTS_FILE = path.resolve(__dirname, '../src/data/countries/facts.json');

const TEUTEUF = (y, d) => `https://cdn-assets.teuteuf.fr/data/flagle/games/${y}/${d}.json`;
const GEO = (iso3) => `https://raw.githubusercontent.com/mledoze/countries/master/data/${iso3.toLowerCase()}.geo.json`;
const FLAG = (iso2) => `https://raw.githubusercontent.com/lipis/flag-icons/main/flags/4x3/${iso2.toLowerCase()}.svg`;
const DAY_MS = 86_400_000;
const ANCHOR_MS = Date.parse('2022-01-01T00:00:00Z');

const args = process.argv.slice(2);
const force = args.includes('--force');
const numArg = (flag, def) => { const i = args.indexOf(flag); return i >= 0 ? Math.max(0, parseInt(args[i + 1] ?? String(def), 10)) : def; };
const days = Math.max(1, numArg('--days', 1));
const back = numArg('--back', 0);

const HEADERS = { 'user-agent': 'Mozilla/5.0 (hintoday-bot)' };
async function getJson(url, { optional = false } = {}) {
  try { const r = await fetch(url, { headers: HEADERS }); if (!r.ok) { if (optional) return null; throw new Error(`HTTP ${r.status} for ${url}`); } return r.json(); }
  catch (e) { if (optional) return null; throw e; }
}
async function getText(url, { optional = false } = {}) {
  try { const r = await fetch(url, { headers: HEADERS }); if (!r.ok) { if (optional) return null; throw new Error(`HTTP ${r.status} for ${url}`); } return r.text(); }
  catch (e) { if (optional) return null; throw e; }
}

function utcToday() { return new Date().toISOString().slice(0, 10); }
function numberForDate(d) { return Math.round((Date.parse(`${d}T00:00:00Z`) - ANCHOR_MS) / DAY_MS) + 1; }
function dateForNumber(n) { return new Date(ANCHOR_MS + (n - 1) * DAY_MS).toISOString().slice(0, 10); }

// ── flag colour palette from the SVG ──
// Named anchors → nearest-RGB match. Small set keeps the labels stable & flag-ish.
const COLOR_ANCHORS = [
  ['White', 0xff, 0xff, 0xff], ['Black', 0x1a, 0x1a, 0x1a], ['Grey', 0x88, 0x88, 0x88],
  ['Red', 0xcc, 0x11, 0x1f], ['Maroon', 0x7a, 0x0f, 0x1f], ['Orange', 0xf3, 0x7a, 0x1f],
  ['Gold', 0xf5, 0xcf, 0x2f], ['Yellow', 0xf5, 0xe0, 0x40], ['Green', 0x0a, 0x84, 0x3d],
  ['Teal', 0x0d, 0x94, 0x88], ['Light blue', 0x4d, 0xa8, 0xe8], ['Blue', 0x1c, 0x3a, 0xa8],
  ['Navy', 0x0b, 0x1e, 0x60], ['Purple', 0x6a, 0x1b, 0x9a], ['Brown', 0x6b, 0x3f, 0x1d],
];
function hex3to6(h) { return h.length === 3 ? h.split('').map((c) => c + c).join('') : h; }
function normHex(raw) {
  const m = String(raw).trim().toLowerCase().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/);
  return m ? '#' + hex3to6(m[1]) : null;
}
function nameColor(hex) {
  const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
  let best = COLOR_ANCHORS[0], bestD = Infinity;
  for (const a of COLOR_ANCHORS) { const d = (r - a[1]) ** 2 + (g - a[2]) ** 2 + (b - a[3]) ** 2; if (d < bestD) { bestD = d; best = a; } }
  return best[0];
}
// CSS named colours that show up in lipis flag SVGs (e.g. Ukraine's fill="gold").
const CSS_NAMED = {
  gold: '#ffd700', red: '#ff0000', white: '#ffffff', black: '#000000', green: '#008000',
  blue: '#0000ff', yellow: '#ffff00', navy: '#000080', orange: '#ffa500', maroon: '#800000',
  silver: '#c0c0c0', gray: '#808080', grey: '#808080', lime: '#00ff00', teal: '#008080',
  aqua: '#00ffff', cyan: '#00ffff', fuchsia: '#ff00ff', magenta: '#ff00ff', purple: '#800080',
  olive: '#808000', crimson: '#dc143c', darkgreen: '#006400', darkblue: '#00008b', pink: '#ffc0cb',
};
function extractPalette(svg) {
  if (!svg) return [];
  const body = svg.replace(/<defs[\s\S]*?<\/defs>/gi, ''); // drop clip/mask defs
  const counts = new Map();
  const add = (raw) => { const h = normHex(raw); if (!h) return; counts.set(h, (counts.get(h) ?? 0) + 1); };
  for (const m of body.matchAll(/fill\s*[:=]\s*["']?\s*(#[0-9a-fA-F]{3,6})/g)) add(m[1]);
  for (const m of body.matchAll(/stop-color\s*[:=]\s*["']?\s*(#[0-9a-fA-F]{3,6})/g)) add(m[1]);
  // named colours (fill="gold" / stop-color:red / …)
  for (const m of body.matchAll(/(?:fill|stop-color)\s*[:=]\s*["']?\s*([a-zA-Z]{3,12})\b/g)) {
    const h = CSS_NAMED[m[1].toLowerCase()];
    if (h) counts.set(h, (counts.get(h) ?? 0) + 1);
  }
  // most-used hexes first, then collapse to distinct colour NAMES (keep first hex seen)
  const byCount = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const out = [];
  const seen = new Set();
  for (const [hex] of byCount) {
    const name = nameColor(hex);
    if (seen.has(name)) continue;
    seen.add(name);
    out.push({ hex, name });
    if (out.length >= 5) break;
  }
  return out;
}
function joinColours(cols) {
  const names = cols.map((c) => c.name);
  if (names.length === 0) return '';
  if (names.length === 1) return names[0];
  return names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
}

function shorten(list) { return (list ?? []).map((c) => ({ name: c.name, iso2: c.iso2, flag: c.flag })); }

async function ensureFlagSvg(iso2) {
  const file = path.join(FLAGS_DIR, `${iso2}.svg`);
  if (existsSync(file)) {
    return { href: `/flags/${iso2}.svg`, svg: await readFile(file, 'utf8') };
  }
  const svg = await getText(FLAG(iso2), { optional: true });
  if (!svg) return { href: null, svg: null };
  await mkdir(FLAGS_DIR, { recursive: true });
  await writeFile(file, svg, 'utf8');
  return { href: `/flags/${iso2}.svg`, svg };
}

async function generate(number, date, facts, answerable) {
  const file = path.join(DATA_DIR, `${number}.json`);
  if (existsSync(file) && !force) { console.log(`  #${number}: exists, keeping`); return false; }

  const y = date.slice(0, 4);
  const game = await getJson(TEUTEUF(y, date));
  const iso2 = String(game?.countryCode ?? '').toLowerCase();
  if (!iso2) throw new Error(`teuteuf JSON has no countryCode for ${date}`);
  const c = facts[iso2];
  if (!c) throw new Error(`no fact base entry for "${iso2}" (${date})`);

  const { href: flagSvg, svg } = await ensureFlagSvg(iso2);
  const colours = extractPalette(svg);

  const geo = c.iso3 ? await getJson(GEO(c.iso3), { optional: true }) : null;
  const outline = buildOutline((geo?.features?.[0] ?? geo)?.geometry);

  const neighbours = shorten(c.borders.map((b) => facts[b]).filter(Boolean));
  const nearby = shorten(
    Object.values(facts).filter((x) => x.region === c.region && x.iso2 !== iso2 && !c.borders.includes(x.iso2) && answerable.has(x.iso2)).slice(0, 6),
  );

  const puzzle = {
    game: 'flagle',
    puzzleNumber: number,
    date,
    answer: c.name,
    answerIso2: iso2,
    flag: c.flag,
    flagSvg, // "/flags/jp.svg" or null
    colours, // [{hex,name}]
    colourText: joinColours(colours),
    hints: { continent: c.continent, region: c.region, firstLetter: c.firstLetter, capital: c.capital },
    countryFile: {
      continent: c.continent, region: c.region, capital: c.capital,
      population: c.population, area: c.area, languages: c.languages, currencies: c.currencies,
      neighbourCount: neighbours.length,
    },
    neighbours, nearby,
    outline, // {path, viewBox} or null (bonus shape round)
    updatedAt: new Date().toISOString(),
  };

  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(file, JSON.stringify(puzzle, null, 2) + '\n', 'utf8');
  console.log(`  #${number}: wrote ${c.name} ${c.flag} (${date}${flagSvg ? '' : ', no flag svg'}${outline ? '' : ', no outline'}) — ${puzzle.colourText || 'no palette'}`);
  return true;
}

// Flags shown in the "easily confused with" card — pre-download so the page can
// render real SVGs, not emoji. Keep in sync with LOOKALIKE_GROUPS in src/lib/flagle.ts.
const LOOKALIKE_ISO2 = [
  'td', 'ro', 'id', 'mc', 'pl', 'ie', 'ci', 'nl', 'lu', 'no', 'is', 'si', 'sk', 'ru',
  'au', 'nz', 'eg', 'iq', 'ye', 'sy', 've', 'ec', 'co', 'sn', 'ml', 'it', 'mx',
];

async function main() {
  const facts = JSON.parse(await readFile(FACTS_FILE, 'utf8'));
  const answerable = new Set(Object.values(facts).filter((c) => c.flag && c.region).map((c) => c.iso2));

  // Ensure the lookalike flag SVGs exist locally (once).
  let got = 0;
  for (const iso2 of LOOKALIKE_ISO2) { const { href } = await ensureFlagSvg(iso2); if (href) got++; }
  console.log(`Lookalike flags ready: ${got}/${LOOKALIKE_ISO2.length}`);

  const today = utcToday();
  const todayN = numberForDate(today);
  console.log(`Today = ${today} → Flagle #${todayN} (internal), generating ${back} back + ${days} forward`);

  for (let i = -back; i < days; i++) {
    const n = todayN + i;
    const date = dateForNumber(n);
    try { await generate(n, date, facts, answerable); }
    catch (err) { if (i === 0) throw err; console.warn(`  #${n} (${date}): ${err.message} (non-fatal)`); }
  }

  await writeFile(path.join(DATA_DIR, '_today.json'), JSON.stringify({ current: todayN }) + '\n', 'utf8');
  console.log(`_today.json → { current: ${todayN} }`);
}

main().catch((err) => { console.error(`FATAL: ${err.message}`); process.exit(1); });
