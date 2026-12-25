#!/usr/bin/env node
// Daily Contexto data generator (Phase 2).
// - Computes today's puzzle number from the verified anchor.
// - Fetches the answer from the official giveup API (no key).
// - Builds hints: rule-based (letters/firstLetter) + free dictionary API (theme/pos), with
//   anti-spoiler masking and graceful degradation. NO LLM, NO API key.
// - Writes src/data/contexto/{N}.json and updates _today.json.
//
// Usage:  node scripts/fetch-daily.mjs [--days N] [--back N] [--force]
//   --days N  also pre-fetch the next N-1 days (answers are available in advance). Default 1.
//   --back N  also backfill up to N past days if any files are missing. Default 0.
//   --force   regenerate even if a data file already exists (default: keep existing/seed files).
//
// Exit code 1 = today's answer could not be obtained (fires the Action failure alert).
// Dictionary failures are non-fatal (degrade to rule-only hints + warn).

import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// ── config ────────────────────────────────────────────────────────────────
// Verified anchor (docs/data-source-contexto.md §2): #1397 = 2026-07-16 (badge).
const ANCHOR = { number: 1397, date: '2026-07-16' };
const GIVEUP = (n) => `https://api.contexto.me/machado/en/giveup/${n}`;
const DICT = (w) => `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(w)}`;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../src/data/contexto');

const DAY_MS = 86_400_000;

// ── args ──────────────────────────────────────────────────────────────────
const args = process.argv.slice(2);
const force = args.includes('--force');
const daysIdx = args.indexOf('--days');
const days = daysIdx >= 0 ? Math.max(1, parseInt(args[daysIdx + 1] ?? '1', 10)) : 1;
const backIdx = args.indexOf('--back');
const back = backIdx >= 0 ? Math.max(0, parseInt(args[backIdx + 1] ?? '0', 10)) : 0;

// ── date/number helpers ─────────────────────────────────────────────────────
function utcDateString(d) {
  return d.toISOString().slice(0, 10); // YYYY-MM-DD (UTC)
}
function todayUtc() {
  return new Date(`${utcDateString(new Date())}T00:00:00Z`);
}
function numberForDate(d) {
  const anchorMs = Date.parse(`${ANCHOR.date}T00:00:00Z`);
  const diffDays = Math.round((d.getTime() - anchorMs) / DAY_MS);
  return ANCHOR.number + diffDays;
}
function dateStringForNumber(n) {
  const anchorMs = Date.parse(`${ANCHOR.date}T00:00:00Z`);
  return utcDateString(new Date(anchorMs + (n - ANCHOR.number) * DAY_MS));
}

