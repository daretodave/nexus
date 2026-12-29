# Kit audit

> Last pass: 2026-12-28
> Pass count: 160
> Bias: ui

## Pending

### [ ] [HIGH, 7.2] templates/claude/settings.json:75-76, .claude/settings.json:116-117 — the deny list's `Read(.env.*)` glob also blocks reading `.env.example`, contradicting guard.mjs's own carve-out
- category: instruction-drift
- impact: 8, ease: 9
- evidence: `.claude/hooks/guard.mjs:274`'s `VAULT_FILES =
  ['.env', '.env.workspace']` deliberately exempts
  `.env.example` from vault-file blocking (a passing test at
  `.claude/hooks/guard.mjs:1279` reads it via the Read tool and
  gets `null`, i.e. allowed) — but `templates/claude/
  settings.json:75-76` and this repo's own
  `.claude/settings.json:116-117` both deny `Read(.env.*)`, a
  glob that also matches `.env.example`. `playbooks/
  new-project.md` §4 copies `templates/claude` → `.claude`
  before running its own documented placeholder-sweep
  one-liner over `.env.example`; an agent that tries to `Read`
  the file first (to confirm the sweep worked) hits "blocked
  by a deny rule" on a file the kit's own hook says is safe.
  Confirmed present at these exact lines this tick.
- next: narrow the deny glob in both
  `templates/claude/settings.json` and `.claude/settings.json`
  to the files guard.mjs actually treats as vault files —
  `"Read(.env)"`, `"Read(.env.workspace)"`, `"Read(**/.env)"`,
  `"Read(**/.env.workspace)"` — dropping the blanket
  `"Read(.env.*)"` entry.
- source: plan/CRITIQUE.md (Pending, pass 63, filed today)

### [ ] [MED, 5.6] templates/.github/CLOUD_LOOP.md:583 — the failure table never names the five causes spec 91 shipped, only "Tick hit a real error"
- category: freshness
- impact: 7, ease: 8
- evidence: spec 91 (91.1-91.3, now fully shipped 2026-12-23)
  gives a crashed tick's issue a specific title ("Cloud loop
  blocked: <cause>") and a dedicated sentence + one action for
  sign-in refused, sign-in expired, rate limited, tool/network
  fault and unknown (`templates/scripts/cloud/cause.mjs`'s
  `CAUSES`); the Cloud loop screen now leads with the same
  cause too. `templates/.github/CLOUD_LOOP.md:583`'s "Tick
  failed, issue opened" row still only says "Tick hit a real
  error | Read the issue body for the run URL; fix root cause;
  close issue" — confirmed unchanged against the current file
  this tick.
- next: `templates/.github/CLOUD_LOOP.md`'s failure table —
  split "Tick failed, issue opened" into the five named causes
  (or point at the issue's own title/body as self-explanatory
  now); same gap in `.github/CLOUD_LOOP.md`'s own operator
  doc. Regenerate `plugin/` (`scripts/build-plugin.mjs`) in the
  same commit.
- source: spec 91 close (91.3); carried forward from the
  2026-12-18 pass, re-verified

### [ ] [A, 4.8] README.md:318,373,403 — three hardcoded `pnpm` mentions contradict the kit's own "stack-agnostic" claim
- category: doc-drift
- impact: 6, ease: 8
- evidence: README.md opens billing nexus as "Stack-agnostic,
  agent-agnostic," and the templating system resolves a
  `<PACKAGE_MANAGER>` placeholder to `pnpm`/`npm`/`yarn`
  (`templates/README.md:281`, `prompts/adopt.md:96`) — but
  README.md:318 ("`pnpm verify` / `pnpm deploy:check`"), :373
  and :403 (both "`pnpm deploy:check`") hardcode `pnpm` in
  prose. Confirmed present at these exact lines this tick.
- next: replace the three hardcoded `pnpm` mentions with
  neutral phrasing ("your verify / deploy-check script") or
  the `<PACKAGE_MANAGER>` token, matching `templates/README.md`
  and `prompts/adopt.md`.
- source: plan/CRITIQUE.md (Pending)

### [ ] [D, 3.2] templates/README.md:151 — the `plan/support.mjs` Layout-tree bullet is a 100+ word run-on, breaking the tree's scannable format
- category: voice
- impact: 4, ease: 8
- evidence: the `plan/support.mjs` entry in the Layout tree
  crams Support level, triage routing, `asap_cap`, SLA,
  `tell`, the `/digest` line and escalation into one unbroken
  parenthetical, far denser than neighboring tree entries —
  confirmed unchanged at templates/README.md:151 this tick.
- next: trim to a one-clause summary and move detail into
  `customization/support.md`, which already exists to hold it.
- source: plan/CRITIQUE.md (Pending)

### [ ] [LOW, 2.8] playbooks/new-project.md:352-354 — the one rename step left as prose breaks the playbook's own bash+PowerShell pairing
- category: comprehension
- impact: 4, ease: 7
- evidence: "Keep `01-bootstrap.md` first and make
  `02-canonical-sibling.md` your first feature surface (rename
  it to its real slug and fix its row's link)" (now at lines
  352-354, shifted from 333-335 by unrelated edits) is still
  prose-only; every other mechanical step in this playbook
  pairs prose with an exact bash *and* PowerShell one-liner.
- next: `playbooks/new-project.md:352-354` — give the explicit
  `mv plan/02-canonical-sibling.md plan/02-<slug>.md`
  (PowerShell twin `Rename-Item`) and the matching line-edit
  for `plan/README.md`'s roadmap row.
- source: plan/CRITIQUE.md (Pending) — carried forward from
  the 2026-12-18 AUDIT pass, re-verified

### [ ] [LOW, 1.8] packages/cli/scripts/walk.mjs — the walk never checks two overlapping text boxes, though spec 92's Design named it among "what is left"
- category: coverage
- impact: 3, ease: 6
- evidence: `plan/92-walk-sees-what-people-see.md`'s Design
  listed four checks to build — clipped, a vanished landmark,
  an unescaped ellipsis, two text boxes overlapping — and its
  Why section counted "overlap" among what the first chunk
  left undone; 92.1-92.5 shipped A1 (clipped), A2 (vanished),
  A3 (ellipsis), A5 (declared exceptions) and A4 (`cli-ci`),
  but no A-ID or chunk was ever written for the overlap check
  before the spec closed complete on 2026-12-23.
- next: a candidate (or a direct `/plot`) for an `overlapOf()`
  in `packages/cli/scripts/walk.mjs`, parallel to `clippedOf`/
  `ellipsisOf`: two elements' rects intersecting with neither
  hidden and no `data-walk-ok` (92.4) declaring it meant. Not
  urgent — no real overlapping-content bug has been seen; the
  original Why section inferred the risk from "seven setup
  steps squeezed into two columns," never from a finding.
- source: spec 92 close (92.5)

### [ ] [LOW, 1.5] plan/93-pause-all-works.md (deleted) — a stuck pause never offers Resume all by itself
- category: coverage
- impact: 3, ease: 5
- evidence: spec 93's Design shipped the 2-minute timeout that
  stops a stuck pause from reading "about to park" forever
  (`server.mjs`'s `trainCheck`, `trainTimeoutMs`), but its Open
  questions section asked a second thing the shipped chunks
  (93.1-93.4) never answered: "whether a train should time out
  and offer Resume all by itself." No A-ID or chunk was ever
  written for it before the spec closed complete on
  2026-12-24.
- next: a candidate (or a direct `/plot`) for the train dock to
  surface an explicit "Resume all" prompt once every pending
  session has timed out, instead of leaving the owner to notice
  and press it. Not urgent — the dock already shows which
  sessions timed out; this is a convenience, not a correctness
  gap.
- source: spec 93 close (93.4)

### [ ] [LOW, 1.5] plan/94-questions-reach-you.md (deleted) — the six-minute default window never stretches while the owner is known to be away
- category: coverage
- impact: 3, ease: 5
- evidence: spec 94 shipped the tab-title/favicon count (94.1),
  the notify-level Settings choice (94.2), the desktop
  notification itself (94.3) and closing it everywhere an
  answered ask disappears (94.4) — all four Design bullets its
  Acceptance named. Its Open questions section asked a second
  thing none of 94.1-94.4 ever answered: "whether six minutes
  should stretch while the owner is known to be away." No A-ID
  or chunk was ever written for it before the spec closed
  complete on 2026-12-25.
- next: a candidate (or a direct `/plot`) for the six-minute
  default window to lengthen once presence signals (no open
  tab, no recent activity) say the owner is away, so a
  no-safe-default question doesn't resolve to its default while
  genuinely unattended. Not urgent — the notification and
  tab-title count already tell every open tab and the desktop;
  this only affects the case where none are being watched at
  all.
- source: spec 94 close (94.4)

### [ ] [LOW, 1.5] plan/95-while-you-were-away.md (deleted) — the night's digest and this page are two separate accounts of the same night, free to disagree
- category: coverage
- impact: 3, ease: 4
- evidence: spec 95 shipped the shipped-list (95.1), needs-you
  and what comes next (95.2), the failed/stalled section
  (95.3) and the auto-open + rail entry (95.4) — every Design
  bullet its Acceptance named. Its Open questions section asked
  a second thing none of 95.1-95.4 ever answered: "whether the
  digest should be written from this page's own data, so the
  two cannot disagree." `plan/DIGEST.md` (the night shift's own
  briefing) and this page currently read the archive, the feed,
  the ledgers and the runs independently, each on its own
  window; no A-ID or chunk was ever written to make one derive
  from the other before the spec closed complete on 2026-12-28.
- next: a candidate (or a direct `/plot`) for the digest to
  either read this page's own computed data, or for both to
  share one module that assembles "what shipped / what failed /
  what's next" once. Not urgent — both already draw from the
  same underlying sources (archive, feed, ledgers, runs), so a
  disagreement would be a presentation bug, not a data one; this
  just removes the chance of the two drifting as each grows its
  own logic.
- source: spec 95 close (95.4)

### [ ] [LOW, 1.5] plan/96-read-the-diff.md (deleted) — no cap on how large a diff may be before the Changes view opens on a summary instead
- category: coverage
- impact: 3, ease: 5
- evidence: spec 96 shipped the Changes view itself (96.1), a
  vault-value mask in it (96.2), a line comment reaching the
  session with its tug state (96.3) and the same view opening
  read-only from a closed chunk's own archive line (96.4) —
  every Design bullet its Acceptance named. Its Open questions
  section asked a second thing none of 96.1-96.4 ever answered:
  "how large a diff may be before the view opens on a summary."
  `diff.mjs`'s `FILE_CAP` (300 files) already stops a huge diff
  from hanging the view, but a diff under that file count with
  enormous individual files still renders in full; no A-ID or
  chunk was ever written for a size-based summary before the
  spec closed complete on 2026-12-28.
- next: a candidate (or a direct `/plot`) for a byte-size (or
  line-count) threshold per file, or across the whole diff,
  past which the Changes view opens on a summary (file list +
  diffstat) instead of every line rendered. Not urgent — FILE_CAP
  already bounds the pathological case (a huge monorepo diff);
  this only affects the rarer case of one or a few very large
  files inside an otherwise normal-sized change.
- source: spec 96 close (96.4)

### [ ] [LOW, 1.5] plan/97-undo-a-chunk.md (deleted) — whether undoing a contributor's chunk should open a pull request even in owner mode was never answered
- category: coverage
- impact: 3, ease: 5
- evidence: spec 97 shipped `/undo <NN.k> <reason>` reverting a
  chunk's archived range as one new commit (97.1), a later
  chunk's refusal by name when it touched the same lines
  (97.2), a migration range's refusal pointing to the recovery
  playbook (97.3), and the Changes screen's read-only preview
  of those same guards before anything is written (97.4) —
  every Design bullet its Acceptance named (A1-A5). Its Open
  questions section asked a second thing none of 97.1-97.4 ever
  answered: "whether undoing a contributor's chunk should open
  a pull request even in owner mode." `skills/undo.md`'s own
  Step 5 (Owner) pushes straight to `main` regardless of whose
  chunk is undone; no A-ID or chunk was ever written to change
  that before the spec closed complete on 2026-12-29.
- next: a candidate (or a direct `/plot`) for owner mode's
  `/undo` to open a pull request instead of pushing straight to
  `main` when the chunk being undone was built by a
  contributor, so a second pair of eyes reads the revert of
  someone else's landed work. Not urgent — owner mode's whole
  premise is pushing with nobody reading first, so this only
  sharpens an existing, accepted tradeoff for the one case of
  undoing another builder's chunk.
- source: spec 97 close (97.4)

### [user-issue #220] [HIGH] "packages/cli test suite: 39 pre-existing failures from safe.bareRepository=explicit" open past the 12h SLA
- category: external-issue
- impact: 8
- ease: 5
- evidence: issue #220 opened 2026-12-24, open 88h with no row in the queue; the SLA is 12h (sla_hours in plan/bearings.md).
- next: /triage routes it (a bug goes to /bug); reference #220 in the commit body.
- generator: issue-age · filed 2026-12-28

### [user-issue #221] [HIGH] "packages/cli test/idea.test.mjs: ambient GIT_AUTHOR_NAME/EMAIL leaks into a commit the test expects to carry a fake i..." open past the 12h SLA
- category: external-issue
- impact: 8
- ease: 5
- evidence: issue #221 opened 2026-12-24, open 88h with no row in the queue; the SLA is 12h (sla_hours in plan/bearings.md).
- next: /triage routes it (a bug goes to /bug); reference #221 in the commit body.
- generator: issue-age · filed 2026-12-28

### [cli-deps] [MED] @fontsource/fira-sans 5.3.0 -> 6.0.1 in packages/cli
- category: freshness
- impact: 4
- ease: 5
- evidence: npm outdated in packages/cli: @fontsource/fira-sans (devDependencies) pins 5.3.0, latest 6.0.1, a breaking release ahead.
- next: bump @fontsource/fira-sans at packages/cli/package.json:36 to 6.0.1, read its release notes for what broke, npm install in packages/cli; then npm test and npm run build there.
- gate: npm --prefix packages/cli test
- generator: cli-deps · filed 2026-12-28

### [cli-deps] [MED] @fontsource/jetbrains-mono 5.3.0 -> 6.0.1 in packages/cli
- category: freshness
- impact: 4
- ease: 5
- evidence: npm outdated in packages/cli: @fontsource/jetbrains-mono (devDependencies) pins 5.3.0, latest 6.0.1, a breaking release ahead.
- next: bump @fontsource/jetbrains-mono at packages/cli/package.json:37 to 6.0.1, read its release notes for what broke, npm install in packages/cli; then npm test and npm run build there.
- gate: npm --prefix packages/cli test
- generator: cli-deps · filed 2026-12-28

### [ ] [LOW, 1.5] plan/98-answer-by-phone.md (deleted) — whether an adopter's public repo should be able to keep durable-question issues private was never answered
- category: coverage
- impact: 3, ease: 5
- evidence: spec 98 shipped one GitHub issue per open durable
  question, with lettered choices and the recommended one
  (98.1); the owner's reply — a bare letter or plain words —
  lands on the row it mirrors, comments what it applied and
  closes the issue, the same tick (98.2); and a reply shaped
  like a secret is refused instead, never applied, with a
  fixed comment pointing at `scripts/secrets-vault.mjs` (98.3)
  — every Design bullet its Acceptance named. Its Open
  questions section asked a second thing none of 98.1-98.3 ever
  answered: "whether an adopter's public repo should be able to
  keep these private, and where they would go." Today every
  mirror issue is public on whatever repo hosts it; no A-ID or
  chunk was ever written to change that before the spec closed
  complete on 2026-12-29.
- next: a candidate (or a direct `/plot`) for an adopter whose
  repo is public to route durable-question mirrors somewhere
  private instead (a private tracking repo, a draft issue, or
  similar) — this mechanism is nexus's own cloud-loop feature
  only so far, not yet in `templates/`, so the question matters
  most once it is offered to adopters.
- source: spec 98 close (98.3)

## Done

### [x] [MED, 4.2] /board @ desktop (fleet-to-tug) — claims panel truncates chunk titles with no way to recover them — this commit
- category: ui-comprehension
- impact: 6, ease: 7
- evidence: the "Claims by person" rail force-ellipsizes claim
  titles (`packages/cli/src/styles/nexus.css:1664`, `.cr-claim
  .t { ... text-overflow: ellipsis; }`) while
  `packages/cli/src/ui/plan.jsx:165` renders the title span
  `<span className="t">{t}</span>` with no `title` attribute —
  confirmed unchanged at these exact lines this tick. Entries
  read "Season standing…", "Roster import fr…" with no way to
  see the rest short of cross-referencing the chunk id
  elsewhere.
- next: add `title={t}` to the claim title span,
  `packages/cli/src/ui/plan.jsx:165` (same pattern as the
  already-shipped `TileEvent` title fix for #208).
- source: plan/CRITIQUE.md (Pending; walk-sourced); fixed as
  92.5's own walk-ci smoke test caught this live on `/board`,
  the same line the row already named. `packages/cli/src/screens/board/parts.jsx:112`'s
  sibling chunk-title span (`.tt`, the board's main list, not
  the claims rail) had the identical gap and got the same fix.

### [x] [MED, 5.4] plan/AUDIT.md Pending, plan/CRITIQUE.md Pending — six more rows describe docs already fixed, left unchecked — this commit
- category: queue-hygiene
- impact: 6, ease: 9
- evidence: the entry below's sweep (an earlier commit, same
  day) caught three stale `plan/CRITIQUE.md` rows but missed
  six more, three in each file: `df764c17` ("docs: README
  fourth-door transition, new-project canonical-sibling
  pointer") fixed the "canonical sibling used before it's
  defined" row (this file, `[LOW, 2.8]`, and its duplicate in
  `plan/CRITIQUE.md`:114 — `playbooks/new-project.md:17` now
  reads "... your first real feature spec, see §3)") and the
  "Three doors in" 4th-heading row (`plan/CRITIQUE.md`:97 —
  README.md:92-93 now carries "A fourth case, not a door:
  already adopted a previous version?"). `b5a8adf0` ("docs:
  README link label and hard rule 6 split made scannable
  (86.3)") fixed this file's own copies of the "Full
  authorization" vs "Full instructions" row (`[LOW, 2.7]` —
  both now read "Full instructions") and the Hard rule 6
  run-on row (`[LOW, 2.4]` — split at README.md:544-557; the
  entry below only caught the `plan/CRITIQUE.md` copy of these
  two). `c6de14c6` ("docs: add submodule-path variant to five
  new-project one-liners") fixed the submodule-variant row
  (`plan/CRITIQUE.md`:76). Confirmed against the current files
  this tick.
- resolution: removed the three stale rows from this file's
  Pending; moved the three stale rows in `plan/CRITIQUE.md`
  Pending to Done, each citing the commit that already fixed
  it.
- source: this tick's audit, re-verifying the remaining
  Pending rows against current file state.

### [x] [MED, 5.4] plan/CRITIQUE.md Pending — three rows describe friction spec 86 already fixed, left unchecked — this commit
- category: queue-hygiene
- impact: 6, ease: 9
- evidence: expand pass 50 (`plan/CANDIDATES.md`, filed
  2026-12-18) flagged three `plan/CRITIQUE.md` Pending rows
  whose cited text no longer matches `README.md`: the
  `upgrade-plan.mjs` tree-bundling row (:391, now "+ 6 files:
  the upgrade leg, scaffolder"), the Hard rule 6 run-on row
  (:490-503, now split into short sentences), and the "Full
  authorization" vs "Full instructions" label-mismatch row
  (:79,141, both now read "Full instructions") — all three
  fixed by spec 86 (86.2 `0b2961f6`, 86.3 `b5a8adf0`, closed
  2026-12-15 through 2026-12-17), none checked off. Confirmed
  against the current file this tick.
- resolution: moved all three rows in `plan/CRITIQUE.md` from
  Pending to Done, each citing the spec-86 commit that already
  fixed it, so critique's own pass count and march's
  pending-HIGH gate (`skills/march.md` Step 2) stop reading
  shipped work as live friction.
- source: plan/CANDIDATES.md (expand pass 50, Signal B: "left
  the three stale rows in CRITIQUE.md untouched — cleaning
  them is a critique/iterate-scoped edit, not expand's")

### [x] [MED, 4.2] / @ desktop (fleet-to-tug) — a fleet card's caption truncates mid-word with no way to read the rest — this commit (closes #208)
- category: ui-comprehension
- impact: 6, ease: 7
- evidence: the "altair" linked-session card's caption read
  "Linked: what you send reaches its next too…" — `.tile-event`
  (`packages/cli/src/styles/nexus.css:1156`) hard-truncates with
  `text-overflow: ellipsis` and the call site passed no title or
  wrap fallback.
- resolution: `TileEvent` (`packages/cli/src/ui/fleet.jsx`) now
  accepts a `title` prop; the observing tile's "Linked" /
  "Running in another terminal" caption
  (`packages/cli/src/screens/fleet/SessionTile.jsx`) passes its
  full text as that title, so hovering the truncated caption
  reveals the rest. `packages/cli/test/alive-home.test.mjs`
  covers both the linked and unlinked captions. `npm --prefix
  packages/cli test` — 1031 pass, 38 fail (the pre-existing
  `safe.bareRepository=explicit` sandbox-isolation artifact,
  documented elsewhere in this file, unrelated to this change).
  `npm --prefix packages/cli run build` — green.
- source: plan/CRITIQUE.md (Pending; picked directly this tick
  — a MED row outscoring the existing Pending LOWs)
- issue: #208

### [x] [HIGH, 7.2] /cloud @ desktop (cloud-token) — the header's primary button contradicted the screen's own blocked state — this commit (closes #205)
- category: ui-comprehension
- impact: 9, ease: 8
- evidence: the loop had never run ("No cloud runs yet", "0
  runs") and sign-in was missing (`CLAUDE_CODE_OAUTH_TOKEN` —
  missing), yet the most prominent, solid-styled button in the
  top-right read "Pause loop" — implying something was already
  running — while the actual next step ("Set it up" for the
  missing token) sat as a small secondary button at the bottom
  of the right column. `.btn[disabled]` dims `RunNowBtn` to
  `opacity: .45` when the secret is missing, leaving the plain
  `.pause-btn` (not disabled) as the visually dominant control
  next to it.
- resolution: `packages/cli/src/screens/CloudLoop.jsx` gets a
  new `HeaderActions` component — when `loop.secret?.ok ===
  false` and the loop has never run, the header renders one
  `.btn-primary` "Set up sign-in" CTA (opens the existing
  sign-in walkthrough) instead of the Pause + Run pair.
  `packages/cli/test/header-actions.test.mjs` covers the
  never-run/sign-in-missing, has-run/sign-in-missing, and
  secret-ok/unknown cases. A fresh targeted walk on `/cloud`
  (cloud-token, desktop) reports 0 findings. `npm --prefix
  packages/cli test` — 1030 pass, 38 fail (the pre-existing
  `safe.bareRepository=explicit` sandbox-isolation artifact,
  documented elsewhere in this file, unrelated to this screen).
  `npm --prefix packages/cli run build` — green.
- source: plan/CRITIQUE.md (Pending; picked directly this tick
  — a HIGH row outscoring the existing Pending LOWs)
- issue: #205

### [x] [HIGH, 6.4] README.md — opening "verbs" list (pick, build, gate, commit, push) is never revisited under that name — this commit (closes #199)
- category: comprehension
- impact: 8, ease: 8
- evidence: README.md:4-9 (the opener) promises "chunks and
  verbs explained below"; "How it works" (:206-209) and "What
  you get" (:220-222) both redefine "verbs" to mean slash
  commands, never returning to the opener's own five-step list.
- resolution: "**The verbs.**" in "How it works" (:206-209) now
  adds a parenthetical — the opener's "pick, build, gate,
  commit, push" is what one slash command does per chunk, not a
  separate list — reconciling the two meanings where a reader
  first meets the mismatch.
- source: plan/CRITIQUE.md (Pending; picked directly this tick
  — a HIGH row outscoring the existing Pending LOWs)
- issue: #199

### [x] [HIGH, 8.1] playbooks/new-project.md §2 — owner mode's `.owner` file is described but never actually created — this commit (closes #198)
- category: instruction-drift
- impact: 9, ease: 9
- evidence: the "Remote + mode" subsection said the owner's
  checkout "also gets an untracked `.owner`," but gave no
  command to create it — only `.gitignore` wiring — and leaned
  on "the adopt prompt asks it with its other questions," a
  different (automated) flow this manual playbook doesn't run.
  A reader following the playbook by hand could finish setup
  still in contributor mode by default, with every chunk
  silently landing as a pull request instead of pushing main.
- resolution: added the explicit command (`touch .owner`,
  PowerShell twin `New-Item -ItemType File .owner`) on the
  owner path, right where the `.gitignore` wiring already is,
  and dropped the "adopt prompt" aside.
- source: plan/CRITIQUE.md (Pending; picked directly this tick
  — a HIGH row outscoring the existing Pending LOWs)
- issue: #198

### [x] [HIGH, 6.3] playbooks/new-project.md §4 prune example — removing `scripts/ui-walk.mjs` breaks `scripts/__tests__/improve-readers.test.mjs` — this commit (closes #197)
- category: instruction-drift
- impact: 9, ease: 7
- evidence: `node scripts/adopt-dryrun.mjs` failed —
  `improve-readers.test.mjs` imports `readUiKnobs` from
  `../ui-walk.mjs` unconditionally, but the playbook's own
  `Surface: service` prune example removes `ui-walk.mjs`
  without it; an adopter following that example literally ends
  up with a copied test file that fails to import.
- resolution: split the UI-walk-through-the-dial assertions
  into a new `templates/scripts/__tests__/ui-walk-knobs.test.mjs`
  beside `ui-walk.mjs`, added it to the prune example (bash +
  PowerShell) and the "two tests" → "three tests" count
  everywhere it's stated. `node scripts/adopt-dryrun.mjs` — ok.
- source: plan/CRITIQUE.md (Pending; picked directly this tick
  — a HIGH row outscoring the existing Pending LOWs)
- issue: #197

### [x] [MED, 4.8] /onboarding/welcome @ desktop (plain-folder) — "chunk" used on-screen with no in-product definition — this commit (closes #203)
- category: ui-comprehension
- impact: 6, ease: 8
- evidence: the hero loop diagram on the Welcome screen's very
  first paint reads "plan — picks the next chunk," unexplained
  jargon for a user who opens the GUI without reading the
  README first; the same text recurs on the cloud-token and
  fleet-to-tug scenario variants.
- resolution: the "plan" node's caption
  (`packages/cli/src/screens/onboarding/Welcome.jsx`) gets a
  `title` attribute — "chunk: one session-sized slice of
  work" — glossing the term on hover, in-product. `npm
  --prefix packages/cli test` — 1027 pass, 38 fail (the
  pre-existing `safe.bareRepository=explicit` sandbox-isolation
  artifact, documented elsewhere in this file, unrelated to
  this screen). `npm --prefix packages/cli run build` — green.
- source: plan/CRITIQUE.md (Pending; picked directly this tick
  — a MED row outscoring the existing Pending LOWs)
- issue: #203

### [x] [LOW, 2.8] /onboarding/welcome @ desktop (plain-folder) — the "other agent" path reads as inert footnote text, not a control — this commit (closes #195)
- category: ui-comprehension
- impact: 4, ease: 7
- evidence: the only entry into the non-Claude-Code path
  renders as small, low-contrast gray text with a tiny chevron
  and no button chrome, though it is a real `aria-expanded`
  toggle.
- resolution: `.ob-link` gets border/background chrome, a
  focus-visible ring and an accent-tinted open state.
- source: plan/CRITIQUE.md (Pending)

### [x] [LOW, 2.8] README.md:3-8 — the opening pitch used "chunks" and the verb list before either was defined — this commit
- category: comprehension
- impact: 4, ease: 7
- evidence: the opening paragraph named chunks and the
  pick/build/gate/commit/push verbs; neither was defined until
  README.md:194-198 and :217-238, 150+ lines later.
- fix: the opening paragraph now adds "(chunks and verbs
  explained below, in How it works and What you get)" right
  where the terms first appear.
- source: plan/CRITIQUE.md (Pending)

### [x] [MED, 4.5] playbooks/new-project.md §4 "Prune adopt-by-need files" — worked example omits `scripts/ui-walk.mjs` despite its own stated removal rule — this commit (closes #194)
- category: instruction-drift
- impact: 5, ease: 9
- evidence: the bullet says `scripts/ui-walk.mjs` (+2 tests)
  removes for `Surface: service|library|cli` (line 504-506),
  but the worked `Surface: service` example's `rm -f` /
  `Remove-Item` lists (:537-566, :568-588) never deleted it, and
  :540 said "nine" over ten preceding removal bullets.
- fix: added `scripts/ui-walk.mjs` and its two `__tests__` files
  to both removal lists, and fixed "nine" to "ten".
- source: plan/CRITIQUE.md (Pending)
- issue: #194

### [x] [MED, 4.9] /cloud @ mobile (cloud-token) and /settings @ mobile — the two-column grid doesn't collapse once the sidebar has content, slicing and overlapping text — this commit (closes #193)
- category: ui-comprehension
- impact: 7, ease: 7
- evidence: `.cl-wrap` (`minmax(0, 1fr) 360px`) and `.set-sec`
  (`232px minmax(0, 1fr)`) had no `max-width: 760px` override;
  at mobile widths the fixed tracks cut off or overlapped real
  content (Cloud's stat card, Settings' lantern/path/Owner
  badge row).
- fix: a second `@media (max-width: 760px)` block (after both
  base rules, past the file's first 760px block — the
  `.ob-grid` cascade lesson) stacks both to one column; carried
  into `packages/cli/design/handoff/nexus.css` identically.
  Re-walked `cloud-token --viewports mobile`: 0 findings.
- source: plan/CRITIQUE.md (Pending)
- issue: #193

### [x] [MED, 4.8] playbooks/new-project.md §2 "Stack + bearings" — remote/mode setup interrupts the Standing-decisions thread — this commit (closes #190)
- category: ordering
- impact: 6, ease: 8
- evidence: `### Standing decisions`' closing line ("Add a row
  every time you find yourself answering the same question
  twice during the build") was followed by `### Hard rules`'
  own universal 1-6 list, then two prose paragraphs about
  confirming the git remote and choosing owner/contributor
  mode, and only after those did "Add project-specific ones"
  appear — a sentence that continues Standing decisions, not
  Hard rules.
