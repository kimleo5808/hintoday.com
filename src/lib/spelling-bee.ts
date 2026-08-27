// Spelling Bee data layer. Generic store + date helpers live in ./puzzle.
//
// Two things are different from the other games:
//  1. There is no public puzzle number. Ours is a day-count from the Bee's
//     launch (2018-05-09 = #1) used only as an archive URL key — pages show
//     the date.
//  2. The source only exposes ~12 days of history, so the archive rolls
//     forward instead of being backfilled.
//
// Everything a page needs beyond the raw answers (hint grid, two-letter list,
// rank ladder) is derived here so the data files stay small and the maths
// lives in one testable place.

import { makePuzzleStore, formatLongDate, formatShortDate, type BasePuzzle } from './puzzle';
import todayPointer from '../data/spelling-bee/_today.json';

export { formatLongDate, formatShortDate };

export interface BeeAnswer {
  word: string;
  points: number;
  /** Uses all seven letters. */
  pangram: boolean;
  /** Pangram that uses each letter exactly once. */
  perfect: boolean;
  definition: string | null;
  partOfSpeech: string | null;
  /** Set when the definition came from a stem word rather than the answer itself. */
  definitionBase?: string | null;
}

export interface SpellingBeePuzzle extends BasePuzzle {
  game: 'spelling-bee';
  displayWeekday: string | null;
  nytId: number | null;
  editor: string | null;
  centerLetter: string;
  outerLetters: string[];
  validLetters: string[];
  answers: BeeAnswer[];
  totalWords: number;
  totalPoints: number;
  pangramCount: number;
  perfectPangramCount: number;
}

const modules = import.meta.glob('../data/spelling-bee/*.json', { eager: true }) as Record<
  string,
  { default: unknown }
>;

const store = makePuzzleStore<SpellingBeePuzzle>(modules, todayPointer.current, 'spelling-bee');

export const getCurrentNumber = store.getCurrentNumber;
export const getPuzzle = store.getPuzzle;
export const getToday = store.getToday;
export const getYesterday = store.getYesterday;
export const allPuzzles = store.all;

/** The pangrams, longest first (the headline hint). */
export function pangrams(p: SpellingBeePuzzle): BeeAnswer[] {
  return p.answers.filter((a) => a.pangram).sort((a, b) => b.word.length - a.word.length);
}

/** Answers grouped by length, longest group first. */
export function byLength(p: SpellingBeePuzzle): { length: number; words: BeeAnswer[] }[] {
  const map = new Map<number, BeeAnswer[]>();
  for (const a of p.answers) {
    const list = map.get(a.word.length) ?? [];
    list.push(a);
    map.set(a.word.length, list);
  }
  return [...map.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([length, words]) => ({ length, words: words.sort((x, y) => x.word.localeCompare(y.word)) }));
}

export interface HintGrid {
  /** Word lengths present, ascending — the columns. */
  lengths: number[];
  /** One row per starting letter (alphabetical). */
  rows: { letter: string; counts: number[]; total: number }[];
  /** Column totals, aligned with `lengths`. */
  columnTotals: number[];
  total: number;
  /** Largest single cell — lets the view scale its heat shading. */
  max: number;
}

/**
 * The community-standard hint grid: how many words start with each letter, at
 * each length. This is the one artefact serious Bee solvers check daily, and
 * none of the high-ranking "answers" pages provide it.
 */
export function hintGrid(p: SpellingBeePuzzle): HintGrid {
  const lengths = [...new Set(p.answers.map((a) => a.word.length))].sort((a, b) => a - b);
  const letters = [...new Set(p.answers.map((a) => a.word[0]))].sort();

  const rows = letters.map((letter) => {
    const counts = lengths.map(
      (len) => p.answers.filter((a) => a.word[0] === letter && a.word.length === len).length,
    );
    return { letter, counts, total: counts.reduce((s, n) => s + n, 0) };
  });

  const columnTotals = lengths.map((_, i) => rows.reduce((s, r) => s + r.counts[i], 0));
  const max = Math.max(1, ...rows.flatMap((r) => r.counts));

  return { lengths, rows, columnTotals, total: p.answers.length, max };
}

/** "CH × 7" style two-letter prefix counts, alphabetical. */
export function twoLetterList(p: SpellingBeePuzzle): { prefix: string; count: number }[] {
  const map = new Map<string, number>();
  for (const a of p.answers) {
    const prefix = a.word.slice(0, 2);
    map.set(prefix, (map.get(prefix) ?? 0) + 1);
  }
  return [...map.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([prefix, count]) => ({ prefix, count }));
}

/** Official rank ladder as percentages of the day's total score. */
const RANK_STEPS: { name: string; pct: number }[] = [
  { name: 'Beginner', pct: 0 },
  { name: 'Good Start', pct: 0.02 },
  { name: 'Moving Up', pct: 0.05 },
  { name: 'Good', pct: 0.08 },
  { name: 'Solid', pct: 0.15 },
  { name: 'Nice', pct: 0.25 },
  { name: 'Great', pct: 0.4 },
  { name: 'Amazing', pct: 0.5 },
  { name: 'Genius', pct: 0.7 },
  { name: 'Queen Bee', pct: 1 },
];

export interface Rank {
  name: string;
  pct: number;
  points: number;
}

/** The rank ladder resolved to today's actual point thresholds. */
export function ranks(p: SpellingBeePuzzle): Rank[] {
  return RANK_STEPS.map((r) => ({ ...r, points: Math.round(r.pct * p.totalPoints) }));
}

/** Genius is the threshold nearly everyone is actually chasing. */
export function geniusPoints(p: SpellingBeePuzzle): number {
  return Math.round(0.7 * p.totalPoints);
}

/**
 * Difficulty estimate, shown as an estimate. More words and more letters to
 * juggle make a longer grind; a perfect pangram is usually easier to spot than
 * a long one, and a single pangram hides better than two.
 */
export function difficulty(p: SpellingBeePuzzle): { score: number; label: 'Easy' | 'Medium' | 'Hard' } {
  let s = 4;
  if (p.totalWords >= 40) s += 1;
  if (p.totalWords >= 55) s += 1;
  if (p.pangramCount === 1) s += 1;
  if (p.perfectPangramCount === 0) s += 1;
  const longest = Math.max(...p.answers.map((a) => a.word.length));
  if (longest >= 9) s += 1;
  s = Math.max(3, Math.min(9, s));
  const label = s <= 4 ? 'Easy' : s <= 6 ? 'Medium' : 'Hard';
  return { score: s, label };
}

/** Letters as the hive renders them: centre first, then the outer ring. */
export function hiveLetters(p: SpellingBeePuzzle): { centre: string; outer: string[] } {
  return { centre: p.centerLetter.toUpperCase(), outer: p.outerLetters.map((l) => l.toUpperCase()) };
}
