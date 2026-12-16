# Digest — 2026-12-16

> Written nightly by `/digest` (see `skills/digest.md`).
> Overwritten whole each pass; history lives in git.

## Headline

A full planning burst landed mid-afternoon — critique pass
52, two research candidates, three expand passes auto-
promoting specs 86-88, and three real fixes closing #197-
#199 — then the loop went quiet again: no march tick and no
heartbeat check for roughly 14h53m, still open as this digest
writes.

## While you were out

`seven_day utilization: 0.08 (allowed, resets
2026-12-21T08:00:00Z)`.

Window: since the last digest commit (2026-12-15 07:53:24
UTC).

| Tick (UTC) | Verb | Outcome |
|---|---|---|
| 07:53 → 11:59 (12-15) | — | 4h06m gap, no heartbeat check landed inside it either. |
| 11:59 → 13:28 (12-15) | march (schedule) + chain | A tight 1h29m burst: critique pass 52 (5 findings: 3 high, 1 med, 1 low), 2 field research candidates, 3 real fixes closing #197-#199, a chunking pass on spec 86, and three expand passes auto-promoting specs 86, 87 and 88 into the Held lane. |
| 13:54 (12-15) heartbeat | ok | Last check before the gap below; nothing has landed since. |
| 13:54 (12-15) → now (04:49, 12-16) | — | **14h53m gap, still open.** No march tick and no heartbeat check has landed inside it at all. Same shape as the gaps flagged in the last two digests; worth a look if it's still open when you read this. |

## Shipped

- **README.md's opener "verbs" list reconciled with "How it
  works"** — the opener's five-step list (pick, build, gate,
  commit, push) was never revisited under that name; "How it
  works" and "What you get" both redefined "verbs" to mean
  slash commands without returning to the opener's own list.
  "How it works" now adds a parenthetical tying the two
  meanings together where a reader first meets the mismatch.
  Closes #199, AUDIT `[HIGH, 6.4]`.
- **Owner mode's `.owner` file gets an explicit create
  command** — `playbooks/new-project.md` §2 described the
  owner's untracked `.owner` file but never gave a command to
  create it, leaning on an automated adopt-prompt flow this
  manual playbook doesn't run. Added `touch .owner` (PowerShell
  twin `New-Item -ItemType File .owner`) right where the
  `.gitignore` wiring already is. Closes #198, AUDIT
  `[HIGH, 8.1]`.
- **`ui-walk.mjs` prune example no longer breaks
  `improve-readers.test.mjs`** — the playbook's own prune
  example removed `scripts/ui-walk.mjs`, but
  `improve-readers.test.mjs` imported `readUiKnobs` from it
  unconditionally; `adopt-dryrun.mjs` failed. Split the
  UI-walk-through-the-dial assertions into their own
  `ui-walk-knobs.test.mjs` beside `ui-walk.mjs`, added it to
  the prune example, and fixed the "two tests" → "three tests"
  count everywhere. Closes #197, AUDIT `[HIGH, 6.3]`.

## Queues now

- **Build plan:** 4 specs, 5 chunks left, 0 held chunks. Spec
  73 unchanged: 73.1 still needs an interactive `/doctor
  prompt-audit` session; 73.2 waits on it. Specs 86-88 sit in
  the Held lane (auto-promoted, veto until 2026-12-17); 86 is
  chunked (0 of 3), 87 and 88 are not chunked yet.
- **AUDIT:** 3 pending (unchanged — the same three LOW rows),
  last pass 2026-12-15 (pass 155, two sweeps since last
  night's digest) — fresh, well under the 48h refresh
  threshold.
- **CRITIQUE:** 12 pending (up from 10 — pass 52 added 5
  findings, 3 of which were picked and closed directly this
  tick), last pass 2026-12-15 (pass 52).
- **CANDIDATES:** 21 pending (5 >21d), oldest 166d (proposed
  2026-07-03) — unchanged count (up 3 for today's two research
  rows plus one expand candidate, down 3 for the three
  auto-promotions), oldest age up a day. No cut this window.
- **Support (fix-all):** 0 open user issues · first response
  none (0 opened in 7d) · close none in 7d.
- **Improve:** `bold` · overrides: Support fix-all, Promote
  aged, Generators 7 listed, stall_action promote, loop on,
  Research 3d.

## Unreleased CLI fixes

30 since `cli-v0.6.5` (0 new this window — tonight's commits
stayed in `plan/`, `playbooks/` and the README, nothing under
`packages/cli`): `3df7497` fix(cli): Welcome's "other agent"
toggle gets visible button chrome, `4e86b5e` fix(cli): Cloud
loop and Settings grids get a mobile breakpoint, `93fd071`
fix(cli): onboarding stepper locks future steps instead of
rendering them as live links, `21196e7` fix(cli): Run one
pass now disables while sign-in is missing, `44cf41e` fix(cli):
cloud loop topbar badge no longer reads "live" with no
sign-in, `f51d23d` fix(cli): welcome's mobile CTA stops hiding
behind the loop diagram, `b4a1498` fix(cli): inbox two-column
grid gets a mobile breakpoint, `5957c30` fix(cli):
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
`ca3c79f` feat: loop throughput (mirror-orphan generator, depth
promotion, product-first pick, Research `<n>d`).

## Needs you

- No escalate lines (0 open user issues).
- auto-promoted 86 "README's first read trades scan-ability
  and promise-accuracy for density" (veto until 2026-12-17,
  `#196`), auto-promoted 87 "Kit docs keep introducing a term
  or heading promise before the reader reaches its definition"
  (veto until 2026-12-17, `#200`), and auto-promoted 88
  "playbooks/new-project.md's §3-4 one-liners have no
  submodule-path twin after the one-time caveat" (veto until
  2026-12-17, `#201`), 0 awaiting — all three Held lines still
  in window (0 of 3 due). Candidate queue silting trigger is
  still active: 21 pending (5 >21d), oldest 166d (proposed
  2026-07-03) — up from 165d yesterday, no cut this window
  (`promote.mjs cuts --since 2026-12-15` → none). The
  phantom-rows tuning proposal (score 5.0, filed 2026-12-12) is
  still sitting in `plan/CANDIDATES.md` awaiting `/oversight` —
  unchanged, nothing new to add.
- Motion: still `ok` (`pulse.mjs --motion`: 20 shipped in
  2026-W50 against a 32.5 baseline / 16.25 floor; 2 so far in
  2026-W51, still too early to read).
- The loop has been quiet for 14h53m as this digest writes,
  with no march tick and no heartbeat check landing inside that
  window at all — the same shape flagged in each of the last
  two digests. Worth a look if the gap is still open when you
  read this.
- No blocked rows, no open needs-user issues, no open
  `[needs-user-call]` rows.
- Nothing to rotate — `secrets.mjs audit` reports 0 events this
  run.

## Today's intent

No cloud-pickable chunk: spec 73.1 still needs a local
`/doctor prompt-audit` session and 73.2 waits on it; specs
86-88 are still behind their veto windows. The top AUDIT
finding is `[LOW, 2.8]` `playbooks/new-project.md:17` vs
`:299-311` — the opening "you'll have" list names "the
canonical sibling" ~280 lines before the doc defines it, same
row as last night.

## Tuning proposals

None filed tonight. The quiet gap traces to the same known
GitHub-scheduling jitter on the 6h heartbeat cron already on
file from the last two nights, not new drift; the one open
item is still the phantom-rows candidate in
`plan/CANDIDATES.md`, awaiting `/oversight` promotion.
