# ARCHITECTURE — Maths Field Guide (v3)

A static, zero-build site over `topics.json`. This file is the map for the next agent: what
exists, how state flows, and which rules must not be broken.

## Files

| file | role |
|---|---|
| `index.html` | shell only: header, hero, filters, contents rail, results, footer, watchlist dialog. No inline data or logic beyond a theme boot script. |
| `style.css` | the whole visual system: tokens, light/dark, layout, components, drawer, focus states. No CDN, no external fonts. |
| `script.js` | ES module: fetch, filtering/sorting, rendering, watchlist, theme, deep links, header measurement, fallback. |
| `topics.json` | the only data source. 13 topics, 48 candidates, 9 domains. Hand-validated; not generated. |
| `scripts/validate.mjs` | zero-dependency data validator (`node scripts/validate.mjs`). |
| `v2/` | the previous editorial implementation, preserved at `/v2/` for comparison. Do not edit it. |
| `README.md` | project purpose and data contract. |
| `SOURCES.md` | where each view count came from and when it was read. |
| `state.json` | build telemetry: duration, model, tool, token counts (null when unreported). |

## Data flow

1. Inline boot script applies `localStorage['mfg-theme']` before first paint.
2. `load()` fetches `./topics.json` with `cache: "no-store"`.
3. On success the array is checked for `id`, `topic`, `candidates`; on any failure the built-in
   `SAMPLE` (one real, dated topic) is used and `#notice` explains why.
4. `render()` filters by `state.q` + `state.domain`, sorts (`curated` or `az`), then rebuilds:
   topic cards, contents rail, domain chips, result count, empty state, watch buttons.
5. After render: thumbnail `error` handlers are attached (a failed image removes itself, leaving
   the styled placeholder), `paintWatch()` syncs button states, and the scrollspy re-observes.

State lives in one object: `{ q, domain, sort }`; `watch` is a `Set`; both the theme and the
watchlist persist in `localStorage`. Nothing is sent anywhere.

## Candidate identity

`candidateKey(topic, candidate)` = `candidate.url` when present, else
`<topicId>::<channel>::<title>`. This is what the watchlist stores, so a video with `url: null`
can still be saved. Adding a topic or URL never needs a code change.

## Honesty rules (non-negotiable)

- `views: null` → the literal words **not measured**, with no date and never `0`.
- A shown count always carries `counted <date>` derived from `views_on` on the same line.
- `url: null` → no anchor at all; the card says "No link recorded".
- The sample fallback is labelled as sample data and uses real dated values only.

## Deep links and the sticky header

Each topic is an `<article id="<topic-id>">`. Hash changes scroll with `scrollIntoView`, flash
the card, and set `--header-h` from the live header height; `html { scroll-padding-top:
calc(var(--header-h) + 20px) }` and `.topic { scroll-margin-top: ... }` keep the target clear.
The header is measured after render, on resize (debounced, then re-anchored), and by a
`ResizeObserver`. Do not replace this with a fixed offset: the domain chips change the header
height.

## Accessibility

- Real `<button>` and `<a>` elements; chips use `aria-pressed`; result count is `role="status"`.
- Skip link, visible `:focus-visible` outlines, 34–42 px hit targets.
- Drawer is `role="dialog" aria-modal`, opens with focus on Close, closes on Escape, scrim, or
  Close, and returns focus to the trigger.
- `/` focuses search; Escape clears it (or closes the drawer first).

## Performance

No framework, no CDN, no external fonts, no build. Thumbnails are the only network request
beyond the two files, loaded lazily from `i.ytimg.com`; they are hidden below 560 px. The shipped
HTML/CSS/JS is well under 100 KB excluding `topics.json`.

## Extending

- **Add a topic:** edit `topics.json`, run `node scripts/validate.mjs`, reload. No code change.
- **Add a domain:** set `domain` on the topic; chips and counts derive from data.
- **Change sort options:** extend the `<select>` and `visibleTopics()`; keep "curated" first.
- **Change storage:** keep keys prefixed `mfg-`; migrate, don't silently reset.
