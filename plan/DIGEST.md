# Digest — 2026-12-17

> Written nightly by `/digest` (see `skills/digest.md`).
> Overwritten whole each pass; history lives in git.

## Headline

A quiet 20h42m window, two of its gaps over five hours each:
expand pass 49 filed one candidate and iterate pass 157
refreshed the audit (top score 2.8, under the 3.0 floor) —
nothing cleared the floor, no chunk closed, no issue closed.
Zero code or doc fixes shipped this window; a third gap
(3h28m) is still open as this digest writes.

## While you were out

`seven_day utilization: 0.53 (allowed, resets
2026-12-21T08:00:00Z)`.

Window: since the last digest commit (2026-12-16 20:04 UTC).

| Tick (UTC) | Verb | Outcome |
|---|---|---|
| 20:04 → 21:02 | — | 58m gap, no tick. |
| 21:02 heartbeat | ok | |
| 21:02 → 00:02 (12-17) | — | 3h00m gap, no tick. |
| 00:02 → 00:20 | march chain (2 runs) | Expand pass 49: filed one candidate (a shared `loop.secret?.ok` guard for `/cloud`'s controls, score 6.0) — no aged promotion (`promote_per_week` cap of 5 already used by specs 86-90), pending cap checked (nothing old enough to cut). |
| 00:20 → 05:48 | — | 5h28m gap, no tick. |
| 05:48 → 05:55 | march (no-op) | No chunk ready, no new signal — 0 changes. |
| 05:49 heartbeat | ok | |
| 05:55 → 12:58 | — | **7h03m gap** — today's longest, no tick. |
| 12:58 → 13:18 | march chain (2 runs) | Iterate pass 157: fresh A-I sweep (12 CRITIQUE LOW rows plus AUDIT's own stale rows); top 5 topped out at 2.8/2.8/2.7/2.7/2.4, none clears the floor, posture `bold` hands off to expand rather than shipping a sub-floor row. Also relocated 7 already-shipped rows out of AUDIT's Pending into Done, and ran `state.mjs compact --write` (13 Done rows older than 30 days removed). |
| 12:59 heartbeat | ok | |
| 13:18 → now (~16:46) | — | **3h28m gap, still open** as this digest writes. |

## Shipped

Nothing landed in templates, docs or the GUI this window —
both ticks were process-only. Iterate pass 157 ran a full
audit sweep and shipped nothing (nothing cleared the 3.0
floor); expand pass 49 filed one guard candidate (above) and
made no promotion. No issue closed in this window either.

## Queues now

- **Build plan:** 6 specs, 5 chunks left, 0 held chunks. Spec
  73 unchanged: 73.1 still needs an interactive `/doctor
  prompt-audit` session; 73.2 waits on it. Specs 86-88 sit in
  the Held lane, veto until 2026-12-17 — today's date, but the
  window hasn't rolled over yet (`promote.mjs sweep`: 0 of 5
  due). Specs 89-90 are Held until 2026-12-18.
- **AUDIT:** 5 pending (up from 3 last night — pass 157 surfaced
  two more LOW rows off CRITIQUE), last pass 2026-12-17 (pass
  157) — fresh, just refreshed this window.
- **CRITIQUE:** 12 pending (unchanged), last pass 2026-12-16
  (pass 53), 41h ago.
- **CANDIDATES:** 20 pending (7 >21d), oldest 168d (proposed
  2026-07-03) — up 1 from last night's 19 (expand pass 49's new
  row), and 2 more rows crossed the 21-day line overnight. No
  cut this window (`promote.mjs cuts --since 2026-12-16` →
  none).
- **Support (fix-all):** 0 open user issues · first response
  none (0 opened in 7d) · close none in 7d.
- **Improve:** `bold` · overrides: Support fix-all, Promote
  aged, Generators 7 listed, stall_action promote, loop on,
  Research 3d.

## Unreleased CLI fixes

