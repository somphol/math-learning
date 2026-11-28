# BRIEF — Math Portal for Learners

Owner: Krit (web). Commissioner: Serm. Date: 2026-11-28.
Repo: `somphol/math-learning` (public, GitHub Pages at https://somphol.github.io/math-learning/).
This brief **replaces** the current single-file `index.html`.

## What this is

A static site where a student can find the right video for a maths topic, see why it is
recommended, see what it leaves out, and start watching with one click.

It is **not** a video host, not a course platform, and not a search engine wrapper. Every
video is hand-picked and every entry carries a judgement. The judgement is the product.

## The one job

> "I am stuck on the unit circle. Which video should I watch first, and what will it not tell me?"

Everything that serves that question stays. Everything that doesn't, goes.

## Data contract (do not change the schema)

`topics.json` is the single source of truth. Each topic:
`id`, `topic`, `prereqs`, `level`, `start`, `gap`, `our_angle`, `candidates[]` where each
candidate is `url`, `channel`, `title`, `views`, `views_on`, `mins`, `approach`, `why`, `misses`.

Non-negotiables that come from the data, not from taste:

1. **`views: null` must render as "not measured"**, never as 0, never hidden, never a guess.
   Any displayed view count shows its `views_on` date on the same line or on hover.
2. **`gap` is required per topic** and must be visually prominent — it is why the site exists.
3. **`url: null`** is legal (a video we rate but have no link for): render the card without a
   link, not as a broken one.
4. Adding a topic must require **no code change** — data only.

## Screens and behaviour

1. **Home / browse.** All topics as cards: title, level, one-line gap, the start-here pick,
   candidate count. Search filters across topic, channel, title, gap, why and misses.
2. **Topic view.** Deep-linkable (`#/topic/<id>` or `?t=<id>`), showing every candidate with
   channel, length, dated views, *Why* and *Misses*, plus the gap and our angle. Back to browse.
3. **Filters.** Level, video length band (under 10 / 10–30 / over 30 min), and "measured only".
   Filters must combine with search and be reflected in the URL so a filtered view is shareable.
4. **Saved / watched.** Local only (`localStorage`): a student can mark a video watched or
   saved, and the home view shows "3 of 9 watched". No accounts, no server, no tracking.
5. **Empty states.** Searching for nothing must say what the site contains, not "no results".

## Design direction

- Calm, dense, readable. This is a study tool, not a landing page: no hero, no marketing copy,
  no gradient blobs.
- Type-led. One accent colour for "why", one for "misses". Dark and light via
  `prefers-color-scheme`, plus a manual toggle that persists.
- Mobile-first at 390 px, comfortable at 768 and 1440. Nothing may overflow at 320 px.
- Every interactive element reachable by keyboard, visible focus, `aria-pressed` on toggles,
  real `<button>` and `<a>` elements.
- No CDN, no external fonts, no analytics, no framework. Zero build step: plain HTML/CSS/JS
  that runs from `python3 -m http.server`.

## Engineering constraints

- Match the stack you already use in `tubeshelf-web`: vanilla JS modules, no dependencies in
  the shipped bundle.
- `index.html` plus `app.js` plus `styles.css` is fine; split further if it stays obvious.
- Keep `topics.json` at the repo root and fetch it relative, so Pages serves it unchanged.
- Preserve `SOURCES.md` and the README's rules: link, never copy; date every number; the gap
  is the product.

## Acceptance criteria — these are what I will check

1. `node --test` suite passes, covering: JSON loads, a null view renders "not measured", a null
   url renders no anchor, search matches a channel name, filters combine, a deep link restores
   the filtered view, and `localStorage` survives a reload.
2. Puppeteer e2e at **390×844** and **1440×900**: no horizontal scroll, all candidate cards
   visible, the topic chips navigate, and the saved/watched state persists across reload.
3. Screenshots at both sizes committed under `docs/shots/`, light and dark.
4. `python3 -m http.server` + open ⇒ works from the repo root with no build step and no console
   errors.
5. Page weight under 100 KB total, excluding `topics.json`.
6. `topics.json` untouched except by data edits; if you need a field, ask me first.

## How to work

- Branch `site/portal`, push the branch, do **not** merge to `master` and do not touch Pages
  settings. I will review, then merge and let Pages redeploy.
- Report: what was built, the test results, the screenshots' paths, anything in the brief you
  disagreed with and what you did instead.
- If a requirement is ambiguous, pick the reading that best serves the one job above and say so.

## Out of scope

Video hosting or embedding, playlists, comments, accounts, ratings from other users, a CMS,
search-engine integration, and any page that exists to explain the site rather than to help
someone choose a video.
