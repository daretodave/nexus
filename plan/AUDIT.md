# Kit audit

> Last pass: 2026-12-07
> Pass count: 148
> Bias: none

## Pending

### [ ] [LOW, 2.8] /onboarding/welcome @ desktop (plain-folder) — the "other agent" path reads as inert footnote text, not a control
- category: ui-comprehension
- impact: 4, ease: 7
- evidence: the only entry into the non-Claude-Code path
  renders as small, low-contrast gray text with a tiny chevron
  and no button chrome, though it is a real `aria-expanded`
  toggle.
- next: `packages/cli/src/screens/onboarding/Welcome.jsx` —
  give the `.ob-link` toggle a visible affordance.
- source: plan/CRITIQUE.md (Pending)

### [ ] [LOW, 2.7] /onboarding/welcome @ desktop (plain-folder) — two different verbs for the same primary action
- category: ui-comprehension
- impact: 3, ease: 9
- evidence: the button reads "Set up this repo" while the
  footer hint reads "Press ⏎ to begin" — different verbs for
  the same action.
- next: `packages/cli/src/screens/onboarding/Welcome.jsx` —
  align the footer hint's wording with the button label.
- source: plan/CRITIQUE.md (Pending)

## Done

### [x] [user-issue #175] [HIGH] heartbeat: march has flatlined (2026-12-08) — this commit (closes #175)
- category: external-issue
- resolution: `gh run list --workflow march.yml -L 20` this tick
  shows every run in the window completed `success` — no
  failing run, no auth error. The issue was filed
  2026-12-08T01:58:05Z; the last `schedule`-event firing before
  it was 2026-12-07T13:18:05Z (run 47829061587), and the next
  one, 2026-12-08T04:22:15Z (run 47986024094), already recovered
  the gap at ~15.1h — past the heartbeat's 10h alarm threshold,
  with nothing but manual `workflow_dispatch` runs in between.
  Same shape as #93, #128, #163, #166 and #167's closes
  ("schedule throttling, not a code defect"): the watchdog's own
  job had already recovered before this tick started. No new
  code lever; closed with a comment pointing at #167.
  Re-evidenced `plan/CANDIDATES.md`'s "flatline alarm has no
  lock" row (score 7.5 → 8.0) with this recurrence instead of
  re-diagnosing from scratch.

### [x] [HIGH, 8.1] /inbox @ mobile/narrow (<1280px) — the two-column grid has no responsive breakpoint, so the fixed 452px detail column overflows the viewport — this commit (closes #173)
- category: responsive-layout
- impact: 9, ease: 9
- evidence: `packages/cli/src/styles/nexus.css:1540`'s
  `.inbox { display: grid; grid-template-columns: minmax(0,
  1fr) 452px; ... }` had no `@media` override anywhere, unlike
  `.pboard`'s sibling two-column view, which collapses to
  `grid-template-columns: 1fr` inside the file's `@media
  (max-width: 760px)` block. Named three times (critique pass
  44, expand pass 37, the 2026-12-05 digest) without ever
  being filed as a Pending row until this tick.
- fix: added `.inbox { grid-template-columns: 1fr; }` to the
  existing `@media (max-width: 760px)` block, matching
  `.pboard`'s pattern.
- source: plan/CRITIQUE.md (Pending; missed by the prior pass's
  Top 5 despite outscoring it — picked directly this tick)

### [x] [LOW, 2.8] prompts/adopt.md:22-30 vs 43-47 — the read list's own "pick one" note lands before the criteria that lets an agent act on it — this commit
- category: ordering
- impact: 4, ease: 7
- evidence: line 22's preamble says "Read the following, in
  order, before making a single change," and item 4 (lines
  28-30) lists both `playbooks/new-project.md` AND
  `playbooks/existing-project.md` with only "— pick the one
  that applies" to go on; the actual decision criteria (`git
  log --oneline | wc -l`, the file tree, an existing spec.md
  check) doesn't appear until the "Then:" section at lines
  45-47, after the numbered read list.
- fix: folded the greenfield/brownfield criteria into item 4
  itself (right after "pick the one that applies:"), and
  removed the now-redundant bullet from "Then:" — the
  topology check 4a points at stays put.
- source: plan/CRITIQUE.md (Pending)
- issue: #172

### [x] [loop] [HIGH] motion stalled in 2026-W49: 6 shipped against a 4-week baseline of 32.5 — this commit
- category: loop
- impact: 8
- ease: 5
- evidence: node scripts/pulse.mjs --motion: shipped 6 / baseline 32.5 · 2026-W49 against 2026-W45..2026-W48 (0 so far in 2026-W50); floor 16.25 · stalled (6 is under 50% of the baseline).
- resolution: the real cause this tick was not a silted
  queue or a stuck lock — spec 73's only chunk (73.1) is
  local-session-only (needs an interactive `/doctor
  prompt-audit` login) and so was never buildable from a
  cloud tick, leaving no ready chunk. Took the row's own
  first option: built the top other Pending row
  (prompts/adopt.md's ordering fix, above) this tick.
- generator: motion · filed 2026-12-07
- issue: #172

### [x] [A, 4.8] README.md:435-436 & .github/CLOUD_LOOP.md:5 — both say march.yml "ticks four times a day" though the cron has run every three hours (8/day) since 2026-11-23 — this commit
- category: doc-drift
- impact: 6, ease: 8
- evidence: `README.md:435-436` read "`march.yml` ticks four
  times a day"; `.github/CLOUD_LOOP.md:5` read "four times a
  day, a cloud tick reads `plan/`..." — but
  `.github/workflows/march.yml:37` has carried `cron: '17 */3
  * * *'` (every 3 hours = 8/day) since commit `9f060f2`
  ("march's cron moves from hourly to every 3 hours"), and
  `templates/scripts/cloud/cadence.mjs`'s `steady`/`eager`/
  `sprint` presets all share that same cron. Neither doc was
  updated when the cadence changed.
- fix: both lines now read "ticks every three hours" /
  "every three hours, a cloud tick reads `plan/`..." instead
  of "four times a day."
- source: full audit sweep, this tick (dimension A, via a
  delegated sub-pass)
- issue: #171

### [x] [H, 3.6] /design @ mobile (fleet-to-tug) — the compact header drops the page label entirely, unlike every other route — this commit (closes #168)
- category: ui-comprehension
- impact: 4, ease: 9
- evidence: `ViewFrame`'s `title`/`sub` pair renders `sub` only
  above the ~1240px breakpoint (`.tb-long`,
  `packages/cli/src/styles/nexus.css:890`). Every other route
  puts its own page label in `title` (always visible) and repo
  context in `sub` (foldable): `Vault.jsx:68` (`title="Vault"
  sub={repo}`), `Inbox.jsx:493` (`title="Oversight"
  sub={openLine}`), Settings/Recover/Git/Cloud the same shape.
  `Design.jsx:155` had it backwards — `title={repo || 'nexus'}
  sub="Design"` — so below 1240px the header showed only the
  repo name ("fielddday") with no page label at all, confirmed
  on this tick's full UI-sweep walk
  (`.scratch/walk/2026-12-04T20-56-16-872Z/
  fleet-to-tug--mobile--design.png`, no mechanical findings —
  this is a visual/structural gap the mechanical checks don't
  catch). The page's own `<h1>` ("Design handoff") already
  states the page name regardless, so this was a consistency
  gap, not a lost-orientation one.
- fix: `Design.jsx:155` now reads `title="Design"
  sub={repo || 'nexus'}`, matching the other five routes'
  convention. Verified: a fresh targeted walk on `/design` at
  mobile+desktop (`.scratch/walk/2026-12-04T21-07-42-437Z/`)
  reports 0 findings, and the mobile capture now reads "Design"
  where it previously showed only the repo name; desktop is
  unaffected (the earlier order survives visually — bold label
  first, repo name second — only which string is which role
  changed). `npm --prefix packages/cli test` — 1020 pass, 77
  pre-existing sandbox-artifact failures
  (`safe.bareRepository=explicit` git-isolation tests, unrelated
  to the touched file), none in `Design.jsx` or anything
  referencing it. `npm --prefix packages/cli run build` — green.
- source: H sweep, this tick
- issue: #168

### [x] [user-issue #167] [HIGH] heartbeat: march has flatlined (2026-12-04) — this commit (closes #167)
- category: external-issue
- resolution: `gh run list --workflow march.yml -L 10` this tick
  shows every run in the window completed `success` — no
  failing run, no auth error. The last `schedule`-event firing
  before this tick was 2026-12-04T09:39:38Z (run
  47308585252); this tick's own firing is
  2026-12-04T20:47:52Z (run 47422217225), a gap of ~11.1h —
  past the heartbeat's 10h alarm threshold, with nothing but
  manual `workflow_dispatch` runs in between. Same shape as
  #93, #128, #163 and #166's closes ("schedule throttling, not
  a code defect"): the watchdog's own job is firing this tick,
  so the gap already recovered. No new code lever; closed with
  a comment pointing at #166.

