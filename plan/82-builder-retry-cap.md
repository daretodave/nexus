# 82 — Whether the builder's own brief states a retry cap before it escalates

> Field research on agents with write access and no guardrails
> recommends a small retry cap, around three attempts, against
> a failing check before stopping and handing the failure to a
> person instead of looping. This kit's own chunk-build loop
> already caps several retry loops explicitly — but not the one
> inside a single builder dispatch, where the builder fixes its
> own touched tests with no stated limit before it returns. Read
> the loop's actual structure and close that one gap, or record
> why it doesn't need closing.

## Why

`plan/CANDIDATES.md`'s matching row (filed 2026-11-24, field
research, score 6.0; re-evidenced 2026-11-30 against a study
finding many agent-repo loops with no stop condition on
retries) names the general risk. Reading this kit's own loop
against it finds the risk mostly already covered:
`skills/next.md` Step 4.1 caps the lead's own retry-dispatch
cycle at "≤ 3 rounds on one root cause"; `skills/next/build.md`
§3 caps a Workflow's build-then-verify-then-fix cycle (L
chunks) at "At most two verify rounds"; `skills/ship-a-chunk.md`
Step 7 and §6 cap gate-red iterations at "≤3 iterations on the
same root cause" before stopping loud (`agents.md` rule 6: a
GitHub issue, the "hand to a person" the field research asks
for). None of these bound the one loop that runs inside a
single builder dispatch: `skills/next/build.md` §2 item 4
("Limits") tells the builder to "run only the tests it
touched" but states no cap on how many times it may retry a
failing touched test, by itself, before returning. A builder
stuck on one flaky or wrong fix inside its one-shot Agent-tool
call (`Agent` tool semantics: the lead cannot interrupt it
mid-run) could burn its whole dispatch on that single test
with nothing bounding it from this side. That is the exact gap
the candidate's scope line names: "whether the chunk-build
skill's builder dispatch states a retry limit against the gate
before it escalates, rather than leaving the number
open-ended" — scoped now to the one place it's still true.

## Design

- Confirm the gap by re-reading `skills/next/build.md` §2 item
  4 and `skills/ship-a-chunk.md` Steps 3-5 (what the builder's
  brief actually tells it to do) before writing anything — if
  a cap already lives there under different words, this chunk
  stops at recording that instead of adding a duplicate.
- If the gap is real: add one stated cap to the brief itself
  (§2 item 4's "Limits"), matching the number the surrounding
  caps already use (3), so a reader meets one consistent retry
  budget across the whole loop instead of a fourth invented
  number. Phrase it as guidance the builder self-enforces
  inside its one dispatch (it cannot be polled or interrupted
  mid-run — the lead only sees the return): after a stated
  number of attempts fixing one failing touched test, stop,
  commit whatever slices already pass, and return with the
  failing test and what was tried named plainly, rather than
  keep trying silently until the dispatch ends.
- `skills/next/build.md` carries its own line budget ("Budget:
  120 lines") and sits at 118/120 before this chunk — the new
  text must fit inside that ceiling, trimming elsewhere in the
  file if needed rather than asking `/march` or `verify.mjs`
  for a bigger budget. `skills/next.md` sits at 200/200 (its
  own stated ceiling); if any wording there also needs a touch,
  the same rule applies.
- Leave the three existing caps (`skills/next.md` Step 4.1,
  `skills/next/build.md` §3, `skills/ship-a-chunk.md` Step
  7/§6) untouched — this chunk adds the missing fourth layer,
  it doesn't rewrite the others for consistency's sake alone.

## Acceptance

- **A1** `skills/next/build.md` §2 item 4 states an explicit
  numeric retry cap on the builder's own internal fix attempts
  against one failing touched test, with an escalation
  instruction (stop, describe the failure plainly, return) —
  or, if reading finds this already covered, the spec closes
  with that finding recorded instead of a duplicate addition.
- **A2** The new text reads as self-enforced guidance inside
  one Agent-tool dispatch, not a mechanism the lead polls for
  or interrupts on — consistent with the "don't peek" dispatch
  constraint documented for this harness.
- **A3** The three existing caps (`skills/next.md` Step 4.1,
  `skills/next/build.md` §3, `skills/ship-a-chunk.md` Step
  7/§6) are left as written; the commit body says so.
- **A4** `skills/next/build.md` stays ≤120 lines and
  `skills/next.md` stays ≤200 lines after the change (its own
  stated ceilings).

## Open questions

- Whether "one failing touched test" is the right unit to cap,
  or whether a build that touches several tests needs the cap
  read per-test vs. per-dispatch — chunk 1 settles this by
  reading how `ship-a-chunk.md` Step 4b's test-first flow
  actually names failures, not by guessing.

## Chunks
Measure: 4 open · 0 closed · next A5

- [ ] **82.1** State the builder's own retry cap in its brief
  · S · closes A1, A2, A3, A4 · needs —
  - Read `skills/ship-a-chunk.md` Step 4b first to settle the
    Open question (per-test vs. per-dispatch) before writing
    the cap.
