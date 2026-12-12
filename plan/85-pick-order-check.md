# 85 — Whether `/next`'s stated pick is checked
against what `order.mjs` would compute, instead of
trusted on its own say

> `scripts/plan/order.mjs`'s `simulate()`/`render()` already
> plays the Asap → priority → table walk forward, skipping
> Held/`plan only`/claimed chunks, to produce a next-up list —
> `skills/next.md` Step 1 already shells out to it, but only
> for the `needs secret` case, never to check the pick itself.
> A lead's stated "the next chunk is the first listed whose
> `needs` are all done," and `/next peek`'s "why it beat the
> rest," both read as prose nothing checks against the order
> `order.mjs` would actually print.

## Why

`plan/CANDIDATES.md`'s matching row (filed 2026-11-25, spec
75.3's loop-honesty audit, score 6.0) names the gap:
`concepts/loop-honesty.md`'s Pick row names two trust cells of
the same shape. Self-approval: the lead picks "the first
listed whose `needs` are all done," in Asap → priority → table
order, and nothing outside confirms the order was actually
followed. Spec gaming: the lead applies its own skip rules
(Held lane, `plan only`, claimed-by-another) to itself —
"nothing catches a lead that quietly favors the easy chunk."
Both read as hard to mechanize only because nothing calls the
mechanism that already computes the answer:
`scripts/plan/order.mjs`'s `simulate()`/`render()`. The check
this needs already exists in the repo and already runs in
this exact step for an unrelated reason; wiring it to the pick
closes two trust cells at once for the cost of one script
call.

## Design

- Read `scripts/plan/order.mjs`'s `simulate()`/`render()` and
  `skills/next.md` Step 1 end to end before writing anything —
  confirm the existing next-up computation can run a second
  time, cheaply, purely to check a pick rather than produce
  one.
- Add a `check` mode to `order.mjs` (or a flag on `render`)
  that recomputes the next-up list and, given a candidate id,
  exits non-zero when that id isn't first on it, naming what
  was first instead.
- `skills/next.md` Step 1 runs this check right before
  `claims.mjs claim()` whenever the pick came from free text
  (not an explicit argument) — an explicit argument is already
  its own override per Step 1's own ordering rule, so it skips
  the check.
- Sequencing note: `plan/84-claim-needs-check.md` touches the
  same file (`scripts/plan/order.mjs`) and adjacent call sites
  in `skills/next.md` Step 1. Check for overlap before
  duplicating the call site if both are in flight together.

## Acceptance

- **A1** `order.mjs` gains a mode that recomputes the next-up
  list and reports whether a given id is first on it, naming
  the id that actually is when it isn't.
- **A2** `skills/next.md` Step 1 runs this check before
  `claims.mjs claim()` whenever the pick came from free text,
  and documents the refusal path when the check fails.
- **A3** An explicit chunk-id argument to `/next` still skips
  the check, per Step 1's existing override rule.
- **A4** No parallel readiness/order computation is
  introduced — the check calls `order.mjs`'s existing
  `simulate()`/`render()`, it doesn't reimplement it.

## Open questions

- None yet — chunk 1 confirms the check's call shape and
  where exactly in Step 1 it belongs relative to
  `claims.mjs claim()`.

## Chunks
Measure: 4 open · 0 closed · next A5

- [ ] **85.1** Add `order.mjs`'s pick-check mode, wire it into
  `/next` Step 1 · M · closes A1, A2, A3, A4 · needs —
  - Read `scripts/plan/order.mjs`'s `simulate()`/`render()`/
    `statusOf()` and `skills/next.md` Step 1 end to end before
    writing anything: confirm the existing next-up computation
    can run a second time, cheaply, purely to check a pick
    rather than produce one (A4 — no parallel computation).
  - Add a `check <id>` mode to `order.mjs` (mirrors the
    existing `status <id>` subcommand's shape): it calls
    `simulate()`, reports whether `<id>` is first on the
    resulting `next` list, and exits non-zero naming the id
    that actually is first when it isn't (A1).
  - Wire it into `skills/next.md` Step 1, run right before
    `claims.mjs claim()`, whenever the pick is not an explicit
    chunk-id argument (`/next`, `/next top`, free text, and the
    Asap/priority/table walk all go through the check; `/next
    07.3` already names its own override and skips it — A3).
    Document the refusal path in Step 1's text: a failed check
    names the id `order.mjs` computed as first, and the lead
    either re-picks that one or records why not, before
    claiming anything (A2).
  - Plan + script only: no `packages/cli` surface changes.
