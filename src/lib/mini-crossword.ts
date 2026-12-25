// NYT Mini Crossword data layer.
import { makePuzzleStore, formatLongDate, formatShortDate, type BasePuzzle } from './puzzle';
import todayPointer from '../data/mini-crossword/_today.json';

export { formatLongDate, formatShortDate };

export interface MiniCell {
  block: boolean;
  answer?: string;
  label?: string | null;
  type?: number;
}

export interface MiniClue {
  label: string;
  direction: 'Across' | 'Down';
  clue: string;
  answer: string;
  length: number;
  firstLetter: string;
  pattern: string;
  clueType: 'Fill-in-the-blank' | 'Wordplay' | 'Abbreviation' | 'Spoken phrase' | 'Straight';
  cells: number[];
}

export interface MiniPuzzle extends BasePuzzle {
  game: 'mini-crossword';
  nytId: number | null;
  constructors: string[];
  editor: string | null;
  width: number;
  height: number;
  whiteCells: number;
  blockCells: number;
  cells: MiniCell[];
  across: MiniClue[];
  down: MiniClue[];
}

const modules = import.meta.glob('../data/mini-crossword/*.json', { eager: true }) as Record<
  string,
  { default: unknown }
>;

const store = makePuzzleStore<MiniPuzzle>(modules, todayPointer.current, 'mini-crossword');

export const getCurrentNumber = store.getCurrentNumber;
export const getPuzzle = store.getPuzzle;
export const getToday = store.getToday;
export const getYesterday = store.getYesterday;
export const allPuzzles = store.all;

export function totalClues(p: MiniPuzzle): number {
  return p.across.length + p.down.length;
}

export function isSaturdayGrid(p: MiniPuzzle): boolean {
  return p.width >= 7 || p.height >= 7;
}

export function longestAnswer(p: MiniPuzzle): MiniClue {
  const all = [...p.across, ...p.down];
  return all.reduce((best, c) => (c.length > best.length ? c : best), all[0]);
}

export function clueMix(p: MiniPuzzle): { blanks: number; wordplay: number; short3: number } {
  const all = [...p.across, ...p.down];
  return {
    blanks: all.filter((c) => c.clueType === 'Fill-in-the-blank').length,
    wordplay: all.filter((c) => c.clueType === 'Wordplay').length,
    short3: all.filter((c) => c.length <= 3).length,
  };
}

export function difficulty(p: MiniPuzzle): { score: number; label: 'Easy' | 'Moderate' | 'Tricky' } {
  const mix = clueMix(p);
  let score = isSaturdayGrid(p) ? 7 : 4;
  score += Math.min(2, mix.wordplay);
  if (p.blockCells <= 4) score += 1;
  if (mix.blanks >= 2) score -= 1;
  score = Math.max(2, Math.min(9, score));
  const label = score <= 4 ? 'Easy' : score <= 6 ? 'Moderate' : 'Tricky';
  return { score, label };
}

export function shortDateLabel(isoDate: string): string {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${isoDate}T00:00:00Z`),
  );
}
