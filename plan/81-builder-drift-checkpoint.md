# 81 — Whether the chunk-build loop needs a checkpoint before the final gate

> Field research on coding-agent runs found that most failures
> trace back to an early reasoning mistake, not a final syntax
> error, and that the mistake stays invisible until it is too
> late to undo cheaply — the paper's answer is an earlier
> checkpoint, not a better final check. This kit's own
> chunk-build loop (`skills/next.md` Step 3) validates once, at
> the end, after the builder returns a finished diff. Read the
> argument against this loop's actual shape and either add a
> cheap earlier checkpoint or record why one doesn't fit.

## Why

`plan/CANDIDATES.md`'s matching row (filed 2026-11-24, field
research, score 6.0) names the general risk; it does not say
whether this kit's own loop already has a mitigating structure
or is exposed to exactly the failure the paper describes.
`skills/next.md` Step 3 dispatches S/M chunks as one builder
subagent that runs to completion and returns a full diff,
checked by the lead and gated once in Step 4 — one validation
point, at the very end, matching the paper's failure shape
precisely. L chunks instead run a Workflow chain (build, then
adversarial verify, then fix) before the lead's own gate, which
reads closer to the paper's recommended earlier check — but
only if that adversarial-verify phase catches a wrong early
read of the chunk, not only a finished diff's bugs. Neither
claim has been tested against how builders in this repo
actually fail; the candidate stays speculative until one is.

## Design

- Read `skills/next.md` Step 3 and a Workflow build example
  (`workflow-authoring` skill reference, or a real `next/*.md`
  brief from a past L chunk) against the paper's argument.
  Answer concretely, not by assumption: for S/M chunks, is
  there any point between dispatch and the returned diff where
  a wrong early read could be caught cheaply? For L chunks,
  does the adversarial-verify phase run against the finished
  diff only, or does it (or could it) check the builder's
  stated approach before it starts editing?
- For S/M chunks specifically, weigh the harness's own
  constraints before proposing a mechanism: a background Agent
  call is a one-shot dispatch (`Agent` tool semantics) — the
  lead cannot cheaply interrupt it partway through, and reading
  its live transcript to check progress is the documented
  anti-pattern ("don't peek"). A checkpoint that requires either
  a second dispatch mid-chunk or polling a running agent's
  output fights the harness rather than fitting it; if that is
  the only shape a checkpoint could take here, say so plainly
  rather than retrofitting one.
- A cheaper alternative worth checking before concluding no
  checkpoint fits: whether the builder's brief (`next/build.md`
  §2) could ask for a one-line approach note as the *first*
  commit in the worktree — something the lead's existing diff
  read (Step 3's last line) already passes over on the way to
  the full diff, catching a wrong read of the chunk before the
  rest of the work is sunk cost, with no new dispatch and no
  polling.
- Land whichever is true:
  - **If a cheap checkpoint fits** (the approach-note idea
    above, or something else found while reading): add it to
    `skills/next.md` Step 3 / `next/build.md` §2, teach
    `scripts/verify.mjs` the new invariant if it introduces
    one (a required first-commit shape), and note the change
    in `concepts/loop-honesty.md`'s table if it changes what
    the loop checks vs. trusts mid-build.
  - **If nothing cheap fits**, record the reasoning (this
    spec's close note, and a line in `identity/footguns.md` if
    the harness constraint itself is the durable lesson) so a
    future `/expand` pass reads this as settled rather than
    re-scoring the same field-research signal as new.

## Acceptance

- **A1** `skills/next.md` Step 3's two build shapes (S/M
  one-shot subagent; L build-then-adversarial-verify Workflow)
  are each read against the paper's "validates only once, at
  the end" failure shape, and the question is answered
  concretely for both, not assumed.
- **A2** The approach-note alternative (a first-commit check
  the lead's existing diff read already covers) is evaluated
  and either adopted or explicitly rejected with a reason.
- **A3** If a checkpoint is added: `skills/next.md` and
  `next/build.md` document it, and `scripts/verify.mjs` gates
  any new invariant it introduces, in the same commit.
- **A4** If no checkpoint is added: the reasoning is recorded
  (this spec's close, or `identity/footguns.md`) so the
  candidate's concern reads as settled for future `/expand`
  passes.

## Open questions

- Whether the Agent tool's "don't peek" constraint rules out
  any mid-run checkpoint for S/M chunks by design, or whether
  the approach-note alternative is a genuine third option —
  chunk 1 settles this by reading, not guessing.

## Chunks
Measure: 4 open · 0 closed · next A5

- [ ] **81.1** Read `skills/next.md` Step 3 and `next/build.md`
  §2-3 against the paper's "validates once, at the end" claim,
  for both S/M (one-shot subagent) and L (build-then-verify
  Workflow) chunks; evaluate the first-commit approach-note
  alternative against the harness's one-shot, no-polling
  constraint; land whichever is true — a cheap checkpoint,
  documented and gated, or the reasoning for none · S · closes
  A1, A2, A3, A4 · needs —
