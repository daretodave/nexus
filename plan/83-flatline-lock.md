# 83 — Whether the flatline alarm needs the same lock the
realized-cadence alarm already carries

> `.github/workflows/heartbeat.yml`'s `check_cadence()` and its
> realized-cadence sibling both watch march's own cron for the
> same GitHub scheduling throttle. Spec 79 gave the
> realized-cadence step a since/until/max_age lock so the owner
> could say "already accepted this tradeoff" once instead of
> re-litigating it; `check_cadence()` never got the twin. Seven
> round-trips later (`#60`, `#67`, `#78`, `#93`, `#128`, `#163`,
> `#166`, closed again as `#167` and `#175`) triage keeps
> closing the identical flatline alarm with the identical
> diagnosis. Give it the same lock, or record why it needs a
> different one.

## Why

`plan/CANDIDATES.md`'s matching row (filed 2026-12-04, expand,
score 7.0; re-evidenced 2026-12-05 against #167 and 2026-12-08
against #175 — 8th and 9th recurrences) names the gap exactly:
`check_cadence()` (`.github/workflows/heartbeat.yml` lines
164-204) opens a fresh `"Heartbeat: $wf has flatlined"` issue
every time march's gap passes threshold, with no way to record
that the owner already accepted the underlying schedule
throttling — unlike the realized-cadence step two steps down,
which reads a since/until/max_age lock before filing since spec
79 (shipped 2026-12-01, `c8257b9f`). Each of the last four
closures spent a triage dispatch and a commit re-stating a
diagnosis already on record, at the current ~2-3 week
recurrence rate. `templates/.github/workflows/heartbeat.yml`
ships the same unlocked check, so every cloud-loop adopter who
hits the same throttling shape inherits the same gap.

## Design

- Read `check_cadence()` end to end
  (`.github/workflows/heartbeat.yml` lines 164-204) and the
  realized-cadence step's lock handling just below it (the
  `--lock-since/--lock-until/--lock-max-age` flags into
  `templates/scripts/cloud/cadence.mjs realized`) before
  writing anything — the two checks watch different shapes (one
  per-workflow liveness, one aggregate realized rate over 72h),
  so confirm the same lock mechanics actually transfer rather
  than assuming it from the title alone.
- If it transfers: give `check_cadence()` the same
  since/until/max_age lock, either as a `flatline` subcommand on
  `templates/scripts/cloud/cadence.mjs` mirroring `realized`'s
  lock handling, or by routing both through one shared lock
  helper — a tick that finds the lock live and unexpired skips
  filing instead of opening a fresh issue. The lock call site
  moves from a hand-rolled shell `existing=$(gh issue list
  ...)` check into the same script path the realized-cadence
  step already uses, so both checks carry the lock the same way
  instead of two divergent implementations of "is this
  tradeoff already accepted".
- The lock's own `until:` should name the same condition the
  realized-cadence lock already uses ("the cron's
  realized-cadence tradeoff changes") since both alarms watch
  the same schedule's throttling — not a new, narrower
  condition invented for this one check.
- Mirror the change into
  `templates/.github/workflows/heartbeat.yml` in the same
  commit (`agents.md` rule 7: template files are public API);
  an adopter who copies the kit today should get the locked
  check, not the one that still round-trips.
- `check_cadence()` runs per-workflow (march, night) with a
  per-workflow threshold — if the lock needs to be
  per-workflow too (an owner accepting march's throttling
  shouldn't silently also silence a genuine night flatline),
  the lock key names the workflow, matching how the realized
  step's lock already scopes to march alone.

## Findings

- [#183](https://github.com/daretodave/nexus/issues/183) tenth recurrence (`#60`, `#67`, `#78`, `#93`, `#128`, `#163`, `#166`, `#167`, `#175`, now `#183`) of the identical flatline alarm, same schedule-throttling diagnosis

- [#187](https://github.com/daretodave/nexus/issues/187) eleventh recurrence (`#60`, `#67`, `#78`, `#93`, `#128`, `#163`, `#166`, `#167`, `#175`, `#183`, now `#187`) of the identical flatline alarm, same schedule-throttling diagnosis

## Acceptance

- **A1** `check_cadence()` reads a since/until/max_age lock
  before filing a flatline issue, the same shape
  `concepts/plan-shape.md` ("Locks time out") already documents
  — or, if the two checks' shapes turn out incompatible, the
  spec closes with that finding recorded instead of a forced
  fit.
- **A2** `templates/.github/workflows/heartbeat.yml` carries the
  identical mechanism in the same commit.
- **A3** The lock suppresses a flatline alarm only while live
  and unexpired; a genuine new flatline (a real failing cron,
  not the known throttling) still alarms once the lock times
  out or a different workflow's gap trips it.
- **A4** The commit body names which of the two integration
  approaches (a `flatline` subcommand vs. a shared lock helper)
  it took and why.

## Open questions

- Whether nexus's own `heartbeat.yml` should carry a live lock
  for march's flatline check in the same chunk that ships the
  mechanism (mirroring how spec 79's chunk both shipped the
  realized-cadence lock code and armed nexus's own lock in one
  commit), or whether arming it is a separate follow-up once the
  mechanism lands — chunk 1 settles this by reading how spec 79
  actually sequenced it.

## Chunks
Measure: 4 open · 0 closed · next A5

- [ ] **83.1** Give `check_cadence()` the realized step's
  since/until/max_age lock, or record why the shapes don't
  transfer · M · closes A1, A2, A3, A4 · needs —
  - Read `check_cadence()` (`.github/workflows/heartbeat.yml`
    lines 164-204) and the realized step's lock handling (the
    exported `lockActive` helper in
    `templates/scripts/cloud/cadence.mjs`) end to end before
    writing anything: the two checks watch different shapes
    (per-workflow liveness vs. an aggregate realized rate), so
    confirm the lock mechanics actually transfer rather than
    assuming it from the title. If they don't, close the spec
    with that finding instead of forcing a fit.
  - If they transfer: route `check_cadence()` through the same
    `lockActive` helper `realized` already calls (a `flatline`
    subcommand on `cadence.mjs`, or a direct call site), the
    lock keyed per workflow (`march` or `night`, matching how
    the realized lock already scopes to `march` alone) so
    accepting march's throttling never silences a genuine
    night flatline.
  - Mirror the change into
    `templates/.github/workflows/heartbeat.yml` in the same
    commit (`agents.md` rule 7) — both copies' `check_cadence()`
    are identical today but for the `march_hours` default.
  - This chunk also settles the Open question: spec 79 shipped
    its lock mechanism and armed nexus's own lock in one commit
    (`plan/ARCHIVE.md` · 79.1, `c8257b9f`) rather than splitting
    the arming into a follow-up; do the same here.
  - The commit body names which integration approach it took
    (a `flatline` subcommand vs. a shared call site) and why
    (A4).
