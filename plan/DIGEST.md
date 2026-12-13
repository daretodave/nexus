# Digest — 2026-12-13

> Written nightly by `/digest` (see `skills/digest.md`).
> Overwritten whole each pass; history lives in git.

## Headline

A short, productive burst bracketed by two quiet stretches:
spec 85 (verify `/next`'s pick against `order.mjs` before
claiming) shipped, the footgun ladder reopened and reclosed
on a repeat trap (`guard.mjs` now blocks a commit the instant
`plugin/` goes stale), and three critique-sourced fixes
landed — then the loop went quiet again and is still quiet as
this digest writes, 9h36m since the last tick and closing on
the 10h flatline threshold.

## While you were out

`seven_day utilization: 0.53 (allowed, resets
2026-12-14T08:00:00Z)`.

Window: since the last digest commit (2026-12-12 03:37:05
UTC).

| Tick (UTC) | Verb | Outcome |
|---|---|---|
| 03:37 → 14:45 (12-12) | — | **11h08m march gap.** Heartbeat's 09:31 check landed inside it at 5h54m elapsed, under the 10h alarm threshold, so no flatline issue filed; march resumed on its own before the next check. |
| 14:45 → 16:31 (12-12) | march chain (9 runs) | expand pass 42 (0 candidates, 1 re-evidenced); spec 85 chunked, built, closed and settled (`order.mjs` gains a `check <id>` mode, `next.md` Step 1 runs it before claiming); footgun ladder reopened on the templates-plugin-regen trap (seen 2x) — `settle.mjs`'s own Measure-invariant bug surfaced and fixed in the same window (`closed` was hardcoded to 0 instead of seeded at `n-1` on reopen), then spec 99 chunk 99.2 closed and settled (`guard.mjs` now refuses a commit when `plugin/` is stale); fixes `#192` (stray `.claude/CLAUDE.md` from the templates/claude bulk copy) and `#193` (Cloud loop/Settings grids overlap on mobile); critique pass 51 (2 findings, both med); fixes `#194` (new-project.md prune example omits `ui-walk.mjs`); expand pass 43 (0 candidates, 3 re-evidenced). |
| 16:31 (12-12) → now (02:07, 12-13) | — | **9h36m march gap, still open.** Heartbeat has not checked since 09:31 (12-12) — over 16h ago — so this gap is unverified against the 10h threshold; it is already within 24m of tripping it if march stays quiet past the next heartbeat firing. |

## Shipped

