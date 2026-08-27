// Strands data layer. Generic store + date helpers live in ./puzzle.
//
// The public puzzle number is our day-count from launch (2024-03-04 = #1), NOT
// the NYT `id` field, which is scrambled (2026-08-27 = id 1094, 2026-08-28 =
// id 1081). The formula was cross-checked against the numbers Word Finder and
// Tom's Guide publish: 2026-08-27 = #907 everywhere.
//
// Board coordinates are [row, col], verified against the letters: DANCE at
// [[3,0],[4,1],[4,2],[5,1],[4,0]] spells D-A-N-C-E on the 8x6 grid.

import { makePuzzleStore, formatLongDate, formatShortDate, type BasePuzzle } from './puzzle';
import todayPointer from '../data/strands/_today.json';

export { formatLongDate, formatShortDate };

/** [row, col] on the board. */
export type Coord = [number, number];

export interface ThemePath {
  word: string;
  coords: Coord[];
}

export interface StrandsPuzzle extends BasePuzzle {
  game: 'strands';
  /** NYT internal id — reference only, never the public number. */
  nytId: number | null;
  editor: string | null;
  constructors: string | null;
  /** The official in-game theme clue, e.g. "Spiraling definitions". */
  clue: string;
  /** 8 rows of 6 letters. */
  board: string[];
  rows: number;
  cols: number;
  themeWords: string[];
  themePaths: ThemePath[];
  spangram: string;
  spangramCoords: Coord[];
  /** Which board edges the spangram touches — it must reach two opposite sides. */
  spangramEdges: string[];
  spangramVowels: number;
  /** The full official list of non-theme words that earn hints in game. */
  hintWords: string[];
  hintWordCount: number;
}

const modules = import.meta.glob('../data/strands/*.json', { eager: true }) as Record<
  string,
  { default: unknown }
>;

const store = makePuzzleStore<StrandsPuzzle>(modules, todayPointer.current, 'strands');

export const getCurrentNumber = store.getCurrentNumber;
export const getPuzzle = store.getPuzzle;
export const getToday = store.getToday;
export const getYesterday = store.getYesterday;
export const allPuzzles = store.all;

export interface BoardCell {
  letter: string;
  row: number;
  col: number;
  /** The answer this letter belongs to — every letter belongs to exactly one. */
  word: string | null;
  isSpangram: boolean;
  /** 1-based position within its word, for ordering the drawn path. */
  index: number | null;
}

/**
 * The board with every cell resolved to its owning answer.
 *
 * The rule that makes Strands solvable — every letter on the board belongs to
 * exactly one answer — is also what makes the solved board worth drawing.
 */
export function boardCells(p: StrandsPuzzle): BoardCell[][] {
  const owner = new Map<string, { word: string; isSpangram: boolean; index: number }>();
  for (const { word, coords } of p.themePaths) {
    coords.forEach(([r, c], i) => owner.set(`${r},${c}`, { word, isSpangram: false, index: i + 1 }));
  }
  p.spangramCoords.forEach(([r, c], i) =>
    owner.set(`${r},${c}`, { word: p.spangram, isSpangram: true, index: i + 1 }),
  );

  return p.board.map((rowStr, r) =>
    [...rowStr].map((letter, c) => {
      const o = owner.get(`${r},${c}`);
      return {
        letter,
        row: r,
        col: c,
        word: o?.word ?? null,
        isSpangram: o?.isSpangram ?? false,
        index: o?.index ?? null,
      };
    }),
  );
}

/** Every answer's path, spangram last so it draws on top. */
export function allPaths(p: StrandsPuzzle): (ThemePath & { isSpangram: boolean })[] {
  return [
    ...p.themePaths.map((t) => ({ ...t, isSpangram: false })),
    { word: p.spangram, coords: p.spangramCoords, isSpangram: true },
  ];
}

/** Spoiler-safe shape facts about the spangram. */
export function spangramShape(p: StrandsPuzzle): {
  length: number;
  firstLetter: string;
  vowels: number;
  edges: string[];
  orientation: 'across' | 'down' | 'diagonal';
} {
  const e = p.spangramEdges;
  const orientation =
    e.includes('left') && e.includes('right')
      ? 'across'
      : e.includes('top') && e.includes('bottom')
        ? 'down'
        : 'diagonal';
  return {
    length: p.spangram.length,
    firstLetter: p.spangram[0],
    vowels: p.spangramVowels,
    edges: e,
    orientation,
  };
}

/** First letter + length of each theme word — the spoiler-safe nudge tier. */
export function themeSkeletons(p: StrandsPuzzle): { first: string; length: number }[] {
  return p.themeWords
    .map((w) => ({ first: w[0], length: w.length }))
    .sort((a, b) => a.length - b.length || a.first.localeCompare(b.first));
}

/**
 * Difficulty estimate, shown as an estimate. Longer spangrams (usually phrases)
 * and more theme words mean more board to untangle; a thin hint-word pool means
 * fewer chances to buy a hint, which is what actually strands people.
 */
export function difficulty(p: StrandsPuzzle): { score: number; label: 'Easy' | 'Medium' | 'Hard' } {
  let s = 4;
  if (p.themeWords.length >= 6) s += 1;
  if (p.themeWords.length >= 8) s += 1;
  if (p.spangram.length >= 10) s += 1;
  if (p.spangram.length >= 12) s += 1;
  if (p.hintWordCount < 800) s += 1; // fewer non-theme words = fewer hints to earn
  s = Math.max(3, Math.min(9, s));
  const label = s <= 4 ? 'Easy' : s <= 6 ? 'Medium' : 'Hard';
  return { score: s, label };
}

/**
 * How many hints are actually worth anything today. Three non-theme words buy a
 * hint, but a hint lights up a theme word, so once every theme word is lit there
 * is nothing left to spend on — the pool is always far larger than the cap.
 */
export function hintsAvailable(p: StrandsPuzzle): number {
  return Math.min(Math.floor(p.hintWordCount / 3), p.themeWords.length);
}

/** Non-theme finds needed to hint every theme word: 3 per hint. */
export function wordsToHintEverything(p: StrandsPuzzle): number {
  return p.themeWords.length * 3;
}

/** A readable slice of the hint-word pool, longest-first (they are easiest to spot). */
export function hintWordSample(p: StrandsPuzzle, limit = 120): string[] {
  return [...p.hintWords]
    .sort((a, b) => b.length - a.length || a.localeCompare(b))
    .slice(0, limit);
}
