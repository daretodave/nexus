# 116 — Automated review names its blind
spots, not just its effort level

> `playbooks/hands-off.md` Step 4 already lists the two
> drift-catchers an unattended loop can run — `/critique` and
> `/oversight audit` — and for `/critique` it already states
> the defect-class split between its two engines ("Path B sees
> markup, not pixels — it catches dead nav, empty pages,
> broken metadata ... it won't catch visual reflow"). Nothing
> in that step says the same thing about automated code
> review, even though an adopter wiring their own chunk gate
> while away is exactly the reader who needs it.

## Why

Field guidance on automated code review converges on one
point, re-evidenced twice since filing: it is strongest at
style consistency, common bug patterns, security smells, and
missing tests, and weakest at architecture, intent matching,
and context-dependent judgment — a human stays accountable for
the latter. nexus doesn't run such a review inside its own
chunk gate (`skills/ship-a-chunk.md` is explicit: "full
autonomy, no review checkpoint"), but an adopter leaving their
own loop unattended (`playbooks/hands-off.md`) may well wire
one into their cloud path as a third drift-catcher alongside
`/critique` and `/oversight audit`. The playbook already
teaches this exact discipline for `/critique`'s two engines;
extending it to automated code review costs one bullet and
closes a real gap — without it, an adopter who adds a review
step while away has no steer on what it structurally cannot
catch, and can mistake a green review for full coverage.

## Design

- Read `playbooks/hands-off.md` Step 4 end to end (currently
  two numbered items: headless critique, the read-only
  briefing) before touching it; this chunk adds a third,
  matching the existing voice and the Path A/Path B framing of
  item 1.
- Add one numbered item naming automated code review as an
  optional third drift-catcher for an adopter's own unattended
  loop (not nexus's own `/next` chunk gate, which stays
  reviewless by design — `skills/ship-a-chunk.md` is unchanged
  by this chunk).
- State the split plainly: strong at style consistency, common
  bug patterns, security smells, and missing tests; weak at
  architecture, intent matching, and context-dependent
  judgment — so a human return-ritual (Step 2/3's "return
  ritual is unchanged" framing already used for `/critique`)
  still owns the weak half.
- No change to `skills/`, `scripts/verify.mjs`, or any
  template: this is one playbook doc gaining one bullet.

## Acceptance

- **A1** `playbooks/hands-off.md` Step 4 carries a third
  numbered item naming automated code review as an optional
  unattended drift-catcher for an adopter's own cloud path.
- **A2** The item states, in the kit's own voice, which defect
  classes it structurally catches (style consistency, common
  bug patterns, security smells, missing tests) and which it
  doesn't (architecture, intent matching, context-dependent
  judgment) — mirroring item 1's Path A/Path B split rather
  than introducing a new framing.
- **A3** The item does not claim nexus's own `/next` chunk gate
  runs such a review — `skills/ship-a-chunk.md`'s "no review
  checkpoint" line stays accurate and untouched.
- **A4** `node scripts/verify.mjs` stays green with no new
  failures introduced by the doc edit.

## Open questions

- Whether nexus's own loop should ever wire a review step into
  its chunk gate is explicitly out of scope here —
  `skills/ship-a-chunk.md`'s "full autonomy, no review
  checkpoint" is a stated design choice, not an oversight this
  chunk should revisit.

## Chunks
Measure: 4 open · 0 closed · next A5

Not chunked yet.