- fix: moved the remote-confirm + mode-choice prose into its
  own `### Remote + mode` subsection, placed after Standing
  decisions' closing lines ("Add project-specific ones...",
  "Commit `bearings.md` separately...") and before Hard rules,
  so "Add project-specific ones" sits directly under Standing
  decisions and Hard rules stays a clean numbered list.
- source: plan/CRITIQUE.md (Pending)
- issue: #190

### [x] [MED, 4.8] playbooks/new-project.md §4 prune commands vs templates/agents.md:207 — pruning `/bootstrap` leaves a dangling cross-reference in the oversight row — this commit (closes #189)
- category: instruction-drift
- impact: 6, ease: 8
- evidence: running §4's own prune block for the `/bootstrap`
  opt-out leaves `templates/agents.md:207`'s oversight row
  pointing at a file the prune just deleted.
- next: `playbooks/new-project.md` §4 — add a line to the
  `/bootstrap`-opt-out prune block that strips the parenthetical
  from the `oversight` row (or reword line 207 so pruning
  `bootstrap` needs no companion edit).
- source: plan/CRITIQUE.md (Pending)

### [x] [HIGH, 6.4] /cloud @ desktop (cloud-token) — "Run one pass now" renders fully active next to "sign-in needed" and a missing OAuth secret — this commit (closes #188)
- category: ui-comprehension
- impact: 8, ease: 8
- evidence: `CloudLoop.jsx`'s `runNow()` calls
  `server.dispatchWorkflow()` unconditionally, and the button's
  only disable condition was `disabled={!!ask}` — it never read
  `loop.secret.ok`, which the same file already computes for the
  Sign-in card. A first-time stranger's most obvious click
  dispatched a GitHub Actions run guaranteed to fail for lack of
  credentials, with no warning before the click.
