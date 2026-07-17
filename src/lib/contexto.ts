// Data-loading + formatting helpers for the Contexto puzzle data.
// Data contract mirrors docs/phase1-contexto-spec.md §1 and docs/data-source-contexto.md.

export interface PuzzleHints {
  /** Non-spoiler topic/definition clue. */
  theme: string;
  /** Optional softer nudge, one step closer. */
  nudge?: string;
  /** Letter count of the answer. */
  letters: number;
  /** First letter, uppercase. */
  firstLetter: string;
  /** noun / verb / adjective ... */
  partOfSpeech?: string;
}

export interface Puzzle {
  game: 'contexto';
  puzzleNumber: number;
  /** ISO date (YYYY-MM-DD) this puzzle corresponds to. */
  date: string;
  /** The answer word, lowercase. */
  answer: string;
  lemma?: string;
  hints: PuzzleHints;
  stats?: { letters: number; partOfSpeech?: string };
  /** Semantically close words (Contexto-specific), optional extra content. */
  relatedWords?: string[];
  /** ISO datetime the data was generated -> drives dateModified. */
  updatedAt: string;
}

// Pointer file: which puzzle number is "today".
import todayPointer from '../data/contexto/_today.json';

// Eager-load every puzzle JSON at build time and index by puzzle number.
// `_today.json` has no puzzleNumber, so it is filtered out below.
const modules = import.meta.glob('../data/contexto/*.json', { eager: true }) as Record<
  string,
  { default: unknown }
>;

const byNumber = new Map<number, Puzzle>();
for (const mod of Object.values(modules)) {
  const p = mod.default as Partial<Puzzle>;
  if (!p || typeof p.puzzleNumber !== 'number') continue; // skips _today.json
  byNumber.set(p.puzzleNumber, p as Puzzle);
}

/** The puzzle number currently marked as "today". */
export function getCurrentNumber(): number {
  return todayPointer.current;
}

/**
 * Look up a single puzzle by number.
 * Returns undefined for future puzzles (> today) so pre-fetched buffer data
 * stays hidden until its date — no spoilers, no broken "next" links.
 */
export function getPuzzle(n: number): Puzzle | undefined {
  if (n > getCurrentNumber()) return undefined;
  return byNumber.get(n);
}

/** Today's puzzle. Throws if the pointer references missing data (fail loud at build). */
export function getToday(): Puzzle {
  const n = getCurrentNumber();
  const p = byNumber.get(n);
  if (!p) throw new Error(`_today.json points to #${n} but data/contexto/${n}.json is missing`);
  return p;
}

/** Yesterday's puzzle relative to today's pointer (undefined if not present). */
export function getYesterday(): Puzzle | undefined {
  return byNumber.get(getCurrentNumber() - 1);
}

/** All published puzzles (up to today), newest first. Hides future prefetch buffer. */
export function allPuzzles(): Puzzle[] {
  const current = getCurrentNumber();
  return [...byNumber.values()]
    .filter((p) => p.puzzleNumber <= current)
    .sort((a, b) => b.puzzleNumber - a.puzzleNumber);
}

/** "Thursday, July 17, 2026" from an ISO date. Fixed to UTC to avoid off-by-one. */
export function formatLongDate(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(d);
}

/** "Jul 17, 2026" short form (for "Updated ..." labels). */
export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(d);
}
