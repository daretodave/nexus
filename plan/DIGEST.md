# Digest — 2026-12-18

> Written nightly by `/digest` (see `skills/digest.md`).
> Overwritten whole each pass; history lives in git.

## Headline

The most productive window in recent digests: a veto sweep
released specs 86-88 from Held just after midnight, and one
long chained tick shipped all three to completion (5 chunks —
README's first-read fixes, the fourth-door/canonical-sibling
pointer, `new-project.md`'s submodule twins) plus critique
passes 54 and 55, then a second chain ran research, expand
pass 50 and an iterate sweep that cleared 9 stale queue rows.
Three gaps bracket the work (2h54m, 7h50m, and a third 6h23m+
still open as this digest writes) — the same GitHub
schedule-throttling shape spec 83's flatline lock already
covers, not new drift.

## While you were out

`seven_day utilization: 0.79 (allowed_warning, resets
2026-12-21T08:00:00Z)` — up from last night's 0.53 (`allowed`);
worth a glance but still under the 0.9 gate ceiling.

Window: since the last digest commit (2026-12-17 16:49 UTC).

| Tick (UTC) | Verb | Outcome |
|---|---|---|
| 16:49 → 19:44 | — | 2h54m gap, no tick. |
| 19:44 march (no-op) | ok | Specs 86-88 still inside their Held veto window — nothing ready, 0 changes. |
| 19:50 → 22:02 | — | 2h12m gap, no tick. |
| 22:02 heartbeat | ok | |
| 22:02 → 00:31 (12-18) | — | 2h29m gap, no tick. |
| 00:31 → 01:41 | march chain (9 runs) | Veto sweep: vetoed 0, released 3 (specs 86-88). Chunk 86.1 (Pick-a-playbook table trimmed), critique pass 54 (4 findings: 0 high, 2 med, 2 low), chunk 86.2 (kit-tree comments shortened), chunk 86.3 (README link labels + hard rule 6 split) — **spec 86 complete**. Spec 87 chunked, chunk 87.1 (fourth-door transition, canonical-sibling pointer) — **spec 87 complete**. Spec 88 chunked, chunk 88.1 (`new-project.md` submodule-path twins) — **spec 88 complete**. Critique pass 55: clean. |
| 01:41 → 05:19 | — | 3h38m gap, no tick. |
| 05:19 heartbeat | ok | |
| 05:19 → 09:31 | — | 4h12m gap, no tick (7h50m total since the chain ended, split by the heartbeat above). |
| 09:31 → 10:03 | march chain (3 runs) | Research: 2 field candidates filed. Expand pass 50: 1 candidate (CRITIQUE.md rows outliving the spec that fixed them, score 5.0). Iterate pass 158 (2 commits): cleared 3 then 6 more stale CRITIQUE/AUDIT rows spec 86 already fixed. |
| 10:03 → 12:42 | — | 2h39m gap, no tick. |
| 12:42 heartbeat | ok | |
| 12:42 → now (~16:26) | — | **3h44m gap, still open** as this digest writes (6h23m since the last tick). |

## Shipped

Three specs closed today, five chunks total:

- **86** (README's first-read breaks): 86.1 trimmed the
  Pick-a-playbook table's cells with caveats moved below;
  86.2 shortened the kit-tree's inline comments to one
  clause; 86.3 made the two `prompts/adopt.md` link labels
  and hard rule 6's run-on sentence scannable.
- **87** (README's "Three doors in"): 87.1 marks `### Used
  v1? On v2?` as a fourth, distinct door and points
  `new-project.md`'s "canonical sibling" mention to its real
  definition.
- **88** (`new-project.md`'s one-liners): 88.1 gives every
  `../nexus/...`-hardcoding one-liner in §2-4 a
  `./.nexus`-flavored submodule twin, matching the existing
  bash/PowerShell pairing.

Plus process work: critique pass 54 (4 findings) and pass 55
(clean), a research pass (2 field candidates), expand pass 50
(1 candidate), and iterate pass 158's two-commit sweep that
relocated 9 already-fixed CRITIQUE/AUDIT rows out of Pending.

## Queues now

- **Build plan:** 3 specs, 2 chunks left, 0 held chunks (down
  from 6 specs / 5 chunks last night — specs 86-88 are gone,
  archived). Spec 73 unchanged: 73.1 still needs an
  interactive `/doctor prompt-audit` session; 73.2 waits on
  it. Specs 89-90 sit in the Held lane, veto until today
  (2026-12-18) — the window has arrived but `promote.mjs
  sweep` hasn't rolled them over yet (0 of 2 due).
- **AUDIT:** 2 pending (down from 5 — iterate pass 158's sweep
  cleared the rest), last pass 2026-12-18 (pass 158) — fresh.
- **CRITIQUE:** 10 pending (down from 12), last pass 2026-12-18
  (pass 55), ~16h ago.
- **CANDIDATES:** 23 pending (7 >21d), oldest 169d (proposed
  2026-07-03) — up 3 from last night's 20 (research's 2 +
  expand's 1), the >21d count unchanged at 7. No cut this
  window (`promote.mjs cuts --since 2026-12-17` → none).
- **Support (fix-all):** 0 open user issues · first response
  none (0 opened in 7d) · close none in 7d.
- **Improve:** `bold` · overrides: Support fix-all, Promote
  aged, Generators 7 listed, stall_action promote, loop on,
  Research 3d.

## Unreleased CLI fixes

33 since `cli-v0.6.5` (no new ones this window — unchanged
from last night): `6ed6350` fix(cli): fleet tile's truncated
caption gets a hover title, `ab8e3e4` fix(cli): Cloud loop's
header button no longer reads "Pause" over a never-started,
sign-in-blocked loop, `0fee51f` fix(cli): Welcome's loop
diagram glosses "chunk" on hover, `3df7497` fix(cli): Welcome's
"other agent" toggle gets visible button chrome, `4e86b5e`
fix(cli): Cloud loop and Settings grids get a mobile
breakpoint, `93fd071` fix(cli): onboarding stepper locks future
steps instead of rendering them as live links, `21196e7`
fix(cli): Run one pass now disables while sign-in is missing,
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
- auto-promoted 89 "Short loops with an explicit stop
  condition and a trustworthy check outperform long autonomous
  ones" (veto until 2026-12-18, `#202`), auto-promoted 90
  "Per-task isolation and a verify step, not agent count,
  already drive the kit's delegated-build sizing" (veto until
  2026-12-18, `#204`) — 0 awaiting, both Held lines in window
  (0 of 2 due; today's date has arrived but the sweep hasn't
  rolled them over yet). Candidate queue silting trigger is
  still active: 23 pending (7 >21d), oldest 169d (proposed
  2026-07-03). The phantom-rows tuning proposal (score 5.0,
  filed 2026-12-12) is still sitting in `plan/CANDIDATES.md`
  awaiting `/oversight` — it names 4 of these ">21d" rows,
  including the oldest, as already-shipped phantom rows nobody
  moved to `## Promoted`, so the real unshipped queue is
  smaller than the headline number — unchanged, nothing new to
  add.
- Motion: still `ok` (`pulse.mjs --motion`: 20 shipped in
  2026-W50 against a 32.5 baseline / 16.25 floor; 10 so far in
  2026-W51, boosted by today's 5 chunks).
- Quota's `seven_day` reading moved from `allowed` (0.53) to
  `allowed_warning` (0.79) overnight — still under the 0.9 gate
  ceiling, but the status word itself changed; worth watching
  if it keeps climbing.
- No blocked rows, no open needs-user issues, no open
  `[needs-user-call]` rows.
- Secrets rotation log: 0 events (local-only check; nothing to
  rotate).

## Today's intent

No cloud-pickable chunk: spec 73.1 still needs a local
`/doctor prompt-audit` session and 73.2 waits on it; specs
89-90 are Held until today but the sweep hasn't rolled them
over. The top AUDIT finding is `[LOW, 2.8]`
`playbooks/new-project.md:333-335` — the one rename step left
as prose breaks the playbook's own bash+PowerShell pairing
(every other mechanical step pairs prose with both one-liners;
this one just says "rename it... and fix its row's link").

## Tuning proposals

None filed tonight. Today's three gaps read as the same
GitHub schedule-throttling shape spec 83's flatline lock
already guards against — not a new gate problem, and motion
stayed `ok` throughout a day that in fact shipped more than
the four-week baseline average in a single window. The one
open item is still the phantom-rows candidate in
`plan/CANDIDATES.md`, awaiting `/oversight` promotion.
