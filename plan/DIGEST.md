# Digest — 2026-12-29

> Written nightly by `/digest` (see `skills/digest.md`).
> Overwritten whole each pass; history lives in git.

## Headline

A full day on the chain: spec 96 finished its last chunk,
spec 97 (`/undo <NN.k> <reason>`) went from chunked to spec
complete across four built-and-landed chunks, and spec 98
(answer the loop from your phone) got chunked with a tick
still running now — `seven_day` quota utilization climbed from
0.01 to 0.71 of the 0.80 cap on the strength of it, with one
~10h daytime gap where GitHub's own cron just didn't fire
(march and heartbeat both missed slots, recovered on their
own, nothing stalled).

## While you were out

`seven_day utilization: 0.71 (allowed, resets
2027-01-04T08:00:00Z)` — up from last digest's 0.01; still
under the 0.80 `NEXUS_QUOTA_MAX` ceiling.

Window: since the last digest commit (2026-12-28 21:06 UTC) —
about 21h.

| Window (UTC) | Verb | Outcome |
|---|---|---|
| 12-28 21:06 → 22:24 (~1h18m) | — | Gap, no tick. |
| 12-28 22:24 → 22:48 | march | 96.4 built, closed, settled — spec 96 complete. |
| 12-28 22:48 → 22:52 | march chain | Spec 97 chunked (4 chunks). |
| 12-28 22:52 → 23:25 | march chain | 97.1 built (`undo.mjs`, skill, gate wiring), closed, settled. |
| 12-28 23:25 → 12-29 07:01 (~7h36m) | — | Gap, no tick (overnight). |
| 12-29 07:01 → 07:12 | march | 97.2 built (conflict refusal names the later chunk), closed, settled. |
| 12-29 07:12 → 17:14 (~10h2m) | — | Gap — three scheduled slots (cron `17 */3 * * *`, also one heartbeat slot) never fired; GitHub-side cron drop/delay, not a quota or ceiling block (utilization was near-zero the whole stretch). Recovered on its own. |
| 12-29 17:14 → 17:29 | march | 97.3 built (migration-holding range refuses by name), closed, settled. |
| 12-29 17:29 → 17:53 | march chain | 97.4 built (Changes screen undo preview), closed, settled. |
| 12-29 17:53 → 18:03 | march chain | Spec 97 settled — spec complete. |
| 12-29 18:03 → 18:11 | march chain | Spec 98 chunked (3 chunks). |
| 12-29 18:11 → now | march chain | In progress — started just before this digest tick; not yet landed. |

Heartbeat: 5/5 recent runs green; last at 07:02 UTC, the next
(due ~12:15 by its own 6h cron) fell in the same GitHub-side
gap as march's missed slots and hasn't fired since — no
flatline alarm, since march itself kept shipping either side
of the gap.

## Shipped

- **96** spec complete (96.4): a closed chunk's archive line
  now opens its range read-only from the Plan's Changes view —
  the same diff screen a live session uses, reused rather than
  rebuilt.
- **97** spec complete (97.1-97.4): `/undo <NN.k> <reason>`
  reverts a chunk's archived range as one new commit, gated and
  landed per owner mode (97.1); a later chunk that touched the
  same lines refuses it by name instead of just a sha (97.2); a
  range holding a migration refuses it, pointing at the recovery
  playbook (97.3); and the Changes screen's closed-chunk view
  now previews the same guards before anything is written
  (97.4). Open question left for `/expand`: whether undoing a
  contributor's chunk should open a pull request even in owner
  mode.
- **98** chunked (3 chunks, not yet built): mirror every open
  durable question as a GitHub issue (98.1), read the owner's
  reply and apply it next tick (98.2), refuse a reply that
  looks like a key (98.3).
