// Worldle-specific data layer. Generic store + date helpers live in ./puzzle.
// Reuses Globle's country types; adds the outline (inline SVG path) — Worldle's
// signature. No official puzzle number — puzzleNumber is our internal day-count.

import { makePuzzleStore, formatLongDate, formatShortDate, type BasePuzzle } from './puzzle';
import type { CountryRef, GlobleCountryFile } from './globle';
import todayPointer from '../data/worldle/_today.json';

export { formatLongDate, formatShortDate };
export type { CountryRef, GlobleCountryFile };

export interface CountryOutline {
  /** Inline SVG path (normalised, projected). */
  path: string;
  /** SVG viewBox for the path. */
  viewBox: string;
}

export interface WorldlePuzzle extends BasePuzzle {
  game: 'worldle';
  answer: string;
  answerIso2: string;
  flag: string | null;
  hints: { continent: string | null; region: string | null; firstLetter: string; capital: string | null };
  countryFile: GlobleCountryFile;
  neighbours: CountryRef[];
  nearby: CountryRef[];
  /** Real country silhouette as an inline SVG path (null if unavailable). */
  outline: CountryOutline | null;
}

const modules = import.meta.glob('../data/worldle/*.json', { eager: true }) as Record<
  string,
  { default: unknown }
>;

const store = makePuzzleStore<WorldlePuzzle>(modules, todayPointer.current, 'worldle');

export const getCurrentNumber = store.getCurrentNumber;
export const getPuzzle = store.getPuzzle;
export const getToday = store.getToday;
export const getYesterday = store.getYesterday;
export const allPuzzles = store.all;

/**
 * Difficulty estimate. Isolated islands and tiny countries have the least
 * recognisable outlines and the weakest distance/direction handholds.
 */
export function difficulty(p: WorldlePuzzle): { score: number; label: 'Easy' | 'Medium' | 'Hard' } {
  let s = 5;
  const nb = p.neighbours.length;
  if (nb === 0) s += 2;
  else if (nb >= 5) s -= 2;
  else if (nb >= 3) s -= 1;
  if (p.countryFile.area && p.countryFile.area < 30000) s += 1;
  s = Math.max(2, Math.min(9, s));
  const label = s <= 3 ? 'Easy' : s <= 6 ? 'Medium' : 'Hard';
  return { score: s, label };
}

/** "Eastern Africa · Africa" label. */
export function regionLabel(p: WorldlePuzzle): string {
  return [p.hints.region, p.hints.continent].filter(Boolean).join(' · ') || '—';
}
