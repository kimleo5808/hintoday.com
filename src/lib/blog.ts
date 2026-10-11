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
];

export const postHref = (slug: string) => `/blog/${slug}`;
export const coverSvg = (slug: string) => `/blog/${slug}/cover.svg`;
export const coverPng = (slug: string) => `/blog/${slug}/cover.png`;

export function getPost(slug: string): Post {
  const post = posts.find((p) => p.slug === slug);
  if (!post) throw new Error(`Unknown blog post: ${slug}`);
  return post;
}

export const postsNewestFirst = () => [...posts].sort((a, b) => b.published.localeCompare(a.published));

export function formatPostDate(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
