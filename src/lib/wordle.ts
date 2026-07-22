// Wordle-specific data layer. Generic store + date helpers live in ./puzzle;
// this file owns the Wordle schema and the transparent difficulty model
// (letter rarity + repeats + vowel scarcity — see docs/wordle-answer-today-spec.md §4.3).
// Puzzle number = NYT days_since_launch (#0 = 2021-06-19 "cigar").

import { makePuzzleStore, formatLongDate, formatShortDate, type BasePuzzle } from './puzzle';
import todayPointer from '../data/wordle/_today.json';

export { formatLongDate, formatShortDate };

export interface WordleHintData {
  /** Non-spoiler masked definition clue. */
  theme: string;
  /** Second, different masked definition (one step closer). */
  nudge?: string;
  letters: number;
  firstLetter: string;
  /** Count of vowels (a e i o u) in the answer. */
  vowels: number;
  /** Whether any letter appears more than once. */
  hasRepeat: boolean;
  partOfSpeech?: string;
}

export interface WordFile {
  partOfSpeech?: string;
  /** Full (unmasked) primary definition — shown after the reveal. */
  definition: string;
  example?: string;
  phonetic?: string;
  origin?: string;
}

export interface WordlePuzzle extends BasePuzzle {
  game: 'wordle';
  /** The answer word, lowercase, always 5 letters. */
  answer: string;
  /** NYT puzzle editor credit (E-E-A-T: who sets the word). */
  editor?: string;
  hints: WordleHintData;
  wordFile?: WordFile;
  relatedWords?: string[];
}

const modules = import.meta.glob('../data/wordle/*.json', { eager: true }) as Record<
  string,
  { default: unknown }
>;

const store = makePuzzleStore<WordlePuzzle>(modules, todayPointer.current, 'wordle');

export const getCurrentNumber = store.getCurrentNumber;
export const getPuzzle = store.getPuzzle;
export const getToday = store.getToday;
export const getYesterday = store.getYesterday;
/** All published puzzles (up to today), newest first. Hides future prefetch buffer. */
export const allPuzzles = store.all;

// ── difficulty model (transparent, rule-based, no external data) ────────────
// Scrabble-style letter rarity: how hard each letter is to land in Wordle.
const LETTER_COST: Record<string, number> = {
  e: 0, a: 0, r: 0, o: 0, t: 0, i: 0, s: 0, n: 0,
  l: 1, c: 1, u: 1, d: 1, h: 1, m: 1, p: 1,
  b: 2, g: 2, f: 2, w: 2, y: 2, k: 2, v: 2,
  x: 3, z: 3, j: 3, q: 3,
};

export interface WordleDifficulty {
  score: number; // 1–10
  label: 'Easy' | 'Medium' | 'Hard';
  /** The three sub-signals, each 0–10, for the breakdown bars. */
  parts: { rarity: number; repeats: number; vowels: number };
  /** One-sentence "why it's tricky" explanation. */
  reason: string;
}

export function difficulty(p: WordlePuzzle): WordleDifficulty {
  const word = p.answer.toLowerCase();
  const letters = [...word];

  // Rarity: sum of letter costs, mapped to 0–10 (max plausible sum ~12).
  const costSum = letters.reduce((s, c) => s + (LETTER_COST[c] ?? 1), 0);
  const rarity = Math.min(10, Math.round((costSum / 8) * 10));

  // Repeats: duplicated letters break the "all unique" assumption most players use.
  const uniq = new Set(letters).size;
  const dupCount = letters.length - uniq;
  const repeats = Math.min(10, dupCount * 5);

  // Vowel scarcity: 1 vowel is harder to probe than 3.
  const vowelCount = p.hints.vowels;
  const vowels = vowelCount <= 1 ? 7 : vowelCount === 2 ? 3 : 1;

  const score = Math.max(1, Math.min(10, Math.round(rarity * 0.5 + repeats * 0.3 + vowels * 0.2) + 2));
  const label: WordleDifficulty['label'] = score <= 4 ? 'Easy' : score <= 6 ? 'Medium' : 'Hard';

  const reasons: string[] = [];
  if (dupCount > 0) {
    const dup = letters.find((c, i) => letters.indexOf(c) !== i);
    reasons.push(`the repeated ${dup?.toUpperCase()} trips up guesses that assume five unique letters`);
  }
  if (costSum >= 6) reasons.push('it leans on letters most starting words never probe');
  if (vowelCount <= 1) reasons.push('with a single vowel, early guesses reveal little');
  const reason = reasons.length
    ? `Tricky because ${reasons.join(', and ')}.`
    : 'A friendly one — common letters, no repeats, and enough vowels for openers to find.';

  return { score, label, parts: { rarity, repeats, vowels }, reason };
}

/** "LORRY" → "Lorry" for display headings. */
export function displayWord(p: WordlePuzzle): string {
  return p.answer.toUpperCase();
}
