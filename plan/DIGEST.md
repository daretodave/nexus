# Digest — 2026-12-08

> Written nightly by `/digest` (see `skills/digest.md`).
> Overwritten whole each pass; history lives in git.

## Headline

Two real AUDIT fixes landed in the small hours — the
`prompts/adopt.md` read-order fix (closes #172) and the
`.inbox` mobile-grid breakpoint (closes #173, named three
times since critique pass 44 without ever landing until
today) — and `/expand` pass 39 filed one new candidate. But
heartbeat had already opened #174 ("motion stalled": 6 shipped
against a 32.5 baseline, floor 16.25, 39% idle ticks) before
any of that shipped, and the loop has been silent for 10+
hours since the last tick closed at 13:34 UTC — the second
cron gap of this size in two days, spanning three more missed
3-hourly slots (15:17, 18:17, 21:17) with nothing logged at
all.

## While you were out

`seven_day utilization: 0.12 (allowed, resets
2026-12-14T08:00:00Z)`.

Window: since the last digest commit (2026-12-06 18:55:54
UTC).

| Tick (UTC) | Verb | Outcome |
|---|---|---|
| 12-06 20:28 → 20:34 | march | no-op — nothing left ready. |
| 12-07 02:32 → 02:43 | march → plot/refill → iterate | `820f5e1` filed a `[loop]` motion-stalled refill row; `48a2ce6` (pass 148, full re-audit) closed the `prompts/adopt.md` ordering row instead of manufacturing a fix for the refill row — closes #172. |
| 12-07 02:43 → 02:57 | march (chain) → iterate | `b4a1498` picked the `.inbox` mobile-grid row directly from CRITIQUE as the top-scoring finding (HIGH, 8.1) — closes #173. |
| 12-07 02:57 → 03:05 | march (chain) | no-op — nothing left ready. |
| 12-07 13:18 → 13:26 | march → expand | `df1756a` pass 39 — filed 1 candidate (README's stranger-read friction: prose table cells, dense tree comments, a missing-file gap); no aged promotion (no Pending row scores 6+ at 14+ days). |
| 12-07 13:26 → 13:34 | march (chain) | no-op — nothing further ready. |

`heartbeat` ran once this window (08:05 UTC, clean) and opened
#174 (motion stalled) on that same pass; no heartbeat run has
logged since. Quiet gap: **2026-12-07 13:34 → now (~10h23m,
still open)** — spans three missed cron slots (15:17, 18:17,
21:17) with no `march` run logged at all, the second gap of
this shape in two days (yesterday's ~6h46m gap resolved on its
own by the next tick). Unlike yesterday, `pulse.mjs --motion`
now independently confirms a real stall rather than reading
`ok`, so this is no longer just a scheduling-jitter question.

## Shipped

- `48a2ce6` `prompts/adopt.md` folds the greenfield/brownfield
  criteria into item 4 of the read list, next to the
  instruction it resolves — the top-scoring row from pass
  148's full re-audit (closes #172).
- `b4a1498` fix(cli): `.inbox`'s two-column grid gets a
  `grid-template-columns: 1fr` override inside the existing
  `@media (max-width: 760px)` block, matching `.pboard`'s
  pattern — named by critique pass 44, expand pass 37, and the
  2026-12-05 digest before finally landing a Pending row and
  shipping same-day (closes #173).
- `df1756a` expand pass 39 filed one new candidate: three
  CRITIQUE Pending rows that share one root cause — README.md's
  own top-to-bottom stranger read (the "Pick a playbook"
  table's prose cells, the file-tree's dense inline comments,
  the "Review what landed" file list missing
  `.gitattributes`/`.gitignore`) — each too narrow to clear the
  3.0 floor alone.
- No spec chunk closed — spec 73 remains the only open spec,
  blocked the same way as yesterday: 73.1 needs an interactive
  `/doctor prompt-audit` run; 73.2 waits on it.

## Queues now

- **Build plan:** 1 spec, 2 chunks left, 0 held. 73.1 still
  needs an interactive `/doctor prompt-audit` run; 73.2 waits
  on it. No spec is unchunked.
- **AUDIT:** 2 pending (both LOW, 2.7-2.8: the two
  onboarding-welcome ui-comprehension rows), last pass
  2026-12-07 (pass 148, today) — fresh.
- **CRITIQUE:** 9 pending (all LOW), last pass 2026-12-05 (pass
  45, ~3d ago).
- **CANDIDATES:** 21 pending (5 >21d), oldest 158d (proposed
  2026-07-03).
- **Support (fix-all):** 0 open user issues · first response
  none (0 opened in 7d) · close none in 7d.
- **Improve:** `bold` · overrides: Support fix-all, Promote
  aged, Generators 7 listed, stall_action promote, loop on,
  Research 3d.

## Unreleased CLI fixes

24 since `cli-v0.6.5` (1 new this window — `b4a1498`) —
`b4a1498` fix(cli): inbox two-column grid gets a mobile
breakpoint, `5957c30` fix(cli): `/onboarding/welcome` — mobile
loop diagram renders before the CTA, `7279971` fix(cli):
`/design` — mobile header shows the page label, not just the
repo name, `0f2a559` fix(cli): onboarding stepper shows the
current step's hint on mobile, `11e94ca` fix(cli): onboarding
stepper — mobile 'Next' hint reads after the current step,
`c38300f` fix(cli): onboarding stepper — mobile current-step
star sits inline, not floating, `31189d9` fix(cli): `/board` —
empty-state CTA matches the toolbar's wording, `a3ee42c`
fix(cli): `/board` — mobile grid stacks instead of squeezing
the main column, `1245523` fix(cli): `/board` — size badges
and claims phase words get a legend, `a01871a` fix(cli):
onboarding stepper names the next step on mobile, `ec03e70`
fix(cli): onboarding stepper steps get a hover hint, `0ad7117`
fix(cloud): runClean decodes stdout/stderr once, not per
chunk, `3962535` fix(cli): onboarding Welcome mobile footer
scrolls instead of clipping, `6b1a5da` fix(cli): hono 4.13.19
and `@hono/node-server` 2.1.11 in the lockfile, clearing seven
advisories, `da4d724` fix(cli): onboarding stepper shows a step
count instead of clipping on mobile, `9213170` fix(cli): Fleet
tile phase track titles disambiguate the two "Q" segments,
`00b0a69` fix(cli): Oversight filter row scrolls instead of
clipping on mobile, `b348c6e` fix(cli): mobile Welcome loop
diagram no longer overlaps itself, `a36935f` fix(cli): the
onboarding Welcome headline wraps naturally on narrow phones,
`49f54b5` fix(cli): bump stale Fable 5.1 model id/label to
Fable 5.2, `23c4632` fix(test): feed.test.mjs's fixture commits
stop drifting to the loop's own git identity, `7767c92`
feat(upgrade): sync report cites CHANGELOG.md entries (61.3),
`972fe48` fix(cli): the favicon's own 404 stops showing up as a
UI-walk finding, `ca3c79f` feat: loop throughput (mirror-orphan
generator, depth promotion, product-first pick, Research
`<n>d`).

## Needs you

- `#174` (loop:stall, opened 08:05 UTC): motion stalled —
  shipped 6 / baseline 32.5 · 2026-W49 against
  2026-W45..2026-W48 (1 so far in 2026-W50); floor 16.25; 39%
  of this week's successful `march` runs shipped no Cloud-Run
  commit. `stall_action promote` already ran this window
  (expand pass 39) and correctly found nothing eligible rather
  than stalling silently — no Pending row scores 6+ at 14+
  days old.
- auto-promoted none (`promote.mjs sweep` reports clean — no
  spec's Held line is in its veto window right now). Candidate
  queue silting: 21 pending (5 >21d), oldest 158d (proposed
  2026-07-03) — up 1 from yesterday (today's expand candidate);
  no cut landed this window (`promote.mjs cuts --since
  2026-12-06` → none).
- motion stalled: shipped 6 / baseline 32.5 · 2026-W49 against
  2026-W45..2026-W48 (1 so far in 2026-W50) — see `#174` above.
- No escalate lines (0 open user issues), no blocked rows, no
  open needs-user issues, no open `[needs-user-call]` rows.
- Nothing to rotate — the secrets-audit log is local, so this
  cloud run skips it.

## Today's intent

No cloud-pickable chunk: spec 73.1 still needs a
local/interactive session (`/doctor prompt-audit`) and 73.2
waits on it; no spec is unchunked. The top AUDIT finding is
`[LOW, 2.8]` `/onboarding/welcome` @ desktop — the "other
agent" path reads as inert footnote text, not a control, in
`packages/cli/src/screens/onboarding/Welcome.jsx`.

## Tuning proposals

None. The recurring cron gap (two ~6-10h silent stretches in
two days, each spanning several missed 3-hourly slots) isn't
new evidence of a mistuned kit gate — it's GitHub's scheduler,
and the loop's own cadence alarm (72h, <40% realized) hasn't
fired, so it's within the tolerance that mechanism already
polices. The motion stall itself already has a designed
response (`stall_action promote`, #174) that ran correctly
this window; filing a second, overlapping tuning for the same
signal would be churn, not improvement.
