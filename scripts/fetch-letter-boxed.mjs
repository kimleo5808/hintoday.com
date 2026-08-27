#!/usr/bin/env node
// Daily NYT Letter Boxed data generator.
//
// Source: https://www.nytimes.com/svc/letter-boxed/v1/{date}.json — a dated
// endpoint that is not referenced anywhere on the puzzle page (that page only
// embeds today + yesterday). It serves any date back to 2018-12-17 and a few
// days ahead, so this joins the main 04:00 UTC cron and can prefetch.
//
// What makes this game's page worth building: `ourSolution` is the NYT's own
// published answer. Letter Boxed has countless valid solutions, so "today's
// answer" only means one thing — the editor's. Every competitor publishes a
// solution their own solver computed instead.
//
// Puzzle number is the day-count from launch (2018-12-17 = #1), NOT the `id`
// field, which is scrambled: 2026-08-26 is id 2823, 2026-08-27 is id 2821,
// 2026-08-28 is id 2824. Pages show the date, never a number.
//
// Usage: node scripts/fetch-letter-boxed.mjs [--days N] [--back N] [--force] [--no-dict]
// Locally you need NODE_USE_ENV_PROXY=1 for nytimes.com.

import { writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../src/data/letter-boxed');

const NYT = (d) => `https://www.nytimes.com/svc/letter-boxed/v1/${d}.json`;
const DAY_MS = 86_400_000;
const ANCHOR_MS = Date.parse('2018-12-17T00:00:00Z'); // #1 — verified: 2018-12-16 and earlier 404

const args = process.argv.slice(2);
const force = args.includes('--force');
// The valid-word list is the biggest field by far. Backfilling thousands of
// puzzles should drop it; the money page needs it, deep archive pages do not.
const noDict = args.includes('--no-dict');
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

/**
 * Where each of the 12 letters sits. Sides come as four 3-letter strings in
 * order: top, right, bottom, left. Positions let the page draw the box and
 * trace a solution across it.
 */
const SIDE_NAMES = ['top', 'right', 'bottom', 'left'];
function letterMap(sides) {
  const map = {};
  sides.forEach((side, s) => {
    [...side].forEach((letter, i) => {
      map[letter.toUpperCase()] = { side: SIDE_NAMES[s], sideIndex: s, slot: i };
    });
  });
  return map;
}

/** The solution as a letter-by-letter walk, so the view can draw it. */
function solutionPath(solution, map) {
  return solution.map((word) => ({
    word,
    letters: [...word.toUpperCase()].map((l) => ({ letter: l, ...(map[l] ?? {}) })),
  }));
}

async function generate(number, date) {
  const file = path.join(DATA_DIR, `${number}.json`);
  if (existsSync(file) && !force) { console.log(`  #${number}: exists, keeping`); return false; }

  const data = await getJson(NYT(date));
  const sides = (data.sides ?? []).map((s) => String(s).toUpperCase());
  const ourSolution = (data.ourSolution ?? []).map((w) => String(w).toUpperCase());

  if (sides.length !== 4 || !ourSolution.length) {
    throw new Error(`unexpected Letter Boxed payload for ${date}`);
  }

  const map = letterMap(sides);
  const dictionary = noDict ? [] : [...new Set((data.dictionary ?? []).map((w) => String(w).toUpperCase()))].sort();

  const puzzle = {
    game: 'letter-boxed',
    puzzleNumber: number,
    nytId: data.id ?? null, // reference only — scrambled, never the public number
    date,
    editor: data.editor ?? null,
    sides,
    letters: sides.join('').split(''),
    letterSides: map,
    par: data.par ?? null,
    ourSolution,
    solutionPath: solutionPath(ourSolution, map),
    yesterdaysSides: (data.yesterdaysSides ?? []).map((s) => String(s).toUpperCase()),
    yesterdaysSolution: (data.yesterdaysSolution ?? []).map((w) => String(w).toUpperCase()),
    dictionary,
    dictionaryCount: noDict ? (data.dictionary ?? []).length : dictionary.length,
    updatedAt: new Date().toISOString(),
  };

  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(file, JSON.stringify(puzzle, null, 2) + '\n', 'utf8');
  console.log(
    `  #${number} (${date}): ${sides.join('/')} — par ${puzzle.par}, NYT solved in ${ourSolution.length} (${ourSolution.join('-')}), ${puzzle.dictionaryCount} valid words`,
  );
  return true;
}

async function main() {
  const today = utcToday();
  const todayN = numberForDate(today);
  console.log(`Today = ${today} → Letter Boxed #${todayN}, generating ${back} back + ${days} forward`);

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
