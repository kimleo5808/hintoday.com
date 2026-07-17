# HintToday

Daily puzzle **answers & hints** aggregator. Static site, updated automatically every day,
monetised with display ads. First game: **Contexto**; built to scale to more games.

- **Stack:** [Astro](https://astro.build) (static) · GitHub Actions (daily data) · Cloudflare Pages (hosting)
- **Cost:** $0 marginal — no paid APIs, no API keys. Data comes from the free Contexto API and a
  free dictionary API.

> Planning docs live in [`docs/`](./docs) and [`REQUIREMENTS.md`](./REQUIREMENTS.md). Read those for
> the *why*; this README is the *how*.

---

## Local development

Requires **Node ≥ 20** and Git.

```bash
npm install       # one-time
npm run dev       # dev server at http://localhost:4321
npm run build     # production build -> dist/
npm run preview   # serve the built dist/ locally
```

Key pages to open in dev:

- `/` — homepage hub
- `/contexto-answer-today` — the daily main page (hints + answer)
- `/contexto-yesterday`, `/contexto/archive`, `/contexto/1398`, `/contexto/`

(Ad slots show a placeholder box in dev; they're hidden in production until real ads are added.)

---

## Project structure

```
src/
  data/contexto/          one JSON file per puzzle + _today.json pointer
  lib/contexto.ts         data loading + date formatting helpers
  layouts/BaseLayout.astro site-wide <head>, nav, footer, styles
  components/
    HintLadder.astro      progressive hints + gated answer (native <details>)
    AdSlot.astro          ad placeholder (real AdSense goes here post-approval)
  pages/
    index.astro                 /            homepage hub (multi-game ready)
    contexto-answer-today.astro /contexto-answer-today  ⭐ daily main page
    contexto-yesterday.astro    /contexto-yesterday
    contexto/[n].astro          /contexto/{N}   per-puzzle archive (dynamic)
    contexto/archive.astro      /contexto/archive
    contexto/index.astro        /contexto/      game hub / how-to-play / FAQ
    about|privacy|contact.astro compliance pages
scripts/fetch-daily.mjs   daily data generator (Node, no deps)
.github/workflows/daily-update.yml  cron that runs the script and commits
public/                   robots.txt, favicon
```

---

## How the data works

Each puzzle is one JSON file, e.g. `src/data/contexto/1398.json`:

```jsonc
{
  "game": "contexto",
  "puzzleNumber": 1398,
  "date": "2026-07-17",
  "answer": "icon",
  "lemma": "icon",
  "hints": { "partOfSpeech": "noun", "theme": "...", "letters": 4, "firstLetter": "I", "nudge": "..." },
  "stats": { "letters": 4, "partOfSpeech": "noun" },
  "relatedWords": ["symbol", "logo", "image", "emblem"],
  "updatedAt": "2026-07-17T04:05:00Z"
}
```

- **`_today.json`** (`{ "current": 1398 }`) marks which puzzle is "today". The whole site reads from
  this pointer — pages don't hardcode a number.
- **Answer & hints are rendered into the HTML** (only visually collapsed via `<details>`), so search
  engines can read them. Never switch to client-side fetching of the answer.
- **Future puzzles stay hidden.** The script pre-fetches a few days ahead as a buffer, but
  `lib/contexto.ts` only exposes puzzles up to `_today` — future files exist on disk but aren't
  rendered, linked, or added to the sitemap until their date.
- **Seed files** (hand-written high-quality hints) are never overwritten by the generator.

Anchor for the date↔number mapping: **#1397 = 2026-07-16** (verified). See
[`docs/data-source-contexto.md`](./docs/data-source-contexto.md).

---

## Daily automation

`scripts/fetch-daily.mjs` (run by the GitHub Action every day at **04:00 UTC**):

1. Computes today's puzzle number from the anchor.
2. Fetches the answer from `api.contexto.me/machado/en/giveup/{N}`.
3. Builds hints: rule-based (`letters`, `firstLetter`) + free dictionary API (`partOfSpeech`,
   `theme`, `nudge`, `relatedWords`), with **anti-spoiler masking** (the answer / its variants are
   replaced with `___`; if a definition can't be de-spoiled it degrades to length + first letter).
4. Writes `{N}.json` and updates `_today.json`.

```bash
node scripts/fetch-daily.mjs            # today only
node scripts/fetch-daily.mjs --days 3   # today + 2 days of buffer (what the Action runs)
node scripts/fetch-daily.mjs --force    # regenerate even if a file exists (overwrites seeds!)
```

Exit code `1` only when **today's** answer can't be fetched — that fires GitHub's built-in
failed-workflow email. Dictionary failures are non-fatal (hints degrade, job still succeeds).

The Action commits the changed data and pushes; **Cloudflare Pages redeploys automatically** on push.

---

## Deployment (Cloudflare Pages)

Connect this repo in Cloudflare → Workers & Pages → Pages → Connect to Git, then:

| Setting | Value |
|---|---|
| Framework preset | Astro |
| Build command | `npm run build` |
| Output directory | `dist` |

Add `hintoday.com` (and `www`) as custom domains. Full step-by-step (DNS, SSL, 301 for
`hinttoday.com`, Search Console, AdSense) is in [`docs/launch-checklist.md`](./docs/launch-checklist.md).

---

## Before going live — fill these placeholders

- `src/pages/contact.astro` → real contact email (currently `contact@hintoday.com`)
- `src/pages/privacy.astro` → confirm "Last updated" date
- AdSense: after approval, add the verification snippet to `BaseLayout.astro` `<head>` and put real
  ad units in `AdSlot.astro`; add `ads.txt` to `public/`
- Analytics: paste the Cloudflare Web Analytics snippet into `BaseLayout.astro`

---

## Adding a new game (later)

The architecture is multi-game: the homepage is a hub, each game lives under its own paths. To add a
game, replicate the `data/<game>/` + pages pattern and add a card on the homepage. Validate the
game's keyword demand first (see the keyword-research notes in the planning docs).
