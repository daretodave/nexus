# 115 — A new verify leg is designed to block
real risk, not add noise

> `scripts/verify.mjs`'s own header and `agents.md` rule 3
> describe every leg as a hard, equal gate — red blocks the
> commit, no severity tiering — without ever saying that a new
> leg's design has to earn that weight: it has to catch a real
> failure class, not just flag something a human would shrug
> off.

## Why

Outside guidance on AI code review gates inside a CI pipeline
converges on one point: a gate earns trust only when it blocks
the critical-risk class of finding and keeps everyday noise
low, because a noisy gate teaches people to treat a red result
as routine rather than a real stop. nexus's own verify gate
already works this way by construction — eighteen legs, each a
hard, binary, correctness check (a dead link, a drifted tree,
an orphaned doc) — but nothing in `agents.md` rule 3 or
`scripts/verify.mjs`'s header says so as a rule for whoever
adds leg nineteen. A contributor reading either doc sees "every
leg is a hard gate" and could read that as license to add a
stylistic or advisory check that fires often and teaches the
same lesson the field guidance warns against: ignore the red,
it's probably fine.

## Design

- Read `agents.md` rule 3 and `scripts/verify.mjs`'s header
  comment (lines 1-9) end to end; this chunk states a design
  constraint on legs that don't exist yet — it changes no
  existing leg's behavior.
- Add one sentence to `agents.md` rule 3, after "When a change
  introduces a new invariant... the same commit teaches the gate
  about it," naming the converse constraint: a new leg should
  fire only on a real, correctness-class failure (the pattern
  every existing leg already follows), never on a stylistic or
  advisory signal — a noisy gate teaches contributors to treat
  red as routine.
- Add the same point, in the kit's own voice, to
  `scripts/verify.mjs`'s header comment, right after "Each leg
  below catches one of those classes" — a one-line note that
  the thing a leg catches has to be a real failure, not noise.
- Cite the existing eighteen legs as the worked example: the
  header's own per-leg list (lines 14 onward) already shows
  every leg this way; the new sentence just names the pattern
  so it is a stated rule the next leg has to follow, not an
  accident of what got written so far.

## Acceptance

- **A1** `agents.md` rule 3 states, in one sentence after the
  existing new-invariant line, that a new leg fires only on a
  real correctness-class failure, never a stylistic or advisory
  one, because a noisy gate teaches contributors to treat red as
  routine.
- **A2** `scripts/verify.mjs`'s header comment carries the same
  constraint in its own voice, next to "Each leg below catches
  one of those classes."
- **A3** No existing leg's behavior, name, or order changes —
  this chunk is docs-only.
- **A4** `node scripts/verify.mjs` stays green with no new
  failures introduced by the doc edits themselves (the `anatomy`
  and `links` legs read `agents.md`).

## Open questions

- Whether `playbooks/recovery.md` or any other doc that walks a
  contributor through adding a leg should also carry a pointer
  back to this constraint — chunk 1 decides once it checks
  whether such a walkthrough doc exists at all.

## Chunks
Measure: 4 open · 0 closed · next A5

Not chunked yet.
