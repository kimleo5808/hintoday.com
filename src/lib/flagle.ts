// Flagle-specific data layer. Generic store + date helpers live in ./puzzle.
// Reuses the country types from ./globle (region/capital/… fact base) and the
// outline type from ./worldle (the bonus "shape round"). Flagle's own signature
// is the real FLAG (self-hosted SVG) + its colour palette.
// No official puzzle number — puzzleNumber is our internal day-count (archive URL);
// pages show the date.

import { makePuzzleStore, formatLongDate, formatShortDate, type BasePuzzle } from './puzzle';
import type { CountryRef, GlobleCountryFile } from './globle';
import type { CountryOutline } from './worldle';
import todayPointer from '../data/flagle/_today.json';

export { formatLongDate, formatShortDate };
export type { CountryRef, GlobleCountryFile, CountryOutline };

export interface FlagColour {
  /** Representative hex swatch, e.g. "#bc002d". */
  hex: string;
  /** Nearest named colour, e.g. "Red". */
  name: string;
}

export interface FlaglePuzzle extends BasePuzzle {
  game: 'flagle';
  answer: string;
  answerIso2: string;
  /** Emoji flag (small cards). */
  flag: string | null;
  /** Self-hosted real flag SVG path, e.g. "/flags/jp.svg" (null if unavailable). */
  flagSvg: string | null;
  /** Extracted colour palette, most-prominent first. */
  colours: FlagColour[];
  /** Human list, e.g. "White and Red". */
  colourText: string;
  hints: { continent: string | null; region: string | null; firstLetter: string; capital: string | null };
  countryFile: GlobleCountryFile;
  neighbours: CountryRef[];
  nearby: CountryRef[];
  /** Real country silhouette (bonus shape round) — inline SVG path, null if unavailable. */
  outline: CountryOutline | null;
}

const modules = import.meta.glob('../data/flagle/*.json', { eager: true }) as Record<
  string,
  { default: unknown }
>;

const store = makePuzzleStore<FlaglePuzzle>(modules, todayPointer.current, 'flagle');

export const getCurrentNumber = store.getCurrentNumber;
export const getPuzzle = store.getPuzzle;
export const getToday = store.getToday;
export const getYesterday = store.getYesterday;
export const allPuzzles = store.all;

/**
 * Difficulty estimate. Flags with fewer colours and a plain layout, or belonging
 * to tiny/isolated countries, give the fewest handholds when the tiles reveal.
 */
export function difficulty(p: FlaglePuzzle): { score: number; label: 'Easy' | 'Medium' | 'Hard' } {
  let s = 5;
  const nb = p.neighbours.length;
  if (nb === 0) s += 1;
  else if (nb >= 5) s -= 2;
  else if (nb >= 3) s -= 1;
  if (p.colours.length <= 2) s += 1; // plain two-colour flags are easy to confuse
  if (p.countryFile.area && p.countryFile.area < 30000) s += 1;
  s = Math.max(2, Math.min(9, s));
  const label = s <= 3 ? 'Easy' : s <= 6 ? 'Medium' : 'Hard';
  return { score: s, label };
}

/** "Eastern Asia · Asia" label. */
export function regionLabel(p: FlaglePuzzle): string {
  return [p.hints.region, p.hints.continent].filter(Boolean).join(' · ') || '—';
}

export interface FlagRef { iso2: string; name: string; emoji: string }

// Notoriously confusable flags — Flagle's signature trap. If today's answer is in
// a group, the page shows the others side by side ("don't mix these up"). Curated,
// well-known groups only. Keep in sync with LOOKALIKE_ISO2 in scripts/fetch-flagle.mjs
// (which pre-downloads these flags' SVGs so we can show real outlines, not emoji).
const LOOKALIKE_GROUPS: FlagRef[][] = [
  [{ iso2: 'td', name: 'Chad', emoji: '🇹🇩' }, { iso2: 'ro', name: 'Romania', emoji: '🇷🇴' }],
  [{ iso2: 'id', name: 'Indonesia', emoji: '🇮🇩' }, { iso2: 'mc', name: 'Monaco', emoji: '🇲🇨' }, { iso2: 'pl', name: 'Poland', emoji: '🇵🇱' }],
  [{ iso2: 'ie', name: 'Ireland', emoji: '🇮🇪' }, { iso2: 'ci', name: 'Côte d’Ivoire', emoji: '🇨🇮' }],
  [{ iso2: 'nl', name: 'Netherlands', emoji: '🇳🇱' }, { iso2: 'lu', name: 'Luxembourg', emoji: '🇱🇺' }],
  [{ iso2: 'no', name: 'Norway', emoji: '🇳🇴' }, { iso2: 'is', name: 'Iceland', emoji: '🇮🇸' }],
  [{ iso2: 'si', name: 'Slovenia', emoji: '🇸🇮' }, { iso2: 'sk', name: 'Slovakia', emoji: '🇸🇰' }, { iso2: 'ru', name: 'Russia', emoji: '🇷🇺' }],
  [{ iso2: 'au', name: 'Australia', emoji: '🇦🇺' }, { iso2: 'nz', name: 'New Zealand', emoji: '🇳🇿' }],
  [{ iso2: 'eg', name: 'Egypt', emoji: '🇪🇬' }, { iso2: 'iq', name: 'Iraq', emoji: '🇮🇶' }, { iso2: 'ye', name: 'Yemen', emoji: '🇾🇪' }, { iso2: 'sy', name: 'Syria', emoji: '🇸🇾' }],
  [{ iso2: 've', name: 'Venezuela', emoji: '🇻🇪' }, { iso2: 'ec', name: 'Ecuador', emoji: '🇪🇨' }, { iso2: 'co', name: 'Colombia', emoji: '🇨🇴' }],
  [{ iso2: 'sn', name: 'Senegal', emoji: '🇸🇳' }, { iso2: 'ml', name: 'Mali', emoji: '🇲🇱' }],
  [{ iso2: 'it', name: 'Italy', emoji: '🇮🇹' }, { iso2: 'mx', name: 'Mexico', emoji: '🇲🇽' }],
];

/** Other flags easily confused with this country's (empty if none catalogued). */
export function lookalikesFor(iso2: string): FlagRef[] {
  const g = LOOKALIKE_GROUPS.find((grp) => grp.some((f) => f.iso2 === iso2));
  return g ? g.filter((f) => f.iso2 !== iso2) : [];
}