- fix: the new `RunNowBtn` disables the button and names why
  (a `title`) whenever `loop.secret?.ok === false`, on top of the
  existing in-flight disable. `packages/cli/test/run-now-btn.test.mjs`
  covers the missing/set/unknown-secret and in-flight states.
  `npm --prefix packages/cli test` — 1026 pass (the
  pre-existing `safe.bareRepository=explicit` sandbox-isolation
  artifact, documented elsewhere in this file, accounts for the
  rest, unrelated to this screen). `npm --prefix packages/cli
  run build` — green.
- source: plan/CRITIQUE.md (Pending)
- issue: #188

### [x] [user-issue #187] [HIGH] "Heartbeat: march has flatlined (2026-12-10)" open past the 12h SLA — this commit (closes #187)
- category: external-issue
- resolution: same recurring shape as #60, #67, #78, #93, #128,
  #163, #166, #167, #175 and #183 — a schedule-triggered march
  run gapped past the heartbeat's 10h alarm threshold
  (2026-12-10T09:33:17Z to 2026-12-11T05:51:13Z, ~20h; `gh run
  list --workflow march.yml` shows every run in the window
  completed `success`), GitHub's own cron-scheduling throttle,
  not a code defect, already recovered by the next scheduled
  tick. This is also the last of its kind: spec 83 (`829fcd6`,
  chunk 83.1, landed 2026-12-11T06:57:28Z — a few hours after
  this issue opened) gives `check_cadence()` the same
  since/until/max_age acknowledged-tradeoff lock the
  realized-cadence alarm already carries (spec 79), armed since
  2026-11-21; future recurrences of this exact tradeoff stay
  suppressed. This issue predates that lock landing, so it still
  needed a manual close.
