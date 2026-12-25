# Digest — 2026-12-25

> Written nightly by `/digest` (see `skills/digest.md`).
> Overwritten whole each pass; history lives in git.

## Headline

A ~45-minute evening chain (18:54-20:53 UTC) closed spec 93
complete, and a second chain after midnight (01:33-03:16 UTC)
closed spec 94 complete and opened spec 95, landing its first
two chunks — three specs moved in one night, then the 24h
ceiling correctly no-op'd the 10:27 tick (63/60 weighted budget)
and the loop has sat quiet for the ~6h50m since, inside
GitHub's own known cron-throttling tolerance (heartbeat still
green at 13:43).

## While you were out

`seven_day utilization: 0.59 (allowed, resets
2026-12-28T08:00:00Z)` — up sharply from yesterday's 0.15, the
cost of last night's three-spec push; still comfortably inside
the allowed band.

Window: since the last digest commit (2026-12-24 17:26 UTC) —
about 23h50m.

| Window (UTC) | Verb | Outcome |
|---|---|---|
| 12-24 17:27 → 18:42 (~1h15m) | — | Gap, no tick. |
| 12-24 18:42 | march | Critique pass 59 (2 findings: 0 high, 1 med, 1 low), then dispatched the chain below. |
| 12-24 18:54 → 20:47 (~2h, 8 chained runs) | march chain | Spec 93 complete (93.1-93.4), plus two incidental fixes — see `Shipped`. |
| 12-24 20:53 → 01:18 (~4h25m) | — | Gap, no tick. |
| 12-25 01:18 | march | Dispatched the chain below. |
| 12-25 01:33 → 03:01 (~1h30m, 7 chained runs) | march chain | Spec 94 complete (94.1-94.4), critique pass 60 and 61, then spec 95 chunked and its first two chunks (95.1-95.2) landed — see `Shipped`. |
| 12-25 10:27 | march | No-op: "ceiling (the 24h cloud commit budget is spent)" — 63/60 weighted budget. |
| 12-25 10:27 → now (~6h50m) | — | Gap, no tick (this digest tick running now); two expected 3-hourly cron slots quiet, within the documented GitHub schedule-throttling tolerance — heartbeat ran clean at 13:43. |

## Shipped

