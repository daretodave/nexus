# 103 — Before and after, on every change you can see

> Every chunk that touches a screen lands with a picture of it
> before and after.

## Why

The archive says "The plan board's grip reorders a spec's
chunks". It cannot show it. A UI fix is reported in words, and
on 2026-12-23 the words "0 findings" sat over screens that were
visibly broken.

The walk already opens every demo screen in Chrome at two sizes
and saves a PNG of each. It throws the comparison away.

## Design

- When a chunk's diff touches a UI path, the builder walks the
  affected screens on the base and on the branch, and keeps the
  pairs that differ.
- Pairs show in the cockpit and the change feed with a slider,
  and in the pull request in contributor mode.
- Images live on an orphan branch, as the claims board does, so
  main's history does not grow.
- The digest and the away page use the same pictures.
- An adopter with a site gets it through `ui-walk.mjs` and the
  `UI routes` line it already has.
- **Smallest slice worth shipping:** pairs for the GUI's own
  screens, shown on the closed chunk.
- **What it will not do.** Never blocks a landing on a pixel
  difference. Never photographs a real vault or a real
  transcript; demo data only for the GUI.

## Acceptance

- **A1** A CSS change to one screen yields one pair, for that
  screen.
- **A2** A chunk that changes no pixel says so and stores
  nothing.
- **A3** A contributor's pull request shows the pairs in its
  description.
- **A4** main gains no image file from this.
- **A5** An adopter with `UI routes` set gets pairs for those
  routes.

## Open questions

- How long to keep pairs before the branch is trimmed.

## Chunks
Measure: 5 open · 0 closed · next A6

Not chunked yet.