- generator: issue-age · filed 2026-12-11

### [x] [HIGH, 7.2] /cloud @ desktop (cloud-token) — the topbar's "Cloud loop live" badge contradicted the same screen's "missing" sign-in secret — this commit (closes #186)
- category: ui-comprehension
- impact: 9, ease: 8
- evidence: the topbar showed a green dot and "Cloud loop
  live" (`packages/cli/src/screens/cloud-settings/parts.jsx`'s
  `LoopDot` read only `loop.next`/`loop.paused`, never the
  secret), while the same page's Sign-in card read
  "CLAUDE_CODE_OAUTH_TOKEN — missing" and "Runs cannot sign in
  to Claude until the repo has this secret"
  (`packages/cli/src/screens/CloudLoop.jsx:204`). A stranger
  with no secret set up saw two flatly contradictory signals on
  one screen.
- fix: `LoopDot` now checks `loop.secret?.ok === false` first
  and renders the same hollow-dot look as paused, with the text
  "sign-in needed" instead of "live" or "next HH:MM" — a run
  cannot start without the secret any more than it can while
  paused. New `packages/cli/test/loop-dot.test.mjs` covers the
  missing/set/unknown states. `npm --prefix packages/cli test`
  — 1023/1061 pass, the other 38 are the pre-existing
  `safe.bareRepository=explicit` sandbox-isolation artifact
  already documented elsewhere in this file, reproduced
  identically on an unmodified checkout. `npm --prefix
  packages/cli run build` — green.