// ── fetch helpers ───────────────────────────────────────────────────────────
async function getJson(url, { optional = false } = {}) {
  try {
    const res = await fetch(url, { headers: { 'user-agent': 'hintoday-bot/1.0' } });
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

// ── anti-spoiler masking ────────────────────────────────────────────────────
function answerVariants(answer, lemma) {
  const base = new Set([answer, lemma].filter(Boolean).map((w) => w.toLowerCase()));
  const out = new Set();
  for (const w of base) {
    out.add(w);
    out.add(`${w}s`);
    out.add(`${w}es`);
    out.add(`${w}ed`);
    out.add(`${w}ing`);
    out.add(`${w}d`);
    if (w.endsWith('e')) out.add(`${w.slice(0, -1)}ing`); // bake -> baking
    if (w.endsWith('y')) out.add(`${w.slice(0, -1)}ies`); // baby -> babies
  }
  return [...out].filter((w) => w.length > 2);
}
function maskAnswer(text, variants) {
  if (!text) return text;
  const pattern = new RegExp(`\\b(${variants.map(escapeRe).join('|')})\\b`, 'gi');
  return text.replace(pattern, '___');
}
function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// ── hint building ───────────────────────────────────────────────────────────
function ruleHints(word) {
  return { letters: word.length, firstLetter: word[0].toUpperCase() };
}

async function buildHints(word, lemma) {
  const rule = ruleHints(word);
  const variants = answerVariants(word, lemma);

  const dict = await getJson(DICT(word), { optional: true });
  if (!Array.isArray(dict) || dict.length === 0) {
    console.warn(`  ! dictionary miss for "${word}" — degrading to rule-only hints`);
    return {
      partOfSpeech: undefined,
      theme: 'A common word — use the length and first letter below to narrow it down.',
      ...rule,
    };
  }

  // Collect (partOfSpeech, definition, synonyms) across meanings.
  const meanings = dict.flatMap((e) => e.meanings ?? []);
  const partOfSpeech = meanings[0]?.partOfSpeech;

  const defs = meanings.flatMap((m) => (m.definitions ?? []).map((d) => d.definition)).filter(Boolean);
  const synonyms = [
    ...new Set(
      meanings
        .flatMap((m) => [...(m.synonyms ?? []), ...(m.definitions ?? []).flatMap((d) => d.synonyms ?? [])])
        .map((s) => String(s).toLowerCase()),
    ),
  ].filter((s) => !variants.includes(s) && s !== word.toLowerCase());

  // theme = first definition that stays meaningful after masking.
  let theme;
  for (const d of defs) {
    const masked = maskAnswer(d, variants);
    // reject if masking gutted it (mostly ___), else accept.
    if (masked.replace(/_/g, '').replace(/\s/g, '').length >= 12) {
      theme = masked;
      break;
    }
  }
  if (!theme) theme = 'A common word — use the length and first letter below to narrow it down.';

  // nudge = a second, different masked definition, if we have one.
  let nudge;
  for (const d of defs) {
    const masked = maskAnswer(d, variants);
    if (masked !== theme && masked.replace(/_/g, '').replace(/\s/g, '').length >= 12) {
      nudge = masked;
      break;
    }
  }

  return {
    partOfSpeech,
    theme,
    ...rule,
    ...(nudge ? { nudge } : {}),
    _synonyms: synonyms.slice(0, 4), // consumed below into relatedWords
  };
}

// ── one puzzle ──────────────────────────────────────────────────────────────
async function generate(n) {
  const file = path.join(DATA_DIR, `${n}.json`);
  if (existsSync(file) && !force) {
    console.log(`  #${n}: exists, keeping (use --force to overwrite)`);
    return false;
  }

  const g = await getJson(GIVEUP(n)); // fatal if this throws
  const word = String(g?.word ?? '').trim().toLowerCase();
  const lemma = String(g?.lemma ?? word).trim().toLowerCase();
  if (!word) throw new Error(`giveup API returned no word for #${n}`);

  const hints = await buildHints(word, lemma);
  const { _synonyms = [], ...cleanHints } = hints;

  const puzzle = {
    game: 'contexto',
    puzzleNumber: n,
    date: dateStringForNumber(n),
    answer: word,
    lemma,
    hints: cleanHints,
    stats: { letters: word.length, ...(cleanHints.partOfSpeech ? { partOfSpeech: cleanHints.partOfSpeech } : {}) },
    ...(_synonyms.length ? { relatedWords: _synonyms } : {}),
    updatedAt: new Date().toISOString(),
  };

  await writeFile(file, JSON.stringify(puzzle, null, 2) + '\n', 'utf8');
  console.log(`  #${n}: wrote "${word}" (${dateStringForNumber(n)})`);
  return true;
}

// ── main ────────────────────────────────────────────────────────────────────
async function main() {
  const today = todayUtc();
  const todayN = numberForDate(today);
  console.log(`Today = ${utcDateString(today)} → Contexto #${todayN} (generating ${back} back + ${days} forward)`);

  // Today's answer is fatal-if-missing; past backfill and future prefetch are best-effort.
  for (let i = -back; i < days; i++) {
    const n = todayN + i;
    if (n < 1) continue;
    try {
      await generate(n);
    } catch (err) {
      if (i === 0) throw err; // no data for TODAY → fail the job
      console.warn(`  #${n}: ${i < 0 ? 'backfill' : 'prefetch'} failed (non-fatal): ${err.message}`);
    }
  }

  // Refresh today's `updatedAt` to now. Answers are prefetched days ahead, so the
  // file's timestamp would otherwise still read the prefetch day — making the page's
  // "Updated ..." label and the Article schema `dateModified` stale on the very day
  // the puzzle goes live. Rewriting it also guarantees a daily diff → commit → deploy,
  // even when the answer was already prefetched (no new file that day).
  await touchUpdatedAt(todayN);

  // Point the site at today.
  await writeFile(path.join(DATA_DIR, '_today.json'), JSON.stringify({ current: todayN }) + '\n', 'utf8');
  console.log(`_today.json → { current: ${todayN} }`);
}

/** Set puzzle #n's `updatedAt` to now (keeps freshness signals honest on go-live day). */
async function touchUpdatedAt(n) {
  const file = path.join(DATA_DIR, `${n}.json`);
  if (!existsSync(file)) return; // today's generate() failed upstream — nothing to touch
  const puzzle = JSON.parse(await readFile(file, 'utf8'));
  puzzle.updatedAt = new Date().toISOString();
  await writeFile(file, JSON.stringify(puzzle, null, 2) + '\n', 'utf8');
  console.log(`  #${n}: refreshed updatedAt → ${puzzle.updatedAt}`);
}

main().catch((err) => {
  console.error(`FATAL: ${err.message}`);
  process.exit(1);
});
