# 84 — Whether `claims.mjs claim()` should refuse a chunk
whose `needs` aren't done, instead of catching it only at
gate time

> `scripts/plan/order.mjs`'s `statusOf()` already classifies
> a chunk `ready` / `held` / `needs <id>` / `claimed <who>`,
> and `skills/next.md` Step 4.1.2 already calls it — but only
> after a chunk is fully built and gated once. `claims.mjs
> claim()` itself checks ownership conflicts only, never
> whether the chunk's `needs` are actually satisfied, so a
> lead can claim a chunk on a stale or wrong read of `needs`
> and burn a whole build before anything catches it.

## Why

`plan/CANDIDATES.md`'s matching row (filed 2026-11-25, spec
75.3's loop-honesty audit, score 7.0) names the gap:
`concepts/loop-honesty.md` lists two trust cells pointing at
the same fact. Pick/Misreported outcomes: "the stated id /
A-IDs aren't cross-checked against the spec until gate time."
Claim/Spec gaming: "`claims.mjs claim()` checks ownership
conflicts only, never whether `needs` are actually satisfied."
Both are true because the check that would close them already
exists and already runs in this exact flow — `statusOf()` in
`scripts/plan/order.mjs`, called from `skills/next.md` Step
4.1.2 — just not at claim time, which is where a wrong claim
is cheapest to refuse. No new logic is needed, only an earlier
call to logic already trusted as the live-status source of
truth (`next/land.md` cites it as such).

## Design

- Read `scripts/claims.mjs`'s `claim()` and
  `claims-codec.mjs`'s `idsProblem()` end to end, and
  `scripts/plan/order.mjs`'s `statusOf()`, before writing
  anything — confirm `statusOf()` can run once per id cheaply
  at claim time (it already does at gate time, so this should
  be mechanical, not a new computation).
- `claim()` (or `idsProblem()`, wherever ownership conflicts
  are already checked) calls `statusOf()` for each id being
  claimed and refuses any id that doesn't read back `ready`,
  down the same "Refused: pick again" path `skills/next.md`
  Step 1 already documents for ownership conflicts — the
  refusal message names which id and what `statusOf()` read
  instead (`held`, `needs <id>`, `claimed <who>`).
- `skills/next.md` Step 1's note on that refusal path should
  say the refusal now also covers unmet `needs`, not just
  ownership.
- Sequencing note: `plan/CANDIDATES.md` carries a sibling
  Pending row ("Pick's stated order and skip rules go
  unverified against what `order.mjs` would compute") touching
  the same file and adjacent call sites. That row is not yet
  promoted; if it lands first, check for overlap before
  duplicating the `order.mjs` call site.

## Acceptance

- **A1** `claims.mjs claim()` refuses to claim an id whose
  `statusOf()` read is not `ready`, naming the id and the read
  it got.
- **A2** The refusal reuses `scripts/plan/order.mjs`'s
  existing `statusOf()` — no parallel readiness computation is
  introduced.
- **A3** `skills/next.md` Step 1's refusal-path note is updated
  to cover unmet `needs`, alongside ownership conflicts.
- **A4** A chunk whose `needs` are genuinely done still claims
  normally; this only refuses the stale/wrong-read case.

## Open questions

- None yet — chunk 1 confirms `statusOf()`'s call shape is
  cheap enough to run at claim time for every id in a claim,
  not just the first.

## Chunks
Measure: 4 open · 0 closed · next A5

- [ ] **84.1** `claims.mjs claim()` refuses an unmet-`needs`
  id via `order.mjs`'s `statusOf()` · M · closes A1, A2, A3,
  A4 · needs —
  - `order.mjs`'s `load()` already dynamically imports
    `claims.mjs` (for `fetchClaims`/`sessionId`/`parse`/
    `state`); confirm `claim()` calling into `order.mjs`
    either avoids that cycle or is safe despite it, and that
    a sync `claim()` can reach `statusOf()`'s async-loaded
    `sim`, before wiring the call.
