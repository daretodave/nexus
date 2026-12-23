# 109 — See tonight before it happens

> Before you walk away, nexus shows what the loop will build, in
> what order, what it will stop on, and how sure it is.

## Why

Leaving a loop alone is an act of faith. Chunk 73.1 read as
ready for weeks while its own text said only a person at a
terminal can do it, so every tick counted work it could not do
("1 ready to build", run 51261006488).

What decides a night is all on disk or readable: the order, the
needs, the locks, the ceilings, the quota, the recent length of
ticks.

## Design

- A Forecast on the Cloud loop screen, and `npm run forecast`:
  the coming ticks in order, each with its likely chunk, as a
  range and not a promise.
- It runs the loop's own code (`order.mjs`, `locks.mjs`, the
  quota gate, the cadence) forward in time, so it cannot drift
  from what the loop does.
- It names what would stop the night: a dead sign-in, a question
  with no default, a chunk that needs a person, a lock that
  expires at 3am, a queue that runs dry.
- Each has the fix beside it: hold, answer now, reorder.
- In the morning the forecast is set beside what happened, and
  its error is shown.
- **Smallest slice worth shipping:** tonight's order and its
  blockers, with no times.
- **What it will not do.** No model call. Never changes the plan
  by itself.

## Acceptance

- **A1** On a plan with four ready chunks, it lists them in the
  order `/next` then takes them.
- **A2** A chunk whose text says a person is needed is listed as
  a blocker, not as work.
- **A3** A failed last run puts sign-in first among the
  blockers.
- **A4** Removing a blocker updates the forecast without a
  reload.
- **A5** The morning after, the page shows forecast and actual
  side by side.

## Open questions

- Whether "needs a person" should become a field on a chunk
  line, checked by `plan-check`, instead of read from its text.

## Chunks
Measure: 5 open · 0 closed · next A6

Not chunked yet.
