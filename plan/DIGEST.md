# Digest — 2026-12-08

> Written nightly by `/digest` (see `skills/digest.md`).
> Overwritten whole each pass; history lives in git.

## Headline

An early-morning burst — three motion-stall auto-promotions
(specs 81/82/83), a critique pass that landed three same-day
doc fixes plus a fourth fix closing the Welcome mobile-CTA
regression (#182) — gave way to a 12h36m quiet stretch
(05:43→18:19 UTC) that tripped heartbeat's flatline alarm
again (#183, the tenth recurrence of the exact gap spec 83 was
just promoted to fix), after which `/expand` pass 40 named the
Welcome screen's own fix-creates-regression cycle (three
rounds, three single-property CSS patches) as a new candidate.

## While you were out

`seven_day utilization: 0.49 (allowed, resets
2026-12-14T08:00:00Z)`.

Window: since the last digest commit (2026-12-08 00:01:03
UTC).

| Tick (UTC) | Verb | Outcome |
|---|---|---|
| 04:22 → 04:28 | march → promote (aged) | `1a01e6f` auto-promoted spec 81 (builder-drift-checkpoint) behind a 2-day veto window — opens #176. |
| 04:28 → 04:34 | march (chain) → promote (aged) | `b24dbf2` auto-promoted spec 82 (builder-retry-cap) — opens #177. |
| 04:34 → 04:38 | march (chain) → triage | `7da6fdb` closed #175 (flatline alarm, filed 01:58) as schedule throttling, not a code defect — ninth recurrence of that read. |
| 04:38 → 04:54 | march (chain) → promote (aged), then critique | `bb2d6ed` auto-promoted spec 83 (flatline-lock) — opens #178; same run continued into `74dba73`, critique pass 46 (4 findings: 2 HIGH, 1 MED, 1 LOW; dry-run adoption + a GUI walk). |
| 04:54 → 05:05 | march (chain) → iterate | `5da19c4` closed the adopt.md greenfield-routing AUDIT row — closes #179. |
| 05:05 → 05:12 | march (chain) → iterate | `b848b0d` closed the README `.gitattributes`/`.gitignore` row — closes #180. |
| 05:12 → 05:20 | march (chain) → iterate | `d1cd58d` closed the new-project.md remote-check ordering row — closes #181. |
| 05:20 → 05:36 | march (chain) → iterate | `f51d23d` closed the Welcome mobile-CTA row (4th recurrence) by dropping the `order: -1` override — closes #182. |
| 05:36 → 05:43 | march (chain) | no-op — nothing left ready. |
| *(gap)* | — | **no `march` run logged at all for 12h36m** — every 3-hourly slot between 05:43 and 18:19 missed outright, the largest gap of this shape yet. |
| 18:19 → 18:28 | march → triage | `eaae015` routed #183 (new flatline alarm, filed 18:21) to spec 83 as a Findings note rather than a duplicate AUDIT row. |
| 18:28 → 18:33 | march (chain) | no-op — nothing left ready. |
| 18:33 → 18:43 | march (retry) → expand | `faefee7` pass 40 — filed 1 candidate (Welcome mobile CSS's fix-creates-regression cycle). |
| 18:43 → 18:51 | march (chain) | no-op — nothing left ready. |

`heartbeat` ran twice this window: 01:57 UTC (opened #175, the
flatline this window's first triage tick closed) and 18:21 UTC
(opened #183, the flatline this window's last triage tick
routed to spec 83). Both landed clean.

## Shipped

- `1a01e6f`, `b24dbf2`, `bb2d6ed` — three motion-stall
  auto-promotions (`stall_action: promote` under open issue
  #174): specs 81 (builder-drift-checkpoint), 82
  (builder-retry-cap) and 83 (flatline-lock), each written
  unchunked behind a 2-day veto window (#176, #177, #178, all
  veto until 2026-12-10).
- `7da6fdb` triage closed #175 (flatline alarm) as schedule
  throttling, not a code defect — same read as #93, #128,
  #163, #166, #167.
- `74dba73` critique pass 46: 4 findings (2 HIGH, 1 MED, 1
  LOW) from a dry-run adoption plus a GUI walk (72 screens, 0
  mechanical findings). Three of the four landed same-window:
  - `5da19c4` adopt.md's greenfield/brownfield test swapped a
    conjunct that could never fire for adopt.md's own
    guaranteed audience for one that actually discriminates
    (closes #179).
  - `b848b0d` README's adoption file list gains
    `.gitattributes`/`.gitignore` (closes #180).
  - `d1cd58d` new-project.md's remote-check paragraph now
    precedes the mode-choice step it gates (closes #181).
  - The fourth (HIGH, ui-comprehension — Welcome's mobile CTA
    below the fold) landed as `f51d23d` below.
- `f51d23d` fix(cli): dropped the `.ob-visual { order: -1; }`
  override that buried the Welcome mobile CTA below the fold —
  fourth distinct symptom on this screen's mobile layout since
  spec 80 closed "0 findings" on 2026-12-02 (closes #182).
- `eaae015` triage routed #183 (tenth flatline-alarm
  recurrence) to spec 83 as a Findings note instead of a
  duplicate AUDIT row.
- `faefee7` expand pass 40 filed one new candidate: the
  Welcome screen's mobile CSS has now traded one visibility
  bug for another three times (da4d724 → spec 80 → 5957c30 →
  #182) — proposes documenting the ordering/visibility
  contract and adding the route to the walk's regression set.
- No spec chunk closed. Spec 73 is unchanged (73.1 still needs
  an interactive `/doctor prompt-audit` run); specs 81/82/83
  are new but unchunked and behind their veto windows.

## Queues now

- **Build plan:** 4 specs, 2 chunks left, 0 held chunks. 73.1
  still needs an interactive `/doctor prompt-audit` run; 73.2
  waits on it. Specs 81/82/83 sit in the Held lane
  (auto-promoted, veto until 2026-12-10) and aren't chunked
  yet.
- **AUDIT:** 2 pending (both LOW, 2.7–2.8: the two remaining
  onboarding-welcome ui-comprehension rows), last pass
  2026-12-08 (pass 149, today) — fresh.
- **CRITIQUE:** 9 pending (all LOW), last pass 2026-12-08
  (pass 46, today) — fresh.
- **CANDIDATES:** 19 pending (5 >21d), oldest 159d (proposed
  2026-07-03).
- **Support (fix-all):** 0 open user issues · first response
  none (0 opened in 7d) · close none in 7d.
- **Improve:** `bold` · overrides: Support fix-all, Promote
  aged, Generators 7 listed, stall_action promote, loop on,
  Research 3d.

## Unreleased CLI fixes

25 since `cli-v0.6.5` (1 new this window — `f51d23d`) —
`f51d23d` fix(cli): welcome's mobile CTA stops hiding behind
the loop diagram, `b4a1498` fix(cli): inbox two-column grid
gets a mobile breakpoint, `5957c30` fix(cli):
`/onboarding/welcome` — mobile loop diagram renders before the
CTA, `7279971` fix(cli): `/design` — mobile header shows the
page label, not just the repo name, `0f2a559` fix(cli):
onboarding stepper shows the current step's hint on mobile,
`11e94ca` fix(cli): onboarding stepper — mobile 'Next' hint
reads after the current step, `c38300f` fix(cli): onboarding
stepper — mobile current-step star sits inline, not floating,
`31189d9` fix(cli): `/board` — empty-state CTA matches the
toolbar's wording, `a3ee42c` fix(cli): `/board` — mobile grid
stacks instead of squeezing the main column, `1245523`
fix(cli): `/board` — size badges and claims phase words get a
legend, `a01871a` fix(cli): onboarding stepper names the next
step on mobile, `ec03e70` fix(cli): onboarding stepper steps
get a hover hint, `0ad7117` fix(cloud): runClean decodes
stdout/stderr once, not per chunk, `3962535` fix(cli):
onboarding Welcome mobile footer scrolls instead of clipping,
`6b1a5da` fix(cli): hono 4.13.19 and `@hono/node-server` 2.1.11
in the lockfile, clearing seven advisories, `da4d724` fix(cli):
onboarding stepper shows a step count instead of clipping on
mobile, `9213170` fix(cli): Fleet tile phase track titles
disambiguate the two "Q" segments, `00b0a69` fix(cli):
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

- No escalate lines (0 open user issues).
- auto-promoted 81 "Whether the chunk-build loop needs a
  checkpoint before the final gate" (veto until 2026-12-10,
  `#176`), auto-promoted 82 "Whether the builder's own brief
  states a retry cap before it escalates" (veto until
  2026-12-10, `#177`), and auto-promoted 83 "Whether the
  flatline alarm needs the same lock the realized-cadence
  alarm already carries" (veto until 2026-12-10, `#178`), 0
  awaiting — all three Held lines still in window (0 of 3
  due). Candidate queue silting: 19 pending (5 >21d), oldest
  159d (proposed 2026-07-03) — net down 2 from this morning's
  digest (down 3 for today's three promotions, up 1 for
  today's expand candidate); no cut landed this window
  (`promote.mjs cuts --since 2026-12-08` → none).
- motion stalled: shipped 6 / baseline 32.5 · 2026-W49 against
  2026-W45..2026-W48 (2 so far in 2026-W50); floor 16.25 — #174
  stays open until a week recovers. `stall_action promote` ran
  three times this window (specs 81/82/83) rather than
  stalling silently.
- `#183` (tenth flatline-alarm recurrence) is routed to spec
  83 as a Findings note and left open per `triage:planned` —
  spec 83 (already auto-promoted, Held above) is the fix
  already in flight.
- No blocked rows, no open needs-user issues, no open
  `[needs-user-call]` rows.
- Nothing to rotate — the secrets-audit log is local, so this
  cloud run skips it.

## Today's intent

No cloud-pickable chunk: spec 73.1 still needs a
local/interactive session (`/doctor prompt-audit`) and 73.2
waits on it; specs 81/82/83 are unchunked and behind their
veto windows until 2026-12-10. The top AUDIT finding is `[LOW,
2.8]` `/onboarding/welcome` @ desktop — the "other agent" path
reads as inert footnote text, not a control, in
`packages/cli/src/screens/onboarding/Welcome.jsx`.

## Tuning proposals

None. The 12h36m cron gap is the same shape the loop's own
cadence alarm already polices (72h, <40% realized hasn't
fired) and the same shape the just-promoted spec 83
(flatline-lock) exists to fix mechanically — filing a second,
overlapping tuning for the same signal would be churn, not
improvement. The motion stall (#174) already has a designed
response (`stall_action promote`) that ran three times this
window exactly as designed.
