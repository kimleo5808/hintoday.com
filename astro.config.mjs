// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFileSync } from 'node:fs';

// Static site (default output). Deployed to Cloudflare Pages.
// `site` is required for absolute canonical URLs + sitemap.

// Keep only the most-recent INDEX_WINDOW per-puzzle archive pages in the sitemap
// (must match INDEX_WINDOW in src/lib/puzzle.ts). Older /{game}/{n} pages are
// noindex'd and dropped here so a new domain doesn't hand Google thousands of
// thin back-catalogue URLs. Money/hub/archive-index pages are never gated.
const INDEX_WINDOW = 90;
const GAMES = ['contexto', 'wordle', 'connections', 'spelling-bee', 'strands', 'letter-boxed', 'pips', 'mini-crossword', 'globle', 'globle-capitals', 'worldle', 'flagle', 'tradle'];
const current = {};
for (const g of GAMES) {
  try {
    current[g] = JSON.parse(readFileSync(new URL(`./src/data/${g}/_today.json`, import.meta.url), 'utf8')).current;
  } catch {
    /* game not present yet — leave undefined so its pages are kept */
  }
}

/** @param {string} url */
function keepInSitemap(url) {
  const m = new URL(url).pathname.match(/^\/([a-z-]+)\/(\d+)\/?$/);
  if (!m) return true; // not a per-puzzle page (money / hub / archive index / legal)
  const g = m[1];
  const n = Number(m[2]);
  if (current[g] === undefined) return true;
  return current[g] - n <= INDEX_WINDOW; // keep only the recent window
}

export default defineConfig({
  site: 'https://hintoday.com',
  integrations: [sitemap({ filter: keepInSitemap })],
  trailingSlash: 'always',
});
