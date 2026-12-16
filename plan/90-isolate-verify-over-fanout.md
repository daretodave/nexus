# 90 — Per-task isolation and a verify step, not agent count, already drive the kit's delegated-build sizing

> Field guidance, from a benchmark of asynchronous coding-agent
> setups, found gains come from giving each agent its own
> isolated workspace plus a verification step, not from running
> more agents side by side. Confirm the kit's own delegated-build
> guidance already follows that shape, name the lever explicitly
> where a reader decides how to scale a build, and close or file
> any real gap found.

## Why

`plan/CANDIDATES.md`'s matching row (filed 2026-11-30, signal
field) cites a benchmark finding that isolation plus
verification, not concurrent agent count, is the lever that
improves coding-agent throughput. The kit already ships that
shape at every point it fans a build out to more than one agent,
but never says so in one place:

- `skills/next/build.md` §1: every build runs in its own
  worktree cut from the base, never the primary checkout.
- `skills/next/build.md` §3: an L chunk's Workflow is one agent
  per phase (build, verify, fix) in sequence, never several
  builders racing the same chunk; `batch` fans out only across
  chunks whose paths are disjoint, one Workflow per chunk, each
  in its own worktree, landing serial, one chunk at a time.
- `skills/messy.md`:55 fans a big dump out to "one background
  agent per theme" — isolation by independent theme, not raw
  count.
- `skills/next.md` Step 3 / `agents.md` rule 3: every slice is
  gated before it lands — the verify step the guidance asks for.

No doc states these are the deliberate answer to "more agents
vs. isolation plus verify" — a reader sizing a delegated build
sees each isolated mechanism on its own page but never the
shared principle tying them together.

## Design

- Confirm each citation above against the current code (dated),
  not the candidate's paraphrase.
- Add one line, where a reader first decides how to scale a
  build (`skills/next/build.md` §3, next to the Workflow/batch
  table), naming the shared principle explicitly — disjoint,
  isolated units of work plus a verify step, never raw
  concurrent agent count — and citing this spec.
- `skills/messy.md`'s "one agent per theme" line gets a short
  cross-pointer to the same principle, so the two sites read as
  one deliberate rule instead of two coincidentally similar
  ones.
- No new mechanism: this spec is a naming pass over what already
  ships, not new isolation or verify machinery. If any fan-out
  point is found that does add agents without a disjoint unit or
  a verify step, name the smallest fix that closes the gap
  instead.

## Acceptance

- **A1** `skills/next/build.md` §3 states explicitly, citing
  this spec, that the kit's delegated-build fan-out is always
  sized by disjoint, isolated units of work (one worktree, one
  builder; `batch`'s disjoint paths) plus a verify step — never
  by raw concurrent agent count alone.
- **A2** `skills/messy.md`'s "one agent per theme" line
  cross-references that same principle, and any fan-out point
  found that doesn't already fit it is fixed or filed.

## Open questions

(None — Design resolves both by investigation, not a person.)

## Chunks
Measure: 2 open · 0 closed · next A3

Not chunked yet.
