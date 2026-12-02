# 80 — Onboarding Welcome's mobile screen stops shedding findings one patch at a time

> Four independent ad-hoc patches have now landed on
> `/onboarding/welcome` — a stepper label, a hover hint, a
> footer scroll fix, a star that floated loose — each closing
> one comprehension gap while a different one kept surfacing.
> By the time this candidate aged into a promotion, every
> symptom it was filed against was already fixed by hand, one
> tick at a time. Nothing has confirmed the screen is actually
> clean rather than one lucky draw from a fifth finding.

## Why

`plan/CANDIDATES.md`'s matching row (filed 2026-11-25, signal
F) named three findings on this one screen at once: the
footer's trust line clipped on mobile, the mobile stepper
collapsing to a bare count, and the desktop stepper's jargon
with no hover hint. It re-evidenced twice as two more
single-screen patches landed (`a01871a` the next-step label,
`ec03e70` the desktop hover hint, `3962535` the footer scroll
fix, most recently `c38300f`'s current-step star inline fix) —
each one closing the symptom named, each one a separate commit
instead of the one structural pass the candidate asked for. The
same whack-a-mole shape `agents.md` already calls out for
`playbooks/new-project.md`'s step-4 block: ad hoc fixes keep the
symptom count flat while moving which symptom shows next.

## Design

- A fresh `npm --prefix packages/cli run walk` across both
  viewports, every scenario that touches `/onboarding/welcome`,
  read whole rather than patched finding-by-finding.
- **If the walk is clean:** the four prior fixes (the next-step
  label, the hover hint, the footer scroll fix, the inline star)
  already close every symptom this candidate named — record that
  against this spec (cite the four commits) and read through
  `.ob`/`.stp*` in `packages/cli/src/styles/nexus.css` (mirrored
  into `packages/cli/design/handoff/nexus.css`) once, structurally,
  to fold the four independent patches into one coherent mobile
  block if any can merge without changing behavior. Not a new
  fix for its own sake — only a consolidation, and only if it's
  a real simplification, not a mandate.
- **If the walk finds something:** fix it like any other `H`
  row, closing the actual defect instead of adding a fifth patch
  to the pile.
- Either way, the chunk's own commit is the structural read the
  candidate was filed to get, not another single-symptom CSS
  line.

## Acceptance

- **A1** A fresh `npm --prefix packages/cli run walk` against
  `/onboarding/welcome`, both viewports, reports 0 findings
  (fixed in this chunk if it doesn't).
- **A2** The four prior single-symptom fixes (next-step label,
  hover hint, footer scroll, current-step star) are cited
  together as closing this candidate's named instances, so a
  future `/expand` pass doesn't re-propose them.
- **A3** No new one-off CSS override lands without checking
  whether it folds into the existing mobile block instead of
  appending another standalone rule.

## Open questions

- None — this closes the candidate's concern either by
  confirming the screen is clean or by fixing what the fresh
  walk finds.

## Chunks
Measure: 3 open · 0 closed · next A4

- [ ] **80.1** Fresh walk confirms `/onboarding/welcome` is
  clean, cite the four prior fixes, fold the mobile CSS block
  only if it's a real simplification · M · closes A1, A2, A3 ·
  needs —
  - Run `npm --prefix packages/cli run walk` across both
    viewports, every `/onboarding/welcome` scenario, read it
    whole rather than finding-by-finding. Clean: cite
    `a01871a`, `ec03e70`, `3962535`, `c38300f` together in the
    commit as closing this candidate's named instances, then
    read `.stp`/`.stp-*` and the `.ob` mobile overrides in
    `packages/cli/src/styles/nexus.css` (mirrored into
    `packages/cli/design/handoff/nexus.css`) once, structurally
    — fold only what merges without changing behavior, no fix
    for its own sake. Finds something: fix it like any other
    `H` row, closing the actual defect instead of a fifth
    patch.
