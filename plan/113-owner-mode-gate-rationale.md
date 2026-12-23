# 113 — Owner mode's no-merge-gate tradeoff is
stated, not implicit

> `agents.md` rule 1 and `.github/CLOUD_LOOP.md` describe what
> owner mode does — push straight to main, no human reviews
> the diff first — without ever stating that this is a
> deliberate tradeoff, or naming what stands in for the human
> gate it skips.

## Why

Outside guidance on running LLM agents inside a CI pipeline
treats a human merge gate as a safety-critical default and
warns against letting an agent merge unsupervised. nexus's own
cloud tick already does exactly that in owner mode — `agents.md`
rule 1 says "every shipping skill ends with `git commit`
immediately followed by `git push origin main`" — and nothing
in `agents.md` or `.github/CLOUD_LOOP.md` says why that's an
acceptable departure rather than an oversight. The mechanisms
that actually substitute for a human gate already exist and are
scattered across both files: the verify gate (rule 3, every leg
hard), `scripts/git/push-policy.mjs` (refuses main outside owner
mode), rule 6 (blocked is loud — a stop becomes an issue, never
a silent skip), and the veto window on every auto-promoted spec
(`skills/expand.md` §6). A reader who only reads rule 1 sees a
bot pushing to main with no mention of any of them.

## Design

- Read `agents.md` rule 1 and `.github/CLOUD_LOOP.md` end to
  end; list every mechanism already in place that substitutes
  for a human reviewing the diff before it lands (the verify
  gate, the push-policy guard, blocked-is-loud issue filing,
  the auto-promotion veto window). This chunk states what
  already exists — it adds no new gate, lock, or review step.
- Add one short paragraph to `agents.md` rule 1, directly after
  the owner-mode bullet, naming the no-human-merge-gate stance
  as deliberate and listing the mechanisms above as what stands
  in its place.
- Add one line to `.github/CLOUD_LOOP.md` (the "What a tick
  does" section reads as the right spot) that makes the same
  point for an operator reading the cloud-loop doc specifically,
  linking back to `agents.md` rule 1 rather than restating it.
- Contributor mode already has the human gate (pull-request
  review) outside guidance expects; say so in the same paragraph
  so the contrast reads as a chosen split, not an inconsistency.

## Acceptance

- **A1** `agents.md` rule 1 states that owner mode pushes to
  main with no human merge gate by design, and names the verify
  gate, the push-policy guard, blocked-is-loud issue filing, and
  the auto-promotion veto window as what substitutes for one.
- **A2** `.github/CLOUD_LOOP.md` carries the same point in one
  line, linking to `agents.md` rule 1 rather than duplicating
  its text.
- **A3** The same paragraph names contributor mode's
  pull-request review as the human gate outside guidance
  expects, so owner mode reads as a stated choice, not a gap.
- **A4** No change to `scripts/git/push-policy.mjs`,
  `scripts/verify.mjs`, or any gate's behavior — this chunk is
  docs-only.

## Open questions

- Whether `playbooks/owner-mode.md` should also carry the same
  rationale, or a pointer back to `agents.md` rule 1 is enough —
  chunk 1 decides once it reads how much that playbook already
  says about the tradeoff.

## Chunks
Measure: 4 open · 0 closed · next A5

Not chunked yet.
