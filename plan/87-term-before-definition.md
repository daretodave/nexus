# 87 — Kit docs keep introducing a term or heading promise before the reader reaches its definition

> Three independent dry-run findings, each too cheap and
> narrow to clear the iterate floor alone, share one root
> cause: a doc a stranger reads top to bottom promises a term
> or a count before defining it. One instance is already fixed;
> two remain.

## Why

`plan/CANDIDATES.md`'s matching row (filed 2026-12-01, signal
A) named three instances at once, all in the kit's two
most-read onboarding docs: `README.md:3-8`'s opening pitch used
"chunks" and the verb list before either was defined;
`README.md:41-90`'s `## Three doors in` heading promises three
entry points but a fourth sibling H3 (`### Used v1? On v2?`)
follows under the same H2 with no transition; and
`playbooks/new-project.md:17`'s opening "By the end, you'll
have" list promises "the canonical sibling" undefined until §3,
roughly 280 lines later. Each scored too low alone (impact 3,
ease 8 = 2.4) to clear the 3.0 floor, but three distinct
instances surfacing independently across onboarding is a
pattern worth closing in one themed pass. The first instance is
already fixed (`plan/CRITIQUE.md` Done log); the other two are
still open, unticked `plan/AUDIT.md`/`plan/CRITIQUE.md` LOW rows.

## Design

- **README.md's "Three doors in" heading** (line 41): add a
  short transition sentence before `### Used v1? On v2?` (line
  90) marking it as a fourth, different case rather than a
  silent sibling of the three numbered doors — e.g. "A fourth
  case: already adopted a previous version?" The three doors
  stay numbered 1-3; nothing about their content changes.
- **playbooks/new-project.md's "canonical sibling"** (line 17):
  add a short parenthetical at first use pointing to where the
  term is actually defined — e.g. "the canonical sibling (your
  first real feature spec — see §3)" — so the opening promise
  list doesn't require 280 lines of trust before it means
  anything.
- **The standing-check question:** three instances across the
  kit's lifetime, each caught by a routine `/critique` dry-run,
  is not yet evidence of a recurring authoring habit that needs
  its own gate — a grep-based "first use vs. definition" checker
  would be speculative machinery for a pattern that has shown up
  three times in months. Close the candidate by fixing the
  instances; if a fourth independent instance surfaces, that is
  `/expand`'s signal to file the standing-check candidate for
  real, not something to build speculatively now.

## Acceptance

- **A1** `README.md`'s "Three doors in" section reads as three
  numbered doors plus one clearly-introduced fourth case, not a
  silent fourth door.
- **A2** `playbooks/new-project.md`'s first use of "the canonical
  sibling" (line 17) carries a parenthetical pointing to its real
  definition in §3.

## Open questions

(None — the standing-check question is answered in Design
above, not deferred.)

## Chunks
Measure: 2 open · 0 closed · next A3

- [ ] **87.1** README's fourth-door transition sentence, and
  new-project's "canonical sibling" parenthetical · S · closes
  A1, A2 · needs —
