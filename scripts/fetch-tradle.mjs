#!/usr/bin/env node
// Daily Tradle data generator.
// - Reads today's country from the official OEC Tradle CSV (date -> country ISO2).
// - Puzzle number = 1-indexed row position in that CSV (#1 = first puzzle 2022-06-14).
//   Tradle itself is date-driven; we number by CSV row for a stable, self-consistent
//   archive. Date is the primary freshness signal.
// - Enriches with the shared country fact base (region/first letter/capital/flag).
// - Pulls the country's real export composition + top trade partners from the free
//   OEC Tesseract API (no key), computes shares -> the differentiator treemap data.
// - Writes src/data/tradle/{N}.json and updates _today.json.
//
// Usage:  node scripts/fetch-tradle.mjs [--days N] [--force]
//   --days N  also pre-fetch the next N-1 days (CSV already lists the future). Default 1.
//   --force   regenerate even if a data file exists.
//
// Exit code 1 = today's country/exports could not be obtained (fires the Action alert).

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../src/data/tradle');
const FACTS_FILE = path.resolve(__dirname, '../src/data/countries/facts.json');

const CSV_URL = 'https://games.oec.world/en/tradle/data.new.csv';
const OEC = 'https://api-v2.oec.world/tesseract/data.jsonrecords';
const CUBE = 'trade_i_baci_a_92';
const TOP_EXPORTS = 10;
const TOP_PARTNERS = 6;

// ── args ──────────────────────────────────────────────────────────────────
const args = process.argv.slice(2);
const force = args.includes('--force');
const daysIdx = args.indexOf('--days');
const days = daysIdx >= 0 ? Math.max(1, parseInt(args[daysIdx + 1] ?? '1', 10)) : 1;
const backIdx = args.indexOf('--back');
const back = backIdx >= 0 ? Math.max(0, parseInt(args[backIdx + 1] ?? '0', 10)) : 0;

