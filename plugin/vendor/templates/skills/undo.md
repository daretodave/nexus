# Skill: undo

> **Take back a shipped chunk.** Reads its `ARCHIVE.md` line,
> reverts the range as one new commit in a worktree, puts the
> chunk and its acceptance IDs back in its spec with the typed
> reason, gates, and lands per owner mode. Never rewrites
> history, never force-pushes. 97.1's shape only: the newest
> chunk on main, when nothing later touched its files — anything
> else refuses by name (`scripts/plan/undo.mjs`).

## 1. Purpose

Owner mode pushes to main with nobody reading first. Taking one
chunk back by hand means finding its commits in the archive,
reverting in the right order, and reopening its spec entry
without breaking the plan's arithmetic. `/undo` mechanizes that
one chunk at a time. `playbooks/recovery.md` covers red deploys
and corrupted state; this is for "I do not want that one chunk
anymore."

## 2. Invocation

```
/undo <NN.k> <reason>
```

`<reason>` is free text, one line; it ends up on the chunk's own
line in its spec, so the next builder sees why it came back.

## 3. Procedure

### Step 1 — Orient and claim

`node scripts/claims.mjs whoami`, then `node scripts/claims.mjs
claim <id>` (the same claim `/next` would take — a chunk being
undone is, once this lands, pickable again, so claiming it now
stops two loops undoing it at once). Not archived at all
(`node scripts/plan/undo.mjs` will say so): stop here, nothing
to claim.

### Step 2 — Cut a worktree

Same as `/next` (`skills/next/build.md` §1): `git fetch
origin`, then `node scripts/worktree.mjs cut
../<PROJECT_LOWER>-wt/undo-<id> --ref origin/<DEFAULT_BRANCH>`
(owner, detached) or `--branch next/undo-<id>` (contributor).
Install dependencies there if the gate needs them.

### Step 3 — Run the script

```bash
node scripts/plan/undo.mjs <id> "<reason>" --no-commit
```

This reverts the chunk's archived range as one new commit
(always made, never left uncommitted: it is the one thing the
script never leaves half-done) and stages the plan restoration —
the chunk's line and its acceptance IDs back in its spec, plus
`plan/README.md`'s roadmap row and any other spec's `needs
<id>` the close had dropped. A non-zero exit names why it
refused (not archived, more than one archive line, something
later touched the same files, or the plan moved since the close)
and nothing further is staged: report it and stop — this is
exactly the shape 97.2 (a later chunk's own edit) or 97.3 (the
range holds a migration) will resolve on their own terms.

### Step 4 — Gate

`node scripts/verify.mjs`, foreground, before any commit. Red:
fix forward (a new commit, never an amend) and gate again.

### Step 5 — Commit and land

Commit with the message the script printed
(`skills/next/land.md` §3's shape, not its settle call):

- **Owner:** `git fetch origin`, `git rebase
  origin/<DEFAULT_BRANCH>` (rejected — another session landed
  first: `git fetch`, `git reset --keep origin/<DEFAULT_BRANCH>`,
  redo from Step 3), then `git commit -q -m "plan: undo <id>" --
  <paths>` and `git push origin HEAD:<DEFAULT_BRANCH>`. Then the
  primary checkout, if on `<DEFAULT_BRANCH>` and clean: `git
  pull --ff-only`.
- **Contributor:** commit the same way, `git push -u origin
  next/undo-<id>`, `gh pr create --base <DEFAULT_BRANCH> --head
  next/undo-<id> --title "revert: undo <id> (<reason>)"`.

### Step 6 — Release and report

`node scripts/claims.mjs release <id>`, close the worktree
(`node scripts/worktree.mjs close <path>`) once main (or the PR)
holds both commits. Report: the revert commit and the plan
commit (sha + subject), the reason, and where `<id>` now stands
(`node scripts/plan/order.mjs status <id>` should read `ready`).

## 4. Hard rules

1. Never rewrite history, never force-push: the revert is
   always a new commit on top.
2. Never touch `ARCHIVE.md`'s old lines — only append.
3. A refusal from the script is final for this run: 97.1 does
   not retry past it or guess a fix.
4. Close worktrees only through `scripts/worktree.mjs`.

## 5. Failure modes

- **Not archived, or more than one archive line:** report and
  stop; nothing was written.
- **A later commit touched the same files, or the plan moved
  since the close:** report the refusal's exact wording; the
  choice is then to undo that later work first, or plot the
  change forward (the Design's own words for this).
- **`git revert` hits a conflict a plain revert can't resolve:**
  the script aborts it and refuses; report and stop — this is
  97.1's "nothing later touched it" guarantee failing to hold in
  practice, which is worth a line in the close.

## 6. Quick reference

```bash
node scripts/claims.mjs whoami
node scripts/claims.mjs claim <id>
node scripts/worktree.mjs cut ../<PROJECT_LOWER>-wt/undo-<id> --ref origin/<DEFAULT_BRANCH> [--branch next/undo-<id>]
node scripts/plan/undo.mjs <id> "<reason>" --no-commit
node scripts/verify.mjs
node scripts/claims.mjs release <id>
node scripts/worktree.mjs close <path>
```
