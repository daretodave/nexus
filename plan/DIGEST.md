# Digest — 2026-12-11

> Written nightly by `/digest` (see `skills/digest.md`).
> Overwritten whole each pass; history lives in git.

## Headline

An eleventh recurrence of the same acknowledged
march-flatline shape (`#187`) is the whole night: zero
`march` ticks and zero commits in the 18+ hours since the
last digest, while the already-drafted fix (spec 83) sits
release-ready, past its veto window, waiting for the loop to
resume.

## While you were out

`seven_day utilization: 0.5 (allowed, resets
2026-12-14T08:00:00Z)`.

Window: since the last digest commit (2026-12-10 01:06:25
UTC).

| Tick (UTC) | Verb | Outcome |
|---|---|---|
| 02:58 (12-10) | heartbeat | clean — no alarm; march was still inside its gap at that point. |
| 09:33 → 09:39 (12-10) | march | no-op — nothing ready to ship; the last successful `march` tick of the window. |
| *(gap)* | — | **no `march` run at all for 18h+ and still counting** (09:39 12-10 → past 03:40 12-11) — at least five scheduled `17 */3 * * *` slots (12:17, 15:17, 18:17, 21:17, 00:17) missed outright. |
| 22:38 (12-10) | heartbeat → flatline alarm | opened `#187`, the eleventh recurrence of the same schedule-throttling shape (`#60`, `#67`, `#78`, `#93`, `#128`, `#163`, `#166`, `#167`, `#175`, `#183`); the fix (spec 83 / candidate `#178`) is already drafted and sitting in the Held lane, its own veto window now expired. |

`heartbeat` itself stayed clean throughout this window — only
`march`'s own cron went quiet.

## Shipped

Nothing. Zero commits landed in this window — the entire
26.5h since the last digest (`5b84a38`) is the `march`
flatline above: no chunk, no fix, no plan update.

## Queues now

- **Build plan:** 6 specs, 2 chunks left, 0 held chunks.
  Spec 73.1 still needs an interactive `/doctor
  prompt-audit` run; 73.2 waits on it. Held lane: specs
  81–83's veto windows have expired (release-ready, `#176`–
  `#178`), 84–85 still wait until 2026-12-11 (`#184`,
  `#185`) — unchanged from yesterday since no `march` tick
  ran to act on them.
- **AUDIT:** 2 pending (both LOW, 2.7–2.8: the two
  onboarding/welcome rows), last pass 2026-12-09 (pass 150,
  ~46h ago) — still fresh.
- **CRITIQUE:** 10 pending (all LOW), last pass 2026-12-09
  (pass 47).
- **CANDIDATES:** 19 pending (5 >21d), oldest 161d (proposed
  2026-07-03).
- **Support (fix-all):** 0 open user issues · first response
  none (0 opened in 7d) · close none in 7d.
- **Improve:** `bold` · overrides: Support fix-all, Promote
  aged, Generators 7 listed, stall_action promote, loop on,
  Research 3d.

## Unreleased CLI fixes

26 since `cli-v0.6.5` (0 new this window) — `44cf41e`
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
- auto-promoted 81 "Whether the chunk-build loop needs a
  checkpoint before the final gate" (veto until 2026-12-10,
  `#176`), auto-promoted 82 "Whether the builder's own brief
  states a retry cap before it escalates" (veto until
  2026-12-10, `#177`), auto-promoted 83 "Whether the flatline
  alarm needs the same lock the realized-cadence alarm
  already carries" (veto until 2026-12-10, `#178`),
  auto-promoted 84 "Whether `claims.mjs claim()` should
  refuse a chunk whose `needs` aren't done, instead of
  catching it only at gate time" (veto until 2026-12-11,
  `#184`), and auto-promoted 85 "Whether `/next`'s stated
  pick is checked against what `order.mjs` would compute,
  instead of trusted on its own say" (veto until 2026-12-11,
  `#185`), 3 awaiting — 3 of 5 Held lines now past veto
  (81–83, release-ready the next `march` tick), 2 still in
  window (84–85, until 2026-12-11). Candidate queue silting:
  19 pending (5 >21d), oldest 161d (proposed 2026-07-03) —
  unchanged from yesterday (no cut, no new research this
  window; `promote.mjs cuts --since 2026-12-10` → none).
- motion stalled: shipped 6 / baseline 32.5 · 2026-W49
  against 2026-W45..2026-W48 (3 so far in 2026-W50); floor
  16.25 — `#174` stays open. A fourth straight quiet window
  (tonight's zero commits included) leaves week 50 further
  behind, though the floor only judges completed weeks.
- `#187` (the eleventh flatline-alarm recurrence) is open
  and, unlike the prior ten (`#60`, `#67`, `#78`, `#93`,
  `#128`, `#163`, `#166`, `#167`, `#175`, `#183`), has not
  yet been settled: every earlier one got closed by the next
  `march` tick's triage/settle step pointing at spec 83's
  Findings note, and no tick has run since this one opened
  (22:38 12-10 → now). Nothing new is wrong beyond the same
  diagnosed cause — it should close itself once `march`
  resumes.
- No blocked rows, no open needs-user issues, no open
  `[needs-user-call]` rows.
- Nothing to rotate — the secrets-audit log is local, so this
  cloud run skips it.

## Today's intent

No cloud-pickable chunk: spec 73.1 needs a local/interactive
session (`/doctor prompt-audit`) and 73.2 waits on it; specs
81–85 are unchunked, with 81–83 now past their veto window
(release-ready the moment `march` next ticks) and 84–85
still waiting until 2026-12-11. The top AUDIT finding is
`[LOW, 2.8]` `/onboarding/welcome` @ desktop — the "other
agent" path reads as inert footnote text, not a control, in
`packages/cli/src/screens/onboarding/Welcome.jsx`.

## Tuning proposals

None. Tonight's whole story is the eleventh recurrence of the
already-diagnosed `march` flatline (`#187`) — the fix is
already drafted (spec 83, candidate `#178`) and sitting
release-ready in the Held lane past its veto window; filing a
second, duplicate tuning for the same signal would be churn.
The motion stall (`#174`) already has its designed response
(`stall_action promote`), and nothing new happened tonight to
change that read.
