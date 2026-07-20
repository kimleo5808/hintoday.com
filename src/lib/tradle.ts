// Tradle-specific data layer. Generic store + date helpers live in ./puzzle.
// Schema mirrors scripts/fetch-tradle.mjs output. Answer is a country; the
// differentiator is the real export composition + trade partners.

import { makePuzzleStore, formatLongDate, formatShortDate, type BasePuzzle } from './puzzle';
import todayPointer from '../data/tradle/_today.json';

export { formatLongDate, formatShortDate };

export interface ExportItem {
  /** Human-readable HS4 product name, e.g. "Refined Petroleum". */
  name: string;
  /** HS section number 1–21 — drives the OEC-style category colour. */
  section: number;
  /** Share of the country's total exports, 0–100. */
  share: number;
}

export interface TradePartner {
  name: string;
  iso2: string | null;
  flag: string | null;
  share: number;
}

export interface TradleHints {
  continent: string | null;
  region: string | null;
  firstLetter: string;
  capital: string | null;
  /** The country's single biggest export — Tradle-only hint tier. */
  topExport: string | null;
}

export interface TradlePuzzle extends BasePuzzle {
  game: 'tradle';
  /** Country name, e.g. "Tajikistan". */
  answer: string;
  answerIso2: string;
  flag: string | null;
  hints: TradleHints;
  exports: ExportItem[];
  /** Remaining share not in the top-N exports (for the treemap's "Others" tile). */
  othersShare: number;
  tradePartners: TradePartner[];
  /** Trade-data year shown to the user (OEC/BACI lags ~1.5y). */
  dataYear: number;
}

const modules = import.meta.glob('../data/tradle/*.json', { eager: true }) as Record<
  string,
  { default: unknown }
>;

const store = makePuzzleStore<TradlePuzzle>(modules, todayPointer.current, 'tradle');

export const getCurrentNumber = store.getCurrentNumber;
export const getPuzzle = store.getPuzzle;
export const getToday = store.getToday;
export const getYesterday = store.getYesterday;
/** All published Tradle puzzles (up to today), newest first. */
export const allPuzzles = store.all;

/**
 * Deterministic difficulty estimate. Export concentration is Tradle's natural
 * signal: a lopsided export profile (one dominant good) is an easy tell, while a
 * diversified economy is harder to pin from the treemap alone. A single dominant
 * trade partner also gives the region away.
 */
export function difficulty(p: TradlePuzzle): { score: number; label: 'Easy' | 'Medium' | 'Hard' } {
  let s = 5;
  const top = p.exports[0]?.share ?? 0;
  if (top >= 40) s -= 2;
  else if (top >= 25) s -= 1;
  else if (top < 12) s += 2;
  const partnerTop = p.tradePartners[0]?.share ?? 0;
  if (partnerTop >= 35) s -= 1;
  s = Math.max(2, Math.min(9, s));
  const label = s <= 3 ? 'Easy' : s <= 6 ? 'Medium' : 'Hard';
  return { score: s, label };
}

/** Short "continent · region" label for the facts strip / hints. */
export function regionLabel(p: TradlePuzzle): string {
  return [p.hints.region, p.hints.continent].filter(Boolean).join(' · ') || '—';
}