### [x] [user-issue #166] [HIGH] heartbeat: march has flatlined (2026-12-04) — this commit (closes #166)
- category: external-issue
- resolution: `gh run list --workflow march.yml -L 10` this tick
  shows every run in the window completed `success` — no
  failing run, no auth error. The last `schedule`-event firing
  before this tick was 2026-12-03T17:17:23Z (run
  47160657426); every run between then and this tick's own
  2026-12-04T09:39:38Z (run 47308585252) was a manual
  `workflow_dispatch`, not a cron firing, so the cron itself
  sat idle ~16.4h — past the heartbeat's 10h alarm threshold.
  Same shape as #93, #128 and #163's closes ("schedule
  throttling, not a code defect"): the watchdog's own job is
  firing this tick, so the gap already recovered. No new code
  lever; closed with a comment pointing at #163.

### [x] [LOW, 3.2] README.md:466-469 — "Hard rules ... worth surfacing upfront" sits second-to-last, not upfront — this commit (closes #165)
- category: voice
- impact: 4, ease: 8
- evidence: `## Hard rules carried across every project`
  (README.md:466-469) promised front-loading ("worth surfacing
  upfront") immediately above six non-negotiable rules, yet it
  is the second-to-last of 15 top-level sections in a ~500-line
  file — right before `## License`, after `## Provenance`. A
  stranger reading top to bottom hits the rules after already
  picking a door and possibly pasting a delegation prompt, the
  opposite of "upfront."
- fix: README.md:469-470's lead-in now reads "worth repeating
  here" instead of "worth surfacing upfront" — the section's
  position didn't move (no other doc anchors it elsewhere), only
  the claim that no longer matches its position.
- source: plan/CRITIQUE.md (Pending)
- issue: #165

### [x] [MED, 4.2] /onboarding/welcome @ mobile (plain-folder) — the stepper's step hints are hover-only with no visible affordance, and mobile hides every step but the current one — this commit (closes #164)
- category: ui-comprehension
- impact: 6, ease: 7
- evidence: `Stepper` (`packages/cli/src/ui/feedback.jsx`)
  rendered each step's `hint` only via the native `title`
  attribute; on the mobile breakpoint
  (`packages/cli/src/styles/nexus.css`'s `max-width: 760px`
  block) every step but the current one is hidden too, so a
  mobile adopter loses even the hover path and sees only "1 of
  8 · Welcome · Next: Permissions" with no way to learn what
  the current step does. walk folder
  `.scratch/walk/critique-2026-12-01T16-15-35-538Z/`.
- fix: `Stepper` now renders the current step's own `hint` as a
  visible `.stp-hint` span (`packages/cli/src/ui/feedback.jsx`),
  shown inline on the mobile breakpoint
  (`packages/cli/src/styles/nexus.css`, mirrored into
  `packages/cli/design/handoff/nexus.css`; `.stepper` gains
  `flex-wrap: wrap` so the full-width hint wraps onto its own
  line instead of clipping under the existing `overflow:
  hidden`). Desktop is unaffected (`.stp-hint` stays `display:
  none` there; hover `title` still works). Verified: a fresh
  mobile walk on `/onboarding/welcome` (plain-folder) shows "1
  of 8 · Welcome · What nexus is and how this setup runs · Next:
  Permissions" with 0 mechanical findings; `npm --prefix
  packages/cli test` — 1019 pass, 79 pre-existing sandbox/
  artifact failures (`safe.bareRepository=explicit` git-isolation
  tests, plus the `nexus.css is byte-identical to HEAD` check
  that self-resolves once this commit lands), none in the
  touched files.
- source: plan/CRITIQUE.md (Pending)
- issue: #164

### [x] [user-issue #163] [HIGH] heartbeat: march has flatlined (2026-12-03) — this commit (closes #163)
- category: external-issue
- resolution: `gh run list --workflow march -L 30` this tick
  shows every run in the window completed `success` — no
  failing run, no auth error, just a genuine ~26.2h gap with
  no scheduled firing between 2026-12-02T15:06:26Z and this
  tick's own 2026-12-03T17:17:23Z (run 47160657426). Same
  shape as #93's 2026-11-07 close and #128's 2026-11-23/24
  close ("schedule throttling, not a code defect"): the
  watchdog's own job is firing this tick, so the gap already
  recovered. No new code lever; closed with a comment pointing
  at #93 and #128.

### [x] [MED, 5.4] README.md:327,422 — the verify gate's leg count is stated twice, and neither matches the current gate — this commit
- category: instruction-drift
- impact: 6, ease: 9
- evidence: README.md:327's kit-tree comment listed 14 legs for
  `scripts/verify.mjs`; README.md:422 separately claimed
  "fifteen hermetic legs." `node scripts/verify.mjs --help`
  lists 21 legs (18 hard-gated + `adopt-dryrun`, `scripts-git`,
  `design` opt-in per `agents.md` rule 3) — both printed
  numbers were wrong.
- fix: README.md:327 now lists all 18 hard-gated legs plus a
  `(+ opt-in adopt-dryrun·scripts-git·design)` note, matching
  `agents.md` rule 3's own enumeration; README.md:422 now reads
  "18 hard-gated legs plus three opt-in (`agents.md` rule 3)".
- source: plan/CRITIQUE.md (Pending)

### [x] [user-issue #160] [HIGH] heartbeat: march realized cadence below 40% — closed 2026-12-01, same owner call as #159/#158/#157/#152/#149/#145/#144/#143/#139/#137/#132/#131/#130/#129/#127/#96/#91
- category: external-issue
- resolution: recurrence confirmed (the issue's own reading: 8
  of 24 promised slots in 72h, 33%), the same owner call #159
  (2026-11-30) made the day before. No new lever exists beyond
  what #96 (2026-11-21), #127 (2026-11-23), #129/#130/#131
  (2026-11-24), #132 (2026-11-25), #137/#139 (2026-11-26),
  #143/#144/#145 (2026-11-27), #149/#152 (2026-11-28) and
  #157/#158/#159 (2026-11-29/30) already settled. This tick's
  own veto sweep moved the difference: `plan/79-cadence-alarm-
  acknowledged-tradeoff.md`'s Held line (#151) passed its veto
  window and released, so the fix is no longer just "in
  flight" — it is this tick's ready chunk. Closed with a
  comment pointing at #159 and spec 79.

### [x] [user-issue #159] [HIGH] heartbeat: march realized cadence below 40% — closed 2026-11-30, same owner call as #158/#157/#152/#149/#145/#144/#143/#139/#137/#132/#131/#130/#129/#127/#96/#91
- category: external-issue
- resolution: recurrence confirmed (`templates/scripts/cloud/cadence.mjs
  realized` against `gh run list --workflow march --event
  schedule -L 1000` this tick: 8 of 24 promised slots in 72h,
  33%), the same reading #158 (2026-11-30) made earlier the
  same day. No new lever exists beyond what #96 (2026-11-21),
  #127 (2026-11-23), #129/#130/#131 (2026-11-24), #132
  (2026-11-25), #137/#139 (2026-11-26), #143/#144/#145
  (2026-11-27), #149/#152 (2026-11-28) and #157/#158 (2026-11-29/30)
  already settled: the owner's cron, every 3 hours at `:17`, off
  the busy top of the hour, keeps delivering under 40% of the
  promised slots on purpose because chained ticks, not the
  cron, carry the throughput. The fix is already in flight:
  `plan/79-cadence-alarm-acknowledged-tradeoff.md` is
  auto-promoted and Held, veto window open until 2026-11-30
  (#151, 08:03 UTC). Closed with a comment pointing at #158 and
  spec 79.

### [x] [user-issue #158] [HIGH] heartbeat: march realized cadence below 40% — closed 2026-11-30, same owner call as #157/#152/#149/#145/#144/#143/#139/#137/#132/#131/#130/#129/#127/#96/#91
- category: external-issue
- resolution: recurrence confirmed (`templates/scripts/cloud/cadence.mjs
  realized` against `gh run list --workflow march --event
  schedule -L 1000` this tick: 9 of 24 promised slots in 72h,
  38%), the same reading #157 (2026-11-29) made the day before.
  No new lever exists beyond what #96 (2026-11-21), #127
  (2026-11-23), #129/#130/#131 (2026-11-24), #132 (2026-11-25),
  #137/#139 (2026-11-26), #143/#144/#145 (2026-11-27), #149/#152
  (2026-11-28) and #157 (2026-11-29) already settled: the
  owner's cron, every 3 hours at `:17`, off the busy top of the
  hour, keeps delivering under 40% of the promised slots on
  purpose because chained ticks, not the cron, carry the
  throughput. The fix is already in flight:
  `plan/79-cadence-alarm-acknowledged-tradeoff.md` is
  auto-promoted and Held, veto window open until 2026-11-30
  (#151, 08:03 UTC). Closed with a comment pointing at #157 and
  spec 79.

### [x] [user-issue #157] [HIGH] heartbeat: march realized cadence below 40% — closed 2026-11-29, same owner call as #152/#149/#145/#144/#143/#139/#137/#132/#131/#130/#129/#127/#96/#91
- category: external-issue
- resolution: recurrence confirmed (`templates/scripts/cloud/cadence.mjs
  realized` against `gh run list --workflow march --event
  schedule -L 1000` this tick: 8 of 24 promised slots in 72h,
  33%), the same reading #152 (2026-11-28) made the day before.
  No new lever exists beyond what #96 (2026-11-21), #127
  (2026-11-23), #129/#130/#131 (2026-11-24), #132 (2026-11-25),
  #137/#139 (2026-11-26), #143/#144/#145 (2026-11-27) and #149/
  #152 (2026-11-28) already settled: the owner's cron, every 3
  hours at `:17`, off the busy top of the hour, keeps delivering
  under 40% of the promised slots on purpose because chained
  ticks, not the cron, carry the throughput. The fix is already
  in flight: `plan/79-cadence-alarm-acknowledged-tradeoff.md` is
  auto-promoted and Held, veto window open until 2026-11-30
  (#151). Closed with a comment pointing at #152 and spec 79.

### [x] [MED, 4.0] /onboarding/welcome @ mobile (plain-folder) — the stepper's "Next" hint reads before the current step's own name — this commit
- category: ui-comprehension
- impact: 5, ease: 8
- evidence: on a phone-width viewport the header read, left to
  right, "1 of 8 · Next: Permissions · (star) Welcome" — the
  current-step label trailed the next-step hint. `Stepper`
  (`packages/cli/src/ui/feedback.jsx`) rendered `.stp-next`
  before the step list, with no `order` override; on the mobile
  breakpoint where only the current star+label survives
  (`nexus.css:916-921`), DOM order is also visual order.
- fix: moved `.stp-next`'s JSX to render after the step list
  instead of before it (`packages/cli/src/ui/feedback.jsx`).
  Desktop is unaffected (`.stp-next` stays `display: none`
  there); mobile now reads "1 of 8" → current step → "Next: …".
- source: plan/CRITIQUE.md (Pending)

### [x] [HIGH, 7.2] playbooks/new-project.md §4 vs §6-7 — hooks arm before `package.json` exists, breaking §4's own "commit the templates" step — this commit (closes #155)
- category: ordering
- impact: 9, ease: 8
- evidence: §4 (line 373-378) ran `node scripts/install-hooks.mjs`
  right after `scripts/` was copied — before the placeholder
  sweep and before `package.json` exists (§6). The written
  pre-commit hook is the literal `<PACKAGE_MANAGER> verify`
  (`templates/scripts/install-hooks.mjs`'s `HOOKS` table, no
  runtime substitution); the sweep's scope never includes
  `.git/hooks`, so arming before the sweep locks the unresolved
  placeholder in forever, and even resolved, no `verify` script
  exists until §6 — a reader following the playbook in order
  hits a failing pre-commit hook on §4's own "commit the
  templates" step, then again on §5's "commit both specs."
- fix: moved the arm-hooks step out of §4 (replaced with a
  one-line explanation of why it waits) to the end of §7, once
  `package.json` + the verify script exist and step 4's sweep
  has already resolved `<PACKAGE_MANAGER>` inside
  `scripts/install-hooks.mjs`'s own source — matching
  `prompts/adopt.md`'s delegated-path ordering ("run
  install-hooks after the adoption commit, before the push").
  §2's forward pointer updated from "see §4" to "see §7."
- source: plan/CRITIQUE.md (Pending)
- issue: #155

### [x] [MED, 4.0] /onboarding/welcome @ mobile (plain-folder) — the stepper's current-step star floats disconnected from its own "Next" label — this commit
- category: ui-comprehension
- impact: 5, ease: 8
- evidence: `walk-45750701422`,
  plain-folder--mobile--onboarding-welcome.png (reproduced this
  tick with fleet-to-tug: the mobile breakpoint
  (`packages/cli/src/styles/nexus.css:916-919`) hides every step
  but the current one, which renders as a centered column (star
  above label) — sitting apart from the "1 of 8 · Next:
  Permissions" text with no visual tie to it.
- fix: `.stp.is-current` now switches to a row layout inside the
  existing `max-width: 760px` block (`packages/cli/src/styles/
  nexus.css`, mirrored into `packages/cli/design/handoff/
  nexus.css`), so the star sits inline beside its own label on
  the same line as the count/next text instead of floating
  below it. Verified: a fresh mobile walk on `/onboarding/
  welcome` shows the star and label reading as one line; `npm
  --prefix packages/cli test` — 1019/1058 pass, the same 38
  pre-existing sandbox-artifact failures
  (`safe.bareRepository=explicit`) plus one more
  (`token-term.test.mjs`'s "nexus.css is byte-identical to
  HEAD") that checks for an uncommitted diff against `HEAD` and
  self-resolves once this commit lands.
- source: plan/CRITIQUE.md (Pending)
- issue: #153

### [x] [user-issue #152] [HIGH] heartbeat: march realized cadence below 40% — closed 2026-11-28, same owner call as #149/#145/#144/#143/#139/#137/#132/#131/#130/#129/#127/#96/#91
- category: external-issue
- resolution: recurrence confirmed (`templates/scripts/cloud/cadence.mjs
  realized` against `gh run list --workflow march --event
  schedule -L 1000` this tick: 8 of 24 promised slots in 72h,
  33%), the same reading #149 (2026-11-28) made earlier the same
  day. No new lever exists beyond what #96/#127/#129/#130/#131/
  #132/#137/#139/#143/#144/#145/#149 already settled: the
  owner's cron, every 3 hours at `:17`, off the busy top of the
  hour, keeps delivering under 40% of the promised slots on
  purpose because chained ticks, not the cron, carry the
  throughput. The fix is already in flight:
  `plan/79-cadence-alarm-acknowledged-tradeoff.md` is
  auto-promoted and Held, veto window open until 2026-11-30
  (#151). Closed with a comment pointing at #149 and spec 79.

### [x] [user-issue #149] [HIGH] heartbeat: march realized cadence below 40% — closed 2026-11-28, same owner call as #145/#144/#143/#139/#137/#132/#131/#130/#129/#127/#96/#91
- category: external-issue
- resolution: recurrence confirmed (`templates/scripts/cloud/cadence.mjs
  realized` against `gh run list --workflow march --event
  schedule -L 1000` this tick: 8 of 24 promised slots in 72h,
  33%), the same reading #145 (2026-11-27) made the day before.
  No new lever exists beyond what #96 (2026-11-21), #127
  (2026-11-23), #129/#130/#131 (2026-11-24), #132 (2026-11-25),
  #137/#139 (2026-11-26) and #143/#144/#145 (2026-11-27) already
  settled: the owner's cron, every 3 hours at `:17`, off the
  busy top of the hour, keeps delivering under 40% of the
  promised slots on purpose because chained ticks, not the
  cron, carry the throughput. Re-opening `/oversight` for a
  question the owner answered many times already would be
  noise (the #91 precedent). Closed with a comment pointing at
  #145.

### [x] [LOW, 3.6] README.md:146-149 vs playbooks/new-project.md:633-637 — the "what landed" checklist omits package.json, which step 6 creates from scratch — this commit
- category: instruction-drift
- impact: 4, ease: 9
- evidence: README.md:146-149's files-added checklist listed
  `agents.md`, `CLAUDE.md`, `plan/`, `skills/`, `.claude/`,
  `scripts/`, `.env.example`, `nexus.secrets.json`, but never
  `package.json` — even though `playbooks/new-project.md`
  step 6 says "No `package.json` exists yet at this point in
  the walk — create one now: `pnpm init -y`" on a greenfield
  repo, and the checklist's own next sentence depends on that
  file existing ("`pnpm verify` / `pnpm deploy:check`
  specified and ready to wire").
- fix: README.md:146-149 now adds "plus `package.json` if your
  repo had none yet" to the files-added list.
- source: plan/CRITIQUE.md (Pending)
- issue: #150

### [x] [MED, 4.8] README.md:388-390 vs playbooks/new-project.md:325-329 — the TL;DR's manual-path checklist drops the prune sub-step the playbook calls mandatory — this commit
- category: instruction-drift
- impact: 6, ease: 8
- evidence: playbooks/new-project.md §4 states adoption is "one
  sequence, three sub-steps, run in order: copy, then sweep...
  then prune," warning that skipping the order "is the one
  reliable way to leave stale tokens or dead files behind."
  README's own condensed checklist lists only "Copy templates
  into your repo, replacing all 9 placeholders," with no prune
  mention, so a reader following just that summary ends up in
  the exact stale-file state the playbook warns against.
- next: README.md's checklist step 3 — add "then prune what you
  don't need" alongside the placeholder-sweep mention, pointing
  at playbooks/new-project.md §4.
- source: plan/CRITIQUE.md (Pending)

### [x] [MED, 5.4] /board @ desktop (plain-folder) — the same "add work" action is labeled two different ways on one screen — this commit (closes #148)
- category: ui-comprehension
- impact: 6, ease: 9
- fix: `Board.jsx`'s two empty-state CTAs (the "All chunks" and
  "By spec" views, packages/cli/src/screens/Board.jsx:408,435)
  now render the same `Icon name="plus"` + "Plot something"
  wording as the toolbar button (:451), instead of bare
  "/plot" CLI syntax. Verified: a fresh walk on `/board` desktop
  (plain-folder) reports 0 findings; `npm --prefix packages/cli
  test` — board-grip/board-rail/plan/plan-answers (the touched
  area) 35/35 pass; the suite's other 38 failures are the same
  pre-existing sandbox artifact (`safe.bareRepository=explicit`)
  this file's F-row already documents, reproduced identically on
  an unmodified checkout.
- source: plan/CRITIQUE.md (Pending)
- issue: #148

### [x] [MED, 5.4] README.md:88,273,386-387 — three different reading-time estimates for the same playbooks — this commit
- category: comprehension
- impact: 6, ease: 9
- fix: dropped the "ten minutes to read each" line at README.md:88
  (the "Pick a playbook" table already gives a per-playbook
  number); README.md:386-387's TL;DR step now points at that
  table ("see its time in the table above") instead of
  restating its own "~10 minutes".
- source: plan/CRITIQUE.md (Pending)
- issue: #147

### [x] [H, 7.2] /board @ mobile (plain-folder) — the two-column board grid doesn't collapse on narrow screens, hiding the empty-state guidance — this commit (closes #146)
- category: ui-comprehension
- impact: 9, ease: 8
- evidence: `.pboard` (packages/cli/src/styles/nexus.css:1567)
  lays the main column and the "Claims by person" `<aside>` out
  as a fixed grid (`minmax(0, 1fr) 318px`) with no
  narrower-viewport override anywhere in the stylesheet. On a
  ~390px mobile viewport the fixed 318px aside plus its gap
  squeezed the `1fr` main column — carrying the "Nothing
  ready… Plot more work" empty-state guidance — to a sliver.
  walk-46069640161.
- fix: added `.pboard { grid-template-columns: 1fr; }` inside
  the existing `@media (max-width: 760px)` block
  (packages/cli/src/styles/nexus.css, mirrored into
  packages/cli/design/handoff/nexus.css per its "change both
  together" contract). `Board.jsx` already renders `.pb-main`
  (the chunk list + empty-state CTA) before the claims
  `<aside>` in DOM order, so stacking to one column needs no
  reorder. Verified: `npm --prefix packages/cli run walk --
  --scenarios plain-folder --routes /board --viewports mobile`
  reports 0 findings (a fresh screenshot shows the full-width
  stacked layout); `npm --prefix packages/cli test` on the
  touched area (board-grip, board-rail, plan, plan-answers:
  35 tests) passes; the full suite's other 77 failures are the
  same pre-existing sandbox artifact (safe.bareRepository=
  explicit) this file's F-row already documents, reproduced
  identically on an unmodified checkout, plus one transient
  failure (token-term's "nexus.css byte-identical to HEAD"
  check, which only ever fails while this very edit is
  uncommitted and resolves once it lands in HEAD).
- source: plan/CRITIQUE.md (Pending)

### [x] [user-issue #145] [HIGH] heartbeat: march realized cadence below 40% — closed 2026-11-27, same owner call as #144/#143/#139/#137/#132/#131/#130/#129/#127/#96/#91
- category: external-issue
- resolution: recurrence confirmed (`templates/scripts/cloud/cadence.mjs
  realized` against `gh run list --workflow march --event
  schedule -L 1000` this tick: 8 of 24 promised slots in 72h,
  33%), the same reading #144 (2026-11-27) made hours earlier.
  No new lever exists beyond what #96 (2026-11-21), #127
  (2026-11-23), #129/#130/#131 (2026-11-24), #132 (2026-11-25),
  #137/#139 (2026-11-26) and #143/#144 (2026-11-27) already
  settled: the owner's cron, every 3 hours at `:17`, off the
  busy top of the hour, keeps delivering under 40% of the
  promised slots on purpose because chained ticks, not the
  cron, carry the throughput. Closed with a comment pointing
  at #144.

### [x] [user-issue #144] [HIGH] heartbeat: march realized cadence below 40% — closed 2026-11-27, same owner call as #143/#139/#137/#132/#131/#130/#129/#127/#96/#91
- category: external-issue
- resolution: recurrence confirmed (`templates/scripts/cloud/cadence.mjs
  realized` against `gh run list --workflow march --event
  schedule -L 1000` this tick: 8 of 24 promised slots in 72h,
  33%), the same reading #143 (2026-11-27) made hours earlier.
  No new lever exists beyond what #96 (2026-11-21), #127
  (2026-11-23), #129/#130/#131 (2026-11-24), #132 (2026-11-25),
  #137/#139 (2026-11-26) and #143 (2026-11-27) already settled:
  the owner's cron, every 3 hours at `:17`, off the busy top of
  the hour, keeps delivering under 40% of the promised slots on
  purpose because chained ticks, not the cron, carry the
  throughput. Closed with a comment pointing at #143.

### [x] [user-issue #143] [HIGH] heartbeat: march realized cadence below 40% — closed 2026-11-27, same owner call as #139/#137/#132/#131/#130/#129/#127/#96/#91
- category: external-issue
- resolution: recurrence confirmed (`templates/scripts/cloud/cadence.mjs
  realized` against `gh run list --workflow march --event
  schedule -L 1000` this tick: 8 of 24 promised slots in 72h,
  33%), but no new lever exists beyond what #96 (2026-11-21),
  #127 (2026-11-23), #129 (2026-11-24), #130 (2026-11-24), #131
  (2026-11-24), #132 (2026-11-25), #137 (2026-11-26) and #139
  (2026-11-26) already settled: the owner's cron, every 3 hours
  at `:17`, off the busy top of the hour, keeps delivering
  under 40% of the promised slots on purpose because chained
  ticks, not the cron, carry the throughput. Re-opening
  `/oversight` for a question the owner answered eight times
  already would be noise (the #91 precedent). Closed with a
  comment pointing at #139.

### [x] [LOW, 2.4] README.md:18 — the "nexus runs on nexus" teaser forward-references and duplicates a section the reader hasn't reached yet — this commit
- category: voice
- impact: 3, ease: 8
- fix: trimmed README.md:18 to a bare forward pointer ("This kit
  ships itself — see `nexus runs on nexus` below for the full
  case."), dropping the "running the loop the badge above
  tracks" framing that duplicated the later section.
- source: plan/CRITIQUE.md (Pending)

### [x] [MED, 4.2] /board @ desktop (fleet-to-tug) — chunk-size badges and claims status words have no legend — this commit (closes #142)
- category: ui-comprehension
- impact: 6, ease: 7
- fix: `SizeTag` (packages/cli/src/ui/plan.jsx) now carries a
  `title` tooltip ("about an hour" / "a few hours" / "one
  session at most") alongside its existing `aria-label`.
  `sessionWord`'s sibling `sessionWordHint` (packages/cli/src/
  screens/board/model.js) glosses the claims rail's phase word
  ("Working", "Questions", "fell over", "terminal"), threaded
  through `railPeople` as `dHint` and rendered as a `title` on
  `CrSess`'s state span (packages/cli/src/ui/plan.jsx).
  Verified: `npm --prefix packages/cli test` — the three
  touched files' 44 tests pass; the suite's other 77 failures
  are the same pre-existing sandbox artifact
  (`safe.bareRepository=explicit`) AUDIT.md's F-row (Fable 5.2)
  already documents, reproduced identically on an unmodified
  checkout.
- source: plan/CRITIQUE.md (Pending)

### [x] [MED, 4.8] playbooks/new-project.md:194 — "Before that question" points forward to a question not yet introduced — this commit
- category: ordering
- impact: 6, ease: 8
- fix: swapped the two §2 paragraphs so "Choose the mode now,
  owner or contributor" states the question first, with the
  remote-existence prerequisite ("Before that question, confirm
  the remote exists…") now following it — "that question" has
  an antecedent the reader already met.
- source: plan/CRITIQUE.md (Pending)
- issue: #141

### [x] [MED, 4.2] playbooks/new-project.md:623-656 — step 6 "Wire the verify gate" writes nothing, only previews step 7's package.json — this commit
- category: ordering
- impact: 6, ease: 7
- fix: moved the `pnpm init -y` package.json creation from
  step 7 into step 6, so step 6 now writes a concrete artifact
  (`package.json` with the verify scripts wired in); step 7
  wires the deploy gate into the file step 6 created instead
  of conditionally creating it again.
- source: plan/CRITIQUE.md (Pending)
- issue: #140

### [x] [user-issue #139] [HIGH] heartbeat: march realized cadence below 40% — closed 2026-11-26, same owner call as #137/#132/#131/#130/#129/#127/#96/#91
- category: external-issue
- resolution: recurrence confirmed (`templates/scripts/cloud/cadence.mjs
  realized` against `gh run list --workflow march --event
  schedule -L 1000` this tick: 7 of 24 promised slots in 72h,
  29%), but no new lever exists beyond what #96 (2026-11-21),
  #127 (2026-11-23), #129 (2026-11-24), #130 (2026-11-24), #131
  (2026-11-24), #132 (2026-11-25) and #137 (2026-11-26) already
  settled: the owner's cron, every 3 hours at `:17`, off the
  busy top of the hour, keeps delivering under 40% of the
  promised slots on purpose because chained ticks, not the
  cron, carry the throughput. Re-opening `/oversight` for a
  question the owner answered seven times already would be
  noise (the #91 precedent). Closed with a comment pointing at
  #137.

### [x] [MED, 4.8] templates/README.md:316-320 vs playbooks/new-project.md §4 — the playbook's placeholder table omits `<DEPLOY_URL>`, so a stray-token sweep flags it as a missed replace — this commit
- category: placeholder
- impact: 6, ease: 8
- fix: `playbooks/new-project.md` §4 — one line added right
  after the 9-placeholder table noting `<DEPLOY_URL>` is
  deliberately excluded, pointing at templates/README.md's
  explanation.
- source: plan/CRITIQUE.md (Pending)
- issue: #138

### [x] [user-issue #137] [HIGH] heartbeat: march realized cadence below 40% — closed 2026-11-26, same owner call as #132/#131/#130/#129/#127/#96/#91
- category: external-issue
- resolution: recurrence confirmed (`templates/scripts/cloud/cadence.mjs
  realized` against `gh run list --workflow march --event
  schedule -L 1000` this tick: 7 of 24 promised slots in 72h,
  29%), but no new lever exists beyond what #96 (2026-11-21),
  #127 (2026-11-23), #129 (2026-11-24), #130 (2026-11-24), #131
  (2026-11-24) and #132 (2026-11-25) already settled: the
  owner's cron, every 3 hours at `:17`, off the busy top of the
  hour, keeps delivering under 40% of the promised slots on
  purpose because chained ticks, not the cron, carry the
  throughput. Re-opening `/oversight` for a question the owner
  answered six times already would be noise (the #91
  precedent). Closed with a comment pointing at #132.

### [x] [HIGH, 7.2] prompts/adopt.md:76-81,126-127 vs playbooks/new-project.md:803-940 — adopt.md's named exceptions to "follow the playbook end-to-end" don't cover the one it actually takes — this commit
- category: instruction-drift
- impact: 9, ease: 8
- evidence: prompts/adopt.md:76-81 named only its own
  intermediate commit instructions as an exception to "do not
  skip steps"; playbooks/new-project.md steps 10-11 (smoke
  test, ratchet) and adopt.md:126-127's own "stop, do not
  invoke /next yourself" are a second exception never named
  alongside the first.
- fix: prompts/adopt.md:76-81 now names the playbook's final
  smoke-test/ratchet steps as the same kind of exception,
  pointing at "Then stop" below it.
- source: plan/CRITIQUE.md (Pending)
- issue: #136

### [x] [MED, 3.0] /onboarding/welcome @ mobile (plain-folder) — the stepper collapses to a bare "1 of 8" with every step name hidden — this commit
- category: ui-comprehension
- impact: 6, ease: 5
- evidence: `nexus.css:901-917`
  (`.stp-lines, .stp:not(.is-current) { display: none }`) hides
  every step but the current one on mobile, leaving only the
  numeric counter — a mobile adopter can't see what step comes
  next, and the hover hint the prior tick added to each step's
  `title` doesn't help without hover.
- fix: `Stepper` (`packages/cli/src/ui/feedback.jsx`) now reads
  `stepAfter(current, steps)` and renders a `.stp-next` span
  ("Next: <label>") beside `.stp-count`; `nexus.css` (and its
  `design/handoff/` mirror) hide `.stp-next` by default and show
  it inline inside the existing `max-width: 760px` block,
  alongside `.stp-count`'s own display flip.
- source: plan/CRITIQUE.md (Pending)

### [x] [MED, 4.2] /onboarding/welcome @ desktop (plain-folder) — stepper step names are unexplained jargon with no hover hint — this commit
- category: ui-comprehension
- impact: 6, ease: 7
- evidence: `Stepper` (`packages/cli/src/ui/feedback.jsx:22`)
  renders labels ("Detect," "Shape," "Plot," "Cloud loop";
  `packages/cli/src/ui/steps.js:9-16`) as plain links with no
  `title`/hint, so a stranger can't learn what a remaining step
  does before clicking in.
- fix: each `STEPS` entry (`packages/cli/src/ui/steps.js`) now
  carries a short `hint` string; `Stepper` passes it through as
  the `NavA`'s `title` (`packages/cli/src/ui/feedback.jsx:22`),
  so hovering a step surfaces what it does.
- source: plan/CRITIQUE.md (Pending)

### [x] [MED, 5.4] README.md:150,155 — `[needs-user-call]` rows are never glossed before the TL;DR tells an adopter to resolve them — this commit
- category: comprehension
- impact: 6, ease: 9
- evidence: "Review what landed" tells the adopter to expect
  `[needs-user-call]` rows (line 150) then "resolve
  `[needs-user-call]` rows" (line 155), with no gloss in
  README.md itself; `agents.md:112` is the only existing gloss,
  in a file the TL;DR never points the reader to first.
- fix: README.md:150 now glosses the tag inline the first time
  it appears: "any `[needs-user-call]` rows (a question the
  agent couldn't decide alone and left for you) in
  `plan/AUDIT.md`".
- source: plan/CRITIQUE.md (Pending)

### [x] [cli-ci #45687001768] [HIGH] cli-ci red on main since 3962535 (1 red run) — this commit (issue: #135)
- category: cli-ci
- impact: 9, ease: 6
- evidence: cli-ci run 45687001768 concluded failure at 3962535;
  the real failing test (`npm --prefix packages/cli test`) was
  `owner: presets that share a cron still change the cadence...`
  (`cloud.test.mjs`), unrelated to that commit's actual diff —
  `one line: the ceiling` asserted `4 !== 2` diff lines.
- resolution: `runClean` (`packages/cli/server/cloud.mjs`)
  accumulated a spawned process's stdout/stderr with `out += d`
  on each `data` Buffer chunk; Node decodes a Buffer to a string
  per `+=`, so a multi-byte UTF-8 character split across a chunk
  boundary decodes to U+FFFD independently on each half. `git
  show`'s output for `templates/.github/workflows/march.yml`
  (box-drawing `═` comment dividers) hit this on the box-drawing
  line, turning a 1-line cadence-preset diff into a spurious
  2-line one. Fixed: collect raw Buffer chunks and decode once
  at close (`Buffer.concat(...).toString('utf8')`); `onErr`'s
  streaming callback uses a stateful `TextDecoder({ stream:
  true })` so a split character carries over between chunks
  there too. Verified: `cloud.test.mjs` 27/27 green (a
  sandbox-only `safe.bareRepository` restriction, not this
  repo's code, blocks unrelated bare-repo fixtures elsewhere in
  the suite in this environment; same failures, same count
  minus this one, before and after the fix).
- generator: cli-ci-red · filed 2026-11-25

### [x] [H, 8.1] /onboarding/welcome @ mobile (plain-folder) — the footer's local-only trust line is clipped off-screen with no scroll — this commit (source: plan/CRITIQUE.md, moved to its own Done)
- category: ui-comprehension
- impact: 9, ease: 9
- evidence: `nexus.css:779` sets `.ob { overflow: hidden }`
  and `:1304` repeats `.ob { height: 100vh; min-height: 0 }`
  with no mobile-width override enabling scroll; the onboarding
  grid stacks the loop diagram below the copy on mobile,
  pushing total height past one viewport, so the footer's
  data-locality line, step counter and "Press ⏎ to begin" are
  unreachable, not just below the fold.
- fix: added `.ob { height: auto; min-height: 100vh; overflow-y:
  auto; }` inside the existing `@media (max-width: 760px)` block
  that already carries the `.ob-grid` mobile-stack override (it
  has to land there, after the unconditional "ONBOARDING STEPS"
  rules, to win the cascade — the same pattern the block's own
  comment documents for `.ob-grid`). Desktop's `.ob { height:
  100vh; overflow: hidden }` is untouched. Mirrored into
  `packages/cli/design/handoff/nexus.css`. Verified: mobile
  `scrollHeight` (1067px) now exceeds `clientHeight` (844px) and
  the footer's bounding rect sits inside the viewport after
  scrolling to the bottom; `npm --prefix packages/cli run walk`
  across 3 scenarios × 2 viewports on `/onboarding/welcome`
  reports 0 findings; desktop screenshot unchanged.
- source: plan/CRITIQUE.md, moved to its own Done

### [x] [user-issue #132] [HIGH] heartbeat: march realized cadence below 40% — closed 2026-11-25, same owner call as #131/#130/#129/#127/#96/#91
- category: external-issue
- resolution: recurrence confirmed (`templates/scripts/cloud/cadence.mjs
  realized` against `gh run list --workflow march --event
  schedule -L 1000` this tick: 8 of 24 promised slots in 72h,
  33%), but no new lever exists beyond what #96 (2026-11-21),
  #127 (2026-11-23), #129 (2026-11-24), #130 (2026-11-24) and
  #131 (2026-11-24) already settled: the owner's cron, every 3
  hours at `:17`, off the busy top of the hour, keeps
  delivering under 40% of the promised slots on purpose because
  chained ticks, not the cron, carry the throughput. Re-opening
  `/oversight` for a question the owner answered five times
  already would be noise (the #91 precedent). Closed with a
  comment pointing at #131.

### [x] [user-issue #131] [HIGH] heartbeat: march realized cadence below 40% — closed 2026-11-24, same owner call as #130/#129/#127/#96/#91
- category: external-issue
- resolution: recurrence confirmed (`templates/scripts/cloud/cadence.mjs
  realized` against `gh run list --workflow march --event
  schedule -L 1000` this tick: 8 of 24 promised slots in 72h,
  33%), but no new lever exists beyond what #96 (2026-11-21),
  #127 (2026-11-23), #129 (2026-11-24) and #130 (2026-11-24)
  already settled: the owner's cron, every 3 hours at `:17`,
  off the busy top of the hour, keeps delivering under 40% of
  the promised slots on purpose because chained ticks, not the
  cron, carry the throughput. Re-opening `/oversight` for a
  question the owner answered four times already would be
  noise (the #91 precedent). Closed with a comment pointing at
  #130.

### [x] [user-issue #130] [HIGH] heartbeat: march realized cadence below 40% — closed 2026-11-24, same owner call as #129/#127/#96/#91
- category: external-issue
- resolution: recurrence confirmed (`templates/scripts/cloud/cadence.mjs
  realized` against `gh run list --workflow march --event
  schedule -L 1000` this tick: 8 of 24 promised slots in 72h,
  33%), but no new lever exists beyond what #96 (2026-11-21),
  #127 (2026-11-23) and #129 (2026-11-24) already settled: the
  owner's cron, every 3 hours at `:17`, off the busy top of the
  hour, keeps delivering under 40% of the promised slots on
  purpose because chained ticks, not the cron, carry the
  throughput. Re-opening `/oversight` for a question the owner
  answered three times already would be noise (the #91
  precedent). Closed with a comment pointing at #129.

### [x] [user-issue #128] [HIGH] heartbeat: march has flatlined (2026-11-23) — closed 2026-11-24, schedule throttling not a code defect
- category: external-issue
- resolution: `gh run list --workflow march -L 30` this tick
  shows a genuine ~13.6h gap with no scheduled run between
  2026-11-23T12:32:52Z and this tick's 2026-11-24T02:12:13Z,
  but every run in the window that did fire (schedule or
  dispatch) completed `success` — no failing run, no auth
  error, just GitHub not firing the `17 */3 * * *` cron for a
  stretch, the same root cause `templates/scripts/cloud/cadence.mjs
  realized` measures for the sibling #129 report this tick (38%
  over 72h). Same shape as #93's 2026-11-07 close ("schedule
  throttling, not a code defect"): the watchdog's own job is
  firing this tick, so the gap already recovered. No new code
  lever; closed with a comment pointing at #93.

### [x] [user-issue #129] [HIGH] heartbeat: march realized cadence below 40% — closed 2026-11-24, same owner call as #127/#96/#91
- category: external-issue
- resolution: recurrence confirmed (`templates/scripts/cloud/cadence.mjs
  realized` against `gh run list --workflow march --event
  schedule -L 30` this tick: 9 of 24 promised slots in 72h,
  38%), but no new lever exists beyond what #96 (2026-11-21)
  and #127 (2026-11-23) already settled: the owner chose the
  sprint preset's cron, every 3 hours at `:17`, off the busy
  top of the hour, with full knowledge GitHub would keep
  delivering under 40% of the promised slots and that chained
  ticks, not the cron, carry the throughput. Re-opening
  `/oversight` for a question the owner answered twice already
  would be noise (the #91 precedent). Closed with a comment
  pointing at #127.

### [x] [user-issue #127] [HIGH] heartbeat: march realized cadence below 40% — closed 2026-11-23, same owner call as #96
- category: external-issue
- resolution: recurrence confirmed (`gh run list --workflow
  march --event schedule` plus `templates/scripts/cloud/cadence.mjs
  realized` this tick: 6 of 16 promised slots in 47h, 38%), but
  no new lever exists. #96's close (2026-11-21, owner) already
  chose the sprint preset's cron, every 3 hours at `:17`,
  knowing GitHub delivers 3 to 4 scheduled runs a day here
  regardless of what the cron promises, and that a fresh
  report near the 40% line was expected ("close enough to the
  40% line that the heartbeat may open a fresh report").
  `march.yml`'s own cron comment documents the same tradeoff:
  chained ticks carry the throughput, not the cron. Re-opening
  `/oversight` for a question the owner answered two days ago
  with full knowledge of this exact recurrence would be noise
  (the #91 precedent). Closed with a comment pointing at #96;
  a fresh issue fires on its own if the realized cadence stays
  under 40% under some future schedule change, judged on its
  own evidence.

### [x] [needs-user-call] re-mint `ACTIONS_PAT` with Contents and Workflows write, then pass it to the action as `github_token` — closed 2026-11-21
- category: key-custody
- resolution: the owner added Contents: Read and write to the
  token the same day (permissions edited in place, the value
  unchanged). The control probe then passed all three writes
  on `ACTIONS_PAT` (run `44908715342`: a ref create, a
  plain-file push, a `.github/workflows/` push). `a17f5af`
  set `github_token` on the model step in `march.yml` and
  `night.yml`; tick `44909096461` logged "Using provided
  GITHUB_TOKEN" and its commit `d6ea25d` reached main as a
  push by the owner's account, through the default-branch
  ruleset.

### [x] [needs-user-call] `ACTIONS_PAT`'s real expiry is unconfirmed in `identity/key-custody.md` — closed 2026-11-21
- category: key-custody
- resolution: the owner read it from GitHub's token settings:
  the token has no expiration date. `identity/key-custody.md`'s
  Expires cell says so.

### [x] [user-issue #96] [HIGH] [needs-user-call] heartbeat: march realized cadence below 40% — closed 2026-11-21
- category: external-issue
- resolution: `/oversight` put the numbers to the owner.
  GitHub delivered 3 to 4 scheduled march runs a day under
  every cron this repo has promised (4 a day in early October,
  8 a day from 2026-10-25, 24 a day from 2026-11-05), so the
  hourly cron could never clear the alarm. The owner chose the
  sprint preset's own cron, every 3 hours (`17 */3 * * *`):
  8 promised, about 42% delivered on that history, which sits
  near the 40% line and may alarm again. Chained ticks, not
  the cron, carry the throughput.

### [x] [A, 3.0] nexus's own `.github/workflows/*.yml` still pin `actions/checkout@v4` / `actions/setup-node@v4`, now behind the just-bumped `templates/` copies — closed 2026-11-21 (this commit)
- category: doc-drift
- fix: a local session moved all eight root workflows to
  `actions/checkout@v5` and `actions/setup-node@v5`, and
  `templates/.github/workflows/nudge.yml`'s checkout with its
  root twin in the same commit, so the `workflows` leg's twin
  check stays green. `night.yml` also moves from Node 20 to
  Node 24, march's and cli-ci's runtime.

### [x] [user-issue #115] [MED] night.yml is missing the touch .owner step march.yml has — closed 2026-11-18
- category: external-issue
- resolution: plotted as spec 68 (past `sla_hours` with no
  Asap line naming it, `skills/march.md` Step 1.5); not built
  the same tick — chunk 68.1 edits
  `.github/workflows/night.yml` directly, which no cloud
  tick's token can push (`agents.md` Operational secrets), so
  it waits in the Asap lane for a local session.

### [x] [loop, 4.0] motion stalled in 2026-W46: 20 shipped against a 4-week baseline of 159.5 — closed 2026-11-18, diagnosis only
- category: loop
- impact: 8, ease: 5
- evidence: `node scripts/pulse.mjs --motion`: shipped 20 /
  baseline 159.5 · 2026-W46 against 2026-W42..2026-W45; floor
  79.75 · stalled. `git log --since/--until` on W46 (2026-11-09
  to 2026-11-15) shows 62 total commits but only 20 `feat`/`fix`/
  `content` ones — the loop ran, it just spent most of the week
  on housekeeping (`plan`, `docs`, `critique`, `expand`, `audit`
  verbs never count toward motion). This tick hit the same
  shape directly: triage clean, critique not due, no ready chunk
  (spec 65's only chunk is local-session-only; specs 66 and 67
  are Held behind their veto window), refill/field-research both
  clean/not-due, expand not due (7 commits/1 day) — every lever
  this row's `next` names is already accounted for: `node
  scripts/plan/promote.mjs pick` returns `none: 3
  auto-promotions in the last 7 days (cap 3)` even though
  `plan/CANDIDATES.md`'s top row (`[score 6.6]`, proposed
  2026-09-23, well past `promote_floor`/`promote_after_days`)
  qualifies — confirming the "silted candidates queue" the
  `next` field named.
- fix: no lever change this tick. `promote_per_week` was already
  bumped 2 → 3 for this exact pattern two days ago (commit
  `7709737`, 2026-11-16), which is why specs 66/67 are now Held
  rather than still Pending; their veto window clears
  2026-11-19 (tomorrow), refilling the spec table. A further
  bump would repeat that fix without new evidence it's
  insufficient, and `node scripts/plan/loop-rows.mjs status`
  reports `ship: wait until 2026-11-23` for any dimension-I-shaped
  retune regardless. Closing as a diagnosis: the stall is the
  queue's held specs clearing on schedule, not a new lever gap.
- generator: motion · filed 2026-11-17

### [x] [E, 2.1] bash-only syntax ($(...), heredocs, && chaining) survives in skills/ and templates/skills/ outside 52.3's scope — this commit
- category: adopter friction
- fix: every bash fence under `skills/` and `templates/skills/`
  carrying the bash-only shapes this row named (`$(...)`,
  backticks, a bare `VAR=value` assignment, `&&`/`||` chaining,
  a heredoc) now carries `<!-- dualshell:posix-only -->` right
  above the fence — none were worth rewriting to a PowerShell
  equivalent (mktemp scratch files, `gh` reads, heredoc commit
  bodies). `scripts/verify.mjs`'s `SYNTAX_SCOPED_SKILLS` (a
  five-file allowlist) is now `SYNTAX_SCOPED_RE`, a path-prefix
  test covering all of `skills/` + `templates/skills/`, so new
  skills are checked without another gate-side edit.
- source: `plan/CANDIDATES.md`'s matching `[score 5.8]` row moved
  to `## Rejected` (built directly, no spec needed).

### [x] [mirror #114] [MED] "prompts/pitch.md's Standing rules block missing the attribution-trailer carve-out" — closed 2026-11-17, already fixed by 4500253
- category: docs
- fix: none needed this tick — 4500253 (the prior tick) already
  added the carve-out sentence to prompts/pitch.md's Standing
  rules block, before #114's mirror-orphan row even landed in
  this file. Closed #114 citing that commit.
- source: generator: mirror-orphan · filed 2026-11-17

### [x] [MED] playbooks/new-project.md:695-711 — step 9's automated `/bootstrap` path can wire a ticking cloud loop before a single `/next` chunk has shipped, contradicting the cloud loop's own precondition — this commit
- category: instruction-drift
- fix: `playbooks/new-project.md` step 9's "Automated" bullet now
  says to skip the cloud-loop leg this early (run `/bootstrap
  cloud-loop` on its own later) until the verify gate is
  hermetic and the local loop has run cleanly for a few days,
  linking the same precondition in `README.md`'s "Pick a
  playbook" table and `cloud-loop.md`.
  `customization/bootstrap-automation.md`'s phase-of-life table
  gets the matching note for its "Pre-everything" and "Remote,
  nothing else" rows.
- source: plan/CRITIQUE.md, moved to its own Done

### [x] [C, 2.4] identity/footguns.md:10 links to a README.md anchor that doesn't exist in its target — already fixed, finding stale
- category: link + tree hygiene
- resolution: the `#footguns-the-ladder` fragment this row
  described was already dropped in `4d7173d` ("plan: settle
  99.1", 2026-11-09) — `identity/footguns.md:10` has read
  `[README.md](README.md))` with no fragment since, matching
  this row's own second suggested fix. The audit block carrying
  this row was never refreshed after that commit; removing it
  now as stale, no code change needed.

### [x] [MEDIUM] next/build.md §2's brief scope and ship-a-chunk.md's Step 6/8 disagree on what a `/next` builder closes — this commit (closes #110)
- category: drift
- evidence: `next/build.md` §2 "How" briefs a builder to run
  "`skills/ship-a-chunk.md` steps read-spec through tests
  (read, build, wire, test)" — Steps 3-4b only — and its own
  Limits separately forbid the builder from ever touching
  `plan/README.md`, a spec's chunk list, `ARCHIVE.md` or
  `plan/pending/` (`skills/next.md` Step 4 instead has the
  *lead* write `plan/pending/<id>.md` and land through settle,
  `next/land.md` §1-3). But `ship-a-chunk.md`'s own Step 6
  ("Close the chunk") and Step 8 ("Commit + land") directly
  edit those same files in the chunk's own commit, with no note
  anywhere that a `/next` builder's brief should stop short of
  them. Chunk 61.3's builder (this cloud tick, 2026-11-11) was
  briefed to run Step 6/8 verbatim (closing spec 61, deleting
  its file, editing `plan/README.md` and `plan/ARCHIVE.md` in
  its own commit) rather than through a pending file; the end
  state was correct — nothing else touched `plan/` this tick,
  so no race — but the lead only caught the skipped pending-file
  path on review, after the commit already existed.
- next: fixed — `next/build.md` §2 item 3 now names the exact
  step range (3-5) and says Steps 6 and 8 stay the lead's,
  through the pending file.

### [x] [MEDIUM] settle.mjs's setLeft() never updates a spec row written in "N of M chunks" format — this commit
- category: drift
- evidence: `scripts/plan/settle.mjs`'s `setLeft()`
  (`scripts/plan/settle.mjs:243`) only rewrote a roadmap row
  that already ended `| N left |`; a row in `| N of M chunks |`
  shape (`node scripts/plan/progress.mjs`'s own `bar()` format)
  never updated after a close, so a spec chunked in that shape
  (plan/README.md's spec 65 row: `0 of 1 chunks`) could go
  stale the moment its chunk closed.
- next: done — `setLeft()` takes an optional `closed` count and
  rewrites an `N of M chunks` row from it
  (`closedChunks(archive, specNum(id)).length + 1`, the same
  ARCHIVE.md-backed count `progress.mjs`'s own bar uses), while
  an `N left` row's branch is untouched; a regression test
  covers both shapes and their independence
  (`templates/scripts/__tests__/settle.test.mjs`).

### [x] [I, 4.0] motion stalled in 2026-W45: 12 shipped against a 4-week baseline of 158.25 — closed 2026-11-16
- category: loop-config
- impact: 8, ease: 5
- evidence: `node scripts/pulse.mjs --motion`: shipped 12 /
  baseline 158.25 · 2026-W45 against 2026-W41..2026-W44; floor
  79.13 · stalled. The stall persists into 2026-W46 (20
  shipped, still under the 79.75 floor) and traces to the same
  friction this tick hit directly: `node
  scripts/plan/promote.mjs pick` returned `none: 2
  auto-promotions in the last 7 days (cap 2)` even though
  several Pending candidates clear `promote_floor` and
  `promote_after_days` (`plan/CANDIDATES.md` scores 7.0-7.5),
  while both open specs sit blocked — 65's only chunk is
  local-session-only (a workflow-file push no cloud tick can
  land), 66 is Held behind its veto window until 2026-11-19 —
  so the spec table can't refill past 2 auto-promotions/week.
- fix: bumped `plan/bearings.md`'s `promote_per_week` 2 → 3
  (`## Plan expansion posture`), the one lever in
  `scripts/plan/loop-rows.mjs`'s `BEARINGS_KEYS` that directly
  loosens the binding constraint observed this tick, so the
  aged-promotion queue refills one spec faster once the weekly
  cap window rolls over.
- generator: motion · filed 2026-11-10
- issue: #108

### [x] [F, 3.6] `packages/cli/shared/models.mjs` and its test fixtures still carry "Fable 5.1" against the current "Fable 5.2" lineup — this commit
- category: freshness
- impact: 4, ease: 9
- evidence: `packages/cli/shared/models.mjs:8` carried
  `{ id: 'claude-fable-5-1', label: 'Fable 5.1' }`, read by the
  server and GUI (cockpit badge, Fleet tiles, Settings) as the
  model list's first row. `packages/cli/test/model.test.mjs`
  (lines 28, 39, 47, 236, 238-239) and
  `packages/cli/test/model-ui.test.mjs` (lines 18, 47, 99)
  fixtured the same stale id/label pair.
- fix: bumped `claude-fable-5-1` → `claude-fable-5-2` and
  `Fable 5.1` → `Fable 5.2` in `models.mjs:8` and both test
  fixtures. `npm --prefix packages/cli test`: the two touched
  files' 14 tests pass; the suite's other 77 failures are a
  pre-existing sandbox artifact (`safe.bareRepository=explicit`
  in this session's `~/.gitconfig`, not the GitHub Actions
  runner) reproduced identically on an unmodified checkout.

### [x] [user-issue #103] [MEDIUM] support.mjs sla re-flags issues forever: plotted chunks never carry Refs #N for tell to close — closed 2026-11-11
- category: external-issue
- resolution: plotted as spec 64 (past `sla_hours` with no
  Asap line naming it, `skills/march.md` Step 1.5) and built
  as chunk 64.1 the same tick: `skills/next/land.md` §2 (and
  its `templates/` twin) now teach the `says` field to end
  ` (#N)` when the chunk closing is issue-born, so `ARCHIVE.md`'s
  line still names the issue once settle removes the Asap lane
  line, and `support.mjs sla`'s existing `names(archive, n)`
  check keeps recognizing the work as done (archive
  `edf529da..edf529da`, spec 64 complete).

### [x] [user-issue #102] [MEDIUM] settle.mjs: closing a ladder spec's last chunk never writes its ARCHIVE "spec complete" line — closed 2026-11-10
- category: external-issue
- resolution: plotted as spec 63 (past `sla_hours` with no
  Asap line naming it, `skills/march.md` Step 1.5) and built
  as chunk 63.1 the same tick (archive `bf7a38ca..bf7a38ca`,
  spec 63 complete).

### [x] [A, 3.6] plan/bearings.md's locked Stack table still said "Node ≥18", three ticks after the floor moved to 20+ — this commit
- category: doc-drift
- impact: 4, ease: 9
- evidence: `plan/bearings.md:31` — `| Scripts | Node ≥18, zero
  dependencies, ESM `.mjs` | ... |` — in the "Stack (locked)"
  table, which the file's own header calls "law."
  `package.json:21` reads `"node": ">=20"`;
  `.github/workflows/march.yml`/`night.yml` pin node-version
  20/22/24. Three prior AUDIT Done rows (script headers,
  package.json, playbooks) already reconciled every other
  "Node ≥18" mention to 20+ — this table cell was never swept
  because none of those fixes grepped `plan/bearings.md`.
  Repo-wide grep confirms it's the only remaining stale
  mention.
- fix: changed `plan/bearings.md:31`'s "Node ≥18" to "Node
  ≥20".

### [x] [B, 4.2] `templates/scripts/__tests__/design-render-run.test.mjs` runs in no gate at all — this commit (closes #101)
- category: completeness
- impact: 6, ease: 7
- evidence: chunk 39.11's builder (2026-11-05, this run), while
  tightening `templates/README.md`'s per-test gate-cost notes,
  found every other `templates/scripts/__tests__/*.test.mjs` file
  listed in `scripts/verify.mjs`'s `PURE_SUITES` or `GIT_SUITES`
  (the `scripts` leg) except this one — it only runs if someone
  invokes it by hand. Its sibling `design-render.test.mjs` (the
  pure half) is wired; this Chrome-spawning `-run` half is not.
- fix: added `templates/scripts/__tests__/design-render-run.test.mjs`
  to `scripts/verify.mjs`'s `GIT_SUITES` (it already self-skips
  without a local Chrome, matching `ui-walk-run.test.mjs`'s
  pattern), so the `scripts` leg now exercises it.

### [x] [H, 5.6] / @ desktop (fleet-to-tug) — console error: "Failed to load resource: the server responded with a stat..." — this commit (closes #100)
- category: ui
- impact: 7
- ease: 8
- evidence: console error "Failed to load resource: the server responded with a status of 404 (Not Found) (/favicon.ico)", and on 2 more screens; fleet-to-tug--desktop--fleet.png; .scratch/walk/2026-11-06T01-35-51-943Z/walk.json
- generator: ui-walk · filed 2026-11-06
- fix: `packages/cli/src/index.html` never declared a
  `<link rel="icon">`, so every browser's automatic favicon
  probe 404s on every screen. Added
  `packages/cli/src/public/favicon.svg` (the app's own
  fleet-grid glyph: ink-900 background, aurora-cyan stroke,
  matching `icon-paths.js`'s `fleetRound`) and the `<link
  rel="icon" type="image/svg+xml" href="/favicon.svg" />` tag.
  A fresh walk (24 screens, desktop + mobile, built dist/)
  reports 0 findings.

### [x] [B, 5.6] README.md's "What you get" section has zero prose entry point for the secrets vault — this commit (closes #99)
- category: completeness
- impact: 7, ease: 8
- evidence: spec 42 shipped a full secrets subsystem — `npm run
  secrets` (status/set/import/names/check/push/audit/request/
  run/scan), a two-ring vault (`.env`/`.env.workspace`/OS
  keychain), sinks (gh/vercel/wrangler), a GUI vault panel —
  documented at `customization/secrets.md`. But README.md's
  customization-layer doc list (the prose rows for
  `data-layer.md`, `bootstrap-automation.md`, `branding.md`,
  `moderation-loop.md`, `hermetic-e2e.md`, `claude-code.md`)
  never named `secrets.md`, and that file was linked only from
  two narrow playbook asides (`playbooks/workspace.md:85`,
  `playbooks/new-project.md:670`'s gitignore note) — never
  from README prose.
- fix: added a `customization/secrets.md` link to the
  `/bootstrap` row in README's "building blocks" table,
  alongside its existing "propagating secrets" mention.

### [x] [B, 5.6] skills/next/build.md's builder-brief checklist never tells the lead to pass the Cloud-Run trailer to a delegated builder — this commit
- category: completeness
- impact: 7, ease: 8
- evidence: this tick (2026-11-05, cloud run 42112496090)
  delegated chunk 39.8 to a builder subagent per
  `skills/next/build.md` §2's checklist (Where/What/How/Limits/
  Return). The brief named `skills/ship-a-chunk.md` for "How"
  but never stated the literal `Cloud-Run: <run-url>` trailer
  line the carve-out (`agents.md` rule 2, `.github/
  CLOUD_LOOP.md`) requires on every commit this tick ships —
  the builder has no access to the run URL unless the lead's
  brief states it. Result: all three of the builder's commits
  (`b5c7f1b`, `ddc0663`, `ff29fb8`) plus the lead's own `plan:
  close 39.8` and `plan: settle 39.8` landed on main
  (`c6640c0..4d75bed`) with no trailer, undercounting this
  tick's shipped work against the ceiling. Unfixable after the
  fact: the commits are already on `origin/main` and rewriting
  them needs a force-push, forbidden outright. Earlier
  precedent commits (`11bca75`, `6b02306`, chunk 39.9) do carry
  the trailer, so some past lead manually added the instruction
  despite the checklist's silence — this chunk's lead didn't.
- fix: added a 6th bullet ("Cloud trailer") to
  `skills/next/build.md` §2's checklist stating that in a cloud
  tick (`CI`/`GITHUB_ACTIONS` set) the brief states the exact
  `Cloud-Run: <run-url>` line and tells the builder to append it
  (blank line first) to every commit. Ported the same bullet to
  `templates/skills/next/build.md` (the adopter twin), since
  `templates/.github/CLOUD_LOOP.md` documents the identical
  trailer convention for adopters' own cloud loops.

### [x] [user-issue #97] [HIGH] support.mjs's ghIssue() breaks on current gh CLI: authorAssociation field removed — this commit (refs #97)
- category: external-issue
- evidence: filed by a prior cloud tick (run 42309960903) while
  triaging #96. `scripts/plan/support.mjs`'s `ghIssue()` (line
  ~498) ran `gh issue view <N> --json
  number,authorAssociation,labels`; on gh 2.103.3 that field no
  longer exists ("Unknown JSON field: authorAssociation"), so
  every call returned `null` and `support.mjs route` silently
  fell back to `{ route: 'stock', why: 'gh unavailable: triage
  routes as today' }` — not because gh is actually unavailable,
  but because the field name was stale. This defeated spec 54's
  trust-based fix/asap/needs-user routing on every tick,
  silently — no error surfaced upstream.
- fix: `ghIssue()` now runs `gh api
  repos/{owner}/{repo}/issues/<N> --jq '{association: … ,
  labels: […]}'` in both dogfood twins
  (`scripts/plan/support.mjs`, `templates/scripts/plan/
  support.mjs`; confirmed byte-identical after). Added direct
  test coverage for `ghIssue()` in
  `templates/scripts/__tests__/support.test.mjs` (it had none
  before, which is how this shipped unnoticed): one test
  asserts the call shape is `gh api …`, never `gh issue view
  --json authorAssociation`, so this exact regression can't
  recur silently again.

### [x] [user-issue #93] [HIGH] heartbeat: no successful march tick in 13h (schedule throttling, not a code defect) — this commit (closes #93)
- category: external-issue
- closed: own `next` said "close per the #67/#54 precedent if
  the gap doesn't repeat." Checked `gh issue list --search
  "heartbeat flatlined"` and `gh run list --workflow march.yml`
  this tick (2026-11-07): no new flatline issue since #93 itself
  (2026-11-05), and every march run since — about 15 scheduled
  and manual firings across 2026-11-05 through today — completed
  `success` with no gap. Confirmed non-reproducible one-off
  (the dropped hourly slot GitHub itself causes sometimes),
  closed per its own documented exit condition.
