# 97 — Undo a chunk

> Take back any shipped chunk with one press: the code reverts
> through the gate and the work goes back in the plan.

## Why

Owner mode pushes to main with nobody reading first, and the
README asks people to walk away for days on that promise. Taking
one chunk back is by hand: find its commits in the archive line,
revert in the right order, reopen the chunk and its acceptance
IDs, and keep the plan's arithmetic true.

`playbooks/recovery.md` covers red deploys and corrupted state.
It is written for an incident, not for "I do not like that one".

## Design

- `/undo <NN.k>` and an Undo button on a closed chunk. It reads
  the range from the archive, reverts it as one new commit in a
  worktree, runs the gate, and lands per owner mode.
- The chunk returns to its spec with its acceptance IDs and one
  line saying why it came back. If the spec file was deleted,
  its last text is restored from git. The archive gains a line;
  none is edited.
- Before anything is written it shows what will change, and
  which later chunks touched the same lines.
- A conflict stops with the names of those chunks. The choice is
  then to undo them too, or to plot the change forward.
- The reason is given to the next builder of that chunk.
- **Smallest slice worth shipping:** undo for the newest chunk
  on main, when nothing later touches its files.
- **What it will not do.** Never rewrites history and never
  force-pushes. Does not reverse a database migration or a
  deploy; it says when a range holds one.

## Acceptance

- **A1** Undoing the newest chunk leaves main's tree as it was
  before it, plan files aside, with a green gate.
- **A2** The chunk is pickable again, and `plan-check` passes on
  the result.
- **A3** A chunk whose lines a later one changed is refused,
  naming that chunk.
- **A4** The reason typed appears in the chunk and in the next
  builder's brief.
- **A5** A range that holds a migration is refused with a
  pointer to the playbook.

## Open questions

- Whether undoing a contributor's chunk should open a pull
  request even in owner mode.

## Chunks
Measure: 5 open · 0 closed · next A6

- [ ] **97.1** `/undo <NN.k> <reason>` reverts a chunk's
  archive range as one new commit, gated and landed · M ·
  closes A1, A2, A4 · needs —
  - Reads the chunk's range from its `ARCHIVE.md` line,
    reverts it as one new commit in a worktree (never rewrites
    history, never force-pushes), runs the gate, and lands
    per owner mode.
  - The chunk's line and A-IDs return to its spec (restoring
    the spec file from git first if a `spec complete` archive
    line deleted it), with one line carrying the typed reason;
    that reason rides into the next builder's brief once the
    chunk is picked again.
- [ ] **97.2** A later chunk that touched the same lines
  refuses the undo, naming it · S · closes A3 · needs 97.1
- [ ] **97.3** A range holding a migration refuses the undo,
  pointing to the recovery playbook · S · closes A5 · needs
  97.1
- [ ] **97.4** An Undo button on a closed chunk's archive-range
  view (the Changes screen, 96.4) previews the revert — and
  runs the same conflict and migration guards — before
  anything is written · M · partial A1, A2, A3, A5 · needs
  97.1, 97.2, 97.3
