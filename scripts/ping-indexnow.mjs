#!/usr/bin/env node
// Notify Bing / IndexNow whenever daily puzzle pages refresh.
// IndexNow keys are intentionally public (verified at https://hintoday.com/<key>.txt).
//
// Usage:
//   node scripts/ping-indexnow.mjs                 # ping all daily money, yesterday & today archive URLs
//   node scripts/ping-indexnow.mjs --all           # also include hubs, blog index & blog posts
//   node scripts/ping-indexnow.mjs --strict        # exit 1 if IndexNow returns non-2xx
//   node scripts/ping-indexnow.mjs https://...     # ping explicit URL(s) instead

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HOST = 'hintoday.com';
const SITE = `https://${HOST}`;
const KEY = 'f15f384935a9096d68d8c055dd0d35da';
const KEY_LOCATION = `${SITE}/${KEY}.txt`;
const ENDPOINT = 'https://api.indexnow.org/indexnow';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_ROOT = path.resolve(__dirname, '../src/data');

const DAILY_PATHS = [
  '/',
  '/contexto-answer-today/',
  '/wordle-answer-today/',
  '/connections-answer-today/',
  '/spelling-bee-answers-today/',
  '/strands-answers-today/',
  '/letter-boxed-answers/',
  '/nyt-mini-crossword-answers/',
  '/globle-answer-today/',
  '/globle-capitals-answer-today/',
  '/worldle-answer-today/',
  '/flagle-answer-today/',
  '/nyt-pips-hints/',
  '/tradle-answer-today/',
  '/contexto-yesterday/',
  '/wordle-yesterday/',
  '/connections-yesterday/',
  '/spelling-bee-yesterday/',
  '/strands-yesterday/',
  '/letter-boxed-yesterday/',
  '/nyt-mini-crossword-yesterday/',
  '/nyt-pips-yesterday/',
  '/globle-yesterday/',
  '/globle-capitals-yesterday/',
  '/worldle-yesterday/',
  '/flagle-yesterday/',
  '/tradle-yesterday/',
  '/contexto/archive/',
  '/wordle/archive/',
  '/connections/archive/',
  '/spelling-bee/archive/',
  '/strands/archive/',
  '/letter-boxed/archive/',
  '/pips/archive/',
  '/globle/archive/',
  '/worldle/archive/',
  '/flagle/archive/',
  '/tradle/archive/',
];

const ARCHIVE_GAMES = ['contexto', 'wordle', 'connections', 'globle', 'worldle', 'flagle', 'tradle'];

const EXTRA_PATHS = [
  '/contexto/',
  '/wordle/',
  '/connections/',
  '/globle/',
  '/worldle/',
  '/flagle/',
  '/tradle/',
  '/blog/',
  '/about/',
];

const args = process.argv.slice(2);
const strict = args.includes('--strict');
const includeAll = args.includes('--all');
const explicitUrls = args.filter((a) => a.startsWith('http://') || a.startsWith('https://'));

async function buildUrlList() {
  if (explicitUrls.length > 0) return [...new Set(explicitUrls)];

  const urls = DAILY_PATHS.map((p) => `${SITE}${p}`);

  // Also include today's per-puzzle archive URL for each game that has /[n]/ pages.
  for (const g of ARCHIVE_GAMES) {
    try {
      const raw = await readFile(path.join(DATA_ROOT, g, '_today.json'), 'utf8');
      const { current } = JSON.parse(raw);
      if (typeof current === 'number') urls.push(`${SITE}/${g}/${current}/`);
    } catch {
      /* ignore missing pointer */
    }
  }

  if (includeAll) {
    for (const p of EXTRA_PATHS) urls.push(`${SITE}${p}`);
  }

  return [...new Set(urls)];
}

async function main() {
  const urlList = await buildUrlList();
  console.log(`IndexNow: submitting ${urlList.length} URL(s) for ${HOST}…`);

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: HOST,
      key: KEY,
      keyLocation: KEY_LOCATION,
      urlList,
    }),
    signal: AbortSignal.timeout(15_000),
  });

  const body = (await res.text()).trim();
  if (res.ok) {
    console.log(`IndexNow: accepted (HTTP ${res.status})${body ? ` — ${body}` : ''}`);
    return;
  }

  const msg = `IndexNow: HTTP ${res.status}${body ? ` — ${body}` : ''}`;
  if (strict) throw new Error(msg);
  console.warn(`WARN: ${msg} (non-fatal)`);
}

main().catch((err) => {
  if (strict) {
    console.error(`FATAL: ${err.message}`);
    process.exit(1);
  }
  console.warn(`WARN: IndexNow ping failed (non-fatal): ${err.message}`);
});
