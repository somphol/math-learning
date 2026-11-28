# math-learning

A curated map of **which video actually teaches a given maths idea best**, and — the part
that matters more — **what every video on that topic leaves out**.

Not a link dump. Every entry has to earn its place with three things:

1. **What it does** — the approach, in one line, not a description copied from the creator.
2. **Why it is here** — what it does better than its neighbours.
3. **What it misses** — the gap. This is the only column that is ours, and it is the reason
   the repo exists: it is how we decide what to make next.

The live portal is the root site. The previous editorial design is kept unchanged at
[`v2/`](v2/) so the two can be compared.

## Structure

```
topics.json        the data: 13 topics, 48 candidates, 9 domains, with gaps
index.html         v3 shell: header, hero, filters, results, watchlist dialog
style.css          v3 design system, light/dark, responsive
script.js          v3 rendering, search/filter/sort, watchlist, hash links
ARCHITECTURE.md    how v3 works and which rules are fixed
state.json         build telemetry (duration, model, tool, tokens if reported)
v2/                the earlier editorial version; untouched, served at /v2/
scripts/validate.mjs   zero-dependency data validator
SOURCES.md         where numbers came from, and how stale they are
```

No build step. `topics.json` is the single source of truth; adding a topic is a data edit.
`views_on` is mandatory for any `views` value: an undated count is a lie within a month.

## Run

```sh
python3 -m http.server 8765     # then open http://localhost:8765/
node scripts/validate.mjs       # checks topics.json against the rules below
```

Never open `index.html` via `file://`: the `fetch` of `topics.json` is blocked there and the
page deliberately falls back to a labelled sample dataset.

## The site (v3)

- Search across topic, domain, channel, title, approach, why and misses; domain chips and
  Curated/A–Z sorting combine with it. Counts update live.
- Every topic shows a start-here pick, its gap, our angle, and each candidate's channel,
  length, dated views, why and what it leaves out.
- Deep links: `#<topic-id>` scrolls to and flashes the topic, clearing the sticky header by
  measuring it at runtime.
- Watchlist: per-video Save, stored in `localStorage['mfg-watch']`, listed in a dialog.
- Light/dark: follows the OS until the toggle is used; the choice is stored in
  `localStorage['mfg-theme']`.
- If `topics.json` cannot be loaded, a labelled one-topic sample renders instead.

Honesty rules, enforced in the DOM: `views: null` renders **not measured** (never 0, never
blank); any shown count carries its observation date; `url: null` renders no anchor and says
"No link recorded".

## The schema

Each topic:

| field | meaning |
|---|---|
| `id` | stable slug, matches a concept not a video; also the URL hash |
| `domain` | the filter category, e.g. Foundations, Linear Algebra |
| `topic` | human name |
| `prereqs` | what a viewer must already know |
| `level` | rough audience, e.g. school → early undergrad |
| `start` | the candidate to watch first, as "Channel — Title" |
| `candidates[]` | videos, each with `url`, `channel`, `title`, `views`, `views_on`, `mins`, `approach`, `why`, `misses` |
| `gap` | the one thing no candidate does, in a sentence |
| `our_angle` | how we would make it, if we ever do |

## Rules

- **Link, never copy.** No scraped descriptions, no re-hosted thumbnails, no transcripts. The
  URL and a one-line judgement are all we store.
- **Cap the candidates.** Three to six per topic. A seventh entry means the topic needs
  splitting, not extending.
- **Honest emptiness.** `views: null` is allowed and preferred over a guess. Every number in
  this repo must be traceable to a dated observation in `SOURCES.md`.
- **The gap is the product.** If two topics have the same `gap` sentence, one of them is wrong.
- **Do not edit `topics.json` to fit the UI.** If a record looks wrong, report it.