- Process: no critique or audit pass this window (pass counts
  unchanged); two refill generator rows landed in AUDIT
  (issue-age SLA rows for #220/#221).

## Queues now

- **Build plan:** 18 specs, 5 chunks left, 1 held (73.1,
  local-session-only `/doctor prompt-audit`, since 2026-12-23,
  max_age 14d). Next ready chunk: **98.1**.
- **AUDIT:** 15 pending (up from 13 — two new issue-age SLA
  rows for #220/#221), pass 160, last pass 2026-12-28 — not
  stale (<48h), not refreshed this tick. Top finding unchanged:
  `[HIGH, 7.2]` `templates/claude/settings.json` /
  `.claude/settings.json`'s `Read(.env.*)` deny glob also
  blocks reading `.env.example`.
- **CRITIQUE:** 25 pending, last pass 42h ago (pass 63) —
  unchanged since last digest.
- **CANDIDATES:** 13 pending (3 >21d), oldest 55d (proposed
  2026-11-05). No cut this window (`promote.mjs cuts --since
  2026-12-28` → none).
- **Support (fix-all):** 0 open user issues · first response
  none (0 opened in 7d) · close none in 7d.
- **Improve:** `bold` · overrides: Support fix-all, Promote
  aged, Generators 7 listed, stall_action promote, loop on,
  Research 3d.

## Unreleased CLI fixes

52 since `cli-v0.7.0`: `1ea0e031`/`b2cb6028` feat: undo preview
on the Changes screen's closed-chunk view (97.4), `75b54346`
feat: open a closed chunk's archive range in the Plan's Changes
view (96.4), `57d51e16` feat: serve a closed chunk's fixed
range at `GET /api/diff`, `4a823ea4` feat: thread a closed
chunk's archive range into the plan board's model, `7c7bfcbb`
feat: diff a closed chunk's archive range from git history
alone, `931e4d3a` feat: wire a diff-line comment to the session
and its tug state, `76f9d86c` feat: DiffView grows an optional
per-line comment affordance, `b69cca3f` feat: add
`server.steer` for an owner line to one session, `f655db68`
feat: compose a line comment's owner line and find its tug,
`d6ef7797` feat: a vault value in a changed file's diff is
masked (96.2), `a5c416c5` feat: Changes view in the cockpit
(96.1), plus 41 more since spec 95 and earlier (unchanged since
the last digest).

## Needs you

- No escalate lines (0 open user issues).
- Veto window: clean (no auto-promoted Held lines waiting).
  Sweep this tick: auto-promoted none (nothing newly due).
- Candidate queue silting trigger is still active (oldest
  pending candidate 55d, past the 45d threshold; 3 of 13
  pending >21d): still awaiting `/oversight`. Not a new
  proposal — same gap as the last two digests.
- Motion: `pulse.mjs --motion` reads `ok` (55 shipped this week
  against a floor of 7.5) — no stall.
- No open `[needs-user-call]` rows.
- Secrets rotation log: 0 events (nothing to rotate).

## Today's intent

Next ready chunk is **98.1** (mirror every open durable
question as one GitHub issue, closes A1/A4 — no `needs`, first
chunk of spec 98). Top AUDIT finding is unchanged: `[HIGH, 7.2]`
the `Read(.env.*)` deny glob in both `templates/claude/
settings.json` and this repo's own `.claude/settings.json` also
blocks `.env.example`, even though `guard.mjs` deliberately
treats that file as safe to read — still worth the narrow fix
(`Read(.env)` / `Read(.env.workspace)` instead of the blanket
glob).

## Tuning proposals

None new. The ~10h daytime gap where GitHub dropped three
march cron slots and one heartbeat slot is the kind of thing
the realized-cadence alarm (`heartbeat.yml`) already watches
for over a 72h window — this single gap recovered on its own
(march resumed and shipped through 97 and into 98 the moment a
slot fired again) and didn't trip that alarm, so it isn't filed
as a new candidate. Everything else measured clean: quota
headroom used productively without hitting the ceiling, motion
sits well above the floor, and Support is empty.