- **93** spec complete (93.1-93.4): an unlinked terminal
  session's car names the line to paste, `POST /api/train`
  resume brings back what a train parked, the train dock draws
  a parked car as paused and pause now steers a linked terminal
  session too, and the dock drops its dead cancel action — plus
  two incidental fixes in the same chain: `npx make`'s online
  commit signs by env (not just `-c user.name=`), and
  `packages/cli` test subprocesses isolate git's global config
  (#220). The durable gap left for `/expand`: whether a stuck
  train should offer "Resume all" by itself, never answered.
- **94** spec complete (94.1-94.4): the tab title and favicon
  carry the live open-question count, Settings gains the
  three-way notification choice, a waiting question gets a
  desktop notification (wired into the shell, with a warn-phase
  gating fix and a localStorage election claim), and a fired
  notification now closes everywhere its ask is answered or
  closed. The durable gap left for `/expand`: whether the
  six-minute default window should stretch while the owner is
  known to be away, never answered.
- **95** in progress (95.1-95.2 of 4): `GET /api/away` (the
  night's headline and shipped list) and the While You Were
  Away screen at `/away`, then its needs-you panel (closes A4)
  and a what-comes-next line (Design, no A-ID). 95.3 (failed/
  stalled section) and 95.4 (opens itself after 8h away) still
  open.
- Process: critique pass 59 (2 findings: 0 high, 1 med, 1 low),
  pass 60 (2 findings: 0 high, 2 med, 0 low), pass 61 (3
  findings: 0 high, 2 med, 1 low).

## Queues now

- **Build plan:** 21 specs, 4 chunks left, 1 held (73.1/73.2,
  local-session-only `/doctor prompt-audit`). Held lane also
  carries 113-116, auto-promoted, veto until 2026-12-25 — today
  is the last day of that window. Next ready chunk: **95.3**
  (failed/stalled section, closes A2).
- **AUDIT:** 7 pending (up from 5 — two new LOW rows added from
  spec closes, not a full sweep), pass 159, last full refresh
  2026-12-23 17:39 UTC (~47h50m ago — just under the 48h
  threshold; next digest refreshes if still stale). Top finding
  unchanged: `[MED, 5.6]` `templates/.github/CLOUD_LOOP.md:583`'s
  failure table still doesn't name the five causes spec 91
  shipped.
- **CRITIQUE:** 22 pending, last pass 17h ago (pass 61).
- **CANDIDATES:** 13 pending (2 >21d), oldest 51d (proposed
  2026-11-05). No cut this window (`promote.mjs cuts --since
  2026-12-24` → none).
- **Support (fix-all):** 0 open user issues · first response
  none (0 opened in 7d) · close none in 7d.
- **Improve:** `bold` · overrides: Support fix-all, Promote
  aged, Generators 7 listed, stall_action promote, loop on,
  Research 3d.

## Unreleased CLI fixes

31 since `cli-v0.7.0`: `4ae6ecba` feat: what comes next line on
While you were away (95.2, Design, no A-ID), `554342d9` feat:
needs-you panel on While you were away (95.2, closes A4),
`b35c0798` feat: While you were away screen, reachable at /away
(95.1), `22928da3` feat: GET /api/away — the night's headline
and shipped list (95.1), `6f352185` fix: close a fired
notification everywhere its ask is answered or closed,
`1c1c948f` fix: gate the warn phase, re-check canFire, and add a
localStorage claim to the election, `8bca7684` feat: wire the
waiting-question notification into the shell, `11e4042b` feat: a
waiting question's desktop notification, pure rules, `9759e3b2`
feat: Settings gains the three-way notification choice (94.2),
`783f8e71` feat: tab title and favicon carry the live
open-question count (94.1), `8243192b` fix: Fleet drops the dead
cancel action from the train dock (93.4), `c73313ac` docs:
POST /api/train is no longer MISSING (93.4), `3c642563` feat:
POST /api/train pause steers a linked terminal session too
(93.3), `4df5f89b` feat: fleet train draws a parked terminal car
as paused (93.3), `d7ad3a97` feat: POST /api/train resume brings
back what this train parked (93.2), `00029f51` fix: npx make's
online commit signs by env, not just -c user.name=, `731a9bec`
fix: packages/cli test subprocesses isolate git's global config
(#220), `31d12ad6` feat: 93.1 an unlinked terminal session's car
names the line to paste, `453733bc` feat: 93.1 POST /api/train
pauses every hosted session, plus 12 more from spec 92 and
earlier (unchanged since yesterday's digest).

## Needs you

- No escalate lines (0 open user issues).
- Veto window: 113 "Owner mode's no-merge-gate tradeoff is
  stated, not implicit" (`#216`), 114 "A lane's loop shape is
  named, not implicit" (`#217`), 115 "A new verify leg is
  designed to block real risk, not add noise" (`#218`), 116
  "Automated review names its blind spots, not just its effort
  level" (`#219`) — all still open, veto until 2026-12-25 (today
  is the last day), 0 awaiting, none past window. Sweep this
  tick: 0 of 4 auto-promoted (nothing newly due).
- Candidate queue silting trigger is active (113-116 are still
  in their veto window, and the oldest pending candidate is 51d,
  past the 45d threshold): 13 pending (2 >21d), oldest 51d
  (proposed 2026-11-05) — no new recurrence to re-evidence
  today; still awaiting `/oversight`.
- Motion: `pulse.mjs --motion` reads `ok` (2026-W52 already
  reaches the floor) — no stall.
- No open `[needs-user-call]` rows.
- Secrets rotation log: 0 events (local-only check; nothing to
  rotate).

## Today's intent

Next ready chunk is **95.3** (While You Were Away's
failed/stalled section, closes A2) — straightforward once
`/march` has cloud-ceiling headroom again. Top AUDIT finding is
still `[MED, 5.6]` `templates/.github/CLOUD_LOOP.md:583` — the
failure-mode table only says "Tick hit a real error" where the
issue itself (and the Cloud loop screen) already names one of
five specific causes.

## Tuning proposals

None. Today's pulse showed every gate working as designed: the
24h ceiling correctly no-op'd the 10:27 tick right after two
back-to-back chains shipped three specs (63/60 weighted
budget), the ~6h50m quiet gap since sits inside the already-
acknowledged cron-scheduling tolerance (spec 79's lock) with the
heartbeat still green, quota headroom is comfortable despite the
jump (0.59, allowed), motion sits at the floor, and Support is
empty. No new mistuning evidence to file.
