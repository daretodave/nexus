# 104 — Shape a spec into chunks on the board

> Press Chunk it, answer two or three questions, and watch the
> spec split into cards you can move before anything is written.

## Why

Chunk it on the Plan starts a whole session on `/next chunk NN`,
and the owner reads a transcript to learn how their spec was
cut. The in-page version was designed: `POST /api/plan/chunk`
has been listed under `MISSING` in `data/hooks.js` since the
design landed.

## Design

- The endpoint runs one bounded turn on the owner's login: the
  spec in; questions, or proposed chunks, out.
- Proposed chunks appear as cards with size, acceptance IDs and
  what they need. The owner splits, merges, reorders, renames
  and moves an ID between cards.
- Arithmetic is live and local, by `plan-check`'s own rules: an
  ID nobody closes glows, a loop in the needs is refused as it
  is drawn.
- Nothing touches the plan until Keep. Keep lands one pending
  file, the way a reorder does.
- The same cards open on a spec that already has chunks, for
  re-cutting what is left.
- **Smallest slice worth shipping:** propose and Keep, without
  editing the cards.
- **What it will not do.** Does not write or change the spec's
  Why or Design. Does not start a build.

## Acceptance

- **A1** An unchunked spec yields cards that together close
  every acceptance ID.
- **A2** Splitting a card divides its IDs, and the board refuses
  Keep while an ID is unclaimed.
- **A3** Keep lands one pending file that `plan-check` accepts,
  in both modes.
- **A4** Leaving the page without Keep writes nothing.
- **A5** `POST /api/plan/chunk` is gone from `MISSING`.

## Open questions

- Whether an L card should always be offered as a split first.

## Chunks
Measure: 5 open · 0 closed · next A6

Not chunked yet.
