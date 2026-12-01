# 79 — The realized-cadence alarm stops re-opening on an answer the owner already gave

> Fourteen identical issues (`#91`, `#96`, `#127`, `#129`-`#132`,
> `#137`, `#139`, `#143`-`#145`, `#149`), fourteen identical
> closes, zero changes. The alarm is loud in exactly the way
> `agents.md` rule 6 wants — until the loud thing is a question
> already answered.

## Why

`.github/workflows/heartbeat.yml`'s "Alarm if march's realized
cadence is below 40%" step (`templates/scripts/cloud/cadence.mjs
realized`) measures raw cron-schedule-event delivery and opens
"Heartbeat: march realized cadence below 40%" whenever that
reading drops under 40% in a 72h window. The owner's own cron
(`17 */3 * * *`, chosen 2026-11-21 closing `#96`) was picked
knowing "chained ticks, not the cron, carry the throughput" —
the design deliberately doesn't rely on raw schedule-event
delivery, so the alarm is measuring the one thing everyone
already agreed not to optimize. Dedupe only checks for an *open*
issue of the exact title, so the instant `/triage` closes one
citing the `#96` precedent, the next 72h window under the floor
— near-guaranteed at this cron's realized rate — opens a fresh
one. Ten-then-fourteen identical round-trips (`plan/CANDIDATES.md`
"Heartbeat's realized-cadence alarm re-fires", score 8.3) is the
strongest possible evidence the alarm checks the wrong thing,
not that the loop is unhealthy. `templates/.github/workflows/
heartbeat.yml` ships the identical check to every adopter's
cloud loop, so any adopter whose cron GitHub throttles past 40%
inherits the same permanent false-positive, not just nexus.

## Design

- The fix is the **acknowledged-tradeoff lock**, not the
  measurement swap `CANDIDATES.md` also named: a `since:` /
  `until:` / `max_age:` lock (the same locks-time-out shape
  `concepts/plan-shape.md` already defines for Held lines and
  `[needs-user-call]` rows) that the realized-cadence step
  reads before filing; present and unexpired, it skips the
  file instead of opening a fresh issue. The lock still times
  out on its own `max_age`, so a real future regression isn't
  silenced forever.
- Not the swap: `cadence.mjs`'s `realized` function and the
  issue body it files both say "schedule events only; chains,
  nudges and dispatches do not count" — deliberately, so a
  throttled schedule is never masked by chained ticks that run
  regardless of whether the cron actually fired. Counting
  chained-dispatch throughput instead would defeat the alarm's
  own documented purpose (detecting real GitHub throttling),
  and it changes what "realized cadence" means for every
  adopter's cloud loop (`templates/` public API, `agents.md`
  rule 7). The lock keeps that invariant intact and still
  re-alarms once it expires; the swap would not.
- The fix lands in the one place the drift keeps recurring:
  `.github/workflows/heartbeat.yml`'s realized-cadence step
  **and** its `templates/.github/workflows/heartbeat.yml`
  mirror, in the same commit (`agents.md` rule 7). The
  template ships with no lock set (default: the alarm fires as
  it does today); nexus's own copy carries the lock for its own
  acknowledged cron tradeoff.
- `#91`, `#96`, `#127`, `#129`-`#132`, `#137`, `#139`, `#143`-
  `#145`, `#149` stay closed; no reopening. The fix only stops
  the next one.

## Acceptance

- **A1** The realized-cadence step no longer opens a new
  "Heartbeat: march realized cadence below 40%" issue for the
  same already-acknowledged cron tradeoff while nexus's own
  lock stays unexpired.
- **A2** The fix lands in both `.github/workflows/heartbeat.yml`
  and `templates/.github/workflows/heartbeat.yml` in the same
  commit; the template's copy ships with no lock set.
- **A3** A genuine future cadence regression (not the
  acknowledged tradeoff) still alarms: the lock carries its own
  `max_age` and times out, and the step alarms as today once it
  does.

## Chunks
Measure: 3 open · 0 closed · next A4

- [ ] **79.1** The realized-cadence step reads a since/until/
  max_age lock before filing; present and unexpired, it skips
  the file; expired or absent, it alarms as today · M · closes
  A1, A2, A3 · needs —
  - `cadence.mjs` (and its `templates/scripts/cloud/`
    original — `scripts/cadence-twins.mjs`'s `BUNDLED` pair)
    gets the lock-check, tested: unexpired skips, expired or
    absent alarms.
  - Both `heartbeat.yml` copies' "Alarm if march's realized
    cadence is below 40%" step wire it in, named step and
    flags identical (`cadence-twins` leg); only nexus's own
    copy sets a live lock, for its own cron tradeoff — pick
    `since`/`until`/`max_age` the way the Held lane and
    `promote_after_days`/`veto_days` already do (days, not an
    open-ended lock).
