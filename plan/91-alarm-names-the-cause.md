# 91 — When the loop stops, it says why and what to do

> A stopped loop tells its owner the cause in plain words and
> the one thing that fixes it, on GitHub and in the GUI, within
> one tick.

## Why

From 2026-12-21 every march tick and the night digest failed.
The run log held the whole answer (`api_error_code:
oauth_not_allowed_for_organization`, "Your organization has
disabled Claude subscription access for Claude Code"). The issue
(#211) said only "Failed step: Run /march (cloud mode)", and
stood open for two days.

It is the second time. The same 403 hit on 2026-09-20 and was
hidden because an older crash issue with the same title was
open; that candidate was cut from the queue as stale on
2026-12-04, not decided against (`plan/CANDIDATES.md`,
Rejected).

## Design

- One script reads the action's execution file, already named in
  the workflow as `EXEC_FILE`, and sorts the failure: sign-in
  refused, sign-in expired, rate limited, tool or network fault,
  unknown. It uses no model, since the model is what broke.
- Each cause has one sentence and one action. The error's own
  words are quoted as data, trimmed, and passed through the
  secrets mask.
- Issues dedupe by cause, not by title. A new cause opens its
  own issue; a repeat adds a count to the open one; the first
  good tick closes it.
- The Cloud loop screen reads the same record and leads with it:
  the cause, since when, and the action, above the run list.
- march.yml, night.yml and their templates call the one script,
  so an adopter gets it at the next upgrade.
- **Smallest slice worth shipping:** the classifier for the two
  sign-in causes, wired into march.yml's crash step.
- **What it will not do.** Never retries on its own, and never
  switches a loop to paid API use. Never prints the raw log into
  a public issue.

## Findings

- [#211](https://github.com/daretodave/nexus/issues/211) the exact `oauth_not_allowed_for_organization` crash spec 91's Why section was written against; still open 2 days after filing

- [#212](https://github.com/daretodave/nexus/issues/212) same `oauth_not_allowed_for_organization` cause as #211, same day, on the night digest instead of march — confirms the cause crosses both workflows, as A4's "march.yml, night.yml and their templates call the one script" already assumes

- [#213](https://github.com/daretodave/nexus/issues/213) night's flatline alarm (55h with no successful tick), the downstream symptom of #211/#212's same `oauth_not_allowed_for_organization` run failing silently instead of naming the cause

## Acceptance

- **A4** The Cloud loop screen shows the cause and the action
  for a loop whose last run failed, with a demo scenario that
  stages it.
- **A5** A failure the script cannot read says so and links the
  run; it never guesses a cause.

## Open questions

- Whether GitHub's own failed-run mail makes a pager line
  redundant for this case.

## Chunks
Measure: 2 open · 3 closed · next A6

- [ ] **91.2** Classify the remaining causes, and the honest
  unknown · S · closes A5 · needs —
  - The same script sorts rate-limited and tool/network-fault
    causes the same way; a failure it cannot read says so and
    links the run instead of guessing. night.yml and the
    templates' copies call the one script too.
- [ ] **91.3** The Cloud loop screen leads with the cause · M ·
  closes A4 · needs —
  - The screen reads the record 91.1's script writes and shows
    the cause, since when, and the action above the run list,
    for a loop whose last run failed; a demo scenario stages
    that state for review.
