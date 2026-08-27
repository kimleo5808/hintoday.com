#!/usr/bin/env node
// Daily NYT Pips data generator.
//
// Pips is the NYT's domino logic puzzle: place a set of dominoes onto a grid so
// that every marked region satisfies its constraint. Three separate puzzles ship
// each day — easy, medium and hard — and each carries its own board, its own
// dominoes and its own solution.
//
// Source: https://www.nytimes.com/svc/pips/v1/{date}.json (plaintext, no key).
// Serves days ahead and back to 2025-08-18, the game's launch.
//
// The solution maps positionally: solution[i] gives the two cells domino i
// covers, and dominoes[i][0] lands on the first cell, [1] on the second. That
// was verified against the constraints — e.g. a cell in a `sum target=4` region
// receives exactly the 4 half of its domino.
//
// Puzzle number is the day-count from launch (2025-08-18 = #1). The per-level
// `id` fields are internal and unused.
//
// Usage: node scripts/fetch-pips.mjs [--days N] [--back N] [--force]
// Locally you need NODE_USE_ENV_PROXY=1 for nytimes.com.

import { writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../src/data/pips');

const NYT = (d) => `https://www.nytimes.com/svc/pips/v1/${d}.json`;
const DAY_MS = 86_400_000;
const ANCHOR_MS = Date.parse('2025-08-18T00:00:00Z'); // #1 — verified: 2025-06-01 404s

const LEVELS = ['easy', 'medium', 'hard'];

const args = process.argv.slice(2);
const force = args.includes('--force');
const numArg = (flag, def) => {
  const i = args.indexOf(flag);
  return i >= 0 ? Math.max(0, parseInt(args[i + 1] ?? String(def), 10)) : def;
};
const days = Math.max(1, numArg('--days', 1));
const back = numArg('--back', 0);

const HEADERS = { 'user-agent': 'Mozilla/5.0 (hintoday-bot)' };

async function getJson(url) {
  const r = await fetch(url, { headers: HEADERS });
  if (!r.ok) throw new Error(`HTTP ${r.status} for ${url}`);
  return r.json();
}

function utcToday() { return new Date().toISOString().slice(0, 10); }
function numberForDate(d) { return Math.round((Date.parse(`${d}T00:00:00Z`) - ANCHOR_MS) / DAY_MS) + 1; }
function dateForNumber(n) { return new Date(ANCHOR_MS + (n - 1) * DAY_MS).toISOString().slice(0, 10); }

/** Human-readable form of a region rule, used for the constraint badge. */
function ruleLabel(region) {
  switch (region.type) {
    case 'sum': return String(region.target);
    case 'greater': return `>${region.target}`;
    case 'less': return `<${region.target}`;
    case 'equals': return '=';
    case 'unequal': return '≠';
    // Verified across 31 instances: the solution always fills these cells, so
    // `empty` marks a region with no rule attached — not one that stays blank.
    case 'empty': return '—';
    default: return region.type;
  }
}

/** Plain-English rule, for the hint tiers and the guide copy. */
function ruleText(region) {
  switch (region.type) {
    case 'sum': return `must add up to ${region.target}`;
    case 'greater': return `must add up to more than ${region.target}`;
    case 'less': return `must add up to less than ${region.target}`;
    case 'equals': return 'must all show the same number';
    case 'unequal': return 'must all show different numbers';
    case 'empty': return 'has no rule — any pips may sit here';
    default: return region.type;
  }
}

/** Turn one level into a board we can draw: cells, their region, and the answer. */
function buildLevel(raw) {
  const regions = (raw.regions ?? []).map((r, i) => ({
    index: i,
    type: r.type,
    target: r.target ?? null,
    label: ruleLabel(r),
    text: ruleText(r),
    cells: (r.indices ?? []).map(([row, col]) => [row, col]),
  }));

  const dominoes = (raw.dominoes ?? []).map(([a, b]) => [a, b]);
  const placements = (raw.solution ?? []).map((cells, i) => ({
    domino: dominoes[i] ?? null,
    cells: cells.map(([row, col]) => [row, col]),
  }));

  // Cell -> pip value, from the positional mapping described at the top.
  const values = {};
  for (const p of placements) {
    if (!p.domino || p.cells.length !== 2) continue;
    values[`${p.cells[0][0]},${p.cells[0][1]}`] = p.domino[0];
    values[`${p.cells[1][0]},${p.cells[1][1]}`] = p.domino[1];
  }

  const all = regions.flatMap((r) => r.cells);
  const rows = all.map((c) => c[0]);
  const cols = all.map((c) => c[1]);

  return {
    constructors: raw.constructors ?? null,
    rows: all.length ? Math.max(...rows) + 1 : 0,
    cols: all.length ? Math.max(...cols) + 1 : 0,
    cellCount: all.length,
    dominoes,
    regions,
    placements,
    values,
    ruleMix: [...new Set(regions.map((r) => r.type))].sort(),
  };
}

async function generate(number, date) {
  const file = path.join(DATA_DIR, `${number}.json`);
  if (existsSync(file) && !force) { console.log(`  #${number}: exists, keeping`); return false; }

  const data = await getJson(NYT(date));
  for (const lvl of LEVELS) {
    if (!data[lvl]?.dominoes?.length) throw new Error(`missing ${lvl} level for ${date}`);
  }

  const levels = Object.fromEntries(LEVELS.map((lvl) => [lvl, buildLevel(data[lvl])]));

  const puzzle = {
    game: 'pips',
    puzzleNumber: number,
    date,
    editor: data.editor ?? null,
    levels,
    updatedAt: new Date().toISOString(),
  };

  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(file, JSON.stringify(puzzle, null, 2) + '\n', 'utf8');
  console.log(
    `  #${number} (${date}): ${LEVELS.map((l) => `${l} ${levels[l].dominoes.length}d/${levels[l].cellCount}c`).join(', ')}`,
  );
  return true;
}

async function main() {
  const today = utcToday();
  const todayN = numberForDate(today);
  console.log(`Today = ${today} → Pips #${todayN}, generating ${back} back + ${days} forward`);

  for (let i = -back; i < days; i++) {
    const n = todayN + i;
    if (n < 1) continue;
    const date = dateForNumber(n);
    try { await generate(n, date); }
    catch (err) {
      if (i === 0) throw err;
      console.warn(`  #${n} (${date}): ${err.message} (non-fatal)`);
    }
  }

  await writeFile(path.join(DATA_DIR, '_today.json'), JSON.stringify({ current: todayN }) + '\n', 'utf8');
  console.log(`_today.json → { current: ${todayN} }`);
}

main().catch((err) => { console.error(`FATAL: ${err.message}`); process.exit(1); });
