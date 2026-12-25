// Single source of truth for the games HinToday covers.
// Add a game here → it appears in the homepage grid + "games we cover" copy.
// Only `status: 'live'` games link out (never publish empty answer pages).

export interface Game {
  slug: string;
  name: string;
  /** Grouping used by the "daily games we cover" section. */
  category: 'Word games' | 'Geography games' | 'Logic & number games';
  /** One-line what-you-do descriptor (shown on the card). */
  descriptor: string;
  status: 'live' | 'soon';
  /** Destination for live games (the game's money/answer page). */
  href?: string;
  /** Icon key resolved by components/Icon.astro. */
  icon: string;
  /** Per-game accent colour for the icon badge (like the reference grid). */
  accent: string;
}

export const games: Game[] = [
  {
    slug: 'contexto',
    name: 'Contexto',
    category: 'Word games',
    descriptor: 'Guess the word by meaning',
    status: 'live',
    href: '/contexto-answer-today/',
    icon: 'target',
    accent: '#2f74f0',
  },
  {
    slug: 'wordle',
    name: 'Wordle',
    category: 'Word games',
    descriptor: 'Solve the daily five-letter word',
    status: 'live',
    href: '/wordle-answer-today/',
    icon: 'grid',
    accent: '#16a34a',
  },
  {
    slug: 'connections',
    name: 'Connections',
    category: 'Word games',
    descriptor: 'Sort 16 words into 4 groups',
    status: 'live',
    href: '/connections-answer-today/',
    icon: 'grid',
    accent: '#4f46e5',
  },
  {
    slug: 'spelling-bee',
    name: 'Spelling Bee',
    category: 'Word games',
    descriptor: 'Build words from seven letters',
    status: 'live',
    href: '/spelling-bee-answers-today/',
    icon: 'hexagon',
    accent: '#b9770b',
  },
  {
    slug: 'strands',
    name: 'Strands',
    category: 'Word games',
    descriptor: 'Find the hidden theme words',
    status: 'live',
    href: '/strands-answers-today/',
    icon: 'strand',
    accent: '#a21caf',
  },
  {
    slug: 'mini-crossword',
    name: 'NYT Mini',
    category: 'Word games',
    descriptor: 'Crack the 5×5 daily crossword',
    status: 'live',
    href: '/nyt-mini-crossword-answers/',
    icon: 'grid',
    accent: '#181a20',
  },
  {
    slug: 'letter-boxed',
    name: 'Letter Boxed',
    category: 'Word games',
    descriptor: 'Link words around a box of letters',
    status: 'live',
    href: '/letter-boxed-answers/',
    icon: 'box',
    accent: '#334155',
  },
  {
    slug: 'globle-capitals',
    name: 'Globle Capitals',
    category: 'Geography games',
    descriptor: 'Find the mystery capital city',
    status: 'live',
    href: '/globle-capitals-answer-today/',
    icon: 'globe',
    accent: '#b91c1c',
  },
  {
    slug: 'globle',
    name: 'Globle',
    category: 'Geography games',
    descriptor: 'Find the mystery country',
    status: 'live',
    href: '/globle-answer-today/',
    icon: 'globe',
    accent: '#0d9488',
  },
  {
    slug: 'worldle',
    name: 'Worldle',
    category: 'Geography games',
    descriptor: 'Guess the country by its shape',
    status: 'live',
    href: '/worldle-answer-today/',
    icon: 'map',
    accent: '#0284c7',
  },
  {
    slug: 'flagle',
    name: 'Flagle',
    category: 'Geography games',
    descriptor: 'Guess the country from its flag',
    status: 'live',
    href: '/flagle-answer-today/',
    icon: 'flag',
    accent: '#dc2626',
  },
  {
    slug: 'pips',
    name: 'Pips',
    category: 'Logic & number games',
    descriptor: 'Place dominoes to satisfy each region',
    status: 'live',
    href: '/nyt-pips-hints/',
    icon: 'domino',
    accent: '#be185d',
  },
  {
    slug: 'tradle',
    name: 'Tradle',
    category: 'Geography games',
    descriptor: 'Guess the country from its exports',
    status: 'live',
    href: '/tradle-answer-today/',
    icon: 'trending',
    accent: '#7c3aed',
  },
];

export const liveGames = games.filter((g) => g.status === 'live');

/** Display order. A category with no live game never renders — that is how the
 *  empty "Trivia & movies" bucket used to leak into the nav. */
const CATEGORY_ORDER: Game['category'][] = ['Word games', 'Geography games', 'Logic & number games'];
export const gameCategories = CATEGORY_ORDER.filter((c) => liveGames.some((g) => g.category === c));

export function gamesInCategory(category: Game['category']): Game[] {
  return liveGames.filter((g) => g.category === category);
}

/**
 * Which game a page belongs to, from its canonical path. Money pages
 * ("/wordle-answer-today"), hubs ("/wordle/") and archive pages all resolve to
 * the same game so the nav can highlight it. Prefix matching is deliberate and
 * safe here: "worldle" never matches "wordle".
 */
export function findGameByPath(path: string): Game | undefined {
  const clean = path.endsWith('/') ? path : `${path}/`;
  if (clean.startsWith('/nyt-mini-crossword-')) {
    return liveGames.find((g) => g.slug === 'mini-crossword');
  }
  if (clean.startsWith('/nyt-pips-')) {
    return liveGames.find((g) => g.slug === 'pips');
  }
  return liveGames.find(
    (g) => clean === g.href || clean.startsWith(`/${g.slug}/`) || clean.startsWith(`/${g.slug}-`),
  );
}
