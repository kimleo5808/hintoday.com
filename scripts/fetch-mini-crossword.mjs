#!/usr/bin/env node
// Daily NYT Mini Crossword data generator.
// Source: https://www.nytimes.com/svc/crosswords/v6/puzzle/mini/{YYYY-MM-DD}.json
// Releases at 10:00 PM ET (03:00 UTC) Sun-Fri for 5x5 grids and 6:00 PM ET (23:00 UTC)
// on Friday for Saturday's larger 7x7 grid.
//
// Usage: node scripts/fetch-mini-crossword.mjs [--days N] [--back N] [--force]

import { writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../src/data/mini-crossword');

const NYT = (d) => `https://www.nytimes.com/svc/crosswords/v6/puzzle/mini/${d}.json`;
const DAY_MS = 86_400_000;
const ANCHOR_MS = Date.parse('2014-08-21T00:00:00Z'); // NYT Mini launch = #1

const args = process.argv.slice(2);
const force = args.includes('--force');
const numArg = (flag, def) => {
  const i = args.indexOf(flag);
  return i >= 0 ? Math.max(0, parseInt(args[i + 1] ?? String(def), 10)) : def;
};
const days = Math.max(1, numArg('--days', 1));
const back = numArg('--back', 0);

const HEADERS = {
  'user-agent': 'Mozilla/5.0 (hintoday-bot)',
  'X-Games-Auth-Bypass': 'true',
};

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

function cluePlainText(textArr) {
  if (!Array.isArray(textArr)) return '';
  return textArr
    .map((part) => String(part?.plain ?? '').trim())
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function classifyClue(clueText) {
  if (/_{2,}/.test(clueText)) return 'Fill-in-the-blank';
  if (/\?\s*$/.test(clueText)) return 'Wordplay';
  if (/\b(abbr\.|for short|in brief|briefly|init\.)\b/i.test(clueText)) return 'Abbreviation';
  if (/^["“]/.test(clueText) && /["”][.,!?]?$/.test(clueText)) return 'Spoken phrase';
  return 'Straight';
}

function makePattern(answer) {
  if (answer.length <= 2) return `${answer[0]} _`;
  return [answer[0], ...Array(answer.length - 2).fill('_'), answer[answer.length - 1]].join(' ');
}

function buildEntry(rawClue, rawCells) {
  const cells = Array.isArray(rawClue.cells) ? rawClue.cells : [];
  const answer = cells.map((idx) => String(rawCells[idx]?.answer ?? '').toUpperCase()).join('');
  const clue = cluePlainText(rawClue.text);
  return {
    label: String(rawClue.label ?? ''),
    direction: rawClue.direction === 'Down' ? 'Down' : 'Across',
    clue,
    answer,
    length: answer.length,
    firstLetter: answer[0] ?? '',
    pattern: makePattern(answer),
    clueType: classifyClue(clue),
    cells,
  };
}

async function generate(number, date) {
  const file = path.join(DATA_DIR, `${number}.json`);
  if (existsSync(file) && !force) {
    console.log(`  #${number}: exists, keeping`);
    return false;
  }

  const data = await getJson(NYT(date));
  const body = data?.body?.[0];
  if (!body?.cells?.length || !body?.clues?.length) {
    throw new Error(`incomplete Mini payload for ${date}`);
  }

  const width = Number(body.dimensions?.width ?? 5);
  const height = Number(body.dimensions?.height ?? 5);
  const rawCells = body.cells;

  const cells = rawCells.map((c) => {
    if (!c || !c.answer) return { block: true };
    return {
      block: false,
      answer: String(c.answer).toUpperCase(),
      label: c.label ? String(c.label) : null,
      type: c.type ?? 1,
    };
  });

  const entries = body.clues.map((cl) => buildEntry(cl, rawCells));
  const byLabel = (a, b) => Number(a.label) - Number(b.label);
  const across = entries.filter((e) => e.direction === 'Across').sort(byLabel);
  const down = entries.filter((e) => e.direction === 'Down').sort(byLabel);

  const whiteCells = cells.filter((c) => !c.block).length;
  const blockCells = cells.length - whiteCells;

  const puzzle = {
    game: 'mini-crossword',
    puzzleNumber: number,
    nytId: data.id ?? null,
    date,
    constructors: Array.isArray(data.constructors) ? data.constructors : [],
    editor: data.editor ?? null,
    width,
    height,
    whiteCells,
    blockCells,
    cells,
    across,
    down,
    updatedAt: new Date().toISOString(),
  };

  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(file, JSON.stringify(puzzle, null, 2) + '\n', 'utf8');
  console.log(
    `  #${number} (${date}): ${width}x${height}, ${across.length}A/${down.length}D, by ${puzzle.constructors.join(', ') || 'NYT'}`,
  );
  return true;
}

async function main() {
  const today = utcToday();
  const todayN = numberForDate(today);
  console.log(`Today = ${today} → NYT Mini #${todayN}, generating ${back} back + ${days} forward`);

  let latestReady = null;
  for (let i = -back; i < days; i++) {
    const n = todayN + i;
    if (n < 1) continue;
    const date = dateForNumber(n);
    try {
      await generate(n, date);
      if (i <= 0 && (latestReady === null || n > latestReady)) latestReady = n;
    } catch (err) {
      if (i === 0) {
        const isNotYetAvailable = /HTTP 404/.test(err.message);
        if (isNotYetAvailable && existsSync(path.join(DATA_DIR, `${todayN - 1}.json`))) {
          console.warn(
            `  #${n} (${date}): not published yet (404) — keeping _today at #${todayN - 1} until next run`,
          );
          latestReady = todayN - 1;
          break;
        }
        throw err;
      }
      console.warn(`  #${n} (${date}): ${err.message} (non-fatal)`);
    }
  }

  const pointer = latestReady ?? todayN;
  if (existsSync(path.join(DATA_DIR, `${pointer}.json`))) {
    await writeFile(path.join(DATA_DIR, '_today.json'), JSON.stringify({ current: pointer }) + '\n', 'utf8');
    console.log(`_today.json → { current: ${pointer} }`);
  }
}

main().catch((err) => {
  console.error(`FATAL: ${err.message}`);
  process.exit(1);
});
