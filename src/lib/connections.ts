// Connections-specific data layer. Generic store + date helpers live in ./puzzle.
// Answer is four colour-coded groups of four words. Public puzzle number is our
// day-count from launch (2023-06-12 = #1) — NOT the NYT `id` field, which is
// scrambled (same trap as Wordle's days_since_launch vs id).

import { makePuzzleStore, formatLongDate, formatShortDate, type BasePuzzle } from './puzzle';
import todayPointer from '../data/connections/_today.json';

export { formatLongDate, formatShortDate };

export type GroupColour = 'yellow' | 'green' | 'blue' | 'purple';

export interface ConnectionsGroup {
  /** 0 = easiest (yellow) … 3 = hardest (purple). */
  level: number;
  colour: GroupColour;
  title: string;
  words: string[];
}

export interface ConnectionsPuzzle extends BasePuzzle {
  game: 'connections';
  /** NYT internal id (reference only — not the public number). */
  nytId: number;
  editor: string | null;
  /** Sorted yellow → purple. */
  groups: ConnectionsGroup[];
  /** Detected wordplay type of the purple group, or null. */
  purpleTrick: string | null;
}

const modules = import.meta.glob('../data/connections/*.json', { eager: true }) as Record<
  string,
  { default: unknown }
>;

const store = makePuzzleStore<ConnectionsPuzzle>(modules, todayPointer.current, 'connections');

export const getCurrentNumber = store.getCurrentNumber;
export const getPuzzle = store.getPuzzle;
export const getToday = store.getToday;
export const getYesterday = store.getYesterday;
export const allPuzzles = store.all;

export const COLOUR_HEX: Record<GroupColour, string> = {
  yellow: '#e9c93d',
  green: '#8fb84e',
  blue: '#8aa8e0',
  purple: '#b072c0',
};

/** The purple (hardest) group. */
export function purpleGroup(p: ConnectionsPuzzle): ConnectionsGroup | undefined {
  return p.groups.find((g) => g.colour === 'purple') ?? p.groups[p.groups.length - 1];
}

/**
 * Difficulty estimate. The purple group's wordplay is what trips most solvers,
 * so a detected homophone/anagram/hidden-word trick pushes the rating up. This
 * is a heuristic, shown as an estimate.
 */
export function difficulty(p: ConnectionsPuzzle): { score: number; label: 'Easy' | 'Medium' | 'Hard' } {
  let s = 5;
  const trick = (p.purpleTrick ?? '').toLowerCase();
  if (/homophone|anagram|hidden|sound/.test(trick)) s += 2;
  else if (/added letter|fill|compound|contains/.test(trick)) s += 1;
  s = Math.max(3, Math.min(8, s));
  const label = s <= 4 ? 'Easy' : s <= 6 ? 'Medium' : 'Hard';
  return { score: s, label };
}
