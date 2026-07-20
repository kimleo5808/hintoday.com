#!/usr/bin/env node
// Daily Worldle data generator.
// - Reads the day's country from teuteuf's public JSON (countryCode, plaintext).
// - Enriches from the shared fact base (region/capital/population/…/neighbours).
// - Builds the country's real OUTLINE as an inline SVG path from mledoze GeoJSON
//   (projected + normalised at build time) — Worldle's signature, no runtime deps.
// - Writes src/data/worldle/{N}.json and updates _today.json.
//
// Worldle has no puzzle number; puzzleNumber is our internal day-count (archive URL).
// The page shows the date. Usage: node scripts/fetch-worldle.mjs [--days N] [--back N] [--force]

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../src/data/worldle');
const FACTS_FILE = path.resolve(__dirname, '../src/data/countries/facts.json');

const TEUTEUF = (y, d) => `https://cdn-assets.teuteuf.fr/data/worldle/games/${y}/${d}.json`;
const GEO = (iso3) => `https://raw.githubusercontent.com/mledoze/countries/master/data/${iso3.toLowerCase()}.geo.json`;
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

function utcToday() { return new Date().toISOString().slice(0, 10); }
function numberForDate(d) { return Math.round((Date.parse(`${d}T00:00:00Z`) - ANCHOR_MS) / DAY_MS) + 1; }
function dateForNumber(n) { return new Date(ANCHOR_MS + (n - 1) * DAY_MS).toISOString().slice(0, 10); }

// ── GeoJSON -> normalised inline SVG outline path ──
function buildOutline(geometry) {
  if (!geometry) return null;
  let polys = geometry.type === 'MultiPolygon' ? geometry.coordinates.map((p) => p[0]) : [geometry.coordinates[0]];
  polys = polys.filter(Boolean).sort((a, b) => b.length - a.length).slice(0, 6); // largest bodies only
  if (!polys.length) return null;
  // antimeridian: if raw lng span > 180, wrap negatives into 0..360
  let mn = Infinity, mx = -Infinity;
  for (const r of polys) for (const [lng] of r) { if (lng < mn) mn = lng; if (lng > mx) mx = lng; }
  const crosses = mx - mn > 180;
  const wrap = (lng) => (crosses && lng < 0 ? lng + 360 : lng);
  let minLng = Infinity, maxLng = -Infinity, minLat = Infinity, maxLat = -Infinity;
  for (const r of polys) for (const [lng, lat] of r) { const L = wrap(lng); if (L < minLng) minLng = L; if (L > maxLng) maxLng = L; if (lat < minLat) minLat = lat; if (lat > maxLat) maxLat = lat; }
  const midLat = (minLat + maxLat) / 2, kx = Math.cos((midLat * Math.PI) / 180), H = 100;
  const lngRange = (maxLng - minLng) * kx || 1e-6, latRange = maxLat - minLat || 1e-6;
  const W = +((H * lngRange) / latRange).toFixed(1);
  const project = ([lng, lat]) => [+(((wrap(lng) - minLng) * kx) / lngRange * W).toFixed(1), +(((maxLat - lat) / latRange) * H).toFixed(1)];
  const MAX = 120, simplify = (r) => (r.length <= MAX ? r : r.filter((_, i) => i % Math.ceil(r.length / MAX) === 0));
  const d = polys.map((r) => 'M' + simplify(r).map(project).map((p) => p.join(',')).join('L') + 'Z').join('');
  return { path: d, viewBox: `0 0 ${W} ${H}` };
}

function shorten(list) { return (list ?? []).map((c) => ({ name: c.name, iso2: c.iso2, flag: c.flag })); }

async function generate(number, date, facts, answerable) {
  const file = path.join(DATA_DIR, `${number}.json`);
  if (existsSync(file) && !force) { console.log(`  #${number}: exists, keeping`); return false; }

  const y = date.slice(0, 4);
  const game = await getJson(TEUTEUF(y, date));
  const iso2 = String(game?.countryCode ?? '').toLowerCase();
  if (!iso2) throw new Error(`teuteuf JSON has no countryCode for ${date}`);
  const c = facts[iso2];
  if (!c) throw new Error(`no fact base entry for "${iso2}" (${date})`);

  const geo = c.iso3 ? await getJson(GEO(c.iso3), { optional: true }) : null;
  const outline = buildOutline((geo?.features?.[0] ?? geo)?.geometry);

  const neighbours = shorten(c.borders.map((b) => facts[b]).filter(Boolean));
  const nearby = shorten(
    Object.values(facts).filter((x) => x.region === c.region && x.iso2 !== iso2 && !c.borders.includes(x.iso2) && answerable.has(x.iso2)).slice(0, 6),
  );

  const puzzle = {
    game: 'worldle',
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
    neighbours, nearby,
    outline, // {path, viewBox} or null
    updatedAt: new Date().toISOString(),
  };

  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(file, JSON.stringify(puzzle, null, 2) + '\n', 'utf8');
  console.log(`  #${number}: wrote ${c.name} ${c.flag} (${date}${outline ? '' : ', no outline'})`);
  return true;
}

async function main() {
  const facts = JSON.parse(await readFile(FACTS_FILE, 'utf8'));
  // "answerable" for nearby = countries with a flag+region (proper sovereign-ish set)
  const answerable = new Set(Object.values(facts).filter((c) => c.flag && c.region).map((c) => c.iso2));

  const today = utcToday();
  const todayN = numberForDate(today);
  console.log(`Today = ${today} → Worldle #${todayN} (internal), generating ${back} back + ${days} forward`);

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
