# Digest — 2026-12-24

> Written nightly by `/digest` (see `skills/digest.md`).
> Overwritten whole each pass; history lives in git.

## Headline

A one-hour evening chain finished spec 92 complete (92.2 →
92.5) and a cli-ci fix, then the 24h cloud ceiling correctly
no-op'd the next two ticks (62/60 weighted budget spent) — a
quiet, by-design day, and nothing chunked-and-ready sits behind
it either.

## While you were out

`seven_day utilization: 0.15 (allowed, resets
2026-12-28T08:00:00Z)` — comfortable headroom, up slightly from
yesterday's 0.1.

Window: since the last digest commit (2026-12-23 17:39 UTC) —
about 23h45m.

| Window (UTC) | Verb | Outcome |
|---|---|---|
| 12-23 17:39 → 20:39 (~3h) | — | Gap, no tick. |
| 12-23 20:39 → 22:15 (~1h35m, 5 chained runs) | march chain | Finished spec 92 (92.2-92.5), critique pass 58, and a board-titles/walk-ci fix — see `Shipped`. |
| 12-24 01:27 | march | No-op: "ceiling (the 24h cloud commit budget is spent)" — 62/60 weighted budget, correctly throttling right after the chain above. |
| 12-24 10:17 | march | No-op, same ceiling reason. |
| 12-24 10:17 → now (~7h) | — | Gap, no tick (this digest tick running now). |

## Shipped

All in the one evening chain, 2026-12-23 20:39-22:15 UTC:

- **92** spec complete (92.2-92.5): a landmark missing at a
  sibling viewport, an unescaped ellipsis clipping text, a
  declared-exception attribute that suppresses its matching
  finding, and `cli-ci` now fails red on any new walk finding
  — the durable gap left for `/expand`: the overlap check named
  alongside the other three in Design never got an A-ID or a
  chunk, and "three widths" stayed two.
- A follow-up fix in the same chain: board titles carry the
  one-tap escape, and walk-ci picks a stable scenario (plus a
  docs pointer from `walk.mjs` to its CI-gating sibling).
- Process: critique pass 58 (3 findings: 0 high, 2 med, 1 low).

## Queues now

- **Build plan:** 23 specs, 2 chunks left, 1 held (73.1, local-
  session-only `/doctor prompt-audit`). Held lane also carries
  113-116, auto-promoted 2026-12-23, veto until 2026-12-25.
  Next ready chunk: **none** — every other spec (93 first in
  priority order) still needs chunking before `/next top` has
  anything to pick.
- **AUDIT:** 5 pending, unchanged (pass 159, last full refresh
  2026-12-23, under 48h old — no refresh this tick). Top
  finding unchanged: `[MED, 5.6]`
  `templates/.github/CLOUD_LOOP.md:583`'s failure table still
  doesn't name the five causes spec 91 shipped.
- **CRITIQUE:** 15 pending, last pass 2026-12-23 (pass 58),
  ~41h ago.
- **CANDIDATES:** 13 pending (2 >21d), oldest 50d (proposed
  2026-11-05). No cut this window (`promote.mjs cuts --since
  2026-12-23` → none).
- **Support (fix-all):** 0 open user issues · first response
  none (0 opened in 7d) · close none in 7d.
- **Improve:** `bold` · overrides: Support fix-all, Promote
  aged, Generators 7 listed, stall_action promote, loop on,
  Research 3d.

## Unreleased CLI fixes

12 since `cli-v0.7.0`: `22dadd3a` docs: walk.mjs points to its
CI-gating sibling, `a18df6c2` fix: board titles carry the
one-tap escape; walk-ci picks a stable scenario, `1fb8827d`
feat: cli-ci runs the short walk and fails on a finding (A4),
`83440333` feat: factor totalFindings() out of walk's main(),
`12ce6c69` feat: a declared-exception attribute suppresses a
matching finding (92.4), `605e289a` feat: wire ellipsisOf into
domFacts, walkScreen and the top-of-file summary (92.3),
`1b0eb490` feat: ellipsisOf, the pure A3 finding rule for
clipped text (92.3), `c557548b` feat: a landmark missing at a
sibling viewport is a finding (92.2), `c2568146` feat: the
clipped check covers content elements, not just controls
(92.1), `6e701c9a` feat: a cloud-blocked demo scenario stages
the cause banner (91.3, A4), `548dc8ae` feat: Cloud loop screen
leads with the cause (91.3, A4), `869be773` feat: cloudLoop()
surfaces the open cause issue (91.3).

## Needs you

- No escalate lines (0 open user issues).
- Veto window unchanged from yesterday: 113 "Owner mode's
  no-merge-gate tradeoff is stated, not implicit" (`#216`), 114
  "A lane's loop shape is named, not implicit" (`#217`), 115 "A
  new verify leg is designed to block real risk, not add noise"
  (`#218`), 116 "Automated review names its blind spots, not
  just its effort level" (`#219`) — all still open, veto until
  2026-12-25, 0 awaiting, none past window. Sweep this tick: 0
  of 4 auto-promoted (nothing newly due).
- Candidate queue silting trigger is active (113-116 are still
  in their veto window, and the oldest pending candidate is
  50d, past the 45d threshold): 13 pending (2 >21d), oldest 50d
  (proposed 2026-11-05) — no new recurrence to re-evidence
  today; still awaiting `/oversight`.
- Motion: `pulse.mjs --motion` reads `ok` (2026-W52 already
  reaches the floor on last week's catch-up) — no stall.
- No open `[needs-user-call]` rows.
- Secrets rotation log: 0 events (local-only check; nothing to
  rotate).

## Today's intent

No chunk is ready right now: 73.1/73.2 stay held on the
owner's `/doctor prompt-audit`, and every other spec (93 first
in priority order) still needs chunking, so the next `/march`
tick falls through past `/next top` to critique, expand or
iterate instead. Top AUDIT finding is still `[MED, 5.6]`
`templates/.github/CLOUD_LOOP.md:583` — the failure-mode table
still only says "Tick hit a real error" where the issue itself
(and the Cloud loop screen) already names one of five specific
causes.

## Tuning proposals

None. Today's pulse showed every gate working as designed: the
24h ceiling correctly no-op'd two ticks right after the
evening's catch-up chain (62/60 weighted budget), quota
headroom is comfortable (0.15), motion sits at the floor, and
Support is empty. No new mistuning evidence to file.