- source: plan/CRITIQUE.md (Pending)
- issue: #186

### [x] [HIGH, 3.0] /onboarding/welcome @ mobile (plain-folder) — the primary CTA sits below the fold with no on-screen cue that more follows — this commit (closes #182)
- category: ui-comprehension
- impact: 6, ease: 5
- evidence: on the 390×844 viewport the only visible control on
  load is "Skip setup"; the stepper, loop diagram and headline
  fill the frame and end on a complete-reading sentence, with
  nothing pointing at the real CTA below. Fourth distinct
  symptom against this screen's mobile CTA visibility since
  spec 80 closed it "0 findings" on 2026-12-02; the most recent
  fix (`5957c30`) looks like the proximate cause.
- next: `packages/cli/src/screens/onboarding/Welcome.jsx` —
  compress or defer the loop diagram on mobile so the CTA fits
  the first viewport, or add an explicit scroll/next affordance.
  Layout only — no change to color, particles, or motion.
- resolution: `5957c30` added `.ob-visual { order: -1; }` inside
  `@media (max-width: 760px)` to fix #170 (loop diagram never
  scrolled to) by rendering the diagram before the copy — which
  then buried the CTA instead. Dropped that override:
  `nexus.css` and its `design/handoff/` mirror now rely on
  document order (copy first, loop diagram after), so the CTA
  renders inside the first viewport and the diagram's top edge
  already peeks into view as the "more follows" cue. Verified
  with `npm --prefix packages/cli run walk --scenarios
  plain-folder,cloud-token,fleet-to-tug --routes
  /onboarding/welcome --viewports mobile,desktop`: 0 findings,
  desktop unchanged.
