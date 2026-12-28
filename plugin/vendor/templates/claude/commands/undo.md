---
description: Take back a shipped chunk (/undo <NN.k> <reason>) — revert its archive range as one new commit, gated, and landed
argument-hint: "<NN.k> <reason>"
---

You are invoked under the `undo` skill. Read `skills/undo.md`
end to end before touching anything else; it is the single
source of truth.

Argument handling:
- `<NN.k> <reason>` → orient, claim the chunk, cut a worktree,
  run `node scripts/plan/undo.mjs <NN.k> "<reason>" --no-commit`,
  gate, commit, land per owner mode, release the claim, report.
- Anything else (no reason, no id, more than one archive line,
  the gate red, or the script's own refusal) → stop and report
  why; never guess past a refusal.

Never rewrite history, never force-push: the revert is always a
new commit. Close worktrees only through `node
scripts/worktree.mjs close`.

Argument: $ARGUMENTS
