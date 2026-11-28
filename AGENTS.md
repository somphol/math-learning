# AGENTS.md

## What it is

The root site of `math-learning`: a static, zero-build directory of hand-picked maths videos.
A student picks a topic, sees the start-here video, why each candidate earns its place, and the
gap it leaves open. A per-video watchlist lives in `localStorage`. The site does not host or
embed video and has no accounts or server. `v2/` is the previous editorial design, kept intact
for comparison; do not edit it.

Live (after merge): https://somphol.github.io/math-learning/ · comparison: https://somphol.github.io/math-learning/v2/

## Commands

```sh
python3 -m http.server 8765     # serve the repo root; open http://localhost:8765/
node scripts/validate.mjs       # validate topics.json; exit 1 on errors
```

No install and no build. `index.html` under `file://` cannot fetch the JSON, so it shows its
labelled sample fallback — that is expected, not a bug. `v2/` fetches `../topics.json` and still
works at `/v2/`.

## Architecture

- `index.html` — shell: sticky header (search, sort, watchlist, theme), hero with live stats,
  domain chips, contents rail, results, footer, watchlist dialog.
- `style.css` — all styling and tokens; system fonts only; light/dark via `prefers-color-scheme`
  and `[data-theme]`.
- `script.js` — ES module in this order: formatting → watchlist storage → filtering → rendering →
  deep links → scrollspy → events → boot. `ARCHITECTURE.md` has the full data flow.
- `topics.json` — the only data source; validated by `scripts/validate.mjs`.
- `state.json` — build telemetry, not site state. `null` tokens means the runtime did not report.

State: `{ q, domain, sort }` in memory; `watch` is a `Set` of candidate keys; persisted keys are
`mfg-watch` (array) and `mfg-theme` (`light`/`dark`). Candidate key = URL, or
`<topicId>::<channel>::<title>` when `url` is null.

## Decisions and constraints

- **Honesty is the product.** `views: null` renders "not measured", never 0 and never blank; a
  real count always shows `counted <date>`; `url: null` renders no anchor and says
  "No link recorded". Do not collapse, hide, shorten or round these labels.
- **No CDN, no external fonts, no framework.** The v3 brief allowed Tailwind via CDN; hand-written
  CSS was chosen instead for zero runtime dependency, no flash of unstyled content, and a page
  well under 100 KB. Keep it that way.
- **Header offset is measured, not fixed.** `--header-h` comes from the real header on render,
  resize and before jumps; hash jumps clear it by 20 px. Domain chips change header height, so a
  fixed value would drift.
- **Hash links are a contract.** `#<topic-id>` scrolls, flashes, and must land below the header.
- **The fallback is labelled sample data**, not a silent substitute. It uses only real dated
  values.
- **Do not edit `topics.json` to make the UI easier.** Add topics as data; report bad records.
- `v2/` and `topics.json` are outside v3's edit scope unless the owner says otherwise.

## Known issues

- No committed automated test suite. Verification was run with a temporary puppeteer-core script
  at 390×844, 320×640 and 1440×900, with `topics.json` blocked for the fallback, a hash deep
  link, and a watchlist reload; screenshots were not committed.
- Thumbnails come from `i.ytimg.com`; offline they fail and are removed, leaving the placeholder.
- Search is a substring match over rendered text; no stemming or scoring.
- The watchlist is per-browser; there is no export/import.
- Topic footer shows counts only; "our angle" sits under the gap as a short note.

## Continuity

- Development branch: `v3` (do not merge; the owner reviews, then Pages redeploys from `master`).
- `master` still carries the older root site and `v2/`; merging `v3` replaces the root only.
- `ARCHITECTURE.md` is the code map; `README.md` is the data contract; `SOURCES.md` dates every
  count; `state.json` records this build.
