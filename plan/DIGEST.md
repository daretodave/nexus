# Digest — 2026-12-23

> Written nightly by `/digest` (see `skills/digest.md`).
> Overwritten whole each pass; history lives in git.

## Headline

Five real days of silence, then one day that caught up on all
of it: the loop was correctly quota-gated through 2026-12-21
08:00 UTC (`seven_day` utilization pinned at 0.86, by design,
not a bug), then every tick from 2026-12-21 15:12 through
2026-12-23 13:44 — on both `march` and `night` — crashed on
`oauth_not_allowed_for_organization` (already classified as
`SIGN_IN_REFUSED`, already filed as #211/#212/#213), until
sign-in recovered on its own and one ~2.5-hour chain shipped
spec 91 complete, chunked and partly shipped spec 92, four
motion-stall auto-promotions, a veto sweep, two critique passes,
an oversight pass and a CLI release.

## While you were out

`seven_day utilization: 0.1 (allowed, resets
2026-12-28T08:00:00Z)` — down sharply from the 0.86 that pinned
the gate most of this window; the long quiet stretch is why.

Window: since the last digest commit (2026-12-18 16:29 UTC) —
five days, not one; `plan/AUDIT.md`'s own `> Last pass:` was
also five days stale, so this tick ran the full audit refresh
(§5 below) instead of reusing a <24h block.

| Window (UTC) | Verb | Outcome |
|---|---|---|
| 12-18 16:29 → 12-21 08:00 (~63.5h) | march + night, ticking on schedule throughout | Correctly quota-skipped every single tick: cached `seven_day` utilization held at 0.86, at or above the 0.8 scheduled-run cap. 0 changes — by design, not the quota-blind-spot bug (re-evidenced below), and not a flatline either (ticks kept firing "success," just doing nothing). |
| 12-21 08:00 → 12-21 15:12 (~7h) | — | The cached reading's own window passed; the gate correctly failed open ("stale; the gate fails open") on the next tick. |
| 12-21 15:12 → 12-23 13:44 (~46.5h) | march + night, every real attempt | Every tick that reached the model hit `oauth_not_allowed_for_organization` (403, `SIGN_IN_REFUSED` per `templates/scripts/cloud/cause.mjs`) and crashed. Filed/closed: #211 (march crash, closed), #212 (night digest crash, open), #213 (night heartbeat flatline, open) — all triaged same-day into `plan/91-alarm-names-the-cause.md`'s Findings, which spec 91 (below) now ships complete. Cause classification worked correctly throughout; only sign-in itself was refused. |
| 12-23 13:44 → 16:10 (~2.5h, 10+ chained runs) | march chain | The day's entire catch-up — see `Shipped`. |
| 16:10 → now (~1h20m) | — | Gap, no tick (this digest tick running now). |

## Shipped

All in the one window sign-in recovered, 2026-12-23:

- **91** (alarm names the cause — complete, 91.1-91.3):
  classifies a crashed tick's cause (sign-in refused, sign-in
  expired, rate limited, tool/network fault, honest unknown),
  opens/dedupes/closes its issue, wires `cause.mjs` into both
  `march.yml` and `night.yml`, and the Cloud loop screen now
  leads with the same cause plus a demo scenario staging the
  banner.
- **92** chunked (5 chunks, trimmed to what's left after three
  walk rows closed); **92.1** shipped — the clipped check now
  covers content elements, not just controls.
- CLI: a "Make" feature (idea in, thing out), the build now
  fits every screen to a phone (with the walk able to see when
  one doesn't), three dependency bumps (cross-spawn, hono,
  react-router) plus a vite dev-dep bump, `@usenexus/cli`
  tagged `0.6.6` then `0.7.0`.
- Process: critique pass 56 (2 findings, 0 high) and pass 57
  (4 findings, 2 med/2 low); an oversight pass (vetoed 89 and
  90, held 73.1 for the owner's `/doctor prompt-audit`, set
  `Bias: ui`, 20 bold specs); triage routed #211-213 as
  Findings on spec 91; a motion-stall sweep auto-promoted spec
  112 then a veto sweep vetoed it same day, and auto-promoted
  113-116 (veto until 2026-12-25); `refill`'s settle test fixed
  for Windows; README opens on the loop in motion.

## Queues now

- **Build plan:** 24 specs, 6 chunks left, 1 held (73.1, local-
  session-only). Held lane also carries 113-116, auto-promoted
  today, veto until 2026-12-25. Next ready chunk: **92.2**.
- **AUDIT:** 5 pending (full refresh this tick — pass 159, was
  5 days stale; dimension H skipped, no CLI build/Chrome gate
  this tick; no project lanes configured). Top finding unchanged:
  `[MED, 5.6]` `templates/.github/CLOUD_LOOP.md:583`'s failure
  table still doesn't name the five causes spec 91 just
  finished shipping.
