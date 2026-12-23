# 114 — A lane's loop shape is named, not implicit

> Outside guidance on coding-agent loops sorts them into four
> shapes — turn, goal, time, or proactive based — and advises
> picking the simplest on purpose, adding the rest only once
> it stops being enough. nexus's own loop (`/march`, project
> lanes) is already a mix of these shapes but never names
> which one a given lane is, so a new lane author has no
> one-line prompt to choose deliberately rather than drift.

## Why

`skills/march.lanes.md` and `skills/iterate.lanes.md` let a
project add its own loop steps, but neither doc asks the
author what shape that step's loop actually is. nexus's own
dispatcher already mixes shapes without naming them: `/march`
itself is cron-triggered (time-based) but dispatches on
reaching a goal state (a ready chunk, a due critique pass);
`/oversight` is turn-based (one exchange, stops for a person);
the motion heartbeat (`scripts/plan/motion.mjs`) is proactive
(fires on a condition nobody asked about). A lane author
copying the example block has no prompt to pick one of these
on purpose, so a lane can drift into a shape it never meant to
be — e.g., a step meant to run once a goal is met instead
firing on every tick because nothing named it goal-based.

## Design

- Read `skills/march.lanes.md` and `skills/iterate.lanes.md`
  end to end, plus `concepts/generators.md` for where the kit
  already documents loop-shaped concepts, to find the right
  single home for the taxonomy (duplicating it in both lane
  docs is out of scope).
- Add a short section naming the four shapes — turn, goal,
  time, proactive — one line each, plus the advice to start
  with the simplest and add the rest only when it stops being
  enough.
- Identify nexus's own loop against the taxonomy as a worked
  example: `/march`'s cron trigger (time) dispatching on a
  goal state (goal), `/oversight` (turn), the motion heartbeat
  (proactive) — so the doc shows the taxonomy applied, not just
  defined.
- Add one line to the lane-authoring instructions (the `pre`/
  `queue` hook table or the example block in
  `skills/march.lanes.md`) prompting a new lane author to name
  their lane's shape before writing its `when`/`run`/`return`
  block.
- Docs only: no change to `scripts/plan/lanes.mjs` or any
  lane's runtime behavior.

## Acceptance

- **A1** One doc (home decided in chunk 1) names the four loop
  shapes — turn, goal, time, proactive — one line each, with
  the start-simple advice.
- **A2** That doc identifies nexus's own loop against the
  taxonomy as a worked example (at least `/march`, `/oversight`,
  and the motion heartbeat).
- **A3** `skills/march.lanes.md` (and `skills/iterate.lanes.md`
  if it also carries a lane-authoring example) prompts a new
  lane author, in one line, to name their lane's shape before
  writing it.
- **A4** No change to `scripts/plan/lanes.mjs` or any lane's
  runtime behavior — this chunk is docs-only.

## Open questions

- Whether `concepts/generators.md` or a new short doc under
  `concepts/` is the better home for the taxonomy than
  `skills/march.lanes.md` itself — chunk 1 decides once it
  reads how much each doc already says about loop shapes.

## Chunks
Measure: 4 open · 0 closed · next A5

Not chunked yet.
