# Digest — 2026-12-28

> Written nightly by `/digest` (see `skills/digest.md`).
> Overwritten whole each pass; history lives in git.

## Headline

A 2.3-day quiet stretch — eight straight scheduled ticks
no-op'd on the weekly quota cap (`seven_day` utilization 0.92
≥ 0.8) after the last digest's three-spec push used up the
window — ended cleanly at 08:00 UTC today when the cached
reading's own window reset and the gate's stale-fail-open path
(`cc63b38`) let the next tick through; that tick then ran a
veto sweep (releasing specs 113-116 for real), a critique pass,
and an ~1h53m, 8-run chain that closed spec 95 and built spec
96 through its third of four chunks.

## While you were out

`seven_day utilization: 0.01 (allowed, resets
2027-01-04T08:00:00Z)` — a fresh weekly window, barely touched
yet; last digest's 0.59 climbed to 0.92 before resetting.

Window: since the last digest commit (2026-12-25 17:21 UTC) —
about 3 days 3.5 hours.

| Window (UTC) | Verb | Outcome |
|---|---|---|
| 12-25 17:21 → 18:42 (~1h20m) | — | Gap, no tick. |
| 12-25 18:42 | march | No-op: ceiling (the 24h cloud commit budget was still spent from the prior chain). |
| 12-25 18:42 → 12-26 01:09 (~6h25m) | — | Gap, no tick. |
| 12-26 01:09, 09:53, 17:39, 21:46; 12-27 05:40, 13:11, 19:43; 12-28 01:02 (8 scheduled ticks, ~6-8h apart) | march | No-op each: quota (`seven_day` utilization 0.92 ≥ `NEXUS_QUOTA_MAX` 0.8) — the whole ~2.3-day gap below. |
| 12-28 01:02 → 11:24 (~10h20m) | — | Gap, no tick (quota window still open). |
| 12-28 11:24 | march | Quota gate's cached reading finally past its reset (08:00 UTC), fails open per `cc63b38`: veto sweep (vetoed 0, released 4), critique pass 62 (1 finding: 0 high, 1 med, 0 low), then dispatched the chain below. |
| 12-28 11:34 → 13:27 (~1h53m, 8 chained runs) | march chain | Spec 95 complete (95.3-95.4); refill (issue-age, cli-deps); spec 96 chunked and built through 96.3 of 4; critique pass 63 (2 findings: 1 high, 0 med, 1 low) — see `Shipped`. |
| 12-28 13:27 → now (~7h30m) | — | Gap, no tick (this digest tick running now); within normal schedule variance — heartbeat last green at 06:26. |

## Shipped

- **95** spec complete (95.3-95.4): the Failed/stalled section
  on While You Were Away (closes A2), `CauseBanner` moved into
  `cloud-settings/parts.jsx`, an Away rail entry with
  `awayDue` last-seen tracking, and auto-opening Away after
  eight hours away (once per load).
