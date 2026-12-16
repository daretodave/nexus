# 89 — Short loops with an explicit stop condition and a trustworthy check outperform long autonomous ones

> Field guidance, cited independently three times, says an
> unattended coding-agent loop works best bounded to a small
> reversible unit with a clear definition of done and a check
> the loop trusts. Audit whether the kit's own loop already is
> that, name it explicitly where it decided to be, and close
> or file any real gap found.

## Why

`plan/CANDIDATES.md`'s matching row (filed 2026-11-27, signal
field, re-evidenced twice at +0 — 2026-12-06 and 2026-12-12 —
since each later source restated the same shape rather than
adding new evidence) cites three independent lines of
mid-2026 field guidance converging on one shape for unattended
agent loops: bound the loop to a small, reversible unit of
work, give it a clear definition of done, and gate it with a
check the loop itself trusts, plus an explicit stop rule for
when a loop stalls or runs away.

The kit already ships each ingredient, but as separate
mechanisms never named together as one deliberate bound:

- `skills/next.md`:38 bounds a loop's unit of work to "one
  chunk per run" (a `/heads-down` package the one named
  exception); `skills/march.md`:255 calls march itself "the
  30-40 minute run."
- `node scripts/verify.mjs` is the check every shipping skill
  gates on before every commit (`agents.md` rule 3) — the
  "trustworthy check" the field guidance asks for.
- `.github/workflows/march.yml`:83 sets `timeout-minutes: 60`
  on the cloud tick job, a hard stop independent of the budget
  math below it.
- `scripts/plan/support.mjs`'s `keepGoing()` (used by march
  Step 1) stops a tick past half its budget rather than
  pushing further into Step 3; `march.yml`'s weighted 24h
  commit ceiling (lines 151-168) is a second, cross-tick stop
  independent of any single run's length.

No doc anywhere says these four add up to the bound the field
guidance describes, and no one has checked whether a stalled
or runaway tick is actually caught by one of them or slips
between — e.g. a tick that hangs mid-step without committing
or erroring never trips the weighted ceiling (that only counts
landed commits), and relies on `timeout-minutes: 60` alone.

## Design

- Read the four mechanisms above together against the field
  guidance's two parts: (a) bounded reversible unit + clear
  done + a trusted check, (b) an explicit stall/runaway stop.
  Confirm each citation against the current code (dated), not
  the candidate's paraphrase.
- Part (a) is already satisfied today: say so explicitly, once,
  where a reader deciding the kit's tick length would otherwise
  have to infer it from three separate files. Add one line to
  `plan/bearings.md`'s "Plan expansion posture" section (or a
  short new subsection next to it, whichever reads as the
  natural home) naming the one-chunk-per-tick + verify-gate
  pair as the kit's deliberate drift bound, citing this spec.
  Do not restate the mechanisms' own detail there — point at
  `skills/next.md` and `agents.md` rule 3 instead of duplicating
  them.
- Part (b): trace what actually happens to a hung or looping
  tick today — `timeout-minutes: 60` kills the job outright;
  nothing shorter catches a tick that is visibly stuck (no
  commit, no progress) before that. If that gap is real, name
  the smallest fix in scope (e.g. a shorter soft-timeout check
  partway through the job that logs and exits cleanly, distinct
  from the hard `timeout-minutes` kill); if the 60-minute kill
  already is the kit's considered answer (a hung job firing
  `timeout-minutes` is itself a visible, loud failure per
  `agents.md` rule 6), say so and close the question instead of
  adding a second mechanism nothing asked for.
- This spec does not touch `scripts/plan/support.mjs`'s budget
  math or `march.yml`'s weighted ceiling — both already do their
  own named job (SLA pacing, daily commit rate) and are not the
  stall/runaway case this candidate is about.

## Acceptance

- **A1** `plan/bearings.md` (or a doc it points to) states
  explicitly, citing this spec, that the kit's one-chunk-per-tick
  bound plus the verify gate is its deliberate answer to the
  field guidance's "bounded unit + clear done + a trusted check"
  shape.
- **A2** The stall/runaway question is answered: either a named
  gap between today's mechanisms is closed with the smallest fix
  that closes it, or the investigation's conclusion (today's
  `timeout-minutes: 60` is sufficient, and why) is recorded next
  to the A1 line so the next reader doesn't re-ask it.

## Open questions

(None — both halves of Design are resolved by the investigation
itself, not deferred to a person.)

## Chunks
Measure: 2 open · 0 closed · next A3

Not chunked yet.
