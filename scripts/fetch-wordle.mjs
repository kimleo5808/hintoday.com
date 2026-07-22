#!/usr/bin/env node
// Daily Wordle data generator.
// - Answer from the official NYT endpoint (plaintext JSON, no key):
//     GET https://www.nytimes.com/svc/wordle/v2/{YYYY-MM-DD}.json
//     -> { solution, print_date, days_since_launch, editor }
//   Puzzle number = days_since_launch (#0 = 2021-06-19 "cigar"; the number NYT
//   shows in-game). The `id` field is shuffled/internal — never use it.
// - Hints: rule-based (letters/firstLetter/vowels/repeats) + free dictionary API
//   (theme/nudge with anti-spoiler masking, same pipeline as fetch-daily.mjs).
// - Word file (shown AFTER the reveal, so unmasked): definition, example,
//   phonetic, origin — the "Today's Word, Explained" section.
// - Writes src/data/wordle/{N}.json and updates _today.json.
//
// Usage:  node scripts/fetch-wordle.mjs [--days N] [--back N|all] [--force]
//   --days N      also pre-fetch the next N-1 days (NYT serves >=30 days ahead). Default 1.
//   --back N|all  backfill N days before today (or the full history to #0).
//                 Backfill throttles dictionary calls; dictionary misses degrade.
//   --force       regenerate even if a data file already exists.
//
// Exit code 1 = today's answer could not be obtained (fires the Action failure
// alert). Dictionary failures and backfill gaps are non-fatal.

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// ── config ────────────────────────────────────────────────────────────────
const LAUNCH = '2021-06-19'; // days_since_launch = 0
const NYT = (date) => `https://www.nytimes.com/svc/wordle/v2/${date}.json`;
const DICT = (w) => `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(w)}`;
const UA = 'Mozilla/5.0 (compatible; hintoday-bot/1.0; +https://hintoday.com)';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../src/data/wordle');

const DAY_MS = 86_400_000;

// ── args ──────────────────────────────────────────────────────────────────
const args = process.argv.slice(2);
const force = args.includes('--force');
const daysIdx = args.indexOf('--days');
const days = daysIdx >= 0 ? Math.max(1, parseInt(args[daysIdx + 1] ?? '1', 10)) : 1;
const backIdx = args.indexOf('--back');
const backArg = backIdx >= 0 ? (args[backIdx + 1] ?? '0') : '0';

// ── date/number helpers ─────────────────────────────────────────────────────
const launchMs = Date.parse(`${LAUNCH}T00:00:00Z`);
function utcDateString(d) {
  return d.toISOString().slice(0, 10);
}
function todayUtc() {
  return new Date(`${utcDateString(new Date())}T00:00:00Z`);
}
function numberForDate(d) {
  return Math.round((d.getTime() - launchMs) / DAY_MS);
}
function dateStringForNumber(n) {
  return utcDateString(new Date(launchMs + n * DAY_MS));
}

// ── fetch helpers ───────────────────────────────────────────────────────────
async function getJson(url, { optional = false } = {}) {
  try {
    const res = await fetch(url, { headers: { 'user-agent': UA } });
    if (!res.ok) {
      if (optional) return null;
      throw new Error(`HTTP ${res.status} for ${url}`);
    }
    return await res.json();
  } catch (err) {
    if (optional) return null;
    throw err;
  }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ── anti-spoiler masking (same rules as fetch-daily.mjs) ────────────────────
function answerVariants(answer) {
  const w = answer.toLowerCase();
  const out = new Set([w, `${w}s`, `${w}es`, `${w}ed`, `${w}ing`, `${w}d`]);
  if (w.endsWith('e')) out.add(`${w.slice(0, -1)}ing`);
  if (w.endsWith('y')) out.add(`${w.slice(0, -1)}ies`);
  return [...out].filter((v) => v.length > 2);
}
function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
function maskAnswer(text, variants) {
  if (!text) return text;
  const pattern = new RegExp(`\\b(${variants.map(escapeRe).join('|')})\\b`, 'gi');
  return text.replace(pattern, '___');
}

// ── hint + word-file building ───────────────────────────────────────────────
const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);
function ruleHints(word) {
  const letters = [...word.toLowerCase()];
  const vowels = letters.filter((c) => VOWELS.has(c)).length;
  const hasRepeat = new Set(letters).size < letters.length;
  return { letters: word.length, firstLetter: word[0].toUpperCase(), vowels, hasRepeat };
}

function extractFromDict(dict, word, variants) {
  const entries = Array.isArray(dict) ? dict : [];
  const meanings = entries.flatMap((e) => e.meanings ?? []);
  const partOfSpeech = meanings[0]?.partOfSpeech;

  const defObjs = meanings.flatMap((m) =>
    (m.definitions ?? []).map((d) => ({ pos: m.partOfSpeech, def: d.definition, example: d.example })),
  ).filter((d) => d.def);

  // theme/nudge: first two distinct definitions that survive masking.
  let theme, nudge;
  for (const { def } of defObjs) {
    const masked = maskAnswer(def, variants);
    if (masked.replace(/_/g, '').replace(/\s/g, '').length < 12) continue;
    if (!theme) theme = masked;
    else if (masked !== theme) { nudge = masked; break; }
  }

  const synonyms = [
    ...new Set(
      meanings
        .flatMap((m) => [...(m.synonyms ?? []), ...(m.definitions ?? []).flatMap((d) => d.synonyms ?? [])])
        .map((s) => String(s).toLowerCase()),
    ),
  ].filter((s) => !variants.includes(s) && s !== word && !s.includes(' ')).slice(0, 4);

  // Word file (post-reveal, unmasked): primary definition + example + phonetic + origin.
  const phonetic =
    entries.map((e) => e.phonetic ?? (e.phonetics ?? []).find((p) => p.text)?.text).find(Boolean) ?? undefined;
  const origin = entries.map((e) => e.origin).find(Boolean) ?? undefined;
  const primary = defObjs[0];
  const example = defObjs.map((d) => d.example).find(Boolean) ?? undefined;

  return {
    partOfSpeech,
    theme,
    nudge,
    synonyms,
    wordFile: primary
      ? {
          ...(partOfSpeech ? { partOfSpeech } : {}),
          definition: primary.def,
          ...(example ? { example } : {}),
          ...(phonetic ? { phonetic } : {}),
          ...(origin ? { origin } : {}),
        }
      : undefined,
  };
}

