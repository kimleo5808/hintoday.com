// Globle-specific data layer. Generic store + date helpers live in ./puzzle.
// Schema mirrors scripts/fetch-globle.mjs output. Answer is a country; the
// differentiators are the country file + neighbour proximity (Globle's mechanic).
// Globle has no official puzzle number — puzzleNumber is our internal day-count
// (for the archive URL); pages show the date, not the number.

import { makePuzzleStore, formatLongDate, formatShortDate, type BasePuzzle } from './puzzle';
import todayPointer from '../data/globle/_today.json';

export { formatLongDate, formatShortDate };

export interface CountryRef {
  name: string;
  iso2: string;
  flag: string | null;
}

export interface GlobleCountryFile {
  continent: string | null;
  region: string | null;
  capital: string | null;
  population: number | null;
  area: number | null;
  languages: string[];
  currencies: string[];
  neighbourCount: number;
}

export interface GloblePuzzle extends BasePuzzle {
  game: 'globle';
  answer: string;
  answerIso2: string;
  flag: string | null;
  hints: { continent: string | null; region: string | null; firstLetter: string; capital: string | null };
  countryFile: GlobleCountryFile;
  /** Land-bordering countries — these light up warmest in Globle. */
  neighbours: CountryRef[];
  /** Same-region countries (not bordering) — run warm. */
  nearby: CountryRef[];
}

const modules = import.meta.glob('../data/globle/*.json', { eager: true }) as Record<
  string,
  { default: unknown }
>;

const store = makePuzzleStore<GloblePuzzle>(modules, todayPointer.current, 'globle');

export const getCurrentNumber = store.getCurrentNumber;
export const getPuzzle = store.getPuzzle;
export const getToday = store.getToday;
export const getYesterday = store.getYesterday;
export const allPuzzles = store.all;

/**
 * Difficulty estimate. In Globle, a well-connected country is easy to corner with
 * the warmth signal; an isolated island or a tiny state gives fewer handholds.
 */
export function difficulty(p: GloblePuzzle): { score: number; label: 'Easy' | 'Medium' | 'Hard' } {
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

/** "Eastern Africa · Africa" label for facts/hints. */
export function regionLabel(p: GloblePuzzle): string {
  return [p.hints.region, p.hints.continent].filter(Boolean).join(' · ') || '—';
}

/** Compact "1.0M" / "958K" population formatting. */
export function formatPop(n: number | null): string {
  if (!n) return '—';
  if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${Math.round(n / 1e3)}K`;
  return String(n);
}

/** "23,200 km²" area formatting. */
export function formatArea(n: number | null): string {
  return n ? `${n.toLocaleString('en-US')} km²` : '—';
}