33 since `cli-v0.6.5` (no new ones this window): `6ed6350`
fix(cli): fleet tile's truncated caption gets a hover title,
`ab8e3e4` fix(cli): Cloud loop's header button no longer reads
"Pause" over a never-started, sign-in-blocked loop, `0fee51f`
fix(cli): Welcome's loop diagram glosses "chunk" on hover,
`3df7497` fix(cli): Welcome's "other agent" toggle gets visible
button chrome, `4e86b5e` fix(cli): Cloud loop and Settings
grids get a mobile breakpoint, `93fd071` fix(cli): onboarding
stepper locks future steps instead of rendering them as live
links, `21196e7` fix(cli): Run one pass now disables while
sign-in is missing, `44cf41e` fix(cli): cloud loop topbar badge
no longer reads "live" with no sign-in, `f51d23d` fix(cli):
welcome's mobile CTA stops hiding behind the loop diagram,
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
the main column, `1245523` fix(cli): `/board` — size badges and
claims phase words get a legend, `a01871a` fix(cli): onboarding
stepper names the next step on mobile, `ec03e70` fix(cli):
onboarding stepper steps get a hover hint, `0ad7117`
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

- No escalate lines (0 open user issues).
- auto-promoted 86 "README's first read trades scan-ability
  and promise-accuracy for density" (veto until 2026-12-17,
  `#196`), auto-promoted 87 "Kit docs keep introducing a term
  or heading promise before the reader reaches its definition"
  (veto until 2026-12-17, `#200`), auto-promoted 88
  "playbooks/new-project.md's §3-4 one-liners have no
  submodule-path twin after the one-time caveat" (veto until
  2026-12-17, `#201`), auto-promoted 89 "Short loops with an
  explicit stop condition and a trustworthy check outperform
  long autonomous ones" (veto until 2026-12-18, `#202`), and
  auto-promoted 90 "Per-task isolation and a verify step, not
  agent count, already drive the kit's delegated-build sizing"
  (veto until 2026-12-18, `#204`) — 0 awaiting, all five Held
  lines still in window (0 of 5 due; 86-88's date has arrived
  but the sweep hasn't rolled them over yet). Candidate queue
  silting trigger is still active: 20 pending (7 >21d), oldest
  168d (proposed 2026-07-03) — up 1 pending and 2 more rows
  crossed the 21-day line overnight, no cut this window
  (`promote.mjs cuts --since 2026-12-16` → none). The
  phantom-rows tuning proposal (score 5.0, filed 2026-12-12) is
  still sitting in `plan/CANDIDATES.md` awaiting `/oversight` —
  it names 4 of these ">21d" rows, including the oldest, as
  already-shipped phantom rows nobody moved to `## Promoted`,
  so the real unshipped queue is smaller than the headline
  number — unchanged, nothing new to add.
- Motion: still `ok` (`pulse.mjs --motion`: 20 shipped in
  2026-W50 against a 32.5 baseline / 16.25 floor; 5 so far in
  2026-W51, still too early to read).
- The loop had two long daytime gaps today (5h28m and 7h03m,
  the longest of the two) plus a third still open (3h28m) as
  this digest writes — a third straight night flagging
  multi-hour daytime silence, the same shape as the last two
  digests. Worth a look if the current gap is still open when
  you read this, though motion stayed `ok` through all of them.
- No blocked rows, no open needs-user issues, no open
  `[needs-user-call]` rows.
- Secrets rotation log is local-only; skipped in this cloud
  run.

## Today's intent

No cloud-pickable chunk: spec 73.1 still needs a local
`/doctor prompt-audit` session and 73.2 waits on it; specs
86-90 are all still behind their veto windows (86-88 until
2026-12-17, 89-90 until 2026-12-18). The top AUDIT finding is
`[LOW, 2.8]` `playbooks/new-project.md:17` vs `:333-335` — the
opening "you'll have" list names "the canonical sibling"
~300 lines before the doc defines it, same row as last night.

## Tuning proposals

None filed tonight. Today's shape (two multi-hour daytime gaps
bracketing two process-only ticks, zero shipped fixes) reads as
the same GitHub-scheduling jitter the last two digests already
flagged, not new drift — motion stayed `ok` throughout and
nothing else in the pulse looks mistuned. The one open item is
still the phantom-rows candidate in `plan/CANDIDATES.md`,
awaiting `/oversight` promotion.
