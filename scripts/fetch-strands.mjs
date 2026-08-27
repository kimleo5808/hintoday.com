#!/usr/bin/env node
// Daily NYT Strands data generator.
// - Reads the day's puzzle from NYT's public JSON (plaintext, no key).
// - Keeps the 8x6 board, the theme words, the spangram, the official clue and
//   the per-word board coordinates, which is what lets the page draw the solved
//   board — the thing no competitor does.
// - `solutions` (the ~1,400 non-theme words that earn in-game hints) is kept
//   too, but trimmed: it is the single biggest field and the page only lists it.
//
// Public puzzle number = day-count from launch (2024-03-04 = #1), NOT the NYT
// `id` field, which is scrambled: 2026-08-27 is id=1094 while 2026-08-28 is
// id=1081. Our formula gives #907 for 2026-08-27, matching the number Word
// Finder and Tom's Guide publish independently.
//
// Usage: node scripts/fetch-strands.mjs [--days N] [--back N] [--force]
// Locally you need NODE_USE_ENV_PROXY=1 for nytimes.com.

import { writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../src/data/strands');

const NYT = (d) => `https://www.nytimes.com/svc/strands/v2/${d}.json`;
const DAY_MS = 86_400_000;
const ANCHOR_MS = Date.parse('2024-03-04T00:00:00Z'); // Strands #1 — verified: 2024-03-03 and earlier 404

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

/**
 * Which edges a path touches. A spangram must reach two opposite sides, and
 * saying which ones is a genuinely useful spoiler-free hint.
 */
function edgesTouched(coords, rows, cols) {
  const e = new Set();
  for (const [r, c] of coords) {
    if (r === 0) e.add('top');
    if (r === rows - 1) e.add('bottom');
    if (c === 0) e.add('left');
    if (c === cols - 1) e.add('right');
  }
  return [...e];
}

/** Spangrams are often phrases ("WHATATWIST"). Count vowels for the shape hint. */
const vowelCount = (w) => (w.match(/[AEIOU]/gi) ?? []).length;

async function generate(number, date) {
  const file = path.join(DATA_DIR, `${number}.json`);
  if (existsSync(file) && !force) { console.log(`  #${number}: exists, keeping`); return false; }

  const data = await getJson(NYT(date));
  const board = (data.startingBoard ?? []).map((row) => String(row).toUpperCase());
  const themeWords = (data.themeWords ?? []).map((w) => String(w).toUpperCase());
  const spangram = String(data.spangram ?? '').toUpperCase();

  if (!board.length || !themeWords.length || !spangram) {
    throw new Error(`unexpected Strands payload for ${date}`);
  }

  const rows = board.length;
  const cols = board[0].length;

  // themeCoords is keyed by the word; normalise to an ordered list so the page
  // can draw each path without relying on object key order.
  const rawCoords = data.themeCoords ?? {};
  const paths = themeWords.map((w) => ({
    word: w,
    coords: (rawCoords[w] ?? rawCoords[w.toLowerCase()] ?? []).map(([r, c]) => [r, c]),
  }));
  const spangramCoords = (data.spangramCoords ?? []).map(([r, c]) => [r, c]);

  // Non-theme words that earn hints in game. Sorted + upper-cased; this is the
  // full official list, not a guess.
  const hintWords = [...new Set((data.solutions ?? []).map((w) => String(w).toUpperCase()))].sort();

  const puzzle = {
    game: 'strands',
    puzzleNumber: number,
    nytId: data.id ?? null, // reference only — scrambled, never the public number
    date,
    editor: data.editor ?? null,
    constructors: data.constructors ?? null,
    clue: String(data.clue ?? '').trim(),
    board,
    rows,
    cols,
    themeWords,
    themePaths: paths,
    spangram,
    spangramCoords,
    spangramEdges: edgesTouched(spangramCoords, rows, cols),
    spangramVowels: vowelCount(spangram),
    hintWords,
    hintWordCount: hintWords.length,
    updatedAt: new Date().toISOString(),
  };

  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(file, JSON.stringify(puzzle, null, 2) + '\n', 'utf8');
  console.log(
    `  #${number} (${date}): "${puzzle.clue}" — spangram ${spangram} (${spangram.length}), ${themeWords.length} theme words, ${hintWords.length} hint words`,
  );
  return true;
}

async function main() {
  const today = utcToday();
  const todayN = numberForDate(today);
  console.log(`Today = ${today} → Strands #${todayN}, generating ${back} back + ${days} forward`);

  for (let i = -back; i < days; i++) {
    const n = todayN + i;
    if (n < 1) continue;
    const date = dateForNumber(n);
    try { await generate(n, date); }
    catch (err) {
      // Only today's puzzle is worth failing the job over.
      if (i === 0) throw err;
      console.warn(`  #${n} (${date}): ${err.message} (non-fatal)`);
    }
  }

  await writeFile(path.join(DATA_DIR, '_today.json'), JSON.stringify({ current: todayN }) + '\n', 'utf8');
  console.log(`_today.json → { current: ${todayN} }`);
}

main().catch((err) => { console.error(`FATAL: ${err.message}`); process.exit(1); });
