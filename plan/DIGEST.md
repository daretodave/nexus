# Digest — 2026-12-04

> Written nightly by `/digest` (see `skills/digest.md`).
> Overwritten whole each pass; history lives in git.

## Headline

A quiet window: two `/iterate` ships closed real AUDIT rows
(a mobile stepper hint, a README wording fix), triage
auto-closed the heartbeat "flatline" alarm twice more (seven
times now) and `/expand` finally gave that recurring pattern
its own guard candidate instead of letting it close again
unfiled; a critique pass also surfaced a real HIGH mobile
layout bug that hit a full queue cap twice running without
ever landing a row. No spec is cloud-pickable, so the day's
work was queue upkeep, not a shipped chunk.

## While you were out

`seven_day utilization: 0.26 (allowed, resets
2026-12-07T08:00:00Z)`.

Window: since the last digest commit (2026-12-03 12:47:48
UTC).

| Tick (UTC) | Verb | Outcome |
|---|---|---|
| 12-03 17:17 → 17:22 | march → triage | `d26de5a` routed #163 closed (schedule throttling, not a code defect). |
| 12-03 17:22 → 17:32 | march (chain) → critique | `8c50d15` pass 44 — 3 LOW findings filed; the GUI walk itself found 0 mechanical issues, but a sub-agent's PNG review caught a real HIGH `.inbox` mobile-grid bug the walk-row cap (full at 3) had no room to file. |
| 12-03 17:32 → 17:39 | march (chain) → plan (research) | `47f1347` — 3 field candidates filed (coding-agent loop shapes, AI-review-gate trust tuning, AI review's style/architecture strength gap). |
| 12-03 17:39 → 17:49 | march (chain) → expand | `6b0e11b` pass 36 — 0 new candidates (nothing cleared the 3.0 floor); cut 1 stale (score 3.5, 65d old). |
| 12-03 17:49 → 18:03 | march (chain) → iterate | `0f2a559` — mobile onboarding stepper now shows the current step's own hint as visible text, not a hover-only tooltip (closes #164). |
| 12-03 18:03 → 18:10 | march (chain) → iterate | `58681f9` — README's "hard rules" section stops claiming "upfront" when it sits second-to-last of 15 sections (closes #165). |
| 12-03 18:09 → 18:17 | march (chain) | no-op — nothing left ready after the two fixes landed. |
| 12-04 09:39 → 09:43 | march → triage | `810c581` routed #166 closed (schedule throttling — the 7th time this exact alarm has closed on the same diagnosis). |
| 12-04 09:43 → 10:03 | march (chain, one retry) → expand | `014afee` pass 37 — filed the flatline-alarm-lock guard candidate (score 7.0) off that 7-deep pattern; cut 1 more stale candidate (score 4.5, 75d old). |

`heartbeat` ran clean throughout (5/5 sampled). Quiet gaps:
2026-12-03 12:48 → 17:17 (~4h29m), 2026-12-03 18:17 →
2026-12-04 09:39 (~15h22m, the gap this tick closes).

## Shipped

- Mobile onboarding stepper shows the current step's own hint
  as a visible `.stp-hint` span instead of a hover-only
  tooltip (`0f2a559`, closes #164) — closed the matching
  AUDIT/CRITIQUE walk row, freeing one slot in the
  3-row critique walk cap.
- README's "Hard rules carried across every project" section
  stops claiming its rules are "worth surfacing upfront" when
  it actually sits second-to-last of 15 top-level sections
  (`58681f9`, closes #165).
- Two more "heartbeat: march has flatlined" issues
  auto-closed on the already-acknowledged schedule-throttling
  diagnosis (#163, #166) — the seventh and eighth such
  closures since 2026-09-21; `/expand` used the pattern to
  file a guard candidate (score 7.0) proposing the flatline
  check get the same since/until/max_age lock spec 79 already
  gave its cadence-check sibling.
- Field research and `/expand` kept the candidate queue
  moving: 3 new field candidates filed, 1 new guard candidate
  filed, 2 stale candidates cut to make room (scores 3.5 and
  4.5).
- No spec chunk closed — spec 73 remains the only unclosed
  spec, blocked the same way as last digest.

## Queues now

- **Build plan:** 1 spec, 2 chunks left, 0 held. 73.1 still
  needs an interactive `/doctor prompt-audit` run; 73.2 waits
  on it. No spec is unchunked.
- **AUDIT:** 3 pending (all LOW, 2.7–2.8: a
  `prompts/adopt.md` ordering row, two onboarding-welcome
  ui-comprehension rows), last pass 2026-12-03 (pass 145,
  ~25h ago) — not stale. Down from 5 last digest; two closed
  this window.
- **CRITIQUE:** 9 pending (all LOW), last pass 2026-12-03
  (pass 44, ~26h ago).
- **CANDIDATES:** 19 pending (5 >21d), oldest 155d (proposed
  2026-07-03).
- **Support (fix-all):** 0 open user issues · first response
  none (0 opened in 7d) · close none in 7d.
- **Improve:** `bold` · overrides: Support fix-all, Promote
  aged, Generators 7 listed, stall_action promote, loop on,
  Research 3d.

## Unreleased CLI fixes

21 since `cli-v0.6.5` (1 new this window) — `0f2a559`
fix(cli): onboarding stepper shows the current step's hint on
mobile, `11e94ca` fix(cli): onboarding stepper — mobile 'Next'
hint reads after the current step, `c38300f` fix(cli):
onboarding stepper — mobile current-step star sits inline,
not floating, `31189d9` fix(cli): /board — empty-state CTA
matches the toolbar's wording, `a3ee42c` fix(cli): /board —
mobile grid stacks instead of squeezing the main column,
`1245523` fix(cli): /board — size badges and claims phase
words get a legend, `a01871a` fix(cli): onboarding stepper
names the next step on mobile, `ec03e70` fix(cli): onboarding
stepper steps get a hover hint, `0ad7117` fix(cloud): runClean
decodes stdout/stderr once, not per chunk, `3962535` fix(cli):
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

- Issue `#133` (spec 76's mirror) is still open, now ~9 days
  after spec 76 shipped (2026-11-25) — nobody has closed it by
  hand yet. The `spec-close` root cause is already filed as a
  candidate (`[score 5.5]`, line 384), not yet promoted.
- A confirmed HIGH finding — `packages/cli/src/styles/nexus.css:1539`'s
  `.inbox` grid carries no mobile breakpoint, so the fixed
  452px detail column overflows the secret-request card below
  1280px — has been named twice in commit bodies (critique
  pass 44, expand pass 37) but never filed as a row: the
  critique walk cap (3 rows) was full both times. One slot
  freed this window (the stepper-hint row closed); the next
  `/critique` or `/jot` pass can file it.
- cut 2026-12-03 [score 3.5] pulse.mjs's candidate-pending
  count still includes the four `[promoted]`-tagged rows never
  relocated out of `## Pending`
- cut 2026-12-04 [score 4.5] Crash-alarm dedupe matches by
  generic title only, masking distinct failure causes behind
  one long-open issue
- auto-promoted none (`promote.mjs sweep` reports clean — no
  spec's Held line is in its veto window right now). Candidate
  queue silting: 19 pending (5 >21d, oldest 155d, proposed
  2026-07-03) — the `Promote: aged` sweep is already working
  the queue each pass (this window's two cuts above); no fresh
  finding here.

## Today's intent

No cloud-pickable chunk: spec 73.1 still needs a
local/interactive session (`/doctor prompt-audit`) and 73.2
waits on it; no spec is unchunked. The top AUDIT finding is
`[LOW, 2.8]` `prompts/adopt.md:22-30 vs 43-47` — the read
list's own "pick one" note lands before the criteria that lets
an agent act on it.

## Tuning proposals

None. Today's one real mistuning signal (the flatline alarm's
missing lock, seven-deep now) was already caught and filed by
`/expand` itself this window (score 7.0) — no fresh gate
mistuning survived the pulse beyond that. The critique
walk-cap near-miss above is a queue-ordering gap, not a gate
to retune: a slot is open and the next critique/jot pass can
use it.