- source: plan/CRITIQUE.md (Pending)

### [x] [user-issue #183] [HIGH] "Heartbeat: march has flatlined (2026-12-08)" open past the 12h SLA — this commit (closes #183)
- category: external-issue
- resolution: the issue was never a fresh defect — it's the
  tenth recurrence of the identical unlocked flatline alarm
  (`#60`, `#67`, `#78`, `#93`, `#128`, `#163`, `#166`, `#167`,
  `#175`, now `#183`), already diagnosed by the owner's own
  comment on the issue and settled into
  `plan/83-flatline-lock.md`'s Findings note (`d7d75e0`) the
  tick before this one. That spec (`check_cadence()` gets the
  same since/until/max_age lock the realized-cadence alarm
  already has) is auto-promoted and held pending its veto
  window (#178, until 2026-12-10) — the fix is already queued,
  just not yet built. The gap this tick closes is procedural,
  not diagnostic: the settle commit carried no `Refs #183`, so
  nothing had closed the issue on GitHub, and it aged past the
  12h SLA (filed by the `issue-age` generator). Closed with a
  comment pointing at the Findings note and #178.
- generator: issue-age · filed 2026-12-09

### [x] [MED, 3.5] playbooks/new-project.md §2 — the remote-check instruction is placed after the step it gates — this commit (closes #181)
- category: ordering
- impact: 5, ease: 7
- evidence: the mode-choice/commit paragraph (lines ~190-198)
  was immediately followed by "Before that question, confirm
  the remote exists" (lines ~200-209) — a prerequisite stated
  after the step that silently depended on it.
- fix: moved the remote-check paragraph above the mode-choice
  paragraph, and reworded its lead-in ("Confirm the remote
  exists first" instead of "Before that question") so it no
  longer points backward at a step it now precedes.
- source: plan/CRITIQUE.md (Pending)
- issue: #181

### [x] [LOW, 3.6] README.md "Review what landed" (TL;DR step 3) — expected file list omits `.gitattributes`/`.gitignore` — this commit (closes #180)
- category: comprehension
- impact: 4, ease: 9
- evidence: the parenthetical file list never mentioned
  `.gitattributes` or `.gitignore`, though
  `playbooks/new-project.md`'s "Git plumbing" step always
  writes both for a greenfield repo.
- fix: `README.md`'s "Review what landed" step now lists
  `.gitattributes` and `.gitignore` alongside the other files
  an adopter should expect in the adoption commit.
- source: plan/CRITIQUE.md (Pending)
- issue: #180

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
