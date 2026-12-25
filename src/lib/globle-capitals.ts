// Globle: Capitals data layer.
import { makePuzzleStore, formatLongDate, formatShortDate, type BasePuzzle } from './puzzle';
import todayPointer from '../data/globle-capitals/_today.json';

export { formatLongDate, formatShortDate };

export interface NeighborCapital {
  city: string;
  country: string;
  iso2: string;
  flag: string;
  distanceKm: number;
  directionFromNeighbor: string;
}

export interface GlobleCapitalsPuzzle extends BasePuzzle {
  game: 'globle-capitals';
  answer: string;
  answerAscii: string;
  country: string;
  iso2: string;
  flag: string;
  continent: string;
  region: string;
  lat: number;
  lng: number;
  population: number | null;
  hemisphere: string;
  hints: {
    continent: string;
    region: string;
    country: string;
    firstLetter: string;
    letters: number;
    hemisphere: string;
  };
  nearestCapitals: NeighborCapital[];
}

const modules = import.meta.glob('../data/globle-capitals/*.json', { eager: true }) as Record<
  string,
  { default: unknown }
>;

const store = makePuzzleStore<GlobleCapitalsPuzzle>(
  modules,
  todayPointer.current,
  'globle-capitals',
);

export const getCurrentNumber = store.getCurrentNumber;
export const getPuzzle = store.getPuzzle;
export const getToday = store.getToday;
export const getYesterday = store.getYesterday;
export const allPuzzles = store.all;

export function shortDateLabel(isoDate: string): string {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${isoDate}T00:00:00Z`),
  );
}
