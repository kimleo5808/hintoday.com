// Pips data layer. Generic store + date helpers live in ./puzzle.
//
// Pips ships three separate puzzles a day — easy, medium and hard — each with
// its own grid, its own set of dominoes and its own solution. That shape is why
// this page is built around boards rather than text: a Pips answer is a grid
// arrangement, and no list of numbers conveys it.
//
// Puzzle number is the day-count from launch (2025-08-18 = #1).

import { makePuzzleStore, formatLongDate, formatShortDate, type BasePuzzle } from './puzzle';
import todayPointer from '../data/pips/_today.json';

export { formatLongDate, formatShortDate };

export type LevelName = 'easy' | 'medium' | 'hard';
export const LEVELS: LevelName[] = ['easy', 'medium', 'hard'];

/** `empty` means the region carries no rule — verified: its cells are always filled. */
export type RuleType = 'sum' | 'greater' | 'less' | 'equals' | 'unequal' | 'empty';

export interface Region {
  index: number;
  type: RuleType;
  target: number | null;
  /** Short badge form: "4", ">5", "=", "≠", "—". */
  label: string;
  /** Plain-English form for hint copy. */
  text: string;
  cells: [number, number][];
}

export interface Placement {
  domino: [number, number] | null;
  cells: [number, number][];
}

export interface PipsLevel {
  constructors: string | null;
  rows: number;
  cols: number;
  cellCount: number;
  dominoes: [number, number][];
  regions: Region[];
  placements: Placement[];
  /** "row,col" -> pip value, from the official solution. */
  values: Record<string, number>;
  ruleMix: RuleType[];
}

export interface PipsPuzzle extends BasePuzzle {
  game: 'pips';
  editor: string | null;
  levels: Record<LevelName, PipsLevel>;
}

const modules = import.meta.glob('../data/pips/*.json', { eager: true }) as Record<
  string,
  { default: unknown }
>;

const store = makePuzzleStore<PipsPuzzle>(modules, todayPointer.current, 'pips');

export const getCurrentNumber = store.getCurrentNumber;
export const getPuzzle = store.getPuzzle;
export const getToday = store.getToday;
export const getYesterday = store.getYesterday;
export const allPuzzles = store.all;

export const LEVEL_LABEL: Record<LevelName, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};

/** Which region owns a cell, so the board can tint and label it. */
export function regionAt(level: PipsLevel, row: number, col: number): Region | undefined {
  return level.regions.find((r) => r.cells.some(([rr, cc]) => rr === row && cc === col));
}

/** Cell that carries a region's badge: topmost, then leftmost. */
export function badgeCell(region: Region): [number, number] {
  return [...region.cells].sort((a, b) => a[0] - b[0] || a[1] - b[1])[0];
}

/**
 * The rules in play today, for the spoiler-safe first hint.
 *
 * Grouped by type AND target: two `sum` regions wanting 4 and 3 are different
 * rules, and collapsing them by type alone silently mislabels one of them.
 */
export function ruleSummary(level: PipsLevel): { type: RuleType; text: string; count: number }[] {
  const seen = new Map<string, { type: RuleType; text: string; count: number }>();
  for (const r of level.regions) {
    if (r.type === 'empty') continue; // no rule to describe
    const key = `${r.type}:${r.target ?? ''}`;
    const hit = seen.get(key);
    if (hit) hit.count += 1;
    else seen.set(key, { type: r.type, text: r.text, count: 1 });
  }
  return [...seen.values()].sort((a, b) => b.count - a.count || a.text.localeCompare(b.text));
}

/**
 * A single opening move: the placement covering the most constrained region.
 * A region with one cell and a fixed sum has exactly one possible value, which
 * is where any solver should start.
 */
export function openingMove(level: PipsLevel): { domino: [number, number]; cells: [number, number][]; why: string } | null {
  const single = level.regions
    .filter((r) => r.type === 'sum' && r.cells.length === 1)
    .sort((a, b) => (a.target ?? 0) - (b.target ?? 0))[0];
  const target = single ? single.cells[0] : null;
  if (!target) return null;

  const p = level.placements.find((pl) => pl.cells.some(([r, c]) => r === target[0] && c === target[1]));
  if (!p || !p.domino) return null;

  return {
    domino: p.domino,
    cells: p.cells,
    why: `That square sits alone in a region that must total ${single!.target}, so only one number can go there.`,
  };
}

/**
 * Difficulty estimate for the day as a whole, shown as an estimate. The hard
 * board's size drives it — the easy board is nearly constant at five dominoes.
 */
export function difficulty(p: PipsPuzzle): { score: number; label: 'Easy' | 'Medium' | 'Hard' } {
  const hard = p.levels.hard;
  let s = 4;
  if (hard.dominoes.length >= 12) s += 1;
  if (hard.dominoes.length >= 14) s += 1;
  if (hard.dominoes.length >= 16) s += 1;
  if (hard.ruleMix.includes('unequal')) s += 1;
  if (hard.regions.filter((r) => r.type !== 'empty').length >= 8) s += 1;
  s = Math.max(3, Math.min(9, s));
  const label = s <= 4 ? 'Easy' : s <= 6 ? 'Medium' : 'Hard';
  return { score: s, label };
}

/** Total pips on the board — a neat spoiler-free stat. */
export function totalPips(level: PipsLevel): number {
  return level.dominoes.reduce((sum, [a, b]) => sum + a + b, 0);
}
