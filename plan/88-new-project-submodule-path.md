# 88 — playbooks/new-project.md's §3-4 one-liners have no submodule-path twin after the one-time caveat

> A copy/prune block `/expand` already rewrote once (phase 19)
> as "one verified sequence" picked up three fresh defects
> since; two shipped as ordinary one-off fixes within days of
> filing, leaving one open: every dense one-liner in §3-4
> hardcodes the sibling-clone `../nexus/` path with no
> submodule variant, though §2 notes the submodule case once.

## Why

`plan/CANDIDATES.md`'s matching row (filed 2026-12-11, signal
B) named three independent dry-run findings landing back in
the step 2-4 copy/prune block of `playbooks/new-project.md`,
the same block a dedicated rewrite (phase 19, promoted
2026-08-23) already turned into "one verified sequence." Two
of the three are already fixed, both as routine one-off
patches shipped within days of the candidate being filed: the
stray duplicate `.claude/CLAUDE.md` the bulk `.claude` copy
left behind (`e523e49`, 2026-12-12) and the `/bootstrap` prune
block's dangling oversight-row reference (the prune one-liners
already rewrite `templates/agents.md`'s oversight row label in
place). The third is still open: `playbooks/new-project.md`:95-102
(§2) notes once, "adjust if you put your checkout somewhere
else (e.g. `./.nexus` if submoduled)," but every one-liner
after it in §3-4 — the `cp` at line 109, the multi-line `cp`
at 240-244, the `fs.cpSync` one-liner at 349, the GitHub-as-DB
`cp -r` at 365, and the bootstrap-automation `cp` at 808 —
hardcodes `../nexus/...` with no submodule twin, unlike the
bash/PowerShell twins each step already gives. A submodule
adopter has to remember the §2 caveat and hand-edit the path
inside dense one-liners pasted hundreds of lines later.

## Design

- Give every `../nexus/...`-hardcoding one-liner in §3-4 a
  submodule-path variant, consistent with how each step
  already gives a bash/PowerShell twin: either a short sentence
  plus a parallel one-liner reading from `./.nexus` instead of
  `../nexus`, or one `NEXUS_ROOT` shell variable set once near
  §2 (defaulting to `../nexus`) and referenced by every command
  after it, whichever reads cleaner at each call site without
  turning the one-liners into multi-line scripts.
- **The standing-check question** (the candidate's own
  rationale): is this block's *structure* the defect, needing
  an automated scratch-repro check (run copy+prune for real
  against a fresh `templates/` copy, diff against the
  playbook's own claims) instead of another one-off patch per
  finding? Not yet — two of this candidate's three flagged
  defects already shipped as ordinary one-off fixes within days
  of filing, with no new machinery, which is evidence the
  narrow-fix path still catches this block's drift, not
  evidence it has stopped working. Close this candidate by
  fixing the one remaining instance; a fourth independent
  post-rewrite defect in this block is `/expand`'s signal to
  file the scratch-repro-check candidate for real.

## Acceptance

- **A1** Every one-liner in `playbooks/new-project.md` §3-4
  that hardcodes `../nexus/...` (currently lines 109, 240-244,
  349, 365, 808) carries a submodule-path variant, matching how
  the bash/PowerShell twins are already given per step.

## Open questions

(None — the standing-check question is answered in Design
above, not deferred.)

## Chunks
Measure: 1 open · 0 closed · next A2

- [ ] **88.1** Give every §3-4 one-liner hardcoding
  `../nexus/...` (lines 109, 240-244, 349, 365, 808) a
  submodule-path variant, matching the existing bash/PowerShell
  twins · S · closes A1 · needs —
