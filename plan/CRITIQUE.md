# Critique — external-observer findings

> Last pass: 2026-12-28
> Pass count: 63

## Pending

### [ ] [HIGH] templates/claude/settings.json:116-117 — the deny list's `Read(.env.*)` glob also blocks reading `.env.example`, contradicting guard.mjs's own carve-out
- category: instruction-drift
- observation: `.claude/hooks/guard.mjs` deliberately exempts
  `.env.example` from its vault-file blocking (`VAULT_FILES =
  ['.env', '.env.workspace']`; a passing test case reads
  `.env.example` via the Read tool) — the intent is clearly
  that `.env.example` is a harmless template, safe to read and
  edit. But the shipped `templates/claude/settings.json` (and
  this repo's own `.claude/settings.json`) denies
  `Read(.env.*)`, a glob that also matches `.env.example`. That
  declarative deny rule is enforced independently of
  guard.mjs's logic, so a Claude Code session following this
  template is blocked from reading `.env.example` even though
  the hook that's supposed to gate vault access explicitly
  allows it. `playbooks/new-project.md` §4 copies
  `templates/claude` → `.claude` before running its own
  documented placeholder-sweep one-liner over `.env.example`;
  an agent that tries to `Read` the file first (e.g. to confirm
  the sweep worked) hits "blocked by a deny rule" on a file the
  kit's own hook says is safe.
- evidence: `templates/claude/settings.json:116-117` (`"Read(.env)"`,
  `"Read(.env.*)"`) vs `.claude/hooks/guard.mjs:274`
  (`VAULT_FILES = ['.env', '.env.workspace']`) and the passing
  test at `.claude/hooks/guard.mjs:1279`
  (`Read` of `.env.example` → `null`, i.e. allowed).
- suggested fix: narrow the deny glob to the files guard.mjs
  actually treats as vault files — `"Read(.env)"`,
  `"Read(.env.workspace)"`, `"Read(**/.env)"`,
  `"Read(**/.env.workspace)"` — dropping the blanket
  `"Read(.env.*)"` entry, in both
  `templates/claude/settings.json` and `.claude/settings.json`.
- source: dry-run

### [ ] [LOW] templates/plan/bearings.md:126 — the Stack table's "Hosting" example cell leaves a stray `<plugin if any>` fragment once the tracked placeholder resolves
- category: placeholder
- observation: the row reads `| Hosting | <HOSTING_PROVIDER>
  with <plugin if any> | <reason> |`. `<HOSTING_PROVIDER>` is a
  tracked token (`scripts/adopt-dryrun.mjs`'s `SWEPT_TOKENS`)
  that an adopter's sweep resolves, but `<plugin if any>` is
  illustrative prose in the same bracket style, not a tracked
  token — so the sweep leaves a dangling "Netlify with `<plugin
  if any>`" in the committed `bearings.md`, and
  `adopt-dryrun.mjs`'s unresolved-token check never flags it
  because it isn't on the tracked list.
- evidence: `templates/plan/bearings.md:126`; tracked tokens at
  `scripts/adopt-dryrun.mjs:38-40` (`SWEPT_TOKENS`, no entry
  for `<plugin if any>`).
- suggested fix: drop the bracketed example from the template
  cell (e.g. "Hosting | `<HOSTING_PROVIDER>` | `<reason>`" with
  the plugin caveat moved to prose above the table), so nothing
  bracket-shaped survives the sweep by default.
- source: dry-run

### [ ] [MED] README.md:87-94 — "Skip it — or use a playbook instead" conflates two different outcomes in one undifferentiated bullet list
- category: comprehension
- observation: the header promises two distinct exits ("skip it"
  entirely vs. "use a playbook instead of the fast path"), but
  the five conditions that follow (exploratory product,
  security-critical paths, no spec yet, multi-developer flux,
  skeptical of unattended adoption) are given as one flat list
  with no marker for which exit each implies. "No spec yet"
  clearly means "use the pre-spec playbook," not "skip nexus" —
  but "exploratory product needing human input per decision"
  reads like a full skip, and a first-time reader has no way to
  tell them apart without already knowing the answer.
- evidence: README.md:87-94 (the bulleted "Skip it — or use a
  playbook instead... when:" paragraph).
- suggested fix: split into two bullets under the header — one
  for conditions meaning "skip nexus entirely," one for
  conditions meaning "use playbook X instead of the TL;DR," each
  with its own short pointer.
- source: dry-run

### [ ] [MED] playbooks/existing-project.md:168, playbooks/upgrade.md:364, playbooks/windows-notes.md:31-35 — three files still say "eight placeholders," one despite `<PACKAGE_MANAGER>` being the ninth
- category: instruction-drift
- observation: `new-project.md` §4 (the canonical placeholder
  table, line 458) says "all nine," and both `README.md:446`
  and `templates/README.md:284` agree the count is nine. But
  `existing-project.md:168` ("exhaustive over all eight
  placeholders"), `upgrade.md:364` ("the eight placeholders"),
  and `windows-notes.md:31` ("replaces all eight placeholders")
  all say eight — and `windows-notes.md:32-34`'s own explicit
  list (`<PROJECT>`, `<PROJECT_LOWER>`, `<PROJECT_TAGLINE>`,
  `<HOSTING_URL>`, `<HOSTING_PROVIDER>`, `<REPO_SLUG>`,
  `<DEFAULT_BRANCH>`, `<PROJECT_PKG_PREFIX>`) omits
  `<PACKAGE_MANAGER>` entirely, not just in the count.
  `<PACKAGE_MANAGER>` reads like a later addition three
  cross-references never picked up.
- evidence: `grep -n "eight\|nine" playbooks/*.md
  templates/README.md README.md` → `existing-project.md:168`,
  `upgrade.md:364`, `windows-notes.md:31` say "eight";
  `new-project.md:458`, `templates/README.md:284`,
  `README.md:446` say "nine"/"9".
- suggested fix: update the three "eight" references to
  "nine," and add `<PACKAGE_MANAGER>` to `windows-notes.md`'s
  explicit placeholder list.
- source: dry-run

### [ ] [MED] playbooks/existing-project.md:142 — the brownfield overlay's bulk-copy command never lands `templates/plan/pending/README.md` (or creates `plan/pending/`)
- category: missing-file
- observation: `new-project.md` §3 explicitly `mkdir -p
  plan/pending` and copies `templates/plan/pending/README.md`
  in. `existing-project.md` §3's equivalent bulk-copy `node -e`
  one-liner (line 142) copies `plan/README.md`,
  `bearings.md`, `AUDIT.md`, `CRITIQUE.md`, `CANDIDATES.md`,
  `ARCHIVE.md`, `nexus.lock` but never `plan/pending/README.md`,
  and nothing else in the playbook copies it either.
  `templates/skills/next/land.md:53` ("The format:
  `plan/pending/README.md`.") is a file a brownfield adopter
  following this playbook literally will never have on disk —
  the pending-file mechanism itself still works (`settle.mjs`
  `mkdir`s recursively on write), only the format doc is
  missing.
- evidence: `playbooks/existing-project.md:142` (copy list) vs
  `playbooks/new-project.md:259-264` (`mkdir -p plan/pending` +
  the copy); `templates/skills/next/land.md:53` references the
  file.
- suggested fix: add `['templates/plan/pending/README.md',
  'plan/pending/README.md']` to the existing-project.md
  overlay command's copy list (plus a `mkdirSync('plan/pending',
  {recursive:true})` if not already implied).
- source: dry-run

### [ ] [LOW] scripts/adopt-dryrun.mjs — mechanical coverage is greenfield-only, so the brownfield gap above isn't caught by the tool this skill says to trust
- category: comprehension
- observation: `node scripts/adopt-dryrun.mjs` reports "ok" but
  only exercises the `new-project.md` path —
  `grep -n "existing-project\|pending/README"
  scripts/adopt-dryrun.mjs` returns nothing. A reader of
  `skills/critique.md` step 3, told the dry-run script "already
  covers the mechanical part," could reasonably assume it
  validates both playbooks, when brownfield is untested.
- evidence: `node scripts/adopt-dryrun.mjs` output:
  "adopt-dryrun: ok (6 plan starters, 10 copy targets, 215
  files swept, 0 unresolved tokens, agents.md clean after
  prune, plan-check green)"; the grep above returning no
  matches for existing-project/brownfield.
- suggested fix: either extend `adopt-dryrun.mjs` to also
  simulate the brownfield overlay copy, or note in the script's
  own header/output that it only validates the greenfield path.
- source: dry-run

### [ ] [LOW] README.md:435 — "How to use this kit"'s plain checklist sits three sections after the door that should point to it
- category: ordering
- observation: `## How to use this kit` (line 435) is billed as
  "the manual-path equivalent of Pick a playbook" — a clean,
  numbered on-ramp — but it sits after `## Pick a playbook`
  (271), `## What's in this kit` (366) and the doors themselves
  (`## Three doors in`, 43). A stranger reading top to bottom is
  steered to pick a door at line 43, long before reaching this
  cleaner restatement, so by the time it appears it reads as
  redundant rather than useful as an on-ramp.
- evidence: `grep -n "^## " README.md` → 43:## Three doors in,
  271:## Pick a playbook, 366:## What's in this kit, 435:## How
  to use this kit.
- suggested fix: move `## How to use this kit` to sit directly
  under `## Three doors in`, or add a one-line forward-pointer
  there ("prefer a plain numbered list? jump to How to use this
  kit").
- source: dry-run

### [ ] [LOW] README.md:266-281 — "Pick a playbook" table cells are paragraphs, undercutting the table's own scan-first purpose
- category: comprehension
- observation: the table is introduced as a quick picker ("the
  router above picked one of these"), but several `do this`
  cells (`cloud-loop.md`'s row especially) pack a full
  multi-sentence caveat into the cell ("Don't reach for this
  until your verify gate is genuinely hermetic and the local
  loop has run cleanly for a few days — the cloud surfaces
  every flake."), so a reader scanning rows for a quick match
  has to read prose-length cells instead of a one-line pointer.
- evidence: README.md:266-281, especially the `cloud-loop.md`
  row's trailing sentence and the `hands-off.md` row's
  parenthetical list of six silent-death modes.
- suggested fix: move each cell's trailing caveat sentence into
  prose below the table (or into the linked playbook's own
  intro), leaving one line per cell.
- source: dry-run

### [ ] [LOW] README.md:311-345 — the "What's in this kit" tree's inline comments read as a manifest, not an introduction, at the point a stranger is still reading top to bottom
- category: voice
- observation: `## What's in this kit` sits inside the
  top-to-bottom read the TL;DR invites, but its per-line
  comments enumerate dozens of files and scripts in dense
  run-on fragments (e.g. the `scripts/verify.mjs` and
  `scripts/plan/` lines each cram 8-15 sub-items into one
  comment). It's a useful reference index but stalls a
  first-time stranger read, which is the pass this section is
  encountered during.
- evidence: README.md:322 (`scripts/verify.mjs` line lists all
  16+3 gate legs inline), :326 (`scripts/plan/` line lists 16
  scripts + generators inline).
- suggested fix: trim the tree's inline comments to one short
  clause each; keep the full enumeration in `scripts/README.md`
  or each subdirectory's own doc.
- source: dry-run

### [ ] [LOW] templates/README.md:151 — the `plan/support.mjs` Layout-tree bullet is a 100+ word run-on, breaking the tree's scannable format
- category: voice
- observation: the `plan/support.mjs` entry in the Layout tree
  crams Support level, triage routing, `asap_cap`, SLA, `tell`,
  the `/digest` line and escalation into one unbroken
  parenthetical — far denser than its neighboring tree entries,
  defeating the tree's purpose as a quick file map for a
  first-time reader.
- evidence: templates/README.md:151.
- suggested fix: trim to a one-clause summary and move the
  detail into `customization/support.md`, which already exists
  to hold it.
- source: dry-run


### [ ] [LOW] prompts/adopt.md:28-40 — step 4 lists both playbooks before narrowing to one, reading as "read both" for a beat
- category: voice
- observation: the agent prompt's step 4 names
  `../nexus/playbooks/new-project.md AND
  ../nexus/playbooks/existing-project.md`, then immediately
  qualifies with "— pick the one that applies." A literal
  instruction-follower (the prompt's own brief: "do not skip
  steps or invent scope") could plausibly open both files before
  the qualifying clause lands.
- evidence: prompts/adopt.md:28-40.
- suggested fix: lead with the branch ("pick new-project.md or
  existing-project.md, whichever applies") before naming both
  paths, instead of naming both first and narrowing after.
- source: dry-run

### [ ] [LOW] README.md:317-377 — the "What's in this kit" tree is far denser than the README's surrounding prose
- category: comprehension
- observation: on a top-to-bottom stranger-read, this is the one
  block where comprehension visibly stalls — lines like the
  `scripts/` entry pack 18+ middot-separated gate legs into a
  single line, a sharp tone/density mismatch against the prose
  immediately before and after it. Not blocking (the tree is
  skippable reference material), but it's the sharpest voice
  discontinuity in the file.
- evidence: README.md:317-377.
- suggested fix: trim the densest entries (the `scripts/` gate
  list in particular) to a short summary, pointing to
  `scripts/verify.mjs` or `agents.md` rule 3 for the full leg
  list.
- source: dry-run

### [ ] [LOW] playbooks/new-project.md:322 — the one rename step left as prose breaks the playbook's own bash+PowerShell pairing
- category: comprehension
- observation: "Keep `01-bootstrap.md` first and make
  `02-canonical-sibling.md` your first feature surface (rename
  it to its real slug and fix its row's link)" is prose-only.
  Every other mechanical step in this playbook (copy, sed
  sweep, hook install) pairs the prose with an exact bash *and*
  PowerShell one-liner, so this step stands out, and "fix its
  row's link" leaves ambiguous whether that means the file
  rename, the markdown link text, or both.
- evidence: playbooks/new-project.md:322.
- suggested fix: give the explicit `mv plan/02-canonical-sibling.md
  plan/02-<slug>.md` (+ PowerShell twin) and the matching
  line-edit for `plan/README.md`'s roadmap row, matching the
  style of the surrounding steps.
- source: dry-run

### [ ] [LOW] README.md:95 — door 2's "detail below" pointer sits three sections ahead of the TL;DR it points to
- category: ordering
- observation: door 2 ("Any other agent? Give it this prompt.")
  says "Full instructions: `prompts/adopt.md`; detail below" —
  but `## TL;DR — clone + delegate the adoption` (line 236) sits
  after three unrelated sections (`## How it works`, `## What
  you get`, `## The intervention spectrum`). A stranger
  following door 2's own pointer crosses architecture content
  they didn't ask for before reaching the steps the pointer
  promised.
- evidence: README.md:95 (the "detail below" link) vs.
  README.md:236 (`## TL;DR — clone + delegate the adoption`);
  `grep -n "^## " README.md` shows the three sections between.
- suggested fix: move the TL;DR section to sit directly after
  door 2, or add a one-line forward note at door 2 naming what
  comes between ("skip ahead" anchor).
- source: dry-run

### [ ] [LOW] / @ desktop (fleet-to-tug) — Fleet session tiles show unlabeled iconography the onboarding wizard never introduces
- category: ui-comprehension
- observation: the post-onboarding Fleet dashboard's session
  tiles show unlabeled shorthand ("12.4 · owner", "↑2 ↓0", a
  colored dot, "no PR") with no legend or tooltip, and the
  onboarding wizard a stranger just walked through never
  introduces this vocabulary before landing them here.
- evidence: fleet-to-tug--desktop--fleet.png,
  fleet-to-tug--mobile--fleet.png, walk-51349641715.
- suggested fix: add a one-time legend/tooltip on first Fleet
  view (`packages/cli/src/screens/fleet/SessionTile.jsx`), or
  fold a line into onboarding's "Launch" step
  (`packages/cli/src/screens/onboarding/Welcome.jsx`).
- source: walk

### [ ] [LOW] README.md:110-121 — door 2's prompt card doesn't disclose the spec.md prerequisite until later
- category: comprehension
- observation: door 2 ("Any other agent? Give it this
  prompt.") hands the reader a paste-ready prompt pointing at
  `prompts/adopt.md`, with only a terse "Pitch, no spec?
  [Start here]" pointer — the actual prerequisite ("Use this
  if you already have a `spec.md`") isn't stated until the
  TL;DR detail section 150+ lines later (README.md:279) and in
  `prompts/adopt.md`'s own header. A reader who stops at the
  door card (not the delegated agent, which does read
  adopt.md's header) could paste the prompt without registering
  the gate.
- evidence: README.md:110-121 (door 2 card) vs. README.md:279
  ("Use this if you already have a `spec.md`.") and
  prompts/adopt.md:10-11.
- suggested fix: add a short parenthetical to the door 2 card
  itself, e.g. "(needs an existing `spec.md` — see the pitch
  link above if you don't have one yet)".
- source: dry-run

### [ ] [MED] README.md:318,373,403 — three hardcoded `pnpm` mentions contradict the kit's own "stack-agnostic" claim
- category: instruction-drift
- observation: the README opens by billing nexus as
  "Stack-agnostic, agent-agnostic," and the templating system
  itself resolves a `<PACKAGE_MANAGER>` placeholder to `pnpm`,
  `npm` or `yarn` (`templates/README.md:281`,
  `prompts/adopt.md:96`) — but the README's own prose hardcodes
  `pnpm` three times when describing what an adopter runs.
- evidence: README.md:318 ("`pnpm verify` / `pnpm
  deploy:check`"), :373 ("`pnpm deploy:check`"), :403 ("`pnpm
  deploy:check`"); contrast `templates/README.md:281`'s
  placeholder table.
- suggested fix: replace the three hardcoded `pnpm` mentions
  with neutral phrasing ("your verify / deploy-check script")
  or the `<PACKAGE_MANAGER>` token, matching how
  `templates/README.md` and `prompts/adopt.md` already handle
  it.
- source: dry-run

### [ ] [LOW] /cloud @ desktop (cloud-token) — two differently-labeled buttons do the same thing
- category: ui-comprehension
- observation: `packages/cli/src/screens/CloudLoop.jsx:51`
  ("Set up sign-in") and `:247` ("Set it up") both toggle the
  same sign-in walkthrough state, with nothing on screen
  indicating they're the same action, alongside a third dim
  "sign-in needed" status text in the title bar.
- evidence: cloud-token--desktop--cloud.png,
  cloud-token--mobile--cloud.png, walk-51363695263.
- suggested fix: pick one label for both CTAs
  (`packages/cli/src/screens/CloudLoop.jsx`), or remove the
  redundant one.
- source: walk

### [ ] [MED] prompts/adopt.md:31-33 — the greenfield/brownfield test leads with an unquantified "low" commit count instead of its own stronger criterion
- category: instruction-drift
- observation: the routing test reads "greenfield
  (new-project.md) if `git log --oneline | wc -l` is low and
  the tree has no app code yet" — "low" is never quantified
  anywhere in the repo (no threshold in playbooks, prompts, or
  README). The second clause, "no app code yet," is the
  actual discriminator and matches how README's own picker
  table states the same choice ("A `spec.md` and an empty (or
  near-empty) repo" vs "An existing repo with code, history,
  conventions"), but it's written as a secondary clause after
  the vague commit-count check, so a delegated agent hits the
  unquantified test first and has nothing to compare it against.
- evidence: prompts/adopt.md:31-33 vs README.md:368-369's
  "empty (or near-empty) repo" / "existing repo with code,
  history, conventions" phrasing for the same fork.
- suggested fix: lead with the app-code test in adopt.md's
  wording (matching README's phrasing) and drop the commit-count
  clause, or give it a concrete number if it's meant to stay.
- source: dry-run

### [ ] [MED] playbooks/new-project.md:216-220 — `.owner` is created in §2, two sections before §3 adds it to `.gitignore`
- category: ordering
- observation: §2 "Remote + mode" has the adopter run `touch
  .owner` at line 220, with only a parenthetical note at line
  216 that ".owner and .nexus/ go in .gitignore (step 3 writes
  it)" — the gitignore entry itself isn't written until §3
  "Git plumbing" (lines 294-335). Between those two steps,
  `.owner` sits untracked and ungitignored; a stray `git add
  -A`/`git add .` in that window would stage the file
  `agents.md`'s own hard rule says must never be committed.
- evidence: playbooks/new-project.md:216 ("step 3 writes it"),
  :220 (`touch .owner`), :294-335 (the `.gitignore` write).
- suggested fix: write the `.owner`/`.nexus/` `.gitignore`
  entry inline in §2 at the point `.owner` is created, instead
  of deferring it to §3.
- source: dry-run

### [ ] [LOW] prompts/adopt.md:41-46 — reading-list item 4a forward-references a condition defined later in the same document
- category: ordering
- observation: numbered list item "4a" tells the reader to act
  on "the topology check under 'Then:' below (in this same
  prompt)" — a condition defined further down the document than
  the list item that depends on it. The "(in this same prompt)"
  aside flags the jump but doesn't remove it: a first-time reader
  following the list top-to-bottom must jump ahead to find the
  check, then back to resume the list.
- evidence: prompts/adopt.md:41-46.
- suggested fix: move the topology-check definition above the
  numbered reading list, or fold 4a's instruction into the
  "Then:" section itself rather than numbering it as a separate
  reading-order step.
- source: dry-run

### [ ] [MED] /cloud @ desktop (plain-folder) — a designed "no GitHub origin" state logs as a console error on nearly every screen
- category: ui-comprehension
- observation: a plain local folder with no git remote (the
  most common first run) makes `/api/cloud` answer `409` by
  design (`packages/cli/server/gh.mjs`'s `NO_ORIGIN` check),
  and the `/cloud` screen itself renders this gracefully as a
  "Not on GitHub yet" empty state. But `useResource`
  (`packages/cli/src/data/hooks.js:50-55`) only special-cases
  `404` as a quiet `missing` status; any other failure,
  including this everyday `409`, falls into the generic
  `error` branch and is logged as a failed request plus a
  console error. Six other screens (Board, Inbox, HeadsDown,
  Cockpit, cloud-settings, Fleet's LoopLine) each call
  `useCloudLoop()` just to show a small badge, so the same
  "error" fires repeatedly across the app for a state that
  isn't actually an error.
- evidence: walk.json —
  plain-folder--desktop--{inbox,board,cloud,settings,recover,
  git,vault,heads-down}.png entries all carry `"failed":
  ["409 GET /api/cloud"]` and a matching console line;
  plain-folder--desktop--cloud.png shows the intended graceful
  "Not on GitHub yet" card for the same condition
  (walk-51646090133).
- suggested fix: in `packages/cli/src/data/hooks.js`, give the
  no-origin `409` the same quiet treatment `404` gets (e.g. a
  `no-origin`/`missing` status) instead of the generic `error`
  branch, so the recurring background check on a brand-new
  local folder doesn't read as a cascade of failures.
- source: walk

### [ ] [LOW] README.md:70-72 — "Turn it into a project" reads as a button label running straight into unrelated prose
- category: comprehension
- observation: "Outgrown a page? **Turn it into a project** on
  the same screen starts the setup below." The bolded phrase
  matches an actual in-product control, so a first parse groups
  "Turn it into a project on the same screen" as one unit —
  plausibly the control's full label — before "starts the
  setup below" turns out to be the sentence's verb. The subject
  (clicking the control) is never stated, only implied.
- evidence: README.md:70-72.
- suggested fix: reword to state the action explicitly, e.g.
  "Outgrown a page? Press **Turn it into a project** (on the
  same screen) to start the setup below."
- source: dry-run

### [ ] [MED] README.md:13-14 — "$0 marginal... and a public repo" is an unexplained condition
- category: comprehension
- observation: the hero paragraph promises "$0 marginal on
  Claude Pro/Max and a public repo" with no pointer to why a
  public repo matters. A stranger reading the opening pitch has
  no way to know this is about GitHub Actions' free-minutes tier
  for public repos — that explanation only appears ~400 lines
  later, buried in a playbook caveat for an opt-in feature (the
  cloud loop) most first-time readers won't open yet.
- evidence: README.md:13-14 ("Stack-agnostic, agent-agnostic, $0
  marginal on Claude Pro/Max and a public repo.") vs the only
  explanation at README.md:410 ("Free to operate if your repo is
  public and you're on Claude Pro/Max.") under the
  `playbooks/cloud-loop.md` caveat bullet.
- suggested fix: add a 3-5 word parenthetical or footnote at the
  hero line, e.g. "(public repo: free CI minutes — see Pick a
  playbook)" linking straight to the cloud-loop caveat.
- source: dry-run

### [ ] [MED] templates/plan/AUDIT.md — file's own header never mentions the [needs-user-call] use it's promised for
- category: voice
- observation: README's TL;DR step 3 tells a fresh adopter to
  check `plan/AUDIT.md` for any `[needs-user-call]` rows the
  agent deferred during adoption. But the template file an
  adopter actually gets (`templates/plan/AUDIT.md`) describes
  itself solely as "Findings from `/iterate audit`" with format
  "(empty — run `/iterate audit` to populate)" — no mention of
  `[needs-user-call]` rows, their format, or that every skill
  (not just `/iterate`) writes here. An adopter following the
  README's own instruction would open this file and reasonably
  wonder if they're in the right place.
- evidence: README.md:316-317 ("any `[needs-user-call]` rows ...
  in `plan/AUDIT.md` the agent deferred to you") vs
  templates/plan/AUDIT.md:1-11, whose only self-description is
  the `/iterate audit` Top-5 line.
- suggested fix: add one line to templates/plan/AUDIT.md's
  header noting it's also where any skill escalates an
  undecidable call as a `[needs-user-call]` row, with a one-line
  format example.
- source: dry-run

## Done

### [x] [MED] /board @ desktop (fleet-to-tug) — claims panel truncates chunk titles with no way to recover them — fixed by `a18df6c2`
- category: ui-comprehension
- resolution: `title={t}` on the claims rail's title span
  (`packages/cli/src/ui/plan.jsx:165`), found live by 92.5's
  own walk-ci smoke test; the board's main-list chunk-title
  span (`packages/cli/src/screens/board/parts.jsx:112`) had
  the identical gap and got the same fix.
- source: walk

### [x] [MED] /onboarding/welcome @ desktop (plain-folder) — the stepper's step explanation is mobile-only; desktop gets a hover tooltip instead — fixed by `d0ea726`
- category: ui-comprehension
- resolution: the current step's hint now shows under the stepper on every
  width (`small-screens.css`), not only on hover.
- source: walk

### [x] [MED] /fleet @ desktop (fleet-to-tug) — the "Linked" session explainer is truncated right where it would define the term — fixed by `d0ea726`
- category: ui-comprehension
- resolution: the caption wraps to a second line (`TileEvent wrap`), so
  "tool call." reads in full.
- source: walk

### [x] [LOW] /onboarding/welcome @ desktop (plain-folder) — two different verbs for the same primary action — fixed by `d0ea726`
- category: ui-comprehension
- resolution: the footer now reads "Press ⏎ to set up this repo", the
  button's own words.
- source: walk

### [x] [LOW] playbooks/new-project.md §3-4 — every copy/sweep one-liner hardcodes the `../nexus/` sibling path, with no submodule variant after the one-time caveat — fixed by `c6de14c6`, confirmed this tick
- category: instruction-drift
- resolution: `c6de14c6` ("docs: add submodule-path variant
  to five new-project one-liners") added a short sentence plus
  a `./.nexus`-flavored one-liner after each of the five
  hardcoded `../nexus/...` commands this row named. Confirmed
  against the current file this tick.
- source: dry-run

### [x] [LOW] README.md:41-90 — "Three doors in" heading promises three but a 4th sibling heading follows — fixed by `df764c17`, confirmed this tick
- category: voice
- resolution: `df764c17` ("docs: README fourth-door
  transition, new-project canonical-sibling pointer") added "A
  fourth case, not a door: already adopted a previous
  version?" (README.md:92-93) right before the `### Used v1?
  On v2?` heading, the transition sentence this row suggested.
  Confirmed against the current file this tick.
- source: dry-run

### [x] [LOW] playbooks/new-project.md:17 vs 299-311 — "the canonical sibling" used before it's defined — fixed by `df764c17`, confirmed this tick
- category: comprehension
- resolution: `df764c17` ("docs: README fourth-door
  transition, new-project canonical-sibling pointer") added
  "— your first real feature spec, see §3)" to line 17's
  parenthetical, the fix this row asked for. Confirmed against
  the current file this tick.
- source: dry-run

### [x] [LOW] README.md:391 — one tree line bundles six files' worth of description, the densest stretch for a first-time reader — fixed by spec 86.2 (`0b2961f6`), confirmed this tick
- category: voice
- resolution: `0b2961f6` ("docs: shorten What's in this kit
  tree comments to one clause (86.2)") rewrote the whole tree,
  including the `upgrade-plan.mjs` line: README.md:391 now
  reads "+ 6 files: the upgrade leg, scaffolder," the one-clause
  shorthand this row asked for. Flagged as stale, unchecked, by
  expand pass 50 (`plan/CANDIDATES.md`, 2026-12-18); verified
  against the current file this tick.
- source: dry-run

### [x] [LOW] README.md:490-503 — Hard rule 6 bundles the rule, the loop exception and two named carve-outs into one dense run-on sentence — fixed by spec 86.3 (`b5a8adf0`), confirmed this tick
- category: voice
- resolution: `b5a8adf0` ("docs: README link label and hard
  rule 6 split made scannable (86.3)") split rule 6's run-on
  clause so `/oversight`, the `/bootstrap` carve-out and the
  `/lessons-pr` carve-out each read as their own sentence
  (README.md:544-557). Flagged as stale, unchecked, by expand
  pass 50 (`plan/CANDIDATES.md`, 2026-12-18); verified against
  the current file this tick.
- source: dry-run

### [x] [LOW] README.md — "Full authorization" vs "Full instructions" label the same link two different ways — fixed by spec 86.3 (`b5a8adf0`), confirmed this tick
- category: voice
- resolution: `b5a8adf0` matched the `prompts/adopt.md` link
  label between Door 2 and the TL;DR section — both now read
  "Full instructions" (README.md:79, :141). Flagged as stale,
  unchecked, by expand pass 50 (`plan/CANDIDATES.md`,
  2026-12-18); verified against the current file this tick.
- source: dry-run

### [x] [MED] / @ desktop (fleet-to-tug) — a fleet card's caption truncates mid-word with no way to read the rest — this commit (closes #208)
- category: ui-comprehension
- resolution: `TileEvent` (`packages/cli/src/ui/fleet.jsx`) now
  accepts a `title` prop; the observing tile's "Linked" /
  "Running in another terminal" caption
  (`packages/cli/src/screens/fleet/SessionTile.jsx`) passes its
  full text as that title, so hovering the truncated caption
  reveals the rest.
- source: walk

### [x] [MED] playbooks/new-project.md:126 — the default-branch placeholder assumed `main` with no check against the real repo — this commit (closes #207)
- category: comprehension
- resolution: step 7 (right before `node
  scripts/install-hooks.mjs` arms the push policy) now checks
  `git branch --show-current` against the `<DEFAULT_BRANCH>`
  placeholder and renames with `git branch -m main` on a
  mismatch, bash + PowerShell, so an adopter whose bare `git
  init` yielded `master` doesn't silently point
  `push-policy.mjs`'s `mainOf()` at the wrong branch.
- source: dry-run

### [x] [MED] playbooks/new-project.md:471 — step 4's prune cross-check names decisions step 2 never told the reader to make — this commit (closes #206)
- category: ordering
- resolution: step 2's "Then fill in these sections" list now
  has a `### Surface + Auth` subsection (`Surface:` always,
  `Auth:` for `Surface: site/hybrid`) and the `Stack pins`
  bullet list now names `Structured data` explicitly, so a
  reader reaches step 4's cross-check having already made all
  three calls.
- source: dry-run

### [x] [HIGH] /cloud @ desktop (cloud-token) — the header's primary button contradicts the screen's own blocked state — this commit (closes #205)
- category: ui-comprehension
- resolution: `CloudLoop.jsx`'s new `HeaderActions` shows one
  "Set up sign-in" CTA in place of Pause + Run whenever
  `loop.secret?.ok === false` and the loop has never run — the
  header no longer reads "Pause loop" next to a loop that was
  never started. Re-walked `/cloud` (cloud-token, desktop): 0
  findings.
- source: walk

### [x] [MED] /onboarding/welcome @ desktop (plain-folder) — "chunk" used on-screen with no in-product definition — this commit (closes #203)
- category: ui-comprehension
- resolution: the loop diagram's "plan" node (`packages/cli/
  src/screens/onboarding/Welcome.jsx`) gets a `title` on its
  caption — "chunk: one session-sized slice of work" — so
  hovering the word self-glosses it in-product.
- source: walk

### [x] [HIGH] README.md — opening "verbs" list (pick, build, gate, commit, push) is never revisited under that name — this commit
- category: comprehension
- resolution: "**The verbs.**" in "How it works" (README.md:
  206-209) now adds a parenthetical reconciling the opener's
  "pick, build, gate, commit, push" with the slash-command
  verbs defined there and in "What you get" — the opener's list
  is what one command does per chunk, not a separate list.
- source: dry-run

### [x] [HIGH] playbooks/new-project.md §2 — owner mode's `.owner` file is described but never actually created — this commit (closes #198)
- category: instruction-drift
- resolution: the "Remote + mode" subsection now gives the
  explicit command (`touch .owner`, PowerShell twin
  `New-Item -ItemType File .owner`) on the owner path, right
  where the `.gitignore` wiring already is, and drops the
  "adopt prompt" aside since it doesn't apply to this manual
  playbook.
- source: dry-run

### [x] [HIGH] playbooks/new-project.md §4 prune example — removing `scripts/ui-walk.mjs` breaks `scripts/__tests__/improve-readers.test.mjs` — this commit (closes #197)
- category: instruction-drift
- resolution: split the UI-walk-through-the-dial assertions out
  of `improve-readers.test.mjs` into a new
  `templates/scripts/__tests__/ui-walk-knobs.test.mjs`, beside
  `ui-walk.mjs`, so they prune together; added the new file to
  the playbook's prune example (bash + PowerShell) and "and its
  two tests" → "and its three tests" everywhere it's counted
  (`playbooks/new-project.md`, `templates/README.md`).
  `node scripts/adopt-dryrun.mjs` — ok.
- source: dry-run

### [x] [LOW] /onboarding/welcome @ desktop (plain-folder) — the "other agent" path reads as inert footnote text, not a control — this commit (closes #195)
- category: ui-comprehension
- resolution: `.ob-link` (packages/cli/src/styles/nexus.css) now
  gets visible button chrome at rest — border, background wash,
  padding — plus a focus-visible ring and an accent-tinted open
  state, instead of plain unstyled text with a bare chevron.
  Carried into design/handoff/nexus.css identically.
- source: walk

### [x] [LOW] README.md:3-8 — the opening pitch uses "chunks" and the verb list before either is defined — this commit
- category: comprehension
- resolution: the opening paragraph now adds "(chunks and
  verbs explained below, in How it works and What you get)"
  right where the terms first appear, instead of leaving them
  undefined for 150+ lines.
- source: dry-run

### [x] [MED] playbooks/new-project.md §4 "Prune adopt-by-need files" — worked example omits `scripts/ui-walk.mjs` despite its own stated removal rule — this commit (closes #194)
- category: instruction-drift
- observation: the bullet list says `scripts/ui-walk.mjs` (and
  its two tests) should be removed "when `Surface` is
  `service`, `library` or `cli`" (line 504-506), but the
  worked example two paragraphs later is explicitly "for a
  `Surface: service` project" and its `rm -f` / `Remove-Item`
  lists never delete `scripts/ui-walk.mjs` or its tests, even
  though that is exactly the condition the bullet names. The
  example's count is also off: it says "none of the nine
  apply, so remove them all," but ten distinct removal bullets
  precede it (the six skill bullets, refresh-critique-session +
  check-secrets-liveness, stack-lifecycle, ui-walk, and the
  `.claude` settings bundle).
- evidence: playbooks/new-project.md:504-506 (the ui-walk
  bullet); :537-566 (bash) and :568-588 (PowerShell) — both
  `rm -f`/`Remove-Item` lists omit `scripts/ui-walk.mjs` and
  `scripts/__tests__/ui-walk*.test.mjs`; :540 says "nine" over
  ten preceding bullets.
- fix: added `scripts/ui-walk.mjs` and its two `__tests__`
  files to both the bash and PowerShell removal lists in the
  worked example, and corrected "nine" to "ten".
- source: dry-run

### [x] [MED] /cloud @ mobile (cloud-token) — the two-column grid doesn't collapse once the sidebar has content, slicing and overlapping text — this commit (closes #193)
- category: ui-comprehension
- evidence: `cloud-token--mobile--cloud.png` and
  `cloud-token--mobile--settings.png`, walk folder
  `critique-2026-12-12T15-45-48-651Z`; contrast with
  `plain-folder--mobile--cloud.png` and
  `fleet-to-tug--mobile--cloud.png`, which render cleanly.
- fix: `.cl-wrap` (Cloud, `minmax(0, 1fr) 360px`) and `.set-sec`
  (Settings, `232px minmax(0, 1fr)`) had no `max-width: 760px`
  override; both base rules sit after the file's first 760px
  block, so a second block (placed after both, the `.ob-grid`
  cascade lesson) stacks each to one column.
  `packages/cli/design/handoff/nexus.css` carries the same two
  rules (`design/handoff/README.md`'s "Changes from the
  delivered files"). Re-walked `cloud-token --viewports mobile`:
  0 findings, both screens single-column.
- source: walk

### [x] [LOW] playbooks/new-project.md:337 / existing-project.md:142 — the bulk `templates/claude` → `.claude` copy leaves a stray duplicate `.claude/CLAUDE.md` the kit's own tree doesn't carry — this commit (closes #192)
- category: instruction-drift
- fix: both one-liners now `fs.rmSync('.claude/CLAUDE.md',
  {force:true})` right after the bulk `templates/claude` →
  `.claude` copy, so only the intended root `CLAUDE.md`
  survives; the parenthetical after each one-liner now says so.
- source: dry-run

### [x] [MED] /onboarding/welcome @ desktop (plain-folder) — every future stepper step is a live link with no visual or functional distinction from a reached one, so a click skips straight past Permissions/Detect/Shape/Secrets/Cloud loop — this commit (closes #191)
- category: ui-comprehension
- evidence: `plain-folder--desktop--onboarding-welcome.png`
  (identical in `cloud-token--desktop--onboarding-welcome.png` and
  `fleet-to-tug--desktop--onboarding-welcome.png`), walk folder
  `.scratch/walk/critique-2026-12-12T00-26-24-914Z/`.
- fix: `packages/cli/src/ui/feedback.jsx`'s `Stepper` now renders
  a step past the furthest one reached as a disabled, non-link
  span (`.stp.is-future`, `packages/cli/src/styles/nexus.css`,
  `opacity: .5; cursor: not-allowed;`), not an identical live
  link.
- source: walk

### [x] [MED] playbooks/new-project.md §2 "Stack + bearings" — remote/mode setup interrupts the Standing-decisions thread — this commit (closes #190)
- category: ordering
- observation: "### Standing decisions" ends with "Add a row
  every time you find yourself answering the same question
  twice during the build," then "### Hard rules" opens with its
  own universal 1-6 list — but right after that list, two prose
  paragraphs about confirming the git remote and choosing
  owner/contributor mode are inserted, and only after those does
  "Add project-specific ones (e.g. 'site name lowercase', ...)"
  appear. That sentence continues Standing decisions' guidance,
  not Hard rules', but by the time a reader reaches it they've
  just read a numbered list of universal rules and two
  paragraphs of unrelated remote/mode setup — a stranger can
  plausibly read "Add project-specific ones" as continuing the
  Hard rules list instead of Standing decisions.
- evidence: playbooks/new-project.md:165-213 — line 177-178
  "Add a row every time...", line 180 "### Hard rules", lines
  182-192 the 1-6 list, lines 194-208 the remote/mode prose,
  then line 210 "Add project-specific ones...".
- fix: moved the remote-confirm + mode-choice prose into its
  own `### Remote + mode` subsection, placed after Standing
  decisions' closing lines and before Hard rules, so "Add
  project-specific ones" sits directly under "### Standing
  decisions" and Hard rules stays a clean numbered list.
- source: dry-run
- issue: #190

### [x] [MED] playbooks/new-project.md §4 prune commands vs templates/agents.md:207 — pruning `/bootstrap` leaves a dangling cross-reference in the oversight row — this commit (closes #189)
- category: instruction-drift
- observation: running the playbook's own §4 prune block for
  `/bootstrap` (the `rm`/`sed` sequence removing
  `skills/bootstrap.md`, `scripts/bootstrap.mjs`,
  `.claude/commands/bootstrap.md` and the `^/bootstrap\s` line)
  deletes the `bootstrap` skill's own row and its invocation
  line, but `templates/agents.md:207`'s `oversight` row still
  reads "the general-purpose skill that asks anything
  (`bootstrap` carries the one narrow provisioning exception)"
  — the sed patterns match `skills/bootstrap.md` and
  `^/bootstrap\s`, neither of which appears on line 207, so the
  parenthetical survives pointing at a skill that's no longer on
  disk. The playbook's own stated rationale for pruning ("the
  kit's own cold-start entry point still advertises a command
  that isn't on disk") is violated by this one surviving
  reference.
- evidence: reproduced by running the playbook's literal §4
  prune block against a fresh `templates/` copy, then
  `grep -n bootstrap agents.md` on the result;
  `templates/agents.md:207`.
- suggested fix: add a line to §4's prune block for the
  `/bootstrap`-opt-out case that strips the parenthetical from
  the `oversight` row (or rephrase line 207 so pruning
  `bootstrap` needs no companion edit).
- source: dry-run

### [x] [HIGH] /cloud @ desktop (cloud-token) — "Run one pass now" renders fully active next to "sign-in needed" and a missing OAuth secret — this commit (closes #188)
- category: ui-comprehension
- observation: the Cloud loop screen's topbar shows "Cloud loop
  sign-in needed" and the Sign-in card shows
  `CLAUDE_CODE_OAUTH_TOKEN missing`, yet the primary "Run one
  pass now" button next to the title renders in full
  btn-primary color with no disabled state or inline warning.
  `packages/cli/src/screens/CloudLoop.jsx`: `runNow()` (around
  line 88) calls `server.dispatchWorkflow()` unconditionally,
  and the button's only disable condition is `disabled={!!ask}`
  (around line 139) — it never reads `loop.secret.ok`, which the
  same file already computes for the Sign-in card (lines
  199-216). A first-time stranger's most obvious click on this
  page dispatches a GitHub Actions run guaranteed to fail for
  lack of credentials, with no warning before the click.
- evidence: `cloud-token--desktop--cloud.png`, walk folder
  `critique-2026-12-11T06-03-18-796Z`.
- resolution: the new `RunNowBtn` (`CloudLoop.jsx`) disables the
  button and sets a `title` naming why whenever
  `loop.secret?.ok === false`, the same condition `LoopDot`
  already reads (closes #186), on top of the existing
  `ask`-in-flight disable. New
  `packages/cli/test/run-now-btn.test.mjs` covers the
  missing/set/unknown-secret and in-flight states.
- source: walk

### [x] [HIGH] /cloud @ desktop (cloud-token) — the topbar's "Cloud loop live" badge contradicted the same screen's "missing" sign-in secret — this commit (closes #186)
- category: ui-comprehension
- observation: the topbar showed a green dot and "Cloud loop
  live" (the loop's pause state only —
  `packages/cli/src/screens/cloud-settings/parts.jsx:6-10` read
  `loop.next`, never the secret), while the same page's
  Sign-in card read "CLAUDE_CODE_OAUTH_TOKEN — missing" and
  "Runs cannot sign in to Claude until the repo has this
  secret" (`packages/cli/src/screens/CloudLoop.jsx:204`). A
  stranger with no secret set up saw two flatly contradictory
  signals on one screen.
- evidence: `cloud-token--desktop--cloud.png`, walk folder
  `critique-2026-12-09T06-01-47-501Z`.
- resolution: `LoopDot` now checks `loop.secret?.ok === false`
  before the pause/next check and renders the same hollow-dot
  look as paused, with the text "sign-in needed" instead of
  "live" or "next HH:MM". New `packages/cli/test/loop-dot.test.mjs`
  covers the missing/set/unknown states.
- source: walk

### [x] [HIGH] /onboarding/welcome @ mobile (plain-folder) — the primary CTA sits below the fold with no on-screen cue that more follows — this commit (closes #182)
- category: ui-comprehension
- observation: on the initial 390×844 viewport, identically
  across plain-folder, cloud-token and fleet-to-tug, the only
  actionable control visible on load is "Skip setup" — the
  stepper, the loop diagram, the headline and its opening
  paragraph fill the frame and end on a sentence that reads as
  a complete thought ("This is the window into that."), with
  nothing cut off or pointing downward to signal the real CTA
  and its "Press ⏎ to begin" hint still follow below. A
  first-time mobile visitor could tap Skip simply because it is
  the one thing they can see, never reaching the primary flow.
  This is at least the fourth distinct symptom filed against
  this same screen's mobile CTA visibility since spec 80 closed
  it "0 findings" on 2026-12-02 (closed rows this file: "hero
  headline buries the primary CTA below the fold," "the
  loop-diagram captions collide," "the footer's local-only trust
  line is clipped") — the most recent fix (`5957c30`, reordering
  the loop diagram to render before the CTA) looks like the
  proximate cause of this occurrence, trading one ordering
  problem for another.
- evidence: `plain-folder--mobile--onboarding-welcome.png` (also
  `cloud-token--mobile--onboarding-welcome.png` and
  `fleet-to-tug--mobile--onboarding-welcome.png`, identical;
  this tick's `npm --prefix packages/cli run walk`,
  `.scratch/walk/critique-2026-12-08T04-43-27-316Z/`).
- suggested fix: `packages/cli/src/screens/onboarding/Welcome.jsx`
  — rather than another single-symptom reorder, treat this as
  the recurring class spec 80 was meant to close: compress or
  defer the loop diagram on mobile so the CTA fits inside the
  first viewport, or add an explicit scroll/next affordance at
  the fold. Layout only — no change to color, particles, or
  motion.
- resolution: dropped `5957c30`'s `.ob-visual { order: -1; }`
  override (`nexus.css` + `design/handoff/nexus.css`) so the
  copy (headline, lede, CTA) renders first on mobile in document
  order, and the loop diagram follows directly below with its
  top edge already visible as the scroll cue. 0 findings on a
  fresh mobile walk across all three scenarios; desktop
  unaffected.
- source: walk

### [x] [MED] playbooks/new-project.md §2 — the remote-check instruction is placed after the step it gates — this commit (closes #181)
- category: ordering
- resolution: moved the remote-check paragraph above the
  mode-choice paragraph, and reworded its lead-in ("Confirm the
  remote exists first" instead of "Before that question") so it
  no longer points backward at a step it now precedes.
- source: dry-run

### [x] [LOW] README.md "Review what landed" (TL;DR step 3) — expected file list omits `.gitattributes`/`.gitignore` — this commit (closes #180)
- category: comprehension
- resolution: `README.md`'s "Review what landed" step now adds
  `.gitattributes` and `.gitignore` to the parenthetical file
  list, matching `playbooks/new-project.md`'s "Git plumbing"
  step, which always writes both for a greenfield repo.
- source: dry-run

### [x] [HIGH] prompts/adopt.md:26-38 — the greenfield branch of the new/existing routing test can never fire for adopt.md's own audience — this commit (closes #179)
- category: instruction-drift
- resolution: the greenfield conjunct "there is no existing
  spec.md" was always false for adopt.md's own guaranteed
  audience (its header requires a spec.md). Swapped it for a
  signal that's actually diagnostic now: whether the tree
  holds no app code yet, not whether spec.md exists.
  `plugin/vendor/prompts/adopt.md` regenerated to match.
- source: dry-run

### [x] [HIGH] /inbox @ mobile/narrow (<1280px) — the two-column grid has no responsive breakpoint, so the fixed 452px detail column overflows the viewport — this commit (closes #173)
- category: responsive-layout
- resolution: added `.inbox { grid-template-columns: 1fr; }`
  to `nexus.css`'s existing `@media (max-width: 760px)` block,
  matching `.pboard`'s pattern; both `.ibx-list` and
  `.ibx-panel` already carry `min-width: 0`, so the single
  column reflows cleanly with no further change.
- source: digest

### [x] [LOW] prompts/adopt.md:22-30 vs 43-47 — the read list's own "pick one" note lands before the criteria that lets an agent act on it — this commit (closes #172)
- category: ordering
- resolution: folded the greenfield/brownfield criteria into
  item 4 itself (right after "pick the one that applies:"),
  and removed the now-redundant bullet from "Then:" — the
  topology check 4a points at stays put.
- source: dry-run

### [x] [MED] /onboarding/welcome @ mobile (plain-folder) — the loop diagram sits below the CTA, so a first-time mobile visitor likely never scrolls to it — this commit (closes #170)
- category: ui-comprehension
- resolution: `Welcome.jsx`'s art/prompt-panel column now
  carries `.ob-visual`; the existing 760px breakpoint in
  `nexus.css` (and its `design/handoff/` twin) sets
  `.ob-visual { order: -1; }`, so the panel renders first on
  narrow viewports while DOM order (and reading order) stays
  unchanged.
- source: walk

### [x] [HIGH] README.md "Pick a playbook" table vs. playbooks/new-project.md:6 and playbooks/existing-project.md:4-5 — time estimates contradict the linked playbooks' own headers — this commit (closes #169)
- category: instruction-drift
- resolution: README.md's "Pick a playbook" section now opens
  with a note that the table's time column is the
  agent-delegated pace, and that reading a playbook yourself
  runs longer per that playbook's own header (new-project.md:
  2-3h; existing-project.md: 3-5h).
- source: dry-run

### [x] [LOW] README.md:466-469 — "Hard rules ... worth surfacing upfront" sits second-to-last, not upfront — this commit (closes #165)
- category: voice
- resolution: README.md:469-470's lead-in now reads "worth
  repeating here" instead of "worth surfacing upfront" — the
  claim no longer contradicts the section's position.
- source: dry-run

### [x] [MED] /onboarding/welcome @ mobile (plain-folder) — the stepper's step hints are hover-only with no visible affordance, and mobile hides every step but the current one — this commit (closes #164)
- category: ui-comprehension
- resolution: `Stepper` (`packages/cli/src/ui/feedback.jsx`) now
  renders the current step's own `hint` as a visible `.stp-hint`
  span, shown inline on the mobile breakpoint
  (`packages/cli/src/styles/nexus.css`, mirrored into
  `packages/cli/design/handoff/nexus.css`; `.stepper` gains
  `flex-wrap: wrap` so the full-width hint wraps onto its own
  line). Desktop is unaffected (`.stp-hint` stays `display:
  none`; hover `title` still works there). The "glanceable cue
  for upcoming step names" half of the suggested fix is left
  for a future pass — the current-step hint was the finding's
  primary ask and ease-7 fix.
- source: walk

### [x] [MED] README.md:327,422 — the verify gate's leg count is stated twice, and neither matches the current gate — this commit
- category: instruction-drift
- resolution: README.md:327's kit-tree comment now lists all 18
  hard-gated legs (adds `cadence-twins, plugin, state-size,
  changelog`) plus a `(+ opt-in adopt-dryrun·scripts-git·design)`
  note, matching `agents.md` rule 3's own list; README.md:422's
  "fifteen hermetic legs" now reads "18 hard-gated legs plus
  three opt-in (`agents.md` rule 3)".
- source: dry-run

### [x] [MED] /onboarding/welcome @ mobile (plain-folder) — the stepper's "Next" hint reads before the current step's own name — this commit
- category: ui-comprehension
- resolution: `Stepper` (`packages/cli/src/ui/feedback.jsx`) now
  renders `.stp-next`'s "Next: …" hint after the step list
  instead of before it. Desktop is unaffected (`.stp-next` is
  `display: none` there); on the mobile breakpoint, where only
  the current star+label survives (`nexus.css:916-921`), DOM
  order now reads "1 of 8" → current step → "Next: …", matching
  visual scan order.
- source: walk

### [x] [HIGH] playbooks/new-project.md:373-378,584,624 vs 633-637 — hooks arm before `package.json` exists, so the playbook's own next two commits hit a pre-commit hook with no verify script to run — this commit (closes #155)
- category: ordering
- resolution: moved the `node scripts/install-hooks.mjs` call
  from §4 to the end of §7 (once `package.json` + the verify
  script exist and §4's sweep has already resolved
  `<PACKAGE_MANAGER>` inside `scripts/install-hooks.mjs`'s own
  source) — matching `prompts/adopt.md`'s delegated-path
  ordering. §2's forward pointer and §4's own text updated to
  match.
- source: dry-run
- issue: #155

### [x] [LOW] /onboarding/welcome @ mobile (plain-folder) — the stepper's current-step star floats disconnected from its own "Next" label — this commit
- category: ui-comprehension
- resolution: `.stp.is-current` now lays out as a row inside the
  mobile breakpoint (`packages/cli/src/styles/nexus.css:916-921`,
  mirrored into `packages/cli/design/handoff/nexus.css`), so the
  star sits inline beside its own label on the same line as the
  "1 of 8 · Next: Permissions" text instead of floating below it
  as a separate column.
- source: walk

### [x] [LOW] README.md:146-149 vs playbooks/new-project.md:633-637 — the "what landed" checklist omits package.json, which step 6 creates from scratch — this commit
- category: instruction-drift
- resolution: README.md:146-149's files-added list now adds
  "plus `package.json` if your repo had none yet", matching
  `playbooks/new-project.md` step 6's `pnpm init -y`.
- source: dry-run
- issue: #150

### [x] [MED] README.md:388-390 vs playbooks/new-project.md:325-329 — the TL;DR's manual-path checklist drops the prune sub-step the playbook calls mandatory — this commit
- category: instruction-drift
- resolution: README.md's checklist step 3 now reads "then
  prune what you don't need", linking
  `playbooks/new-project.md` §4 alongside the existing
  placeholder-sweep link.
- source: dry-run

### [x] [MED] /board @ desktop (plain-folder) — the same "add work" action is labeled two different ways on one screen — this commit (closes #148)
- category: ui-comprehension
- resolution: `Board.jsx`'s two empty-state CTAs
  (packages/cli/src/screens/Board.jsx:408,435) now render the
  same `Icon name="plus"` + "Plot something" wording as the
  toolbar button (:451). A fresh walk on `/board` desktop
  reports 0 findings.
- source: walk

### [x] [MED] README.md:88,273,386-387 — three different reading-time estimates for the same playbooks — this commit
- category: comprehension
- resolution: dropped the "ten minutes to read each" line at
  README.md:88 (the table already gives a per-playbook
  number); README.md:386-387's TL;DR step now points at the
  table instead of restating its own "~10 minutes".
- source: dry-run

### [x] [HIGH] /board @ mobile (plain-folder) — the two-column board grid doesn't collapse on narrow screens, hiding the empty-state guidance — this commit (closes #146)
- category: ui-comprehension
- resolution: added `.pboard { grid-template-columns: 1fr; }`
  inside the existing `@media (max-width: 760px)` block
  (packages/cli/src/styles/nexus.css, mirrored into
  packages/cli/design/handoff/nexus.css); `Board.jsx` already
  renders the main column before the claims `<aside>` in DOM
  order, so stacking needed no reorder. A fresh walk on
  `/board` mobile reports 0 findings.
- source: walk

### [x] [LOW] README.md:18 — the "nexus runs on nexus" teaser forward-references and duplicates a section the reader hasn't reached yet — this commit
- category: voice
- resolution: trimmed README.md:18 to a bare forward pointer
  ("This kit ships itself — see `nexus runs on nexus` below for
  the full case."), dropping the "running the loop the badge
  above tracks" framing that duplicated the later section.
- source: dry-run

### [x] [MED] /board @ desktop (fleet-to-tug) — chunk-size badges and claims status words have no legend — closed 2026-11-26, same fix as AUDIT.md's matching row (closes #142)
- category: ui-comprehension
- resolution: `SizeTag` (packages/cli/src/ui/plan.jsx) now
  carries a `title` tooltip alongside its `aria-label`;
  `sessionWordHint` (packages/cli/src/screens/board/model.js)
  glosses the claims rail's phase word, rendered as a `title` on
  `CrSess`'s state span. Shipped in `1245523`; this row was left
  Pending by that tick and is moved to Done now to match.
- source: walk

### [x] [MED] playbooks/new-project.md:194 — "Before that question" points forward to a question not yet introduced — this commit
- category: ordering
- resolution: swapped the two §2 paragraphs so "Choose the mode
  now, owner or contributor" states the question first, with
  the remote-existence prerequisite ("Before that question,
  confirm the remote exists…") now following it.
- source: dry-run

### [x] [MED] playbooks/new-project.md:623-656 — step 6 "Wire the verify gate" writes nothing, only previews step 7's package.json — this commit
- category: ordering
- resolution: moved the `pnpm init -y` package.json creation
  from step 7 into step 6, so step 6 now writes a concrete
  artifact; step 7 wires the deploy gate into the file step 6
  created instead of conditionally creating it again.
- source: dry-run
- issue: #140

### [x] [MED] templates/README.md:316-320 vs playbooks/new-project.md §4 — the playbook's placeholder table omits `<DEPLOY_URL>`, so a stray-token sweep flags it as a missed replace — this commit
- category: placeholder
- resolution: `playbooks/new-project.md` §4 now has one line
  right after the 9-placeholder table noting `<DEPLOY_URL>` is
  deliberately excluded from the sweep, pointing at
  `templates/README.md`'s explanation.
- source: dry-run
- issue: #138

### [x] [HIGH] prompts/adopt.md:76-81,126-127 vs playbooks/new-project.md:803-940 — adopt.md's named exceptions to "follow the playbook end-to-end" don't cover the one it actually takes — this commit
- category: instruction-drift
- resolution: `prompts/adopt.md:76-81` named only its own
  intermediate commit instructions as an exception to "do not
  skip steps"; `playbooks/new-project.md` steps 10-11 (smoke
  test, ratchet) and `prompts/adopt.md:126-127`'s own "stop, do
  not invoke /next yourself" are a second exception never named
  alongside the first. Added a sentence to prompts/adopt.md:76-81
  naming the playbook's final smoke-test/ratchet steps as the
  same kind of exception, pointing at "Then stop" below it.
- source: dry-run
- issue: #136

### [x] [MED] prompts/pitch.md:54-58 — Phase B's "four-item ask list" undercounts adopt.md's actual five-item list, dropping the owner/contributor question — this commit
- category: instruction-drift
- resolution: `prompts/pitch.md`'s Phase B named adopt.md's ask
  list as four items (hosting provider/token, project
  name/tagline, URL/API/CLI contract, topology confirmation),
  omitting adopt.md's own fifth item, (e) the owner/contributor
  mode confirmation — risking an agent concluding that question
  was out of bounds and silently deciding it instead of asking
  (agents.md rule 8). Changed "four-item" to "five-item", added
  "owner/contributor mode" to the parenthetical, and "those four
  items" to "those five items".
- source: dry-run
- issue: #118

### [x] [MED] /onboarding/welcome @ mobile (plain-folder) — the stepper collapses to a bare "1 of 8" with every step name hidden — this commit
- category: ui-comprehension
- observation: desktop shows the full 8-step named stepper;
  `packages/cli/src/styles/nexus.css:901-917`
  (`@media (max-width: 760px)`) hides every step but the current
  one (`.stp-lines, .stp:not(.is-current) { display: none }`),
  leaving only the numeric counter. A mobile adopter can't see
  what the remaining setup steps involve, only that there are 8
  unnamed ones.
- evidence: walk-44909096461,
  plain-folder--mobile--onboarding-welcome.png vs
  plain-folder--desktop--onboarding-welcome.png;
  packages/cli/src/styles/nexus.css:901-917
- fix: `Stepper` (`packages/cli/src/ui/feedback.jsx`) now reads
  `stepAfter(current, steps)` and renders a `.stp-next` span
  ("Next: <label>") beside `.stp-count`; `nexus.css` (and its
  `design/handoff/` mirror) show it inline only inside the
  existing `max-width: 760px` block.
- source: walk

### [x] [MED] /onboarding/welcome @ desktop (plain-folder) — stepper step names are unexplained jargon with no hover hint — this commit
- category: ui-comprehension
- observation: the same screen on cloud-token and fleet-to-tug
  shows identical labels. Stepper labels "Detect," "Shape,"
  "Plot," "Cloud loop" (`packages/cli/src/ui/steps.js:9-16`) are
  nexus-specific vocabulary. `Stepper`
  (`packages/cli/src/ui/feedback.jsx:22`) renders each as a
  plain link with no `title` or description, so a stranger
  reading the welcome screen has no way to learn what a
  remaining step does before clicking into it.
- evidence: walk-44909096461,
  plain-folder--desktop--onboarding-welcome.png;
  packages/cli/src/ui/steps.js:9-16;
  packages/cli/src/ui/feedback.jsx:12-28
- fix: each `STEPS` entry (`packages/cli/src/ui/steps.js`) now
  carries a short `hint` string; `Stepper` passes it through as
  the `NavA`'s `title` (`packages/cli/src/ui/feedback.jsx:22`).
- source: walk

### [x] [MED] README.md:150,155 — `[needs-user-call]` rows are never glossed before the TL;DR tells an adopter to resolve them — this commit
- category: comprehension
- observation: "Review what landed" tells the adopter to expect
  any `[needs-user-call]` rows in `plan/AUDIT.md` the agent
  deferred (line 150), then to "resolve `[needs-user-call]`
  rows" (line 155) — the one step where getting it right
  matters most, since the agent just committed unsupervised.
  The tag is glossed in `agents.md:112` ("a question that
  outlives the run goes to the `/oversight` queue") but
  README.md never repeats or links that gloss, so a first-time
  reader meets unexplained jargon at the step that reviews what
  an agent just did without them.
- evidence: README.md:150,155; agents.md:112 (the only existing
  gloss, in a file the TL;DR never points the reader to first)
- fix: README.md:150 glosses the tag inline the first time it
  appears: "any `[needs-user-call]` rows (a question the agent
  couldn't decide alone and left for you) in `plan/AUDIT.md`".
- source: dry-run

### [x] [HIGH] /onboarding/welcome @ mobile (plain-folder) — the footer's local-only trust line is clipped off-screen with no scroll — this commit
- category: ui-comprehension
- observation: the same cutoff repeats identically on the
  cloud-token and fleet-to-tug mobile captures of this screen.
  On mobile the onboarding grid stacks the loop diagram below
  the copy, pushing total height past one viewport.
  `packages/cli/src/styles/nexus.css:779` sets `.ob { overflow:
  hidden }` and `:1304` repeats `.ob { height: 100vh;
  min-height: 0 }` (committed under a comment reading "every
  step fits 1280 x 800 without scrolling") with no mobile-width
  override enabling scroll. The footer — "Runs at … nothing
  leaves this machine unless you turn on the cloud loop", the
  step counter, and "Press ⏎ to begin" — renders past the
  clipped bottom edge and is unreachable, not just below the
  fold.
- evidence: walk-44909096461,
  {plain-folder,cloud-token,fleet-to-tug}--mobile--onboarding-welcome.png;
  packages/cli/src/styles/nexus.css:779,1304
- fix: added a `.ob` override inside the existing `@media
  (max-width: 760px)` block that already carries the `.ob-grid`
  mobile-stack override (`nexus.css`, right after the comment
  explaining why a second override has to land after the
  unconditional "ONBOARDING STEPS" rules to win the cascade):
  `height: auto; min-height: 100vh; overflow-y: auto;`. The base
  `.ob { height: 100vh; overflow: hidden }` stays untouched for
  desktop, where every step still fits without scrolling; on
  mobile the frame now grows to its stacked content and scrolls,
  so the footer is reachable. Mirrored into
  `packages/cli/design/handoff/nexus.css` (the "change both
  together" contract). Verified: a scripted mobile walk
  (390×844) shows `scrollHeight` (1067px) exceeding `clientHeight`
  (844px) where it used to be clamped equal, and the footer's
  bounding rect sits inside the viewport after scrolling to the
  bottom; `npm --prefix packages/cli run walk` across all three
  scenarios × both viewports (desktop + mobile) on
  `/onboarding/welcome` reports 0 findings, desktop screenshot
  unchanged.
- source: walk

### [x] [LOW] README.md:480 — `/lessons-pr` is referenced with no prior definition anywhere in README.md — this commit
- category: comprehension
- observation: Hard Rule 6 name-drops `/lessons-pr` ("planning
  step only") as one of only two commands carrying a documented
  carve-out to the "ask before the first write" rule — the
  other being `/bootstrap`, already defined in the
  building-blocks table. `/lessons-pr` never appears in either
  command table (README.md:217-236 or :241-250), so a stranger
  meets the name for the first time inside a rule about an
  exception to a rule, with nothing to click and no idea what
  the command otherwise does.
- evidence: README.md:480 "`/lessons-pr` (planning step only)
  keep their documented" — absent from both command tables at
  README.md:217-250.
- resolution: not added to the building-blocks table —
  `/lessons-pr` is nexus's own skill (the inbound-to-nexus
  lessons channel, `customization/lessons-layer.md`), never
  copied to `templates/skills/`, so a table row there would
  misrepresent it as something adopters get. Instead, the
  line-480 mention now explains itself inline: "`/lessons-pr`
  (nexus's own skill, not a copied template: folds a sibling
  adopter's lessons back into the kit)", closing the
  comprehension gap without implying adopters have the file.
- source: dry-run

### [x] [LOW] README.md:146-152 — "Review what landed"'s "Files added" checklist omits `nexus.secrets.json`, which step 4's copy also lands at the repo root — this commit
- category: comprehension
- resolution: `README.md:146-152`'s files-added list named
  `agents.md`, `CLAUDE.md`, `plan/`, `skills/`, `.claude/`,
  `scripts/`, `.env.example` but not `nexus.secrets.json`,
  which `playbooks/new-project.md:340`'s step-4 bulk-copy
  command also lands at the repo root. Added
  `nexus.secrets.json` to the list.
- source: dry-run
- issue: #124

### [x] [MED] / @ desktop (cloud-token) — Fleet session tiles show two unlabeled "Q" phase segments with no legend — this commit
- category: ui-comprehension
- resolution: `phaseItems()`
  (`packages/cli/src/screens/fleet/model.js`) now carries a
  `title` per segment ("Questions" for the first `q`, "Review"
  for the second, "Working"/"Package" for the rest), and
  `MTrack` (`packages/cli/src/ui/package.jsx`) renders it as a
  `title` attribute on both the label and the track mark, so
  hovering either "Q" on a Fleet tile explains which phase it
  is.
- source: walk
- issue: #122

### [x] [MED] README.md — "Used v1? On v2?" interrupts the first-time-adopter flow — this commit
- category: ordering
- resolution: moved the "Used v1? On v2?" subsection out from
  between "Is this for you?" and "Three doors in" (where every
  first-time adopter had to read through upgrade-only CLI flags
  and banner language before reaching their actual entry point)
  to the end of "Three doors in", right before the TL;DR
  sections — so a brand-new adopter reaches door 1/2/3 first,
  and the v1/v2 upgrade path stays one scroll away for anyone
  who needs it. The heading text (and its `#used-v1-on-v2`
  anchor) is unchanged, so `prompts/README.md` and
  `prompts/upgrade.md`'s existing links still resolve.
- source: dry-run
- issue: #120

### [x] [MED] playbooks/new-project.md:864-867 — the Day-1 checklist's design-artifact box doesn't map back to a concrete already-completed step — this commit
- category: ordering
- resolution: step 2's "Visual / tonal defaults" subsection now
  ends with a cross-reference ("This also satisfies the Day-1
  checklist's design-artifact box below — see
  `customization/visual-system.md` if you want more than a text
  brief"), so the checklist item at the end of the playbook maps
  back to the concrete, already-completed step instead of reading
  as a new requirement.
- source: dry-run

### [x] [MED] README.md:231 vs README.md:414-416 — `/critique`'s job description contradicts itself within the same file — this commit
- category: instruction-drift
- resolution: the "nexus runs on nexus" bullet (README.md:414-
  416) now says explicitly that this `/critique` is this repo's
  own self-hosted dry-run, not the templated, product version
  the "What you get" table (README.md:231) describes earlier —
  so a stranger meeting the second mention reads it as a named
  distinction instead of a contradiction.
- source: dry-run

### [x] [MED] README.md:76-80 — the GUI teaser caption uses "fleet" and "cockpit" before either word is ever defined — this commit
- category: voice
- resolution: added a one-line gloss right after the "Three
  doors in" prose and before the GIF — "Fleet is the session
  list; cockpit is one session's live view." — so the caption's
  "fleet"/"cockpit" jargon reads against a definition instead of
  cold.
- source: dry-run
- issue: #119

### [x] [MED] playbooks/new-project.md:51 — Prerequisites claims GitLab support that nothing else in the kit delivers — this commit
- category: instruction-drift
- resolution: dropped the "(or GitLab/equivalent)" parenthetical;
  the line now states the real requirement (a GitHub repo) and a
  one-line pointer to `ci-providers.md`'s "Self-hosted" section
  for a non-GitHub deploy target, instead of implying GitLab
  itself works out of the box.
- source: dry-run
- issue: #117

### [x] [MED] /inbox @ mobile (plain-folder) — the Oversight filter row clips its last option off-screen with no scroll affordance — this commit
- category: ui-comprehension
- observation: on a phone-width viewport, the Oversight filter
  row ("All 0 / Waiting now 0 / Parked 0 / In the plan 0 / Cloud
  runs 0") is cut off mid-word ("Cloud ru…") at the right edge,
  with no visible scroll hint, so the last filter's label is
  unreadable and its tap target is partially off-screen.
- evidence: `plain-folder--mobile--inbox.png` (this tick's `npm
  --prefix packages/cli run walk`,
  `.scratch/walk/critique-2026-11-17T23-09-24-151Z/`).
  `packages/cli/src/ui/controls.jsx`'s `ChoiceButtons` renders a
  `.choice` row of buttons; `packages/cli/src/styles/nexus.css`'s
  `.choice` and `.choice button` rules use `white-space: nowrap`
  with no `overflow-x`, while the ancestor `.view` sets
  `overflow: hidden`, so the overflowing row clips outright
  instead of scrolling.
- suggested fix: add `overflow-x: auto;
  -webkit-overflow-scrolling: touch;` to `.choice` in
  `packages/cli/src/styles/nexus.css` (or wrap it in a scrollable
  container) so all five filters stay reachable by horizontal
  swipe on narrow viewports. Layout only — no change to color,
  particles, or motion.
- fix: gave the shared `.choice` rule in `packages/cli/src/
  styles/nexus.css` its own `max-width: 100%; overflow-x: auto;
  -webkit-overflow-scrolling: touch; scrollbar-width: thin;` (the
  thin-scrollbar convention already used by `.pboard`, `.vt-col`
  and `.vault-scroll`), so any choice row wider than its container
  scrolls instead of clipping — the `.plotc-q .choice` override
  (wrap instead of scroll, a different use case) is untouched.
  Mirrored into `packages/cli/design/handoff/nexus.css` per its
  "change both together" contract. Verified: a fresh `npm
  --prefix packages/cli run walk -- --scenarios plain-folder
  --routes /inbox --viewports mobile` build, and the compiled
  `dist/assets/index-*.css` carries the new rule. Layout only — no
  change to color, particles, or motion.
- source: walk
- issue: #121

### [x] [MED] /onboarding/welcome @ mobile (plain-folder) — the 8-star stepper clips mid-sequence on a phone viewport with no "n of N" cue — this commit
- category: ui-comprehension
- observation: on a phone-width viewport the top stepper (`Welcome,
  Permissions, Detect, Shape, …`) shows only its first 4 of 8
  stars before the row is cut off flush at the viewport's right
  edge — no fade, arrow, or counter signals more steps exist. The
  desktop view of the same screen shows the full 8-star row plus
  a footer "1 of 8" counter; neither survives onto the mobile
  layout, so a phone user has no way to tell the setup is twice
  as long as what's visible.
- evidence: `plain-folder--mobile--onboarding-welcome.png` vs
  `plain-folder--desktop--onboarding-welcome.png` (this tick's
  `npm --prefix packages/cli run walk`,
  `.scratch/walk/critique-2026-11-10T17-55-24-790Z/`).
  `packages/cli/src/ui/feedback.jsx:16`'s `Stepper` renders one
  fixed-width `.stp` (`packages/cli/src/styles/nexus.css:610`,
  `width: 92px`) per step with no wrap; `.stepper`
  (`nexus.css:609`) is a bare `display: flex` with no
  `overflow-x`/wrap rule, and `nexus.css:1297`'s section comment
  ("Every step fits 1280 x 800 without scrolling") confirms the
  component assumes a desktop viewport. 8 × 92px (~736px) doesn't
  fit a ~390px phone width, so the row silently clips instead of
  wrapping, scrolling, or showing a counter.
- suggested fix: give `.stepper` a narrow-viewport treatment in
  `packages/cli/src/styles/nexus.css` — either an `overflow-x:
  auto` scroll strip with a visible fade/arrow, or collapse to
  the same "n of N" text the footer already has
  (`packages/cli/src/screens/onboarding/frame.jsx`'s footer logic)
  so the full step count is legible without widening every star.
- fix: added a `.stp-count` span to `Stepper`
  (`packages/cli/src/ui/feedback.jsx`), reusing the existing
  `stepCount()` helper the footer already calls, so it renders
  the same "N of 8" text. On phone widths (`nexus.css`'s existing
  `@media (max-width: 760px)` block) `.stp-lines` and every
  non-current `.stp` hide and `.stp-count` shows, collapsing the
  8-star row to the current step's star plus the count instead of
  clipping. Mirrored into `packages/cli/design/handoff/nexus.css`
  per its "change both together" contract. The current step's
  glow animation is untouched — layout only, no change to color,
  particles, or motion.
- source: walk
- issue: #123

### [x] [LOW] playbooks/new-project.md §2 "Hard rules" — install-hooks mentioned before scripts/ exists — this commit
- category: comprehension
- observation: §2 told the reader to run `node
  scripts/install-hooks.mjs` "before the first push," but at
  that point in the playbook `scripts/` hasn't been copied yet
  (that's §4) — a reader working section-by-section at human
  pace could try the command right away and hit
  `MODULE_NOT_FOUND` before realizing it's forward-referenced.
- resolution: moved the actual run instruction into §4, right
  after the copy step (`scripts/` exists there), leaving only a
  forward pointer ("see §4, once `scripts/` is copied in") in
  §2's mode-choice paragraph.
- source: dry-run
