#!/usr/bin/env node
// Daily NYT Spelling Bee data generator.
// - Reads window.gameData embedded in nytimes.com/puzzles/spelling-bee (plaintext,
//   no key). One fetch yields 12 puzzles: today + yesterday + thisWeek + lastWeek.
// - There is NO deeper history endpoint, so the archive can only roll forward.
//   Launch day gives us 12 puzzles; every run adds at most one more.
// - Scoring is reproduced locally (verified against NYT: 2026-08-26 = 34 words /
//   150 points): 4 letters = 1pt, 5+ = length, pangram +7.
// - Definitions come from the same free dictionary API the Contexto/Wordle
//   pipelines use. A miss degrades to no definition (non-fatal).
//
// The puzzle number is OUR day-count from the Bee's launch (2018-05-09 = #1) —
// NYT publishes no public number. Pages display the date, never the number; the
// number only exists to give archive URLs a stable key.
//
// IMPORTANT: the day is taken from the feed's own `printDate`, never from the
// system clock. NYT rotates at 3:00 AM ET (07:00/08:00 UTC), which is AFTER the
// main 04:00 UTC workflow — this script runs on its own later cron.
//
// Usage: node scripts/fetch-spelling-bee.mjs [--force] [--no-defs]
// Locally you need NODE_USE_ENV_PROXY=1 for nytimes.com (same as Wordle/Connections).

import { writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../src/data/spelling-bee');

const BEE_URL = 'https://www.nytimes.com/puzzles/spelling-bee';
const DICT = (w) => `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(w)}`;
const DAY_MS = 86_400_000;
const ANCHOR_MS = Date.parse('2018-05-09T00:00:00Z'); // Spelling Bee launch = #1

const args = process.argv.slice(2);
const force = args.includes('--force');
const noDefs = args.includes('--no-defs');
// Re-attempt only the answers that still have no definition, in files we already
// have. Cheap and idempotent — used after a dictionary outage.
const refillDefs = args.includes('--refill-defs');

const HEADERS = { 'user-agent': 'Mozilla/5.0 (hintoday-bot)' };

function numberForDate(d) {
  return Math.round((Date.parse(`${d}T00:00:00Z`) - ANCHOR_MS) / DAY_MS) + 1;
}

// ── scoring (verified against NYT) ──────────────────────────────────────────
const isPangram = (w, validLetters) => new Set(w).size === validLetters.length;
const isPerfect = (w, validLetters) => isPangram(w, validLetters) && w.length === validLetters.length;
function wordPoints(w, validLetters) {
  const base = w.length === 4 ? 1 : w.length;
  return base + (isPangram(w, validLetters) ? 7 : 0);
}

// ── definitions (free dictionary API, best-effort) ──────────────────────────
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Fetch one word's dictionary entry.
 * 404 is a genuine miss (the Bee accepts words the free dictionary lacks);
 * 429/5xx is throttling, which is worth retrying — without the retry the API
 * silently drops whole days of definitions, and definitions are the thing that
 * sets these answer lists apart from every competitor's.
 */
// The dictionary API sometimes hangs for ~20s before returning a 522. Left
// unbounded that turns a 57-word puzzle into a job that never finishes, so every
// request is capped and the whole definition phase has a deadline.
const REQ_TIMEOUT_MS = 6_000;
const PHASE_BUDGET_MS = 120_000;
let phaseDeadline = Infinity;

async function dictLookup(word, attempt = 0) {
  if (Date.now() > phaseDeadline) return null;
  try {
    const r = await fetch(DICT(word), { headers: HEADERS, signal: AbortSignal.timeout(REQ_TIMEOUT_MS) });
    if (r.status === 404) return null;
    if (!r.ok) {
      if (attempt < 2) {
        await sleep(500 * 2 ** attempt);
        return dictLookup(word, attempt + 1);
      }
      return null;
    }
    return await r.json();
  } catch {
    if (attempt < 2) {
      await sleep(500 * 2 ** attempt);
      return dictLookup(word, attempt + 1);
    }
    return null;
  }
}

/**
 * Inflected forms are the free dictionary's weak spot — it 404s or 5xxs on
 * plenty of ordinary past tenses ("ducked", "dunked", "chunked"). When the exact
 * word misses, fall back to its likely stem and label the result, which is far
 * more useful to a reader than a blank cell.
 */
function stemCandidates(word) {
  const out = [];
  const add = (w) => { if (w && w.length >= 3 && w !== word && !out.includes(w)) out.push(w); };
  if (word.endsWith('ed')) {
    add(word.slice(0, -1));                                  // duked  -> duke
    add(word.slice(0, -2));                                  // ducked -> duck
    if (/(.)\1ed$/.test(word)) add(word.slice(0, -3));       // nabbed -> nab
    add(`${word.slice(0, -2)}e`);                            // caned  -> cane
  }
  if (word.endsWith('ing')) {
    add(word.slice(0, -3));                                  // ducking -> duck
    add(`${word.slice(0, -3)}e`);                            // caning  -> cane
    if (/(.)\1ing$/.test(word)) add(word.slice(0, -4));      // nabbing -> nab
  }
  if (word.endsWith('es')) add(word.slice(0, -2));
  if (word.endsWith('s')) add(word.slice(0, -1));
  return out;
}

/** First usable definition, trimmed to one readable line. */
async function defineWord(word) {
  let base = null;
  let data = await dictLookup(word);
  if (!Array.isArray(data)) {
    for (const cand of stemCandidates(word)) {
      const alt = await dictLookup(cand);
      if (Array.isArray(alt)) { data = alt; base = cand; break; }
    }
  }
  if (!Array.isArray(data)) return null;
  const meanings = data.flatMap((e) => e.meanings ?? []);
  const first = meanings.flatMap((m) => (m.definitions ?? []).map((d) => ({ pos: m.partOfSpeech, text: d.definition })))
    .find((d) => d.text && d.text.length > 3);
  if (!first) return null;
  let text = String(first.text).replace(/\s+/g, ' ').trim();
  if (text.length > 120) text = `${text.slice(0, 117).replace(/[,;:\s]+\S*$/, '')}…`;
  return { pos: first.pos ?? null, text, base };
}

// Words repeat across days (the Bee reuses letter sets), so one process-wide
// cache saves a few hundred calls on a multi-day run.
const defCache = new Map();

/** Define a list of words with small concurrency so we stay polite. */
async function defineAll(words) {
  phaseDeadline = Date.now() + PHASE_BUDGET_MS;
  const out = new Map();
  const queue = [...words];
  const workers = Array.from({ length: 4 }, async () => {
    while (queue.length) {
      const w = queue.shift();
      if (!defCache.has(w)) defCache.set(w, await defineWord(w));
      out.set(w, defCache.get(w));
    }
  });
  await Promise.all(workers);
  const hits = [...out.values()].filter(Boolean).length;
  const ranOut = Date.now() > phaseDeadline;
  console.log(`    definitions: ${hits}/${words.length}${ranOut ? ' (hit the time budget — rest left blank)' : ''}`);
  return out;
}

// ── source ──────────────────────────────────────────────────────────────────
async function fetchGameData() {
  const res = await fetch(BEE_URL, { headers: HEADERS });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${BEE_URL}`);
  const html = await res.text();
  const m = html.match(/window\.gameData\s*=\s*(\{[\s\S]*?\})<\/script>/);
  if (!m) throw new Error('window.gameData not found — NYT page structure changed');
  let data;
  try {
    data = JSON.parse(m[1]);
  } catch (err) {
    throw new Error(`window.gameData is not valid JSON: ${err.message}`);
  }
  if (!data?.today?.printDate) throw new Error('gameData.today.printDate missing');
  return data;
}

/** today + yesterday + pastPuzzles.thisWeek + .lastWeek, de-duplicated by date. */
function collectPuzzles(gameData) {
  const raw = [
    gameData.today,
    gameData.yesterday,
    ...(gameData.pastPuzzles?.thisWeek ?? []),
    ...(gameData.pastPuzzles?.lastWeek ?? []),
  ].filter((p) => p && p.printDate && Array.isArray(p.answers) && p.answers.length);

  const byDate = new Map();
  for (const p of raw) if (!byDate.has(p.printDate)) byDate.set(p.printDate, p);
  return [...byDate.values()].sort((a, b) => (a.printDate < b.printDate ? 1 : -1));
}

async function generate(src) {
  const date = src.printDate;
  const number = numberForDate(date);
  const file = path.join(DATA_DIR, `${number}.json`);
  if (existsSync(file) && !force) {
    console.log(`  ${date} (#${number}): exists, keeping`);
    return false;
  }

  const centerLetter = String(src.centerLetter).toLowerCase();
  const outerLetters = (src.outerLetters ?? []).map((l) => String(l).toLowerCase());
  const validLetters = (src.validLetters ?? [centerLetter, ...outerLetters]).map((l) => String(l).toLowerCase());
  const words = src.answers.map((w) => String(w).toLowerCase()).sort();

  const defs = noDefs ? new Map() : await defineAll(words);

  const answers = words.map((w) => ({
    word: w,
    points: wordPoints(w, validLetters),
    pangram: isPangram(w, validLetters),
    perfect: isPerfect(w, validLetters),
    definition: defs.get(w)?.text ?? null,
    partOfSpeech: defs.get(w)?.pos ?? null,
    /** Set when the definition came from a stem rather than the word itself. */
    definitionBase: defs.get(w)?.base ?? null,
  }));

  const totalPoints = answers.reduce((s, a) => s + a.points, 0);

  const puzzle = {
    game: 'spelling-bee',
    puzzleNumber: number,
    date,
    displayWeekday: src.displayWeekday ?? null,
    nytId: src.id ?? null,
    editor: src.editor ?? null,
    centerLetter,
    outerLetters,
    validLetters,
    answers,
    totalWords: answers.length,
    totalPoints,
    pangramCount: answers.filter((a) => a.pangram).length,
    perfectPangramCount: answers.filter((a) => a.perfect).length,
    updatedAt: new Date().toISOString(),
  };

  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(file, JSON.stringify(puzzle, null, 2) + '\n', 'utf8');
  console.log(
    `  ${date} (#${number}): ${puzzle.totalWords} words / ${totalPoints} pts / ${puzzle.pangramCount} pangram(s), centre ${centerLetter.toUpperCase()}`,
  );
  return true;
}

async function refill() {
  const { readdir, readFile } = await import('node:fs/promises');
  const files = (await readdir(DATA_DIR)).filter((f) => /^\d+\.json$/.test(f));
  for (const f of files) {
    const file = path.join(DATA_DIR, f);
    const puzzle = JSON.parse(await readFile(file, 'utf8'));
    const missing = puzzle.answers.filter((a) => !a.definition).map((a) => a.word);
    if (!missing.length) { console.log(`  ${puzzle.date}: complete`); continue; }
    const defs = await defineAll(missing);
    let filled = 0;
    for (const a of puzzle.answers) {
      const d = defs.get(a.word);
      if (d) { a.definition = d.text; a.partOfSpeech = d.pos; a.definitionBase = d.base ?? null; filled++; }
    }
    if (filled) {
      puzzle.updatedAt = new Date().toISOString();
      await writeFile(file, JSON.stringify(puzzle, null, 2) + '\n', 'utf8');
    }
    console.log(`  ${puzzle.date}: filled ${filled}/${missing.length} missing`);
  }
}

async function main() {
  if (refillDefs) return refill();
  const gameData = await fetchGameData();
  const puzzles = collectPuzzles(gameData);
  const todayDate = gameData.today.printDate;
  const todayN = numberForDate(todayDate);
  console.log(`Feed says today = ${todayDate} → #${todayN}; ${puzzles.length} puzzle(s) available`);

  let wroteToday = existsSync(path.join(DATA_DIR, `${todayN}.json`));
  for (const src of puzzles) {
    try {
      const wrote = await generate(src);
      if (wrote && src.printDate === todayDate) wroteToday = true;
    } catch (err) {
      // Only today's puzzle is worth failing the job over.
      if (src.printDate === todayDate) throw err;
      console.warn(`  ${src.printDate}: ${err.message} (non-fatal)`);
    }
  }

  if (!wroteToday) throw new Error(`today's puzzle (${todayDate}) could not be written`);

  await writeFile(path.join(DATA_DIR, '_today.json'), JSON.stringify({ current: todayN }) + '\n', 'utf8');
  console.log(`_today.json → { current: ${todayN} } (${todayDate})`);
}

main().catch((err) => {
  console.error(`FATAL: ${err.message}`);
  process.exit(1);
});
