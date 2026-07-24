#!/usr/bin/env node
// Daily NYT Connections data generator.
// - Reads the day's puzzle from NYT's public JSON (plaintext, no key).
// - Categories come in difficulty order (0 = yellow easiest … 3 = purple hardest).
// - Detects the purple group's wordplay type for the "tricky group" panel.
// - Writes src/data/connections/{N}.json and updates _today.json.
//
// Public puzzle number = day-count from launch (2023-06-12 = #1) — NOT the NYT
// `id` field (scrambled, same trap as Wordle). The page shows both # and date.
// Usage: node scripts/fetch-connections.mjs [--days N] [--back N] [--force]

import { writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../src/data/connections');

const NYT = (d) => `https://www.nytimes.com/svc/connections/v2/${d}.json`;
const DAY_MS = 86_400_000;
const ANCHOR_MS = Date.parse('2023-06-12T00:00:00Z'); // Connections #1

const COLOURS = ['yellow', 'green', 'blue', 'purple'];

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

// Classify the purple group's wordplay from its title.
function detectTrick(title) {
  const t = (title ?? '').toUpperCase();
  if (/HOMOPHONE|SOUND(S)? LIKE|SOUND-ALIKE/.test(t)) return 'Homophone';
  if (/ANAGRAM/.test(t)) return 'Anagram';
  if (/HIDDEN|CONTAINS|BURIED|INSIDE/.test(t)) return 'Hidden word';
  if (/\bADD|PLUS|\+ |EXTRA LETTER|MISSING (A )?LETTER/.test(t)) return 'Added / dropped letter';
  if (/___|_ _|BLANK|\b\.\.\.\b/.test(t) || title?.includes('___')) return 'Fill-in-the-blank';
  if (/\b__\b/.test(t)) return 'Fill-in-the-blank';
  if (/COMPOUND|\b\+\b/.test(t)) return 'Compound word';
  return null;
}

async function generate(number, date) {
  const file = path.join(DATA_DIR, `${number}.json`);
  if (existsSync(file) && !force) { console.log(`  #${number}: exists, keeping`); return false; }

  const data = await getJson(NYT(date));
  const cats = data?.categories;
  if (!Array.isArray(cats) || cats.length !== 4) throw new Error(`unexpected categories for ${date}`);

  const groups = cats.map((c, i) => ({
    level: i,
    colour: COLOURS[i],
    title: String(c.title ?? '').trim(),
    words: (c.cards ?? [])
      .slice()
      .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
      .map((card) => String(card.content ?? '').trim()),
  }));

  const purple = groups[3];
  const purpleTrick = detectTrick(purple?.title);

  const puzzle = {
    game: 'connections',
    puzzleNumber: number,
    nytId: data.id ?? null,
    date,
    editor: data.editor ?? null,
    groups,
    purpleTrick,
    updatedAt: new Date().toISOString(),
  };

  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(file, JSON.stringify(puzzle, null, 2) + '\n', 'utf8');
  console.log(`  #${number}: wrote "${groups.map((g) => g.title).join(' / ')}" (${date}${purpleTrick ? `, purple=${purpleTrick}` : ''})`);
  return true;
}

async function main() {
  const today = utcToday();
  const todayN = numberForDate(today);
  console.log(`Today = ${today} → Connections #${todayN}, generating ${back} back + ${days} forward`);

  for (let i = -back; i < days; i++) {
    const n = todayN + i;
    if (n < 1) continue;
    const date = dateForNumber(n);
    try { await generate(n, date); }
    catch (err) { if (i === 0) throw err; console.warn(`  #${n} (${date}): ${err.message} (non-fatal)`); }
  }

  await writeFile(path.join(DATA_DIR, '_today.json'), JSON.stringify({ current: todayN }) + '\n', 'utf8');
  console.log(`_today.json → { current: ${todayN} }`);
}

main().catch((err) => { console.error(`FATAL: ${err.message}`); process.exit(1); });
