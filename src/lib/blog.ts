// Blog post registry. The /blog index lists these newest-first, and each post
// page reads its own entry so title, date and cover live in one place.
// Covers are hand-drawn SVGs in public/blog/{slug}/; the PNG twin of each
// cover (scripts/render-blog-covers.mjs) is what social cards and schema use,
// because Facebook, X and LinkedIn will not render an SVG og:image.

export interface Post {
  slug: string;
  /** Card + <h1> title. The <title> tag can be shorter (set on the page). */
  title: string;
  excerpt: string;
  /** ISO dates (YYYY-MM-DD). */
  published: string;
  updated: string;
  readMins: number;
  tag: string;
  coverAlt: string;
}

export const posts: Post[] = [
  {
    slug: 'make-picture-puzzles-with-ai',
    title: 'How to Make Picture Puzzles With AI: 7 Formats That Work',
    excerpt:
      'Rebus pictures, extreme zoom-ins, guess-the-place scenes and slow zoom-out videos: seven picture puzzles you can build with an AI image and video generator, plus the reveal ladder that keeps them fair.',
    published: '2026-10-11',
    updated: '2026-10-11',
    readMins: 10,
    tag: 'Puzzle making',
    coverAlt:
      'A sunset landscape picture cut into a three-by-three grid with one tile lifted out, beside a video frame and an AI sparkle',
  },
  {
    slug: 'make-audio-puzzles-with-ai-voices',
    title: 'How to Make Audio Puzzles With AI Voices: 7 Listening Games',
    excerpt:
      'Spoken riddles, sound-alike phrases, backwards words and guess-who voice swaps: seven listening games you can build with text-to-speech, voice cloning and a voice changer, plus the listening ladder that keeps them fair.',
    published: '2026-10-11',
    updated: '2026-10-11',
    readMins: 10,
    tag: 'Puzzle making',
    coverAlt: 'A speech bubble holding a colourful voice waveform, with a question-mark badge and an audio player below',
  },
  {
    slug: 'turn-photos-into-video-puzzles-with-ai',
    title: 'How to Turn Photos Into Video Puzzles With AI: 7 Motion Games',
    excerpt:
      'Spot the one thing that moves, call what happens next, or watch a reversed zoom reveal the whole photo: seven video puzzles you can make from your own pictures with AI image-to-video, plus the prompt formula that keeps the motion in check.',
    published: '2026-10-11',
    updated: '2026-10-11',
    readMins: 10,
    tag: 'Puzzle making',
    coverAlt: 'A printed landscape photo next to the same picture playing as a video, linked by a dotted arrow and an AI sparkle',
  },
  {
    slug: 'learn-new-words-from-daily-word-games',
    title: 'How to Learn New Words From Daily Word Games: A 10-Minute Routine',
    excerpt:
      'Daily word games hand you new words every morning, and most are gone by lunch. A five-step routine with text-to-speech, speech-to-text and spaced review turns Spelling Bee, Connections, Strands and Wordle answers into words you can actually use.',
    published: '2026-10-11',
    updated: '2026-10-11',
    readMins: 10,
    tag: 'Word skills',
    coverAlt: 'Letter tiles spelling lucid above a text-to-speech bubble and a speech-to-text transcript card with a green check mark',
  },
  {
    slug: 'zodiac-puzzles-with-answers',
    title: 'Zodiac Puzzles: 7 Star-Sign Brain Teasers, With Answers',
    excerpt:
      'Anagrams, riddles, an element sort, a sequence and the constellation the zodiac forgot: seven star-sign puzzles with hints first and answers after, plus a cheat sheet and a way to turn your own birth chart into a riddle.',
    published: '2026-10-11',
    updated: '2026-10-11',
    readMins: 9,
    tag: 'Brain teasers',
    coverAlt: 'A twelve-sign zodiac wheel coloured by element, with a yellow question mark at its centre on a starry night sky',
  },
  {
    slug: 'how-to-read-a-synastry-chart',
    title: 'How to Read a Synastry Chart: A Step-by-Step Guide With Practice Puzzles',
    excerpt:
      'A synastry chart is really a geometry puzzle: turn two sets of signs into degrees, measure the angles between planets and name the aspects. Five steps, one classic trap, and six practice puzzles with answers.',
    published: '2026-10-11',
    updated: '2026-10-11',
    readMins: 10,
    tag: 'Brain teasers',
    coverAlt: "A double zodiac wheel with two people's planets, linked across the centre by coloured aspect lines",
  },
];

export const postHref = (slug: string) => `/blog/${slug}/`;
export const coverSvg = (slug: string) => `/blog/${slug}/cover.svg`;
export const coverPng = (slug: string) => `/blog/${slug}/cover.png`;

export function getPost(slug: string): Post {
  const post = posts.find((p) => p.slug === slug);
  if (!post) throw new Error(`Unknown blog post: ${slug}`);
  return post;
}

/** Newest first; posts published the same day fall back to registry order, last added first. */
export const postsNewestFirst = () =>
  posts
    .map((p, i) => ({ p, i }))
    .sort((a, b) => b.p.published.localeCompare(a.p.published) || b.i - a.i)
    .map(({ p }) => p);

export function formatPostDate(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
