# Digest — 2026-12-15

> Written nightly by `/digest` (see `skills/digest.md`).
> Overwritten whole each pass; history lives in git.

## Headline

One real fix landed early in the window — the "other agent"
toggle on `/onboarding/welcome` got real button chrome,
closing #195 and the top AUDIT/CRITIQUE row — then the loop
went quiet: no march tick, and no heartbeat check at all, for
17h30m and still open as this digest writes.

## While you were out

`seven_day utilization: 0 (allowed, resets
2026-12-21T08:00:00Z)`.

Window: since the last digest commit (2026-12-14 02:08:16
UTC).

| Tick (UTC) | Verb | Outcome |
|---|---|---|
| 02:08 → 13:59 (12-14) | — | 11h51m gap, past the 10h alarm threshold. No heartbeat check landed inside it; the next one (13:59:55) arrived just as march was already resuming, so — same as the two gaps in last night's digest — it went unverified rather than alarmed. |
| 13:59 → 14:20 (12-14) | march (schedule) + chain | Shipped the one fix below (closes #195); the chain follow-up found nothing else ready and stayed quiet. |
| 14:20 (12-14) → now (07:50, 12-15) | — | **17h30m gap, still open.** No heartbeat check has landed inside it at all — the last one (13:59:55) predates the gap entirely. Third consecutive night with a flatline window the heartbeat schedule didn't catch cleanly; worth a look if it's still open when you read this. |

## Shipped

- **`/onboarding/welcome`'s "other agent" toggle** —
  `.ob-link` (the only entry into the non-Claude-Code
  onboarding path) rendered as plain low-contrast text with a
  bare chevron, reading as an inert caption rather than the
  real `aria-expanded` control it is. Gave it button chrome at
  rest (border, background wash, padding), a focus-visible
  ring, and an accent-tinted open state, carried identically
  into `design/handoff/nexus.css`. Closes #195, and the top
  AUDIT (`LOW, 2.8`) and CRITIQUE rows.

## Queues now

- **Build plan:** 1 spec, 2 chunks left, 0 held. Spec 73
  (prompt-audit story) unchanged: 73.1 still needs an
  interactive `/doctor prompt-audit` session; 73.2 waits on
  it.
- **AUDIT:** 3 pending (down from 4 — this window's fix
  closed the top row), last pass 2026-12-13 (pass 153, ~34h
  old) — still fresh, under the 48h refresh threshold.
- **CRITIQUE:** 10 pending (down from 11, same fix), last
  pass 2026-12-12 (pass 51, 3d ago).
- **CANDIDATES:** 21 pending (5 >21d), oldest 165d (proposed
  2026-07-03) — unchanged shape: 4 of the 5 >21d rows are
  still the already-shipped phantom rows (phases 19-22, filed
  before `## Promoted` existed); the fifth is a real 40-day-old
  row (proposed 2026-11-05). No cut this window.
- **Support (fix-all):** 0 open user issues · first response
  none (0 opened in 7d) · close none in 7d.
- **Improve:** `bold` · overrides: Support fix-all, Promote
  aged, Generators 7 listed, stall_action promote, loop on,
  Research 3d.

## Unreleased CLI fixes

30 since `cli-v0.6.5` (1 new this window: `3df7497`) —
`3df7497` fix(cli): Welcome's "other agent" toggle gets
visible button chrome, `4e86b5e` fix(cli): Cloud loop and
Settings grids get a mobile breakpoint, `93fd071` fix(cli):
onboarding stepper locks future steps instead of rendering
them as live links, `21196e7` fix(cli): Run one pass now
disables while sign-in is missing, `44cf41e` fix(cli): cloud
loop topbar badge no longer reads "live" with no sign-in,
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

- No escalate lines (0 open user issues).
- auto-promoted none (`promote.mjs sweep`: clean — Held lane
  empty). Candidate queue silting trigger is still active: 21
  pending (5 >21d), oldest 165d (proposed 2026-07-03) — up
  from 164d last night, no cut this window (`promote.mjs cuts
  --since 2026-12-14` → none). The phantom-rows tuning
  proposal (score 5.0, filed 2026-12-12) is still sitting in
  `plan/CANDIDATES.md` awaiting `/oversight` — unchanged,
  nothing new to add.
- Motion: still `ok` (`pulse.mjs --motion`: 20 shipped in
  2026-W50 against a 32.5 baseline / 16.25 floor; 1 so far in
  2026-W51, too early in the week to read).
- The march loop has been quiet for 17h30m as this digest
  writes, with zero heartbeat checks landing inside that
  window — worse coverage than the prior two nights' gaps,
  where a late check at least landed. Worth a look if the gap
  is still open when you read this.
- No blocked rows, no open needs-user issues, no open
  `[needs-user-call]` rows.
- Nothing to rotate — `secrets.mjs audit` reports 0 events this
  run.

## Today's intent

No cloud-pickable chunk: spec 73.1 still needs a local
`/doctor prompt-audit` session and 73.2 waits on it. The top
AUDIT finding is `[LOW, 2.8]`
`playbooks/new-project.md:17` vs `:299-311` — the opening
"you'll have" list names "the canonical sibling" ~280 lines
before the doc defines it.

## Tuning proposals

None filed tonight. The open gap traces to heartbeat's known
6h-cron GitHub-scheduling jitter, already on file from the
last two nights rather than new drift; the one open item is
still the phantom-rows candidate in `plan/CANDIDATES.md`,
awaiting `/oversight` promotion.