- **CRITIQUE:** 13 pending, last pass 2026-12-23 (pass 57), ~18h
  ago.
- **CANDIDATES:** 13 pending (2 >21d), oldest 49d (proposed
  2026-11-05) — re-evidenced one of those two today (see
  `Tuning proposals`). No cut this window (`promote.mjs cuts
  --since 2026-12-18` → none).
- **Support (fix-all):** 0 open user issues · first response
  none (0 opened in 7d) · close none in 7d.
- **Improve:** `bold` · overrides: Support fix-all, Promote
  aged, Generators 7 listed, stall_action promote, loop on,
  Research 3d.

## Unreleased CLI fixes

4 since `cli-v0.7.0`: `c2568146` feat: the clipped check covers
content elements, not just controls (92.1), `6e701c9a` feat: a
cloud-blocked demo scenario stages the cause banner (91.3, A4),
`548dc8ae` feat: Cloud loop screen leads with the cause (91.3,
A4), `869be773` feat: cloudLoop() surfaces the open cause issue
(91.3).

## Needs you

- No escalate lines (0 open user issues).
- auto-promoted 113 "Owner mode's no-merge-gate tradeoff is
  stated, not implicit" (veto until 2026-12-25, `#216`),
  114 "A lane's loop shape is named, not implicit" (veto until
  2026-12-25, `#217`), 115 "A new verify leg is designed to
  block real risk, not add noise" (veto until 2026-12-25,
  `#218`), 116 "Automated review names its blind spots, not
  just its effort level" (veto until 2026-12-25, `#219`) — 0
  awaiting, all four Held, none past window. (Spec 112 was also
  auto-promoted today, then vetoed the same day by a later
  sweep — already resolved, nothing waiting on it.)
- Candidate queue silting trigger is active (113-116 are in
  their veto window, and the oldest pending candidate is 49d,
  past the 45d threshold): 13 pending (2 >21d), oldest 49d
  (proposed 2026-11-05). That oldest row — "heartbeat's cadence
  check counts a quota-gate-skipped tick as a successful run" —
  got a real, independent recurrence this tick: the 2026-12-19
  to 2026-12-21 quota-skip stretch above was legitimate (not
  the original stale-cache bug `cc63b38` fixed), but it hit the
  identical blind spot — a `success`-concluding tick doing zero
  real work, invisible to heartbeat's cadence/flatline check —
  for a different reason than before. Re-evidenced on the
  candidate row with today's date; still awaiting `/oversight`.
  The separate "CANDIDATES.md Pending carries phantom
  already-shipped rows" candidate (score 5.0, filed 2026-12-12)
  is also still pending `/oversight`, though its own cited
  example (four phase-19/20/21/22 phantom rows, the old 162-day
  "oldest") appears to have already been cleaned out of Pending
  by some other tick — the guard it proposes would still be
  worth having so this doesn't recur.
- Motion: `pulse.mjs --motion` reads `stalled` for 2026-W51 (10
  shipped against a 32.5 baseline, floor 16.25) — but that
  reading predates today's catch-up (14 already logged so far
  in 2026-W52); not treated as a fresh I-row finding given the
  5-day sign-in outage already explains it start to finish.
- `oauth_not_allowed_for_organization` blocked every real tick
  for ~46.5 hours (2026-12-21 15:12 → 2026-12-23 13:44) and then
  cleared on its own — no owner action visible in the log
  between those two timestamps. Worth a glance if it recurs;
  nothing to do about it right now.
- No open `[needs-user-call]` rows.
- Secrets rotation log: 0 events (local-only check; nothing to
  rotate).

## Today's intent

Next ready chunk is **92.2** (a landmark drawn at one viewport
and missing at another is a finding that names it). Top AUDIT
finding is `[MED, 5.6]` `templates/.github/CLOUD_LOOP.md:583` —
the failure-mode table still only says "Tick hit a real error"
where the issue itself (and now the Cloud loop screen) already
names one of five specific causes.

## Tuning proposals

One: re-evidenced the existing "heartbeat's cadence check
counts a quota-gate-skipped tick as a successful run" candidate
(`plan/CANDIDATES.md`, score 4.8, proposed 2026-11-05) with
today's finding — a legitimate quota-gate skip stretch
(2026-12-19 to 2026-12-21, not the original stale-cache bug)
hit the same detection gap: `check_cadence()` trusts the bare
workflow conclusion, which stays `success` even when the one
step that does real work was `skipped`. No gate touched;
proposal only, citing the pulse numbers above. `/oversight`
decides whether `check_cadence()` is worth changing to resolve
the named model step's own conclusion instead.
