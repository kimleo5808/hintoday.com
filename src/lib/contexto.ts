// Contexto-specific data layer. Generic store + date helpers live in ./puzzle;
// this file owns the Contexto schema and its difficulty heuristic, and re-exports
// the shared helpers so pages can keep importing everything from '../lib/contexto'.
// Data contract mirrors docs/phase1-contexto-spec.md §1 and docs/data-source-contexto.md.

import { makePuzzleStore, formatLongDate, formatShortDate, type BasePuzzle } from './puzzle';
import todayPointer from '../data/contexto/_today.json';

export { formatLongDate, formatShortDate };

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

export interface Puzzle extends BasePuzzle {
  game: 'contexto';
  /** The answer word, lowercase. */
  answer: string;
  lemma?: string;
  hints: PuzzleHints;
  stats?: { letters: number; partOfSpeech?: string };
  /** Semantically close words (Contexto-specific), optional extra content. */
  relatedWords?: string[];
}

// Eager-load every puzzle JSON at build time and index by puzzle number.
const modules = import.meta.glob('../data/contexto/*.json', { eager: true }) as Record<
  string,
  { default: unknown }
>;

const store = makePuzzleStore<Puzzle>(modules, todayPointer.current, 'contexto');

export const getCurrentNumber = store.getCurrentNumber;
export const getPuzzle = store.getPuzzle;
export const getToday = store.getToday;
export const getYesterday = store.getYesterday;
/** All published puzzles (up to today), newest first. Hides future prefetch buffer. */
export const allPuzzles = store.all;

/**
 * Deterministic, rule-based difficulty estimate (no external data).
 * Longer / more abstract words with fewer semantic handholds read as harder.
 * Returns a 2–9 score plus a human label.
 */
export function difficulty(p: Puzzle): { score: number; label: 'Easy' | 'Medium' | 'Hard' } {
  const len = p.hints.letters;
  const pos = (p.hints.partOfSpeech ?? '').toLowerCase();
  let s = 5;
  if (len >= 9) s += 2;
  else if (len >= 7) s += 1;
  else if (len <= 4) s -= 1;
  if (/adjective|adverb|verb/.test(pos)) s += 1;
  if (!p.hints.nudge) s += 1; // one fewer hint tier available
  if (p.relatedWords && p.relatedWords.length >= 4) s -= 1; // more meaning-neighbours to lean on
  s = Math.max(2, Math.min(9, s));
  const label = s <= 3 ? 'Easy' : s <= 6 ? 'Medium' : 'Hard';
  return { score: s, label };
}