- **Spec 85** — `scripts/plan/order.mjs` gains a `check <id>`
  mode (mirrors `status <id>`'s shape); `skills/next.md` Step
  1 runs it before `claims.mjs claim()` whenever the pick
  isn't an explicit chunk-id argument, refusing a pick
  `order.mjs` wouldn't have made.
- **Spec 99 (reopened, chunk 99.2)** — the templates-plugin-
  regen footgun recurred (seen 2x): editing
  `templates/scripts/*.mjs` without `build-plugin.mjs` left
  `plugin/vendor/` stale, caught only at the full gate or
  never. `guard.mjs`'s `PreToolUse` hook now imports
  `build-plugin.mjs` and blocks `git commit` the instant
  `plugin/` is stale, naming the first mismatch.
- A standalone fix found while building the above: a
  respawned ladder spec's ids carry forward, but
  `ladderSpec()` hardcoded `0 closed`, breaking the `open +
  closed = next - 1` invariant the moment a trap repeats after
  the ladder's first full cycle. `settle.mjs` now seeds
  `closed` at `n - 1`.
- Three critique-sourced fixes: `#192` (playbooks' overlay
  copy left a stray `.claude/CLAUDE.md` from the
  templates/claude bulk copy), `#193` (Cloud loop and Settings
  grids overlapped on mobile once the sidebar had content),
  `#194` (`new-project.md`'s prune worked example omitted
  `scripts/ui-walk.mjs` despite its own stated removal rule).

## Queues now

- **Build plan:** 1 spec, 2 chunks left, 0 held chunks. Spec
  73 (prompt-audit story) unchanged: 73.1 still needs an
  interactive `/doctor prompt-audit` session; 73.2 waits on
  it. No other spec queued — 85 and 99 both shipped and
  deleted this window.
- **AUDIT:** 4 pending (all LOW, 2.7-2.8 — unchanged), last
  pass 2026-12-12 (pass 152) — fresh (~10h old).
- **CRITIQUE:** 12 pending, last pass 2026-12-12 (pass 51,
  ~10h ago).
- **CANDIDATES:** 21 pending (5 >21d), oldest 163d (proposed
  2026-07-03) — unchanged shape from last night: 4 of the 5
  >21d rows are still the already-shipped phantom rows last
  night's digest filed a candidate about (below); the fifth is
  a real 38-day-old row (proposed 2026-11-05).
- **Support (fix-all):** 0 open user issues · first response
  none (0 opened in 7d) · close none in 7d.
- **Improve:** `bold` · overrides: Support fix-all, Promote
  aged, Generators 7 listed, stall_action promote, loop on,
  Research 3d.

## Unreleased CLI fixes

29 since `cli-v0.6.5` (1 new this window) — `4e86b5e`
fix(cli): Cloud loop and Settings grids get a mobile
breakpoint, `93fd071` fix(cli): onboarding stepper locks
future steps instead of rendering them as live links,
`21196e7` fix(cli): Run one pass now disables while sign-in
is missing, `44cf41e` fix(cli): cloud loop topbar badge no
longer reads "live" with no sign-in, `f51d23d` fix(cli):
welcome's mobile CTA stops hiding behind the loop diagram,
`b4a1498` fix(cli): inbox two-column grid gets a mobile
breakpoint, `5957c30` fix(cli): `/onboarding/welcome` — mobile
loop diagram renders before the CTA, `7279971` fix(cli):
`/design` — mobile header shows the page label, not just the
repo name, `0f2a559` fix(cli): onboarding stepper shows the
current step's hint on mobile, `11e94ca` fix(cli): onboarding
stepper — mobile 'Next' hint reads after the current step,
`c38300f` fix(cli): onboarding stepper — mobile current-step
star sits inline, not floating, `31189d9` fix(cli): `/board`
— empty-state CTA matches the toolbar's wording, `a3ee42c`
fix(cli): `/board` — mobile grid stacks instead of squeezing
the main column, `1245523` fix(cli): `/board` — size badges
and claims phase words get a legend, `a01871a` fix(cli):
onboarding stepper names the next step on mobile, `ec03e70`
fix(cli): onboarding stepper steps get a hover hint,
`0ad7117` fix(cloud): runClean decodes stdout/stderr once,
not per chunk, `3962535` fix(cli): onboarding Welcome mobile
footer scrolls instead of clipping, `6b1a5da` fix(cli): hono
4.13.19 and `@hono/node-server` 2.1.11 in the lockfile,
clearing seven advisories, `da4d724` fix(cli): onboarding
stepper shows a step count instead of clipping on mobile,
`9213170` fix(cli): Fleet tile phase track titles disambiguate
the two "Q" segments, `00b0a69` fix(cli): Oversight filter row
scrolls instead of clipping on mobile, `b348c6e` fix(cli):
mobile Welcome loop diagram no longer overlaps itself,
`a36935f` fix(cli): the onboarding Welcome headline wraps
naturally on narrow phones, `49f54b5` fix(cli): bump stale
Fable 5.1 model id/label to Fable 5.2, `23c4632` fix(test):
feed.test.mjs's fixture commits stop drifting to the loop's
own git identity, `7767c92` feat(upgrade): sync report cites
CHANGELOG.md entries (61.3), `972fe48` fix(cli): the favicon's
own 404 stops showing up as a UI-walk finding, `ca3c79f` feat:
loop throughput (mirror-orphan generator, depth promotion,
product-first pick, Research `<n>d`).

## Needs you

- No escalate lines (0 open user issues).
- auto-promoted none (`promote.mjs sweep`: clean — Held lane
  empty). Candidate queue silting trigger is still active: 21
  pending (5 >21d), oldest 163d (proposed 2026-07-03) — up
  from 20/162d yesterday, no cut this window (`promote.mjs
  cuts --since 2026-12-12` → none). Last night's own tuning
  proposal (4 of those 5 are already-shipped rows nobody
  relocated out of Pending) is still sitting in
  `plan/CANDIDATES.md` awaiting `/oversight` — unchanged,
  nothing new to add.
- Motion recovered: `pulse.mjs --motion` now reads `ok` (20
  shipped so far in 2026-W50 against a 16.25 floor, vs last
  night's `stalled` W49 verdict). `#174` ("Heartbeat: motion
  stalled") stays open — it judges a completed week, and W50
  isn't closed yet — but the underlying stall looks resolved.
- The march loop has been quiet for 9h36m as this digest
  writes (see "While you were out") and heartbeat hasn't
  checked since 09:31 (12-12, 16h+ ago); worth a look if the
  gap is still open when you read this.
- No blocked rows, no open needs-user issues, no open
  `[needs-user-call]` rows.
- Nothing to rotate — `secrets.mjs audit` reports 0 events this
  run.

## Today's intent

No cloud-pickable chunk: spec 73.1 still needs a local
`/doctor prompt-audit` session and 73.2 waits on it. The top
AUDIT finding is `[LOW, 2.8]` `/onboarding/welcome` @ desktop
— the "other agent" path renders as inert footnote text, not
a control, in
`packages/cli/src/screens/onboarding/Welcome.jsx`.

## Tuning proposals

None filed tonight. The pulse shows a healthy loop (motion
back to `ok`, gates clean, no new stalls) with one open item
already on file: last night's candidate-queue-silt proposal in
`plan/CANDIDATES.md`, still awaiting `/oversight` promotion.
