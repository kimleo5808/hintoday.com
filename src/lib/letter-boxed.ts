// Letter Boxed data layer. Generic store + date helpers live in ./puzzle.
//
// Puzzle number is the day-count from launch (2018-12-17 = #1). The NYT `id`
// field is scrambled — 2026-08-26 is 2823, 2026-08-27 is 2821 — so it is kept
// for reference only and never shown. Pages identify puzzles by date.
//
// The headline fact about this game: a board has countless valid solutions, so
// "today's answer" only has one unambiguous meaning — the one the NYT itself
// publishes. That is `ourSolution`, and it is what this page leads with.

import { makePuzzleStore, formatLongDate, formatShortDate, type BasePuzzle } from './puzzle';
import todayPointer from '../data/letter-boxed/_today.json';

export { formatLongDate, formatShortDate };

export type SideName = 'top' | 'right' | 'bottom' | 'left';

export interface LetterPlace {
  side: SideName;
  sideIndex: number;
  /** 0–2 along that side. */
  slot: number;
}

export interface SolutionStep {
  word: string;
  letters: ({ letter: string } & Partial<LetterPlace>)[];
}

export interface LetterBoxedPuzzle extends BasePuzzle {
  game: 'letter-boxed';
  nytId: number | null;
  editor: string | null;
  /** Four sides of three letters, in order: top, right, bottom, left. */
  sides: string[];
  letters: string[];
  letterSides: Record<string, LetterPlace>;
  /** The NYT's target word count for the day. */
  par: number | null;
  /** The NYT's own published solution. */
  ourSolution: string[];
  solutionPath: SolutionStep[];
  yesterdaysSides: string[];
  yesterdaysSolution: string[];
  /** Every word the puzzle accepts today. */
  dictionary: string[];
  dictionaryCount: number;
}

const modules = import.meta.glob('../data/letter-boxed/*.json', { eager: true }) as Record<
  string,
  { default: unknown }
>;

const store = makePuzzleStore<LetterBoxedPuzzle>(modules, todayPointer.current, 'letter-boxed');

export const getCurrentNumber = store.getCurrentNumber;
export const getPuzzle = store.getPuzzle;
export const getToday = store.getToday;
export const getYesterday = store.getYesterday;
export const allPuzzles = store.all;

export const SIDE_ORDER: SideName[] = ['top', 'right', 'bottom', 'left'];

/** The 12 letters with their positions, in board order. */
export function boxLetters(p: LetterBoxedPuzzle): ({ letter: string } & LetterPlace)[] {
  return p.sides.flatMap((side, sideIndex) =>
    [...side].map((letter, slot) => ({
      letter,
      side: SIDE_ORDER[sideIndex],
      sideIndex,
      slot,
    })),
  );
}

/**
 * The letter that links one word to the next. Letter Boxed chains on the last
 * letter of the previous word, so these are the hinges of a solution.
 */
export function linkLetters(p: LetterBoxedPuzzle): string[] {
  return p.ourSolution.slice(0, -1).map((w) => w[w.length - 1]);
}

/** Letters used once only — the ones a solution cannot afford to waste. */
export function singleUseLetters(p: LetterBoxedPuzzle): string[] {
  const counts = new Map<string, number>();
  for (const w of p.ourSolution) for (const l of w) counts.set(l, (counts.get(l) ?? 0) + 1);
  return p.letters.filter((l) => (counts.get(l) ?? 0) === 1);
}

/** Spoiler-safe shape of the official solution: word count and lengths. */
export function solutionShape(p: LetterBoxedPuzzle): { words: number; lengths: number[] } {
  return { words: p.ourSolution.length, lengths: p.ourSolution.map((w) => w.length) };
}

/**
 * Difficulty estimate, shown as an estimate. A low par means the editors think
 * the board opens up easily; a thin dictionary means fewer routes through it,
 * which is what actually makes a board feel brutal. Awkward letters push it up.
 */
export function difficulty(p: LetterBoxedPuzzle): { score: number; label: 'Easy' | 'Medium' | 'Hard' } {
  let s = 4;
  if ((p.par ?? 5) >= 5) s += 1;
  if ((p.par ?? 5) >= 6) s += 1;
  if (p.dictionaryCount < 700) s += 1;
  if (p.dictionaryCount < 450) s += 1;
  const awkward = p.letters.filter((l) => 'JQXZVKW'.includes(l)).length;
  if (awkward >= 2) s += 1;
  if (awkward >= 4) s += 1;
  s = Math.max(3, Math.min(9, s));
  const label = s <= 4 ? 'Easy' : s <= 6 ? 'Medium' : 'Hard';
  return { score: s, label };
}

/** Longest valid words today — the ones most likely to carry a short solution. */
export function longestWords(p: LetterBoxedPuzzle, limit = 60): string[] {
  return [...p.dictionary]
    .sort((a, b) => b.length - a.length || a.localeCompare(b))
    .slice(0, limit);
}
