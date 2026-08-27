// Single source of truth for the games HinToday covers.
// Add a game here → it appears in the homepage grid + "games we cover" copy.
// Only `status: 'live'` games link out (never publish empty answer pages).

export interface Game {
  slug: string;
  name: string;
  /** Grouping used by the "daily games we cover" section. */
  category: 'Word games' | 'Geography games' | 'Trivia & movies';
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
    href: '/contexto-answer-today',
    icon: 'target',
    accent: '#2f74f0',
  },
  {
    slug: 'wordle',
    name: 'Wordle',
    category: 'Word games',
    descriptor: 'Solve the daily five-letter word',
    status: 'live',
    href: '/wordle-answer-today',
    icon: 'grid',
    accent: '#16a34a',
  },
  {
    slug: 'connections',
    name: 'Connections',
    category: 'Word games',
    descriptor: 'Sort 16 words into 4 groups',
    status: 'live',
    href: '/connections-answer-today',
    icon: 'grid',
    accent: '#4f46e5',
  },
  {
    slug: 'spelling-bee',
    name: 'Spelling Bee',
    category: 'Word games',
    descriptor: 'Build words from seven letters',
    status: 'live',
    href: '/spelling-bee-answers-today',
    icon: 'hexagon',
    accent: '#b9770b',
  },
  {
    slug: 'strands',
    name: 'Strands',
    category: 'Word games',
    descriptor: 'Find the hidden theme words',
    status: 'live',
    href: '/strands-answers-today',
    icon: 'strand',
    accent: '#a21caf',
  },
  {
    slug: 'globle',
    name: 'Globle',
    category: 'Geography games',
    descriptor: 'Find the mystery country',
    status: 'live',
    href: '/globle-answer-today',
    icon: 'globe',
    accent: '#0d9488',
  },
  {
    slug: 'worldle',
    name: 'Worldle',
    category: 'Geography games',
    descriptor: 'Guess the country by its shape',
    status: 'live',
    href: '/worldle-answer-today',
    icon: 'map',
    accent: '#0284c7',
  },
  {
    slug: 'flagle',
    name: 'Flagle',
    category: 'Geography games',
    descriptor: 'Guess the country from its flag',
    status: 'live',
    href: '/flagle-answer-today',
    icon: 'flag',
    accent: '#dc2626',
  },
  {
    slug: 'timeguessr',
    name: 'TimeGuessr',
    category: 'Geography games',
    descriptor: 'Guess where and when a photo was taken',
    status: 'soon',
    icon: 'camera',
    accent: '#d97706',
  },
  {
    slug: 'tradle',
    name: 'Tradle',
    category: 'Geography games',
    descriptor: 'Guess the country from its exports',
    status: 'live',
    href: '/tradle-answer-today',
    icon: 'trending',
    accent: '#7c3aed',
  },
  {
    slug: 'framed',
    name: 'Framed',
    category: 'Trivia & movies',
    descriptor: 'Name the film from six stills',
    status: 'soon',
    icon: 'film',
    accent: '#e11d48',
  },
  {
    slug: 'costcodle',
    name: 'Costcodle',
    category: 'Trivia & movies',
    descriptor: 'Guess the Costco product price',
    status: 'soon',
    icon: 'dollar',
    accent: '#ea580c',
  },
];

export const liveGames = games.filter((g) => g.status === 'live');
export const gameCategories = ['Word games', 'Geography games', 'Trivia & movies'] as const;
