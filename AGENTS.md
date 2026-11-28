# AGENTS.md

## What it is

A static learner portal over `topics.json`: a student picks a maths topic, sees which video to
watch first, why each candidate earns its place, and what every video leaves out. The judgement
(`why`, `misses`, `gap`) is the product; the site never hosts, embeds or scrapes video. It is not
a course platform, a CMS or a search wrapper.

Live at https://somphol.github.io/math-learning/ from `master`.

## Commands

```sh
python3 -m http.server 8772      # then open http://localhost:8772/
```

There is no build step, no package install and no test runner. Never open `index.html` via
`file://`: the `fetch` of `topics.json` fails by design, and the page then shows its sample
dataset (which is correct behaviour, but it is not the real map).

## Architecture

- `topics.json` — the only source of topics, levels, domains, candidates, counts and gaps.
  Adding a topic is a data edit; no code change.
- `app.js` — an ES module: fetch, filter/search state, rendering, hash routing, theme and the
  sample fallback. Single file on purpose; split it when it passes ~400 lines.
- `index.html` — the shell: sticky header, filter bar, desktop TOC, mobile `details` TOC, footer.
- `BRIEF.md` — the spec this build answers. `README.md` — the data contract for contributors.
  `SOURCES.md` — where every view count came from, with the date it was read.

Render order: `fetch topics.json` → on failure swap in `SAMPLE` → `render()` → `scrollToHash()`.

## Decisions and constraints

- `views: null` renders **"not measured"**, never 0 and never hidden; any real count shows its
  `views_on` date on the same line. Do not "improve" this by hiding the label.
- `url: null` is legal: the card renders without an anchor and says "no link recorded".
- Thumbnails come from `i.ytimg.com` by video id, never re-hosted. If the image fails it removes
  itself; layout must not depend on it.
- Hash navigation is the contract: `#<topic-id>` scrolls and flashes the card. `html` carries
  `scroll-padding-top: 11rem` because the header is sticky — changing header height means
  changing that value.
- Tailwind is loaded from its CDN with an inline fallback style block. The page must stay usable
  and readable if the CDN is blocked; do not move layout-critical rules into Tailwind only.
- Theme defaults to dark, persists in `localStorage['ml-theme']`, and follows the toggle, not the
  OS, once the user has chosen.

## Known issues

- No automated tests. Verification is manual: load, search, filter pills, hash links, theme
  persistence, and a blocked-`topics.json` run.
- The CDN script is a runtime dependency for the full styling; the inline block is a floor, not a
  substitute.
- `docs/shots/` screenshots from an earlier design were removed when the site was rebuilt; there
  are no current screenshots in the repo.

## Continuity

Deployed by GitHub Pages from `master` at https://somphol.github.io/math-learning/. A push to
`master` triggers the build; poll `/repos/somphol/math-learning/pages/builds/latest` until
`status: built` before claiming a deploy.
