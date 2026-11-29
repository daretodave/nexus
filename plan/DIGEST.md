# Digest — 2026-11-29

> Written nightly by `/digest` (see `skills/digest.md`).
> Overwritten whole each pass; history lives in git.

## Headline

A quiet-then-busy day: one chain closed the heartbeat-cadence
issue's 14th and 15th recurrences (`#152`, `#157`), ran
critique pass 42 (5 findings, the high and med fixed same-day)
and two expand passes (34 auto-promoting spec 80 — the
onboarding Welcome patch-pattern itself — into its veto
window), then landed a 6th ad-hoc `/onboarding/welcome` fix
after that promotion; nothing blocks tonight's pass.

## While you were out

`seven_day utilization: 0.09 (allowed, resets
2026-11-30T08:00:00Z)`.

Window: since the last digest commit (2026-11-28 18:23:30 UTC).

| Tick (UTC) | Verb | Outcome |
|---|---|---|
| 11-28 23:39 → 23:43 | march → triage | `5cbd8ad` — 1 issue routed (`#152` closed, heartbeat-cadence recurrence, the 14th, same owner call as `#149`/`#145`/`#144`/`#143`/`#139`/`#137`/`#132`/`#131`/`#130`/`#129`/`#127`/`#96`/`#91`). |
| 11-28 23:43 → 23:55 | march (chain) → fix | `c38300f` — onboarding stepper: mobile current-step star sits inline, not floating. |
| 11-28 23:55 → 00:02 | march (chain) → expand | `4d5e019` — pass 33, 0 new, 1 re-evidenced. |
| 11-29 00:02 → 00:13 | march (chain) → expand | `b7d0127` — pass 34, 0 new, auto-promoted spec 80 (veto until 2026-12-01). |
| 11-29 00:13 → 00:25 | march (chain) → critique | `7533bd5` — pass 42, 5 findings (1 high, 1 med, 3 low). |
| 11-29 00:25 → 00:33 | march (chain) → docs | `657d94e` — new-project playbook: hooks arm after `package.json` exists, not before (closes `#155`). |
| 11-29 00:33 → 00:46 | march (chain) → fix | `11e94ca` — onboarding stepper: mobile 'Next' hint reads after the current step. |
| 11-29 00:46 → 00:51 | march (chain) | no-op — nothing ready; chain ended. |
| 11-29 07:23 → 07:31 | march | no-op — nothing ready. |
| 11-29 17:48 → 17:52 | march → triage | `8b1c450` — 1 issue routed (`#157` closed, same recurrence/owner call, the 15th). |
| 11-29 17:52 → 17:58 | march (chain) | no-op — nothing ready; latest completed tick. |

`heartbeat` ran clean throughout (5/5 sampled). One long
chain: 23:39 → 00:51 (~1h12m: 1 triage + 2 fixes + 2 expand
passes + 1 critique pass + 1 docs fix + 1 no-op). Quiet gaps:
00:51 → 07:23 (~6h32m), 07:31 → 17:48 (~10h17m), 17:52 → now
(~1h).

## Shipped

- Triage closed `#152` and `#157` — the 14th and 15th
  identical "heartbeat: march realized cadence below 40%"
  report since `#91`, each closed on the owner's standing
  call: the 3-hourly cron keeps delivering under 40% of its
  promised slots on purpose, because chained ticks, not the
  cron, carry the throughput. The fix already in flight is
  spec 79, Held below.
- Two more onboarding `/onboarding/welcome` mobile stepper
  fixes landed (current-step star sits inline; 'Next' hint
  reads after the current step) — the second (`11e94ca`)
  shipped *after* `expand` auto-promoted spec 80 to flag this
  exact one-patch-at-a-time pattern, so the screen just grew a
  6th ad-hoc fix on top of the four the spec already named.
- `docs`: `playbooks/new-project.md` fixed so hooks arm after
  `package.json` exists instead of before (closes `#155`).
- `expand` pass 33 (0 new, 1 re-evidenced) and pass 34 (0 new,
  auto-promoted spec 80 into the Held lane, `#154`, veto until
  2026-12-01) — the roadmap's Held lane now carries two specs
  (79, 80).
- `critique` pass 42: 5 findings (1 high, 1 med, 3 low); the
  high (hooks-arm ordering) and med (stepper 'Next' hint order)
  were fixed same-day, leaving 5 LOW findings pending across
  `plan/CRITIQUE.md`/`plan/AUDIT.md`.

## Queues now

- **Build plan:** 3 specs, 2 chunks left, 0 held (chunk-level).
  73.1 is still local-session-only (needs an interactive
  `/doctor prompt-audit` run); 73.2 waits on it; specs 79 and
  80 are Held (not yet chunked) behind their veto windows — no
  cloud-pickable chunk exists.
- **AUDIT:** 5 pending (all LOW: README voice/comprehension x2,
  a playbook forward-reference, two onboarding-welcome
  ui-comprehension rows), last pass 2026-11-29 (pass 142) — not
  stale.
- **CRITIQUE:** 5 pending, last pass 19h ago (pass 42).
- **CANDIDATES:** 14 pending (7 >21d), oldest 150d (proposed
  2026-07-03).
- **Support (fix-all):** 0 open user issues · first response
  none (0 opened in 7d) · close none in 7d.
- **Improve:** `bold` · overrides: Support fix-all, Promote
  aged, Generators 7 listed, stall_action promote, loop on,
  Research 3d.

## Unreleased CLI fixes

20 since `cli-v0.6.5` (2 new this window: `11e94ca`, `c38300f`)
— `11e94ca` fix(cli): onboarding stepper — mobile 'Next' hint
reads after the current step, `c38300f` fix(cli): onboarding
stepper — mobile current-step star sits inline, not floating,
`31189d9` fix(cli): /board — empty-state CTA matches the
toolbar's wording, `a3ee42c` fix(cli): /board — mobile grid
stacks instead of squeezing the main column, `1245523` fix(cli):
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
  ~4 days after spec 76 shipped (2026-11-25) — nobody has
  closed it by hand yet. The `spec-close` root cause is already
  filed as a candidate (`[score 5.5]`), not yet promoted.
- auto-promoted 79 "The realized-cadence alarm stops
  re-opening on an answer the owner already gave" (veto until
  2026-11-30, `#151`) and auto-promoted 80 "Onboarding
  Welcome's mobile screen stops shedding findings one patch at
  a time" (veto until 2026-12-01, `#154`), 0 awaiting — both
  Held lines still in window (0 of 2 due). Candidate queue
  silting: 14 pending (7 >21d, oldest 150d) — already tracked
  by filed candidates, not a fresh finding.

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
are both already tracked candidates, spec 80's own
after-promotion 6th patch is plan narrative rather than a gate
defect, and motion is `ok` against the floor (50 shipped vs.
baseline 22.5, 2026-W47; 45 so far in W48).
