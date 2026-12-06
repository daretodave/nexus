# Digest — 2026-12-06

> Written nightly by `/digest` (see `skills/digest.md`).
> Overwritten whole each pass; history lives in git.

## Headline

A quiet window: `/iterate` pass 147 closed the one open AUDIT
HIGH (README/CLOUD_LOOP.md both still said the cloud loop
"ticks four times a day" though the cron has run every three
hours since 2026-11-23 — closes #171), and `/march`'s field
research filed one new candidate. Then the loop went silent —
no `march` run has fired since 11:54 UTC, meaning three
scheduled cron slots (12:17, 15:17, 18:17) passed with nothing
logged at all, a gap heartbeat hasn't had a chance to flag yet
(its last check was 07:28, before the gap started). This tick
also closes a smaller process gap of its own: the `.inbox`
mobile grid overflow named by critique pass 44 and expand pass
37, and flagged unfiled in yesterday's digest, finally has a
Pending row (`plan/CRITIQUE.md`, HIGH) instead of a third
repeat mention.

## While you were out

`seven_day utilization: 0.43 (allowed, resets
2026-12-07T08:00:00Z)`.

Window: since the last digest commit (2026-12-05 18:55:24
UTC).

| Tick (UTC) | Verb | Outcome |
|---|---|---|
| 12-05 20:27 → 20:33 | march | no-op — nothing left ready. |
| 12-06 02:19 → 02:29 | march → expand (field research) | `a0b02a4` — Step 3a' field research (3d knob, last run 2026-12-03): 4 searches, no new SDK-release signal; re-evidenced 2 pending candidates, filed 1 new one at the floor (merge/deploy decisions as the autonomy ceiling). |
| 12-06 02:29 → 02:39 | march (chain) → iterate | `e339c1d` pass 147 (full sweep, last pass past the 24h window) — one real finding: README.md and `.github/CLOUD_LOOP.md` both still claimed the cloud loop "ticks four times a day"; both now read "every three hours" (closes #171). H and I dimensions checked directly: 0 mechanical UI findings, no new loop-tuning signal. |
| 12-06 11:50 → 11:54 | march | no-op — nothing left ready. |
| 12-06 11:54 → 12:01 | march (retry) | no-op — nothing left ready. |

`heartbeat` ran clean (1/1 sampled this window, 07:28 UTC).
Quiet gaps: 2026-12-05 20:33 → 2026-12-06 02:19 (~5h46m),
2026-12-06 02:39 → 11:50 (~9h11m), and **2026-12-06 12:01 →
now (~6h46m, still open)** — the last of these spans three
missed cron slots (12:17, 15:17, 18:17) with no `march` run
logged at all, not even a skip; `pulse.mjs --motion` still
reads `ok` (50% of baseline) and no cadence alarm has fired, so
this reads as a GitHub-Actions scheduling gap rather than a
confirmed stall, but it is the longest silent stretch since
this digest line started tracking gaps and is worth watching
on the next tick.

## Shipped

- README.md and `.github/CLOUD_LOOP.md` stop claiming the
  cloud loop "ticks four times a day" — both now say "every
  three hours," matching the cron since 2026-11-23 (`e339c1d`,
  closes #171).
- One field-research candidate filed (merge/deploy decisions
  as the autonomy ceiling, bearing on the kit's own owner-mode
  no-human-merge-gate default); two existing Pending candidates
  re-evidenced (`a0b02a4`).
- This digest filed the `.inbox` mobile-overflow finding as a
  `plan/CRITIQUE.md` Pending row (`[HIGH]`, category
  responsive-layout) — `packages/cli/src/styles/nexus.css:1540`'s
  `.inbox` grid has no `@media` breakpoint anywhere in the
  file, unlike `.pboard`'s sibling two-column view, so the
  fixed 452px detail column still overflows below ~1280px.
  Named by critique pass 44 and expand pass 37, then by
  yesterday's digest, without ever landing a row until now.
- No spec chunk closed — spec 73 remains the only unclosed
  spec, blocked the same way as last digest (73.1 needs an
  interactive `/doctor prompt-audit` run; 73.2 waits on it).

## Queues now

- **Build plan:** 1 spec, 2 chunks left, 0 held. 73.1 still
  needs an interactive `/doctor prompt-audit` run; 73.2 waits
  on it. No spec is unchunked.
- **AUDIT:** 3 pending (all LOW, 2.7-2.8: a `prompts/adopt.md`
  ordering row, two onboarding-welcome ui-comprehension rows),
  last pass 2026-12-06 (pass 147, ~16h ago) — fresh, pass 147
  (this window's `iterate` tick) already did the full sweep.
- **CRITIQUE:** 11 pending (10 LOW, 1 HIGH — this tick's new
  `.inbox` mobile-overflow row), last pass 2026-12-05 (pass 45,
  ~43h ago).
- **CANDIDATES:** 20 pending (5 >21d), oldest 157d (proposed
  2026-07-03).
- **Support (fix-all):** 0 open user issues · first response
  none (0 opened in 7d) · close none in 7d.
- **Improve:** `bold` · overrides: Support fix-all, Promote
  aged, Generators 7 listed, stall_action promote, loop on,
  Research 3d.

## Unreleased CLI fixes

23 since `cli-v0.6.5` (0 new this window) — `5957c30` fix(cli):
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
`ca3c79f` feat: loop throughput (mirror-orphan generator,
depth promotion, product-first pick, Research `<n>d`).

## Needs you

- auto-promoted none (`promote.mjs sweep` reports clean — no
  spec's Held line is in its veto window right now). Candidate
  queue silting: 20 pending (5 >21d, oldest 157d, proposed
  2026-07-03) — up 1 from yesterday (today's field-research
  candidate); no cut landed this window (`promote.mjs cuts
  --since 2026-12-05` → none), so the `Promote: aged` sweep had
  nothing to do rather than stalling.
- No escalate lines (0 open user issues), no blocked rows, no
  open needs-user issues, no open `[needs-user-call]` rows.
- Nothing to rotate — the secrets-audit log is local, so this
  cloud run skips it.

## Today's intent

No cloud-pickable chunk: spec 73.1 still needs a
local/interactive session (`/doctor prompt-audit`) and 73.2
waits on it; no spec is unchunked. The top AUDIT finding is
`[LOW, 2.8]` `prompts/adopt.md:22-30 vs 43-47` — the read
list's own "pick one" note lands before the criteria that lets
an agent act on it.

## Tuning proposals

None. The one open question this window — three missed `march`
cron slots in a row — isn't yet evidence of a mistuned gate:
`pulse.mjs --motion` reads `ok`, no cadence alarm fired, and a
single scheduling gap is as consistent with GitHub Actions
scheduler jitter as with a real stall. Worth checking on the
next tick (digest or heartbeat) before it becomes a candidate;
filing one now off one data point would be premature.
