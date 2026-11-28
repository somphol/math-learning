# math-learning

A curated map of **which video actually teaches a given maths idea best**, and — the part
that matters more — **what every video on that topic leaves out**.

Not a link dump. Every entry has to earn its place with three things:

1. **What it does** — the approach, in one line, not a description copied from the creator.
2. **Why it is here** — what it does better than its neighbours.
3. **What it misses** — the gap. This is the only column that is ours, and it is the reason
   the repo exists: it is how we decide what to make next.

## Why this exists

Two jobs, one file:

- **For a learner:** stop guessing which of forty videos on the unit circle is worth 20 minutes.
- **For us:** a competitor map we can query, so a new episode is chosen against evidence rather
  than against a hunch. The market scan of 2026-11-27 is the first seed of this.

## Structure

```
topics.json        the data: one record per topic, with candidates and gaps
README.md          this file
SOURCES.md         where numbers came from, and how stale they are
```

No build step. `topics.json` is the single source of truth; anything else is generated or
prose.

## The schema

Each topic:

| field | meaning |
|---|---|
| `id` | stable slug, matches a concept not a video |
| `topic` | human name |
| `prereqs` | what a viewer must already know |
| `candidates[]` | videos, each with `url`, `channel`, `title`, `views`, `views_on`, `mins`, `approach`, `why`, `misses` |
| `gap` | the one thing no candidate does, in a sentence |
| `our_angle` | how we would make it, if we ever do |

`views_on` is mandatory for any `views` value. View counts drift and an undated number is a lie
within a month.

## Rules

- **Link, never copy.** No scraped descriptions, no re-hosted thumbnails, no transcripts. The
  URL and a one-line judgement are all we store.
- **Cap the candidates.** Three to six per topic. A seventh entry means the topic needs
  splitting, not extending.
- **Honest emptiness.** `views: null` is allowed and preferred over a guess. Every number in
  this repo must be traceable to a dated observation in `SOURCES.md`.
- **The gap is the product.** If two topics have the same `gap` sentence, one of them is wrong.
