# Digest — 2026-12-12

> Written nightly by `/digest` (see `skills/digest.md`).
> Overwritten whole each pass; history lives in git.

## Headline

A productive night — four specs (81-84) shipped, including
the flatline-alarm lock that finally retires the eleven-cycle
`#187` saga, plus four critique-sourced CLI/doc fixes — and
surfaced one finding of its own: 4 of the 20 "pending"
candidates the queue-health numbers count are phantom rows
already shipped back in August, filed tonight as a tuning
candidate.

## While you were out

`seven_day utilization: 0.52 (allowed, resets
2026-12-14T08:00:00Z)`.

Window: since the last digest commit (2026-12-11 03:45:06
UTC).

| Tick (UTC) | Verb | Outcome |
|---|---|---|
| 05:51 → 07:12 (12-11) | march chain | specs 81 (no mid-build checkpoint fits — recorded as a footgun), 82 (builder's own retry cap, 3 per failing test) and 83 (flatline alarm gets the same since/until/max_age lock the realized-cadence alarm carries) each chunked, built, closed and settled; veto sweep (0 vetoed, 3 released); 1 issue triaged; critique pass 48 (4 findings: 1 high, 1 med, 2 low); expand pass 41 (1 candidate). |
| 07:12 → 23:25 (12-11) | — | **16h13m march gap** — no tick ran. Heartbeat's 15:01 check landed inside the gap but under its 10h alarm threshold, so no new flatline issue filed; `#187` (opened 22:38 on 12-10) stayed open through it. |
| 23:25 → 23:56 (12-11) | march chain | resumes: closes `#187` — the eleventh flatline recurrence, spec 83's lock having already landed hours earlier; ships the `/cloud` "Run one pass now" disable fix (closes `#188`); critique pass 49 (1 finding, med). |
| 23:56 (12-11) → 00:24 (12-12) | march chain | research pass (3 field candidates); ships the `/bootstrap`-prune cross-reference fix (closes `#189`); veto sweep (0 vetoed, 2 released); ships `new-project.md`'s Remote + mode subsection fix (closes `#190`). |
| 00:24 → 01:37 (12-12) | march chain | critique pass 50 (2 findings: 1 med, 1 low); spec 84 chunked, built, closed and settled (`claim()` now refuses an unmet-needs id); ships the onboarding-stepper lock fix (closes `#191`). |

`heartbeat` itself stayed clean throughout this window — only
`march`'s own cron went quiet, and it self-recovered before a
new alarm's threshold tripped.

## Shipped

- **Spec 81** — no mid-build checkpoint fits the build loop;
  the reasoning is recorded as a footgun
  (`identity/footguns.md`), not added as a mechanism.
- **Spec 82** — the builder's own brief now caps per-test fix
  attempts at 3, matching the loop's other retry caps.
- **Spec 83** — the flatline alarm reads a since/until/max_age
  lock the same shape the realized-cadence alarm already
  carries, closing the eleven prior round-trips (`#60`, `#67`,
  `#78`, `#93`, `#128`, `#163`, `#166`, `#167`, `#175`, `#183`,
  `#187`).
- **Spec 84** — `claims.mjs`'s `claim()` now refuses an id
  whose `needs` aren't done, instead of catching it only at
  gate time.
- Four critique-sourced fixes: `#188` (`/cloud`'s "Run one
  pass now" stayed active with no sign-in secret), `#189`
  (pruning `/bootstrap` left a dangling cross-reference in the
  oversight row), `#190` (`new-project.md`'s remote/mode prose
  interrupted the Standing-decisions thread), `#191`
  (onboarding stepper's future steps rendered as live links
  with no lock).

## Queues now

- **Build plan:** 2 specs, 2 chunks left, 0 held chunks. Spec
  73.1 still needs an interactive `/doctor prompt-audit` run;
  73.2 waits on it. Spec 85 (whether `/next`'s pick is checked
  against `order.mjs`) is planned but not chunked yet. Held
  lane: empty — 81-83 shipped and deleted this window.
- **AUDIT:** 2 pending (both LOW, 2.7-2.8, the two
  onboarding/welcome rows — unchanged), last pass 2026-12-11
  (pass 151) — still fresh.
- **CRITIQUE:** 13 pending, last pass 2026-12-12 (pass 50,
  ~1h ago).
- **CANDIDATES:** 20 pending (5 >21d), oldest 162d (proposed
  2026-07-03) — see this tick's own tuning proposal below:
  4 of those 5 are already-shipped rows nobody relocated.
- **Support (fix-all):** 0 open user issues · first response
  none (0 opened in 7d) · close none in 7d.
- **Improve:** `bold` · overrides: Support fix-all, Promote
  aged, Generators 7 listed, stall_action promote, loop on,
  Research 3d.

## Unreleased CLI fixes

28 since `cli-v0.6.5` (2 new this window) — `93fd071`
fix(cli): onboarding stepper locks future steps instead of
rendering them as live links, `21196e7` fix(cli): Run one
pass now disables while sign-in is missing, `44cf41e`
fix(cli): cloud loop topbar badge no longer reads "live" with
no sign-in, `f51d23d` fix(cli): welcome's mobile CTA stops
hiding behind the loop diagram, `b4a1498` fix(cli): inbox
two-column grid gets a mobile breakpoint, `5957c30` fix(cli):
`/onboarding/welcome` — mobile loop diagram renders before
the CTA, `7279971` fix(cli): `/design` — mobile header shows
the page label, not just the repo name, `0f2a559` fix(cli):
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
clipping on mobile, `9213170` fix(cli): Fleet tile phase
track titles disambiguate the two "Q" segments, `00b0a69`
fix(cli): Oversight filter row scrolls instead of clipping on
mobile, `b348c6e` fix(cli): mobile Welcome loop diagram no
longer overlaps itself, `a36935f` fix(cli): the onboarding
Welcome headline wraps naturally on narrow phones, `49f54b5`
fix(cli): bump stale Fable 5.1 model id/label to Fable 5.2,
`23c4632` fix(test): feed.test.mjs's fixture commits stop
drifting to the loop's own git identity, `7767c92`
feat(upgrade): sync report cites CHANGELOG.md entries (61.3),
`972fe48` fix(cli): the favicon's own 404 stops showing up as
a UI-walk finding, `ca3c79f` feat: loop throughput
(mirror-orphan generator, depth promotion, product-first
pick, Research `<n>d`).

## Needs you

- No escalate lines (0 open user issues).
- auto-promoted none (`promote.mjs sweep`: clean — Held lane
  empty). Candidate queue silting trigger is still active
  though: 20 pending (5 >21d), oldest 162d (proposed
  2026-07-03), up from 19/161d yesterday — no cut this window
  (`promote.mjs cuts --since 2026-12-11` → none). This tick's
  own digging found the cause worth a tuning proposal (below):
  4 of those 5 >21d rows, including the single oldest, are
  candidates already shipped back in August that nobody moved
  out of Pending.
- motion stalled: shipped 6 / baseline 32.5 · 2026-W49 against
  2026-W45..2026-W48 (12 so far in 2026-W50); floor 16.25 —
  `#174` stays open. Tonight's four specs plus four
  critique-sourced fixes count toward W50, not the already-
  locked W49 verdict the floor judges.
- No blocked rows, no open needs-user issues, no open
  `[needs-user-call]` rows.
- Nothing to rotate — `secrets.mjs audit` reports 0 events this
  run.

## Today's intent

No cloud-pickable chunk: spec 73.1 still needs a local
`/doctor prompt-audit` session and 73.2 waits on it; spec 85
remains unchunked. The top AUDIT finding is `[LOW, 2.8]`
`/onboarding/welcome` @ desktop — the "other agent" path reads
as inert footnote text, not a control, in
`packages/cli/src/screens/onboarding/Welcome.jsx`.

## Tuning proposals

Filed one: `plan/CANDIDATES.md` now carries "CANDIDATES.md's
Pending section still carries candidates already promoted and
shipped, inflating the night shift's silt metrics" (score
5.0). Four Pending rows tagged `[promoted 2026-08-23 → phase
19/20/21/22]` are already archived and shipped months ago
(`147439f`, `ad8ae3c`, `5d2d16c`, `45b742c7..a1f5f127`) but
were never moved to `## Promoted` — they are 4 of the 5 rows
every recent digest has counted as ">21d pending", including
the single oldest (162d, proposed 2026-07-03). The real
unshipped-pending picture is healthier than the headline
numbers suggest; proposed scope is a `promote.mjs`/`pulse.mjs`
check that catches a Pending row whose promoted tag already
matches an `ARCHIVE.md` line, plus a one-time manual
relocation of these four now. Filed as a candidate, not
applied — `/oversight` promotes.
