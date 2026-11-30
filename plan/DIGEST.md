# Digest — 2026-11-30

> Written nightly by `/digest` (see `skills/digest.md`).
> Overwritten whole each pass; history lives in git.

## Headline

A quiet day: two triage ticks closed the cadence-heartbeat
issue's 16th and 17th recurrences (`#158`, `#159`), one field
research pass filed two new candidates, and a fresh audit
sweep (pass 143) found nothing above the 3.0 floor and handed
off to `/expand` instead of manufacturing churn; nothing blocks
tonight's pass.

## While you were out

`seven_day utilization: 0.01 (allowed, resets
2026-12-07T08:00:00Z)`.

Window: since the last digest commit (2026-11-29 18:52:05 UTC).

| Tick (UTC) | Verb | Outcome |
|---|---|---|
| 11-30 00:09 → 00:14 | march → triage | `be4f6f3` — 1 issue routed (`#158` closed, heartbeat-cadence recurrence, the 16th). |
| 11-30 00:14 → 00:21 | march (chain) → research | `13012fd` — 2 field candidates filed (agent isolation over fan-out, read-only CI checkouts), 1 re-evidenced. |
| 11-30 00:21 → 00:27 | march (chain) | no-op — nothing ready; chain ended. |
| 11-30 08:15 → 08:24 | march | no-op — nothing ready. |
| 11-30 22:30 → 22:34 | march → triage | `045faeb` — 1 issue routed (`#159` closed, same recurrence/owner call, the 17th). |
| 11-30 22:34 → 22:42 | march (chain) → audit | `9905e54` — pass 143, no finding scores 3.0, handed to `/expand`. |
| 11-30 22:42 → 22:48 | march (chain) | no-op — nothing ready; latest completed tick. |

`heartbeat` ran clean throughout (5/5 sampled). Quiet gaps:
00:27 → 08:15 (~7h48m), 08:24 → 22:30 (~14h6m).

## Shipped

- Triage closed `#158` and `#159` — the 16th and 17th identical
  "heartbeat: march realized cadence below 40%" report since
  `#91`, each closed on the owner's standing call: the 3-hourly
  cron keeps delivering under 40% of its promised slots on
  purpose, because chained ticks, not the cron, carry the
  throughput. The fix already in flight is spec 79, Held below.
- Field research filed two new candidates (agent isolation plus
  a verify step over raw fan-out count; headless CI agents
  steered toward read-only checkouts and an explicit allowlist)
  and re-evidenced the pending "capping retries against a
  failing check" row with independent static-analysis evidence.
- `/iterate` ran a fresh audit sweep (pass 143, last pass was
  >24h old): the same 5 Pending LOW rows stay the top of the
  queue, nothing clears the 3.0 floor, so the posture (`bold`)
  routed the tick to `/expand` rather than inventing a finding.

## Queues now

- **Build plan:** 3 specs, 2 chunks left, 0 held (chunk-level).
  73.1 is still local-session-only (needs an interactive
  `/doctor prompt-audit` run); 73.2 waits on it; specs 79 and
  80 are Held (not yet chunked) behind their veto windows — no
  cloud-pickable chunk exists.
- **AUDIT:** 5 pending (all LOW: README voice/comprehension x2,
  a playbook forward-reference, two onboarding-welcome
  ui-comprehension rows), last pass 2026-11-30 (pass 143) — not
  stale.
- **CRITIQUE:** 5 pending, last pass 47h ago (pass 42).
- **CANDIDATES:** 16 pending (7 >21d), oldest 151d (proposed
  2026-07-03).
- **Support (fix-all):** 0 open user issues · first response
  none (0 opened in 7d) · close none in 7d.
- **Improve:** `bold` · overrides: Support fix-all, Promote
  aged, Generators 7 listed, stall_action promote, loop on,
  Research 3d.

## Unreleased CLI fixes

20 since `cli-v0.6.5` (none new this window) — `11e94ca`
fix(cli): onboarding stepper — mobile 'Next' hint reads after
the current step, `c38300f` fix(cli): onboarding stepper —
mobile current-step star sits inline, not floating, `31189d9`
fix(cli): /board — empty-state CTA matches the toolbar's
wording, `a3ee42c` fix(cli): /board — mobile grid stacks
instead of squeezing the main column, `1245523` fix(cli):
/board — size badges and claims phase words get a legend,
`a01871a` fix(cli): onboarding stepper names the next step on
mobile, `ec03e70` fix(cli): onboarding stepper steps get a
hover hint, `0ad7117` fix(cloud): runClean decodes
stdout/stderr once, not per chunk, `3962535` fix(cli):
onboarding Welcome mobile footer scrolls instead of clipping,
`6b1a5da` fix(cli): hono 4.13.19 and `@hono/node-server`
2.1.11 in the lockfile, clearing seven advisories, `da4d724`
fix(cli): onboarding stepper shows a step count instead of
clipping on mobile, `9213170` fix(cli): Fleet tile phase track
titles disambiguate the two "Q" segments, `00b0a69` fix(cli):
Oversight filter row scrolls instead of clipping on mobile,
`b348c6e` fix(cli): mobile Welcome loop diagram no longer
overlaps itself, `a36935f` fix(cli): the onboarding Welcome
headline wraps naturally on narrow phones, `49f54b5` fix(cli):
bump stale Fable 5.1 model id/label to Fable 5.2, `23c4632`
fix(test): feed.test.mjs's fixture commits stop drifting to
the loop's own git identity, `7767c92` feat(upgrade): sync
report cites CHANGELOG.md entries (61.3), `972fe48` fix(cli):
the favicon's own 404 stops showing up as a UI-walk finding,
`ca3c79f` feat: loop throughput (mirror-orphan generator,
depth promotion, product-first pick, Research `<n>d`).

## Needs you

- Issue `#133` (spec 76's mirror) is still stuck open, now
  ~5 days after spec 76 shipped (2026-11-25) — nobody has
  closed it by hand yet. The `spec-close` root cause is already
  filed as a candidate (`[score 5.5]`), not yet promoted.
- auto-promoted 79 "The realized-cadence alarm stops
  re-opening on an answer the owner already gave" (veto until
  2026-11-30, `#151`) and auto-promoted 80 "Onboarding Welcome's
  mobile screen stops shedding findings one patch at a time"
  (veto until 2026-12-01, `#154`), 0 awaiting — both Held lines
  still in window (0 of 2 due). Candidate queue silting: 16
  pending (7 >21d, oldest 151d) — already tracked by filed
  candidates, not a fresh finding.

## Today's intent

No cloud-pickable chunk: spec 73.1 still needs a
local/interactive session and 73.2 waits on it; specs 79 and
80 sit in their veto windows (until 2026-11-30 and 2026-12-01).
The top AUDIT finding is `[LOW, 2.4]` README.md:41-90 — "Three
doors in" promises three doors but a 4th sibling heading
("Used v1? On v2?") follows under the same `##`.

## Tuning proposals

None. Tonight's pulse shows no new mistuned gate: the cadence
alarm's repeated re-firing and the candidate queue's silting
are both already tracked candidates, and motion is `ok` against
the floor (45 shipped vs. baseline 22.5, 2026-W48; 0 so far in
W49).
