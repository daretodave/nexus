# Digest — 2026-12-10

> Written nightly by `/digest` (see `skills/digest.md`).
> Overwritten whole each pass; history lives in git.

## Headline

Two motion-stall auto-promotions (specs 84 and 85) and a
critique pass that closed a HIGH cloud-badge mismatch (#186)
bracketed a 14h44m overnight gap with no `march` tick at all —
the tenth recurrence of the same flatline shape (#183), settled
as already-diagnosed rather than re-opened.

## While you were out

`seven_day utilization: 0.5 (allowed, resets
2026-12-14T08:00:00Z)`.

Window: since the last digest commit (2026-12-08 22:05:11
UTC).

| Tick (UTC) | Verb | Outcome |
|---|---|---|
| 05:42 → 05:55 | march → settle, promote (stall), research, audit | `e8c5cbf` auto-promoted spec 84 (claim-needs-check) behind a veto window until 2026-12-11 — opens #184; same run continued into `d7d75e0` (wrote spec 83's Findings note for #183's tenth flatline recurrence), `2d8a864` (2 new field-research candidates), and `65e5de6` (audit pass 150 — no finding reaches the 3.0 floor, handed to expand; header bump only). |
| 05:55 → 06:00 | march (chain) → promote (stall, again) | `a532ee8` auto-promoted spec 85 (pick-order-check) behind a veto window until 2026-12-11 — opens #185 (motion-stall #174 still open; `stall_action promote` ran a second time this tick). |
| 06:00 → 06:09 | march (chain) → critique | `8eaa421` pass 47 — 2 findings (1 HIGH: `/cloud`'s topbar badge contradicting its own "missing" sign-in-secret card; 1 LOW: a stray duplicate `.claude/CLAUDE.md` left by the bulk-copy one-liners). Two more GUI findings (stepper labels, mobile onboarding's loop diagram) came back from the same pass but had no room under the cap — left for next time. |
| *(gap)* | — | **no `march` run at all for 14h44m** (06:09 → 20:53) — every slot in between missed outright. `heartbeat`'s own 6-hourly cron also skipped its 17:17 and 23:17 slots; its last successful run stayed at 11:17, mid-gap, before the gap closed on its own. |
| 20:53 → 21:04 | march → refill, iterate, state compact | `70d8ed8` refill filed #183 as an issue-age finding (open 26h past its 12h SLA); `c23711a` iterate found #183 already settled — the Findings note `d7d75e0` wrote the tick before carried no `Refs #183`, so nothing had closed the issue — and closed it with a comment pointing at spec 83; `132deec` state compact removed 4 Done rows (3 AUDIT, 1 CRITIQUE) closed over 30 days ago. |
| 21:04 → 21:17 | march (chain) → ship critique's HIGH finding | `44cf41e` fix(cli): `LoopDot` now checks the sign-in secret before reporting "live" — closes #186. |
| 21:17 → 21:25 | march (chain) | no-op — nothing left ready. |

`heartbeat` ran once this window (11:17 UTC, mid-gap) and
stayed clean — the gap hadn't yet crossed its alarm threshold
at that moment, and no later slot fired before the gap closed.

## Shipped

- `e8c5cbf`, `a532ee8` — two more motion-stall auto-promotions
  (`stall_action: promote` under open issue #174): specs 84
  (claims.mjs `claim()` should refuse a chunk whose `needs`
  aren't done) and 85 (`/next`'s stated pick checked against
  `order.mjs`), each held behind a 2-day veto window (#184,
  #185, both veto until 2026-12-11).
- `d7d75e0` wrote spec 83's Findings note for #183 — the tenth
  recurrence of the same unlocked flatline alarm, after #60,
  #67, #78, #93, #128, #163, #166, #167, #175, same
  schedule-throttling diagnosis; `c23711a` closed #183 itself
  once iterate noticed the settle commit never referenced the
  issue (a procedural gap, not a new diagnosis).
- `2d8a864` field research filed 2 new candidates at the
  promote floor: review automation's pipeline-vs-agentic
  architecture split, and spec-driven tooling's
  spec-first/spec-anchored/spec-as-source rigor ladder.
- `65e5de6` audit pass 150: no finding reaches the 3.0 floor
  (the 2 LOW rows stay unchanged); handed to expand instead of
  manufacturing churn.
- `8eaa421` critique pass 47: 2 findings (1 HIGH, 1 LOW) from a
  dry-run adoption plus a GUI walk (72 screens). The HIGH
  landed same-window as `44cf41e` below; the LOW (new-project.md
  / existing-project.md's bulk copy leaving a stray duplicate
  `.claude/CLAUDE.md`) stays Pending.
- `44cf41e` fix(cli): `LoopDot`
  (`packages/cli/src/screens/cloud-settings/parts.jsx`) now
  checks `loop.secret?.ok === false` before reporting "live",
  rendering the same hollow-dot "sign-in needed" look as paused
  — closes #186.
- `70d8ed8`, `c23711a`, `132deec` — refill, iterate and state
  compact (see table above); no spec chunk closed.
- No spec chunk closed this window. Spec 73 is unchanged (73.1
  still needs an interactive `/doctor prompt-audit` run); specs
  81–85 are unchunked and sit in the Held lane behind their
  veto windows.

## Queues now

- **Build plan:** 6 specs, 2 chunks left, 0 held chunks. 73.1
  still needs an interactive `/doctor prompt-audit` run; 73.2
  waits on it. Specs 81–85 sit in the Held lane (auto-promoted,
  veto until 2026-12-10 for 81–83, 2026-12-11 for 84–85) and
  aren't chunked yet.
- **AUDIT:** 2 pending (both LOW, 2.7–2.8: the two onboarding/
  welcome rows), last pass 2026-12-09 (pass 150, yesterday) —
  fresh.
- **CRITIQUE:** 10 pending (all LOW), last pass 2026-12-09
  (pass 47, yesterday) — fresh.
- **CANDIDATES:** 19 pending (5 >21d), oldest 160d (proposed
  2026-07-03).
- **Support (fix-all):** 0 open user issues · first response
  none (0 opened in 7d) · close none in 7d.
- **Improve:** `bold` · overrides: Support fix-all, Promote
  aged, Generators 7 listed, stall_action promote, loop on,
  Research 3d.

## Unreleased CLI fixes

26 since `cli-v0.6.5` (1 new this window — `44cf41e`) —
`44cf41e` fix(cli): cloud loop topbar badge no longer reads
"live" with no sign-in, `f51d23d` fix(cli): welcome's mobile
CTA stops hiding behind the loop diagram, `b4a1498` fix(cli):
inbox two-column grid gets a mobile breakpoint, `5957c30`
fix(cli): `/onboarding/welcome` — mobile loop diagram renders
before the CTA, `7279971` fix(cli): `/design` — mobile header
shows the page label, not just the repo name, `0f2a559`
fix(cli): onboarding stepper shows the current step's hint on
mobile, `11e94ca` fix(cli): onboarding stepper — mobile 'Next'
hint reads after the current step, `c38300f` fix(cli):
onboarding stepper — mobile current-step star sits inline, not
floating, `31189d9` fix(cli): `/board` — empty-state CTA
matches the toolbar's wording, `a3ee42c` fix(cli): `/board` —
mobile grid stacks instead of squeezing the main column,
`1245523` fix(cli): `/board` — size badges and claims phase
words get a legend, `a01871a` fix(cli): onboarding stepper
names the next step on mobile, `ec03e70` fix(cli): onboarding
stepper steps get a hover hint, `0ad7117` fix(cloud): runClean
decodes stdout/stderr once, not per chunk, `3962535` fix(cli):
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
`ca3c79f` feat: loop throughput (mirror-orphan generator, depth
promotion, product-first pick, Research `<n>d`).

## Needs you

- No escalate lines (0 open user issues).
- auto-promoted 81 "Whether the chunk-build loop needs a
  checkpoint before the final gate" (veto until 2026-12-10,
  `#176`), auto-promoted 82 "Whether the builder's own brief
  states a retry cap before it escalates" (veto until
  2026-12-10, `#177`), auto-promoted 83 "Whether the flatline
  alarm needs the same lock the realized-cadence alarm already
  carries" (veto until 2026-12-10, `#178`), auto-promoted 84
  "Whether `claims.mjs claim()` should refuse a chunk whose
  `needs` aren't done, instead of catching it only at gate
  time" (veto until 2026-12-11, `#184`), and auto-promoted 85
  "Whether `/next`'s stated pick is checked against what
  `order.mjs` would compute, instead of trusted on its own say"
  (veto until 2026-12-11, `#185`), 0 awaiting — all five Held
  lines still in window (0 of 5 due). Candidate queue silting:
  19 pending (5 >21d), oldest 160d (proposed 2026-07-03) — net
  unchanged from yesterday's digest (down 2 for today's two
  promotions, up 2 for today's two research candidates); no cut
  landed this window (`promote.mjs cuts --since 2026-12-08` →
  none).
- motion stalled: shipped 6 / baseline 32.5 · 2026-W49 against
  2026-W45..2026-W48 (3 so far in 2026-W50); floor 16.25 — #174
  stays open until a week recovers. `stall_action promote` ran
  twice this window (specs 84/85).
- `#183` (tenth flatline-alarm recurrence) is closed — the
  settle note had already diagnosed it (schedule throttling,
  same read as #60/#67/#78/#93/#128/#163/#166/#167/#175) but
  the commit never referenced the issue, so iterate closed the
  procedural gap directly.
- No blocked rows, no open needs-user issues, no open
  `[needs-user-call]` rows.
- Nothing to rotate — the secrets-audit log is local, so this
  cloud run skips it.

## Today's intent

No cloud-pickable chunk: spec 73.1 still needs a
local/interactive session (`/doctor prompt-audit`) and 73.2
waits on it; specs 81–85 are unchunked and behind their veto
windows (81–83 until 2026-12-10, 84–85 until 2026-12-11). The
top AUDIT finding is `[LOW, 2.8]` `/onboarding/welcome` @
desktop — the "other agent" path reads as inert footnote text,
not a control, in
`packages/cli/src/screens/onboarding/Welcome.jsx`.

## Tuning proposals

None. The 14h44m `march` gap is the same GH Actions
scheduling-delay shape the already-held spec 83
(flatline-lock) exists to fix, and this time `heartbeat`'s own
6-hourly slots (17:17, 23:17) were delayed past it too — filing
a second, overlapping tuning for the same signal would be
churn, not improvement. The motion stall (#174) already has a
designed response (`stall_action promote`) that ran twice this
window exactly as designed, and the candidate queue's net-zero
move (2 promoted out, 2 research in) is the silt guard (phase
30) working as built, not a new mistuning.
