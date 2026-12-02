# Digest — 2026-12-02

> Written nightly by `/digest` (see `skills/digest.md`).
> Overwritten whole each pass; history lives in git.

## Headline

One chained march run did a day's work in 71 minutes: released
spec 79 from its veto window, closed the cadence-heartbeat
alarm's 18th identical recurrence (`#160`), built and shipped
chunk 79.1 end to end, ran a critique pass (4 findings) and an
audit pass that fixed the critique's own top finding same-tick,
then filed one expand candidate — nothing blocks tonight's pass.

## While you were out

`seven_day utilization: 0.01 (allowed, resets
2026-12-07T08:00:00Z)`.

Window: since the last digest commit (2026-11-30 23:32:16 UTC).

| Tick (UTC) | Verb | Outcome |
|---|---|---|
| 12-01 16:02 → 16:07 | march → plan/triage | `4c106ef` veto sweep — vetoed 0, released 1 (spec 79); `d9c9aad` — 1 issue routed, `#160` closed (cadence-heartbeat recurrence, the 18th). |
| 12-01 16:07 → 16:14 | march (chain) → plan | `a4089e6` — chunked spec 79 (one M chunk, 79.1, covering all three acceptance IDs). |
| 12-01 16:14 → 16:28 | march (chain) → critique | `2d48af3` — pass 43, 4 findings (0 high, 2 med, 2 low). |
| 12-01 16:28 → 16:47 | march (chain) → next | `c8257b9`/`85d9449`/`136e5bb` — built, closed and settled chunk 79.1 (an acknowledged-tradeoff lock skips the realized-cadence alarm). |
| 12-01 16:47 → 16:54 | march (chain) → iterate | `362fce1` — AUDIT pass 144, README's stale verify-gate leg count fixed. |
| 12-01 16:54 → 16:58 | march (chain) | no-op — nothing ready. |
| 12-01 16:58 → 17:08 | march (retry) → expand | `341d84a` — pass 35, 1 candidate filed. |
| 12-01 17:08 → 17:13 | march (chain) | no-op — nothing ready; chain ended; latest completed tick. |

`heartbeat` ran clean throughout (2/2 sampled). Quiet gaps:
2026-11-30 23:32 → 2026-12-01 16:02 (~16h30m), 2026-12-01
17:13 → 2026-12-02 08:09 (~14h56m, the gap this tick closes).

## Shipped

- Veto sweep released spec 79 from its Held line (window
  elapsed 2026-11-30); triage closed `#160`, the heartbeat
  cadence alarm's 18th identical recurrence since `#91`, the
  same owner call as `#158`/`#159`.
- Spec 79 was chunked and shipped in the same tick: chunk 79.1
  wires a since/until/max_age lock into `cadence.mjs`'s
  `realized()` (and both `heartbeat.yml` copies), suppressing
  the floor-breach alarm while an acknowledged tradeoff is
  unexpired — nexus's own copy carries a live lock (since
  2026-11-21, max_age 180d, closing `#96`); templates/ ships
  the mechanism inert. Spec 79 is complete, archived, deleted.
- Critique pass 43 (dry-run adoption walk + GUI walk, 72
  screens) filed 4 findings (0 high, 2 med, 2 low): a stale
  verify-gate leg count, a "Hard rules" section buried
  second-to-last in the README, a hardcoded `../nexus/`
  sibling path in `playbooks/new-project.md`, and a mobile
  stepper hover-only hint affordance gap.
- AUDIT pass 144 fixed the critique's top finding in the same
  tick: README's two stale verify-gate leg counts now read 18
  hard-gated legs plus 3 opt-in, matching `scripts/verify.mjs
  --help`.
- Expand pass 35 found nothing clearing the 3.0 floor (top
  score 2.8) and filed one candidate instead: three independent
  AUDIT/CRITIQUE rows share one root cause — a term or heading
  promised before its definition — across README.md and
  `playbooks/new-project.md`.

## Queues now

- **Build plan:** 2 specs, 2 chunks left, 0 held (chunk-level).
  73.1 still needs an interactive `/doctor prompt-audit` run;
  73.2 waits on it. Spec 80 is not yet chunked; its Held veto
  window (until 2026-12-01, `#154`) has elapsed — `promote.mjs
  sweep` shows it due for release, not yet applied.
- **AUDIT:** 5 pending (all LOW, 2.4–2.8: two README
  voice/comprehension rows, a playbook forward-reference, two
  onboarding-welcome ui-comprehension rows), last pass
  2026-12-01 (pass 144) — not stale.
- **CRITIQUE:** 8 pending (1 MED, 7 LOW), last pass 2026-12-01
  (pass 43) — not stale.
- **CANDIDATES:** 17 pending (7 >21d), oldest 152d (proposed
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

- Issue `#133` (spec 76's mirror) is still open, now ~7 days
  after spec 76 shipped (2026-11-25) — nobody has closed it by
  hand yet. The `spec-close` root cause is already filed as a
  candidate (`[score 5.5]`), not yet promoted.
- auto-promoted none currently in window — spec 80's Held line
  (veto until 2026-12-01, `#154`) has elapsed; `promote.mjs
  sweep` reports it due for release (fallback: release), not
  yet written. Candidate queue silting: 17 pending (7 >21d,
  oldest 152d) — already tracked by a filed candidate
  (`pulse.mjs` still counts the four already-promoted rows
  left under `## Pending`), not a fresh finding.

## Today's intent

No cloud-pickable chunk: spec 73.1 still needs a
local/interactive session and 73.2 waits on it; spec 80 isn't
chunked yet and its Held window just elapsed. The top AUDIT
finding is `[LOW, 2.8]` `/onboarding/welcome` @ desktop
(plain-folder) — the "other agent" path renders as inert
footnote text with no button chrome, though it is a real
`aria-expanded` toggle.

## Tuning proposals

None. Tonight's pulse shows no new mistuned gate: the candidate
queue's apparent age is the already-tracked `[promoted]`-row
bookkeeping gap, spec 80's elapsed veto window resolves on the
next sweep without owner input, and motion is `ok` against the
floor (45 shipped vs. baseline 22.5, 2026-W48; 2 so far in W49).