- **96** in progress (96.1-96.3 of 4): `diff.mjs` (changed
  files, before/after text, fold classification), `GET
  /api/sessions/:id/diff`, and the Changes view in the
  cockpit (96.1) — plus two incidental fixes caught in the
  same chunk (a renamed file's before-content was looked up at
  the old path; a committed symlink's target content was read
  as the file's after); a vault value in a changed file's diff
  is now masked (96.2, closes A5); and a diff-line comment now
  composes its owner line, finds its tug, wires `server.steer`
  for an owner line to one session, and `DiffView` grows the
  per-line comment affordance (96.3). 96.4 (a closed chunk's
  archive line opens its range in the same view) is the only
  chunk left — see `Today's intent`.
- Process: veto sweep (vetoed 0, released 4 — specs 113-116's
  veto window closed and they promoted for real), refill
  (issue-age, cli-deps generators), critique pass 62 (1
  finding: 0 high, 1 med, 0 low), pass 63 (2 findings: 1 high,
  0 med, 1 low).

## Queues now

- **Build plan:** 20 specs, 3 chunks left, 1 held (73.1,
  local-session-only `/doctor prompt-audit`, since 2026-12-23,
  max_age 14d). Next ready chunk: **96.4**.
- **AUDIT:** 13 pending (up from 12 — one new HIGH row pulled
  in from critique pass 63), pass 160, refreshed this tick (was
  stale: last pass 2026-12-23, ~5 days — see below). Top
  finding: `[HIGH, 7.2]` `templates/claude/settings.json` /
  `.claude/settings.json`'s `Read(.env.*)` deny glob also
  blocks reading `.env.example`, contradicting `guard.mjs`'s
  own carve-out.
- **CRITIQUE:** 25 pending, last pass 21h ago (pass 63).
- **CANDIDATES:** 13 pending (3 >21d), oldest 54d (proposed
  2026-11-05). No cut this window (`promote.mjs cuts --since
  2026-12-25` → none).
- **Support (fix-all):** 0 open user issues · first response
  none (0 opened in 7d) · close none in 7d.
- **Improve:** `bold` · overrides: Support fix-all, Promote
  aged, Generators 7 listed, stall_action promote, loop on,
  Research 3d.

## Unreleased CLI fixes

46 since `cli-v0.7.0`: `931e4d3a` feat: wire a diff-line
comment to the session and its tug state, `76f9d86c` feat:
DiffView grows an optional per-line comment affordance,
`b69cca3f` feat: add server.steer for an owner line to one
session, `f655db68` feat: compose a line comment's owner line
and find its tug, `d6ef7797` feat: a vault value in a changed
file's diff is masked (96.2, A5), `4e25b5d9`/`d4dc7305` fix:
renamed-file and symlink before/after lookup bugs, `a5c416c5`
feat: Changes view in the cockpit (96.1), `967b22c9` feat: wire
GET /api/sessions/:id/diff (96.1), `e53dbc40` feat: diff.mjs —
changed files, before/after text, fold classification (96.1),
`46d6b561` feat: auto-open Away after eight hours (95.4),
`fb56ba63` feat: awayDue last-seen tracking (95.4), `2a30c57f`
feat: add Away rail entry (95.4), `d788b88e` feat: Failed/
stalled section on While you were away (95.3, closes A2),
`f004ef13` feat: move CauseBanner into cloud-settings/parts.jsx
(95.3), plus 31 more since spec 93 and earlier (unchanged
since the last digest).

## Needs you

- No escalate lines (0 open user issues).
- Veto window: clean. 113 "Owner mode's no-merge-gate tradeoff
  is stated, not implicit" (#216), 114 "A lane's loop shape is
  named, not implicit" (#217), 115 "A new verify leg is
  designed to block real risk, not add noise" (#218), 116
  "Automated review names its blind spots, not just its effort
  level" (#219) all released today (veto sweep: vetoed 0,
  released 4) and are live, unchunked specs on
  `plan/README.md`. Sweep this tick: auto-promoted none
  (nothing newly due).
- Candidate queue silting trigger is active (the oldest pending
  candidate is 54d, past the 45d threshold; 3 of 13 pending
  >21d): still awaiting `/oversight`. Also re-evidenced today:
  the pending "heartbeat's cadence check counts a quota-gate-
  skipped tick as a successful run" candidate (score 4.8) hit
  the identical blind spot again, this time on `march.yml` —
  eight straight `success`-concluded no-op ticks over ~2.3
  days (see `While you were out`), with three green heartbeat
  runs inside that window never surfacing the silence. Not a
  new proposal (the detection gap is already filed); see
  `plan/CANDIDATES.md`'s re-evidence list.
- Motion: `pulse.mjs --motion` reads `ok` (2026-W53 already
  reaches the floor) — no stall.
- No open `[needs-user-call]` rows.
- Secrets rotation log: 0 events (nothing to rotate).

## Today's intent

Next ready chunk is **96.4** (a closed chunk's archive line
opens its range in the same view, closes A4) — small, no
`needs`, spec 96's last chunk. Top AUDIT finding is new this
pass: `[HIGH, 7.2]` the `Read(.env.*)` deny glob in both
`templates/claude/settings.json` and this repo's own
`.claude/settings.json` also blocks `.env.example`, even
though `guard.mjs` deliberately treats that file as safe to
read — worth a narrow fix (`Read(.env)` / `Read(.env.workspace)`
instead of the blanket glob) before an adopter's own agent
hits the same false block mid-bootstrap.

## Tuning proposals

No new proposal. One re-evidence: the pending heartbeat-
blind-spot candidate (score 4.8, `plan/CANDIDATES.md`) gained a
fresh, dated occurrence from this window's eight quota no-ops,
all `success`, all invisible to heartbeat — cited there with
the run numbers rather than refiled. Everything else measured
clean: the ceiling and quota gates both throttled correctly and
recovered on their own (the stale-fail-open fix worked exactly
as designed), motion sits at the floor, quota headroom is wide
open in the fresh window, and Support is empty.
