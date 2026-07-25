// Game-agnostic puzzle data layer.
// Every game stores one JSON file per puzzle under src/data/<game>/ plus a
// _today.json pointer ({ current: N }). This module turns an eager import.meta.glob
// of those files + the pointer into a small read API, and hides future prefetch
// buffer (puzzles numbered > today) so pre-fetched data never leaks early.
//
// Per-game modules (lib/contexto.ts, lib/tradle.ts, ...) supply the glob + pointer
// and their own Puzzle type; the store logic and date helpers live here once.

// How many of the most-recent puzzles per game stay indexable. Older per-puzzle
// archive pages ([n]) render noindex and are dropped from the sitemap, so a
// brand-new low-authority domain concentrates crawl budget on the money pages
// and fresh archive instead of thousands of thin back-catalogue pages. Lift this
// (or remove the gating) as the site earns authority. Must match astro.config.mjs.
export const INDEX_WINDOW = 90;

/** Minimum shape every game's puzzle JSON must have for the store to work. */
export interface BasePuzzle {
  puzzleNumber: number;
  /** ISO date (YYYY-MM-DD) this puzzle corresponds to. */
  date: string;
  /** ISO datetime the data was generated -> drives dateModified/freshness. */
  updatedAt: string;
}

export interface PuzzleStore<T extends BasePuzzle> {
  /** The puzzle number currently marked as "today". */
  getCurrentNumber(): number;
  /** Look up one puzzle; returns undefined for future puzzles (> today) so the
   *  pre-fetched buffer stays hidden (no spoilers, no broken "next" links). */
  getPuzzle(n: number): T | undefined;
  /** Today's puzzle. Throws if the pointer references missing data (fail loud at build). */
  getToday(): T;
  /** Yesterday's puzzle relative to today's pointer (undefined if not present). */
  getYesterday(): T | undefined;
  /** All published puzzles (<= today), newest first. Hides future prefetch buffer. */
  all(): T[];
}

/**
 * Build a read store from an eager glob of a game's puzzle JSON files and its
 * "today" pointer. Files without a numeric puzzleNumber (e.g. _today.json when it
 * gets swept into the glob) are skipped.
 */
export function makePuzzleStore<T extends BasePuzzle>(
  modules: Record<string, { default: unknown }>,
  currentNumber: number,
  gameLabel = 'game',
): PuzzleStore<T> {
  const byNumber = new Map<number, T>();
  for (const mod of Object.values(modules)) {
    const p = mod.default as Partial<T>;
    if (!p || typeof p.puzzleNumber !== 'number') continue; // skips _today.json
    byNumber.set(p.puzzleNumber, p as T);
  }

  return {
    getCurrentNumber: () => currentNumber,
    getPuzzle: (n) => (n > currentNumber ? undefined : byNumber.get(n)),
    getToday: () => {
      const p = byNumber.get(currentNumber);
      if (!p) {
        throw new Error(
          `_today.json points to #${currentNumber} but data/${gameLabel}/${currentNumber}.json is missing`,
        );
      }
      return p;
    },
    getYesterday: () => byNumber.get(currentNumber - 1),
    all: () =>
      [...byNumber.values()]
        .filter((p) => p.puzzleNumber <= currentNumber)
        .sort((a, b) => b.puzzleNumber - a.puzzleNumber),
  };
}

/** "Thursday, July 17, 2026" from an ISO date. Fixed to UTC to avoid off-by-one. */
export function formatLongDate(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(d);
}

/** "Jul 17, 2026" short form (for "Updated ..." labels). */
export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(d);
}