const FALLBACK_THEME = 'A five-letter English word — use the vowels and first letter below to narrow it down.';

// ── one puzzle ──────────────────────────────────────────────────────────────
async function generate(n, { throttle = 0 } = {}) {
  const file = path.join(DATA_DIR, `${n}.json`);
  if (existsSync(file) && !force) return 'kept';

  const date = dateStringForNumber(n);
  const g = await getJson(NYT(date)); // fatal if this throws
  const word = String(g?.solution ?? '').trim().toLowerCase();
  if (!/^[a-z]{5}$/.test(word)) throw new Error(`NYT returned bad solution "${word}" for ${date}`);
  const apiN = g?.days_since_launch;
  if (typeof apiN === 'number' && apiN !== n) {
    throw new Error(`number drift: computed #${n} but API says days_since_launch=${apiN} for ${date}`);
  }

  if (throttle) await sleep(throttle);
  const dict = await getJson(DICT(word), { optional: true });
  const variants = answerVariants(word);
  const ex = extractFromDict(dict, word, variants);
  if (!ex.theme) console.warn(`  ! dictionary thin for "${word}" (#${n}) — degrading`);

  const rule = ruleHints(word);
  const puzzle = {
    game: 'wordle',
    puzzleNumber: n,
    date,
    answer: word,
    ...(g?.editor ? { editor: g.editor } : {}),
    hints: {
      ...(ex.partOfSpeech ? { partOfSpeech: ex.partOfSpeech } : {}),
      theme: ex.theme ?? FALLBACK_THEME,
      ...(ex.nudge ? { nudge: ex.nudge } : {}),
      ...rule,
    },
    ...(ex.wordFile ? { wordFile: ex.wordFile } : {}),
    ...(ex.synonyms?.length ? { relatedWords: ex.synonyms } : {}),
    updatedAt: new Date().toISOString(),
  };

  await writeFile(file, JSON.stringify(puzzle, null, 2) + '\n', 'utf8');
  return word;
}

/** Set puzzle #n's `updatedAt` to now (honest freshness on go-live day + daily diff). */
async function touchUpdatedAt(n) {
  const file = path.join(DATA_DIR, `${n}.json`);
  if (!existsSync(file)) return;
  const puzzle = JSON.parse(await readFile(file, 'utf8'));
  puzzle.updatedAt = new Date().toISOString();
  await writeFile(file, JSON.stringify(puzzle, null, 2) + '\n', 'utf8');
  console.log(`  #${n}: refreshed updatedAt → ${puzzle.updatedAt}`);
}

// ── main ────────────────────────────────────────────────────────────────────
async function main() {
  await mkdir(DATA_DIR, { recursive: true });
  const today = todayUtc();
  const todayN = numberForDate(today);
  console.log(`Today = ${utcDateString(today)} → Wordle #${todayN} (generating ${days} day[s])`);

  // Today + prefetch buffer. Today fatal-if-missing; future best-effort.
  for (let i = 0; i < days; i++) {
    const n = todayN + i;
    try {
      const r = await generate(n);
      console.log(`  #${n}: ${r === 'kept' ? 'exists, keeping' : `wrote "${r}" (${dateStringForNumber(n)})`}`);
    } catch (err) {
      if (i === 0) throw err;
      console.warn(`  #${n}: prefetch failed (non-fatal): ${err.message}`);
    }
  }

  await touchUpdatedAt(todayN);
  await writeFile(path.join(DATA_DIR, '_today.json'), JSON.stringify({ current: todayN }) + '\n', 'utf8');
  console.log(`_today.json → { current: ${todayN} }`);

  // Backfill (throttled; every failure non-fatal).
  const back = backArg === 'all' ? todayN : Math.max(0, parseInt(backArg, 10) || 0);
  if (back > 0) {
    const from = Math.max(0, todayN - back);
    console.log(`Backfilling #${from}..#${todayN - 1} (dictionary throttled)…`);
    let wrote = 0, kept = 0, failed = 0;
    for (let n = todayN - 1; n >= from; n--) {
      try {
        const r = await generate(n, { throttle: 120 });
        if (r === 'kept') kept++;
        else {
          wrote++;
          if (wrote % 50 === 0) console.log(`  …${wrote} written (at #${n})`);
        }
      } catch (err) {
        failed++;
        console.warn(`  #${n}: backfill failed (non-fatal): ${err.message}`);
        await sleep(500);
      }
    }
    console.log(`Backfill done: ${wrote} written, ${kept} kept, ${failed} failed.`);
  }
}

main().catch((err) => {
  console.error(`FATAL: ${err.message}`);
  process.exit(1);
});