// ── helpers ───────────────────────────────────────────────────────────────
function utcToday() {
  return new Date().toISOString().slice(0, 10); // YYYY-MM-DD (UTC)
}
async function getText(url) {
  const res = await fetch(url, { headers: { 'user-agent': 'hintoday-bot/1.0' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.text();
}
async function getJson(url) {
  const res = await fetch(url, { headers: { 'user-agent': 'hintoday-bot/1.0' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

/** Parse the CSV once into ordered rows + a date->index map. */
function parseCsv(csv) {
  const rows = csv
    .trim()
    .split('\n')
    .slice(1)
    .map((l) => l.split(',').map((s) => s.trim()));
  const byDate = new Map();
  rows.forEach((r, i) => byDate.set(r[0], { number: i + 1, iso2: r[1]?.toLowerCase() }));
  return { rows, byDate };
}

/** Latest year with data for this OEC country id (years can lag differently per country). */
async function latestYear(oecId) {
  const url = `${OEC}?cube=${CUBE}&drilldowns=Year&measures=Trade+Value&include=Exporter+Country:${oecId}&sort=Year.desc&limit=1,0`;
  const j = await getJson(url);
  const y = j.data?.[0]?.Year;
  if (!y) throw new Error(`no trade years for ${oecId}`);
  return y;
}

/** Top exports (HS4) with shares of the country's total exports. */
async function exportComposition(oecId, year) {
  const url = `${OEC}?cube=${CUBE}&drilldowns=HS4,Year&measures=Trade+Value&include=Exporter+Country:${oecId};Year:${year}&sort=Trade+Value.desc`;
  const j = await getJson(url);
  const rows = j.data ?? [];
  const total = rows.reduce((s, r) => s + (r['Trade Value'] || 0), 0);
  if (!total) throw new Error(`no export value for ${oecId} ${year}`);
  // HS4 ID = HS section number (1–21) prefix + real HS4 code, e.g. 178703 -> section 17.
  // The section drives the OEC-style category colour in the treemap.
  const top = rows.slice(0, TOP_EXPORTS).map((r) => ({
    name: r.HS4,
    section: Math.floor((r['HS4 ID'] || 0) / 10000) || 0,
    share: +((r['Trade Value'] / total) * 100).toFixed(1),
  }));
  const othersShare = +(100 - top.reduce((s, t) => s + t.share, 0)).toFixed(1);
  return { top, othersShare: othersShare > 0 ? othersShare : 0 };
}

/** Top export destinations (trade partners) with shares. */
async function tradePartners(oecId, year, facts) {
  const url = `${OEC}?cube=${CUBE}&drilldowns=Importer+Country,Year&measures=Trade+Value&include=Exporter+Country:${oecId};Year:${year}&sort=Trade+Value.desc`;
  const j = await getJson(url);
  const rows = j.data ?? [];
  const total = rows.reduce((s, r) => s + (r['Trade Value'] || 0), 0);
  if (!total) return [];
  // OEC importer id -> our facts (for flag + iso2).
  const factByOec = new Map(Object.values(facts).filter((c) => c.oecId).map((c) => [c.oecId, c]));
  return rows.slice(0, TOP_PARTNERS).map((r) => {
    const f = factByOec.get(String(r['Importer Country ID']).toLowerCase());
    return {
      name: r['Importer Country'],
      iso2: f?.iso2 ?? null,
      flag: f?.flag ?? null,
      share: +((r['Trade Value'] / total) * 100).toFixed(1),
    };
  });
}

// ── one puzzle ────────────────────────────────────────────────────────────
async function generate(number, iso2, date, facts) {
  const file = path.join(DATA_DIR, `${number}.json`);
  if (existsSync(file) && !force) {
    console.log(`  #${number}: exists, keeping (use --force to overwrite)`);
    return false;
  }
  const c = facts[iso2];
  if (!c) throw new Error(`no country facts for "${iso2}" (#${number})`);
  if (!c.oecId) throw new Error(`no OEC id for ${c.name} (${iso2})`);

  const year = await latestYear(c.oecId);
  const { top, othersShare } = await exportComposition(c.oecId, year);
  const partners = await tradePartners(c.oecId, year, facts);

  const puzzle = {
    game: 'tradle',
    puzzleNumber: number,
    date,
    answer: c.name,
    answerIso2: iso2,
    flag: c.flag,
    hints: {
      continent: c.continent,
      region: c.region,
      firstLetter: c.firstLetter,
      capital: c.capital,
      topExport: top[0]?.name ?? null,
    },
    exports: top,
    othersShare,
    tradePartners: partners,
    dataYear: year,
    updatedAt: new Date().toISOString(),
  };

  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(file, JSON.stringify(puzzle, null, 2) + '\n', 'utf8');
  console.log(`  #${number}: wrote ${c.name} ${c.flag} (${date}, ${year}, top export: ${puzzle.hints.topExport})`);
  return true;
}

// ── main ──────────────────────────────────────────────────────────────────
async function main() {
  const facts = JSON.parse(await readFile(FACTS_FILE, 'utf8'));
  const { byDate } = parseCsv(await getText(CSV_URL));

  const today = utcToday();
  const todayEntry = byDate.get(today);
  if (!todayEntry) throw new Error(`Tradle CSV has no row for today (${today})`);
  const todayN = todayEntry.number;
  console.log(`Today = ${today} → Tradle #${todayN} (${todayEntry.iso2}), generating ${days} day[s]`);

  // Build a number->{iso2,date} lookup for today..today+days-1.
  const dateForNumber = new Map();
  for (const [d, v] of byDate) dateForNumber.set(v.number, d);

  const byNumber = new Map([...byDate.values()].map((v) => [v.number, v.iso2]));
  // i<0 = past (archive backfill), i=0 = today (fatal), i>0 = future prefetch.
  for (let i = -back; i < days; i++) {
    const n = todayN + i;
    const date = dateForNumber.get(n);
    const iso2 = byNumber.get(n);
    try {
      if (!date || !iso2) throw new Error(`no CSV row for #${n}`);
      await generate(n, iso2, date, facts);
    } catch (err) {
      if (i === 0) throw err; // today is fatal
      console.warn(`  #${n}: ${err.message} (non-fatal)`);
    }
  }

  await writeFile(path.join(DATA_DIR, '_today.json'), JSON.stringify({ current: todayN }) + '\n', 'utf8');
  console.log(`_today.json → { current: ${todayN} }`);
}

main().catch((err) => {
  console.error(`FATAL: ${err.message}`);
  process.exit(1);
});
