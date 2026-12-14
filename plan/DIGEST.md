# Digest — 2026-12-14

> Written nightly by `/digest` (see `skills/digest.md`).
> Overwritten whole each pass; history lives in git.

## Headline

A quiet day with one real fix: iterate pass 153 closed the
README's top-scoring audit row (a forward pointer to where
"chunks" and the verbs are defined), two multi-hour march
gaps passed without tripping the flatline alarm, and the loop
has been quiet again for 4h23m as this digest writes.

## While you were out

`seven_day utilization: 0.54 (allowed, resets
2026-12-14T08:00:00Z)`.

Window: since the last digest commit (2026-12-13 02:11:52
UTC).

| Tick (UTC) | Verb | Outcome |
|---|---|---|
| 02:11 → 05:57 (12-13) | — | Tail of the prior night's gap (open at 9h36m when last digest landed) closed at 13h26m total (16:31 12-12 → 05:57 12-13). Heartbeat's 04:23 check landed inside it at 11h52m elapsed — past the 10h alarm threshold — but filed nothing, consistent with spec 83's since/until/max_age lock on the flatline alarm. |
| 05:57 → 06:03 (12-13) | march (schedule) | quiet tick, nothing shipped. |
| 06:03 → 21:29 (12-13) | — | **15h26m gap.** No heartbeat check landed inside it — the next check (21:30) came only after march had already resumed, so this gap went unverified against the 10h threshold. |
| 21:29 → 21:41 (12-13) | march (schedule) + chain | iterate pass 153: README's opening pitch gets a forward pointer to "How it works" / "What you get" (top score, 2.8, tied with three other LOW rows); refill ran clean across all 7 generators including a fresh `ui-walk` demo pass (72 screens, 0 findings); one new LOW row filed (README's Hard rule 6, a dense run-on) to round out AUDIT's Top 5. |
| 21:41 (12-13) → now (02:04, 12-14) | — | 4h23m quiet, still open. |

## Shipped

- **Iterate pass 153** — `README.md`'s opening pitch now points
  forward to where "chunks" and the pick/build/gate/commit/push
  verbs are defined (`How it works`, `What you get`), closing
  the night's top-scoring AUDIT row (`LOW, 2.8`). Refill ran
  clean across all 7 generators, including a fresh `ui-walk`
  demo pass (72 screens, 0 mechanical findings, no new
  manual-spot-check findings); one new LOW row filed (README's
  Hard rule 6, a dense run-on) to round out the Top 5.

## Queues now

- **Build plan:** 1 spec, 2 chunks left, 0 held chunks. Spec
  73 (prompt-audit story) unchanged: 73.1 still needs an
  interactive `/doctor prompt-audit` session; 73.2 waits on it.
- **AUDIT:** 4 pending (LOW, 2.4-2.8), last pass 2026-12-13
  (pass 153, ~4.5h old) — fresh.
- **CRITIQUE:** 11 pending (down from 12 — this window's fix
  came from Pending), last pass 2026-12-12 (pass 51, ~2d ago).
- **CANDIDATES:** 21 pending (5 >21d), oldest 164d (proposed
  2026-07-03) — unchanged shape from last night: 4 of the 5
  >21d rows are still the already-shipped phantom rows last
  night's digest filed a candidate about (below); the fifth is
  a real 39-day-old row (proposed 2026-11-05).
- **Support (fix-all):** 0 open user issues · first response
  none (0 opened in 7d) · close none in 7d.
- **Improve:** `bold` · overrides: Support fix-all, Promote
  aged, Generators 7 listed, stall_action promote, loop on,
  Research 3d.

## Unreleased CLI fixes

29 since `cli-v0.6.5` (0 new this window) — `4e86b5e`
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
  pending (5 >21d), oldest 164d (proposed 2026-07-03) — up
  from 163d yesterday, no cut this window (`promote.mjs cuts
  --since 2026-12-13` → none). Last night's own tuning
  proposal (4 of those 5 are already-shipped rows nobody
  relocated out of Pending) is still sitting in
  `plan/CANDIDATES.md` awaiting `/oversight` — unchanged,
  nothing new to add.
- Motion: still `ok` (`pulse.mjs --motion`: 20 shipped in
  2026-W50 against a 32.5 baseline / 16.25 floor; 0 so far in
  2026-W51, too early in the week to read).
- The march loop has been quiet for 4h23m as this digest
  writes. Two gaps today (13h26m tail of last night's, then a
  fresh 15h26m stretch) both passed without tripping the
  flatline alarm — one via spec 83's acknowledged-tradeoff
  lock, the other only because no heartbeat check happened to
  land inside it; worth a look if the current gap is still
  open when you read this.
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

None filed tonight. Both unalarmed gaps trace to mechanisms
already on file (spec 83's lock, heartbeat's own irregular
cadence) rather than a new mistuned gate; the one open item
is still last night's phantom-rows candidate in
`plan/CANDIDATES.md`, awaiting `/oversight` promotion.
