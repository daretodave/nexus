# Digest — 2026-12-16

> Written nightly by `/digest` (see `skills/digest.md`).
> Overwritten whole each pass; history lives in git.

## Headline

A fast 1h35m morning burst (05:55-07:30 UTC) shipped five real
fixes (#203, #205-#208), critique pass 53, and two expand
passes auto-promoting specs 89-90 — then the loop went quiet
for most of the day: an 8h39m gap before a single no-op march
tick at 17:11, and another 2h43m gap still open as this digest
writes.

## While you were out

`seven_day utilization: 0.43 (allowed, resets
2026-12-21T08:00:00Z)`.

Window: since the last digest commit (2026-12-16 04:54:12
UTC).

| Tick (UTC) | Verb | Outcome |
|---|---|---|
| 04:54 → 05:55 | — | 1h01m gap, no tick landed inside it. |
| 05:55 → 07:30 | march chain (9 runs, incl. 1 retry) | A tight 1h35m burst: expand pass 47 (0 candidates, auto-promoted spec 89), a fix closing #203, expand pass 48 (0 candidates, auto-promoted spec 90), critique pass 53 (5 findings: 1 high, 3 med, 1 low), and four fixes closing #205-#208. |
| 08:31 heartbeat | ok | Last check before the gap below. |
| 08:32 → 17:11 | — | **8h39m gap.** No march tick and no heartbeat check landed inside it at all — a new daytime shape, distinct from the overnight gaps flagged in the last two digests. |
| 17:11 → 17:17 | march (no-op) | No chunk ready, no new candidate signal — 0 changes. |
| 17:17 → now (~20:00) | — | **2h43m gap, still open** as this digest writes. No march tick and no heartbeat check since. |

## Shipped

- **Onboarding's loop diagram glosses "chunk" on first
  hover** — the hero diagram's "plan — picks the next chunk"
  caption used an undefined term on the very first screen a
  stranger sees; a `title` attribute self-glosses it in
  product. Closes #203.
- **`/cloud`'s header button stops reading "Pause" over a
  never-started, sign-in-blocked loop** — a stranger with no
  sign-in secret and zero runs saw a solid "Pause loop" button
  next to the topbar's own "sign-in needed" dot. A new
  `HeaderActions` component shows one primary "Set up sign-in"
  CTA instead, falling back to the normal Pause + Run pair once
  the loop has run or the secret is set. Closes #205, AUDIT
  `[HIGH, 7.2]`.
- **`playbooks/new-project.md` step 2 now sets Surface, Auth
  and Structured data before step 4 needs them** — step 4's
  prune cross-check named decisions step 2 never told the
  reader to make. Step 2 gained a "Surface + Auth" subsection
  and named Structured data explicitly. Closes #206.
- **`playbooks/new-project.md`'s branch check now catches a
  master/main mismatch before hooks arm** — the default-branch
  placeholder assumed `main` with nothing checking the real
  repo name, and `push-policy.mjs` falls back to the literal
  string `main`. Step 7 now checks `git branch --show-current`
  right before `install-hooks.mjs` arms the push policy.
  Closes #207.
- **A fleet tile's truncated caption gets a hover title** —
  the "Linked" / "Running in another terminal" caption
  hard-truncated with no fallback; `TileEvent` now accepts a
  `title` prop carrying the full text. Closes #208, AUDIT
  `[MED, 4.2]`.

Plus critique pass 53 (5 findings: 1 high, 3 med, 1 low) and
two expand passes auto-promoting specs 89 and 90 into the Held
lane (both dispatched from `/iterate` under posture `bold`:
the audit cache held nothing ≥ the 3.0 floor).

## Queues now

- **Build plan:** 6 specs, 5 chunks left, 0 held chunks. Spec
  73 unchanged: 73.1 still needs an interactive `/doctor
  prompt-audit` session; 73.2 waits on it. Specs 86-88 sit in
  the Held lane (veto until 2026-12-17); 86 is chunked (0 of
  3), 87 and 88 are not chunked yet. Specs 89 and 90 are new
  today (expand passes 47 and 48), not chunked yet, Held until
  2026-12-18.
- **AUDIT:** 3 pending (unchanged — the same three LOW rows),
  last pass 2026-12-16 (pass 156) — fresh.
- **CRITIQUE:** 12 pending (net unchanged — pass 53 added 5
  findings, 4 were picked and closed directly this morning
  (#205-#208), and one carried-over row also closed (#203)),
  last pass 2026-12-16 (pass 53).
- **CANDIDATES:** 19 pending (5 >21d), oldest 167d (proposed
  2026-07-03) — down 2 from last night's 21 (specs 89 and 90
  promoted out). No cut this window.
- **Support (fix-all):** 0 open user issues · first response
  none (0 opened in 7d) · close none in 7d.
- **Improve:** `bold` · overrides: Support fix-all, Promote
  aged, Generators 7 listed, stall_action promote, loop on,
  Research 3d.

## Unreleased CLI fixes

33 since `cli-v0.6.5` (3 new this window: `6ed6350`, `ab8e3e4`,
`0fee51f`): `6ed6350` fix(cli): fleet tile's truncated caption
gets a hover title, `ab8e3e4` fix(cli): Cloud loop's header
button no longer reads "Pause" over a never-started,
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
  (veto until 2026-12-17, `#200`), auto-promoted 88
  "playbooks/new-project.md's §3-4 one-liners have no
  submodule-path twin after the one-time caveat" (veto until
  2026-12-17, `#201`), auto-promoted 89 "Short loops with an
  explicit stop condition and a trustworthy check outperform
  long autonomous ones" (veto until 2026-12-18, `#202`), and
  auto-promoted 90 "Per-task isolation and a verify step, not
  agent count, already drive the kit's delegated-build sizing"
  (veto until 2026-12-18, `#204`) — 0 awaiting, all five Held
  lines still in window (0 of 5 due). Candidate queue silting
  trigger is still active: 19 pending (5 >21d), oldest 167d
  (proposed 2026-07-03) — down 2 (two auto-promotions out), no
  cut this window (`promote.mjs cuts --since 2026-12-16` →
  none). The phantom-rows tuning proposal (score 5.0, filed
  2026-12-12) is still sitting in `plan/CANDIDATES.md` awaiting
  `/oversight` — it names 4 of these 5 ">21d" rows, including
  the oldest, as already-shipped phantom rows nobody moved to
  `## Promoted`, so the real unshipped queue is smaller than
  the headline number — unchanged, nothing new to add.
- Motion: still `ok` (`pulse.mjs --motion`: 20 shipped in
  2026-W50 against a 32.5 baseline / 16.25 floor; 5 so far in
  2026-W51, still too early to read).
- The loop has had two gaps today: 8h39m (08:32-17:11, no
  tick of either kind) and a further 2h43m still open as this
  digest writes. The first is a new daytime shape, distinct
  from the overnight gaps the last two digests flagged — worth
  a look if the current gap is still open when you read this.
- No blocked rows, no open needs-user issues, no open
  `[needs-user-call]` rows.
- Secrets rotation log is local-only; skipped in this cloud
  run.

## Today's intent

No cloud-pickable chunk: spec 73.1 still needs a local
`/doctor prompt-audit` session and 73.2 waits on it; specs
86-90 are all still behind their veto windows (86-88 until
2026-12-17, 89-90 until 2026-12-18). The top AUDIT finding is
`[LOW, 2.8]` `playbooks/new-project.md:17` vs `:299-311` — the
opening "you'll have" list names "the canonical sibling"
~280 lines before the doc defines it, same row as last night.

## Tuning proposals

None filed tonight. Today's gap shape (an 8h39m daytime silence
sandwiched between a tight 1h35m morning burst and a thin
no-op tick) reads as the same GitHub-scheduling jitter already
on file, not new drift; the one open item is still the
phantom-rows candidate in `plan/CANDIDATES.md`, awaiting
`/oversight` promotion.
