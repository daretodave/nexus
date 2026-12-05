# Digest — 2026-12-05

> Written nightly by `/digest` (see `skills/digest.md`).
> Overwritten whole each pass; history lives in git.

## Headline

A productive overnight window: `/critique` pass 45 found three
real defects and both the HIGH and MED closed the same tick (a
README time-estimate fix, a mobile onboarding visual-order
fix), triage closed another recurrence of the same
heartbeat-flatline pattern (#167, now re-evidenced to score 7.5
by `/expand`), and a `/design`-chunk fix closed the one HIGH
AUDIT row open since yesterday's digest. No spec chunk is
cloud-pickable, so the rest of the day was no-ops.

## While you were out

`seven_day utilization: 0.28 (allowed, resets
2026-12-07T08:00:00Z)`.

Window: since the last digest commit (2026-12-04 19:24:12
UTC).

| Tick (UTC) | Verb | Outcome |
|---|---|---|
| 12-04 20:48 → 20:51 | march → triage | `4864b2e` routed #167 closed (schedule throttling, not a code defect). |
| 12-04 20:51 → 21:10 | march (chain, 1 retry) → iterate | `7279971` — `/design` mobile header now shows the page label, not just the repo name (closes #168, the AUDIT HIGH open since yesterday's digest). |
| 12-04 21:10 → 21:16 | march (chain) | no-op — nothing left ready. |
| 12-05 02:54 → 03:07 | march → critique | `5786bf1` pass 45 — 3 findings filed (1 high, 1 med, 1 low); the high and med closed this same window by the two ticks below. |
| 12-05 03:07 → 03:13 | march (chain) → iterate | `cf8edb9` README's "Pick a playbook" table now notes the agent-delegated pace, since the table's flat "~30 min" contradicted each playbook's own header (closes #169, the pass-45 HIGH). |
| 12-05 03:13 → 03:26 | march (chain) → iterate | `5957c30` mobile `/onboarding/welcome` loop diagram now renders before the CTA instead of below it (closes #170, the pass-45 MED). |
| 12-05 03:26 → 03:32 | march (chain) → expand | `678edd9` pass 38 — 0 new candidates; re-evidenced the flatline-alarm guard candidate to score 7.5 off #167's independent recurrence. |
| 12-05 03:32 → 03:39 | march (chain) | no-op — nothing left ready. |
| 12-05 11:53 → 12:02 | march | no-op — nothing left ready. |

`heartbeat` ran clean (1/1 sampled this window, 07:43 UTC).
Quiet gaps: 2026-12-04 21:16 → 2026-12-05 02:54 (~5h38m),
2026-12-05 03:39 → 11:53 (~8h14m), 2026-12-05 12:02 → now
(~6h48m, the gap this tick closes).

## Shipped

- README's "Pick a playbook" table stops quoting a flat "~30
  min" for every playbook when `new-project.md` says 2-3
  hours and `existing-project.md` says 3-5 hours (`cf8edb9`,
  closes #169).
- Mobile `/onboarding/welcome`'s loop diagram now renders
  before the CTA and "other agent" link instead of entirely
  below them, via a `.ob-visual { order: -1; }` rule that
  leaves DOM order (and reading order) unchanged (`5957c30`,
  closes #170).
- `/design`'s mobile header now shows the page label instead
  of only the repo name, matching every other route's
  `title`/`sub` convention (`7279971`, closes #168).
- Another "heartbeat: march has flatlined" issue auto-closed
  on the already-acknowledged schedule-throttling diagnosis
  (#167) — `/expand` used the recurrence to push the existing
  guard candidate from score 7.0 to 7.5 (not yet over the aged
  bar).
- No spec chunk closed — spec 73 remains the only unclosed
  spec, blocked the same way as last digest.

## Queues now

- **Build plan:** 1 spec, 2 chunks left, 0 held. 73.1 still
  needs an interactive `/doctor prompt-audit` run; 73.2 waits
  on it. No spec is unchunked.
- **AUDIT:** 3 pending (all LOW, 2.7-2.8: a `prompts/adopt.md`
  ordering row, two onboarding-welcome ui-comprehension rows),
  last pass 2026-12-04 (pass 146, ~22h ago) — not stale. The
  HIGH `/design` row open since yesterday's digest closed this
  window.
- **CRITIQUE:** 10 pending (all LOW now — pass 45's HIGH and
  MED both closed the same window), last pass 2026-12-05 (pass
  45, ~19h ago).
- **CANDIDATES:** 19 pending (5 >21d), oldest 156d (proposed
  2026-07-03).
- **Support (fix-all):** 0 open user issues · first response
  none (0 opened in 7d) · close none in 7d.
- **Improve:** `bold` · overrides: Support fix-all, Promote
  aged, Generators 7 listed, stall_action promote, loop on,
  Research 3d.

## Unreleased CLI fixes

23 since `cli-v0.6.5` (2 new this window) — `5957c30` fix(cli):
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

- Issue `#133` (spec 76's mirror) is still open, now ~10 days
  after spec 76 shipped (2026-11-25). The root cause — `spec-close`
  fires at the chunk commit instead of the spec's last chunk —
  is already filed as a candidate (`[score 5.5]`, line 384),
  not yet promoted.
- The confirmed HIGH finding — `packages/cli/src/styles/nexus.css:1540`'s
  `.inbox` grid still carries no mobile breakpoint, so the
  fixed 452px detail column still overflows below ~1280px —
  named twice in commit bodies (critique pass 44, expand pass
  37) but still never filed as a row. Pass 45's GUI walk
  reviewed different screens this time, so it went unmentioned
  rather than cap-dropped again; it is still unfixed and still
  unfiled.
- auto-promoted none (`promote.mjs sweep` reports clean — no
  spec's Held line is in its veto window right now). Candidate
  queue silting: 19 pending (5 >21d, oldest 156d, proposed
  2026-07-03) — unchanged from yesterday; no cut landed this
  window (`promote.mjs cuts --since 2026-12-05` → none), so the
  `Promote: aged` sweep had nothing to do rather than stalling.

## Today's intent

No cloud-pickable chunk: spec 73.1 still needs a
local/interactive session (`/doctor prompt-audit`) and 73.2
waits on it; no spec is unchunked. The top AUDIT finding is
`[LOW, 2.8]` `prompts/adopt.md:22-30 vs 43-47` — the read
list's own "pick one" note lands before the criteria that lets
an agent act on it.

## Tuning proposals

None. The one recurring pattern this window (the
heartbeat-flatline alarm, #167's 8th-plus recurrence) is
already tracked by an existing guard candidate that `/expand`
itself re-evidenced to score 7.5 — no fresh gate mistuning
survived the pulse. The critique walk-row cap is working as
designed (one slot freed and used this pass); the still-unfiled
`.inbox` HIGH above is a queue-ordering gap for the next
`/critique` or `/jot` pass, not a gate to retune.
