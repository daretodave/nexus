# 112 — Onboarding Welcome's mobile CSS needs a
stated ordering/visibility contract instead of
stacked single-property overrides

> `packages/cli/src/screens/onboarding/Welcome.jsx` and its
> `@media (max-width: 760px)` rules in
> `packages/cli/src/styles/nexus.css` have taken three rounds
> of fix-creates-regression patches on the same breakpoint:
> round 1 (2026-11-18) collapsed the mobile stepper to a bare
> count and broke step-name visibility; round 2 (spec 80,
> shipped 2026-11-29, walk-confirmed clean 2026-12-02) fixed
> the footer trust-line clip, the stepper's missing step names
> and the desktop step hint together; round 3 (this tick)
> added `.ob-visual { order: -1; }` to fix the loop diagram
> never scrolling into view (#170), which buried the CTA below
> the fold instead (#182, fixed by dropping the override).
> Three rounds, three different single-property CSS patches,
> three different elements buried on the same screen's same
> breakpoint — the symptom keeps getting fixed, the
> interaction contract between the elements never gets
> written down.

## Why

Each round fixed the named symptom correctly and narrowly —
the same shape `agents.md` already calls out for
`playbooks/new-project.md`'s step-4 block: the fix pattern
keeps finding a new bug class every time, never the
underlying ordering/visibility contract that keeps producing
one. This screen is adopter-facing (the first screen a
stranger meets) on the viewport most strangers meet it on
(mobile), and the fix is cheap to scope: CSS/JSX only, no
template API surface, bounded to one file pair. Two fresh LOW
`ui-comprehension` findings on `/onboarding/welcome` (an inert
"other agent" toggle, two verbs for one action) landed in
`plan/AUDIT.md` since this candidate was filed, the same
screen shedding findings per patch that this spec tracks.

## Design

- Read `packages/cli/src/screens/onboarding/Welcome.jsx` and
  the `@media (max-width: 760px)` Welcome rules in
  `packages/cli/src/styles/nexus.css` end to end before
  changing anything — list every element those rules touch
  (CTA, diagram, stepper, step names, footer trust line) and
  which of the three past rounds last moved each one.
- Write the ordering/visibility contract as a comment at the
  top of that `@media` block: which element must stay inside
  the first viewport, which may scroll below it, and why (the
  CTA is the thing a stranger must reach without scrolling;
  the diagram explains, it doesn't gate).
- Mirror the same comment in
  `packages/cli/design/handoff/nexus.css` so the handoff copy
  states the same contract, not just the shipped one.
- `/onboarding/welcome` is already a default walk route
  (`packages/cli/scripts/walk.mjs` `ROUTES`), screenshotted at
  every viewport including mobile; chunk 1 decides whether
  that screenshot alone already catches a future
  single-property regression or whether the walk needs an
  explicit assertion (element order, or presence above a
  measured fold) on this route's mobile viewport to fail
  before a fourth round ships.

## Acceptance

- **A1** The `@media (max-width: 760px)` Welcome block in
  `packages/cli/src/styles/nexus.css` opens with a comment
  stating which element must stay in the first viewport,
  which may scroll, and why.
- **A2** The same comment is mirrored in
  `packages/cli/design/handoff/nexus.css`.
- **A3** The walk's mobile pass over `/onboarding/welcome`
  fails when a future single-property override breaks the
  stated contract (a new assertion, or a documented reason the
  existing screenshot diff already covers it).
- **A4** No visual behavior changes from this chunk alone —
  it documents and guards the existing, already-fixed layout;
  it doesn't re-fix anything round 2 or round 3 already
  closed.

## Open questions

- Whether the walk needs a new assertion or the existing
  screenshot already catches this class of regression —
  chunk 1 confirms by trying to reproduce round 3's bug
  against the current walk and checking whether it would have
  failed.

## Chunks
Measure: 4 open · 0 closed · next A5

Not chunked yet.
