# 93 — Pause all really pauses, and resumes

> One press parks every session on the machine with its work
> kept, and one press brings them all back.

## Why

The largest control on the Fleet screen does not work.
`Fleet.jsx` posts to `POST /api/train`; the server has no such
route, `data/hooks.js` lists it first under `MISSING`, and the
page answers with a "not yet" note. `packages/cli/README.md`
admits it.

The parts exist: the reboot train's skills, the ledgers, the
park a hosted session gets when nexus stops, and
`/api/pickup-all`.

## Design

- `POST /api/train` takes `pause` and `resume`. A session this
  server hosts is parked the way a shutdown parks it. A linked
  terminal session gets the `/reboot-ready` line through the
  steer hook. One that is not linked is named as out of reach,
  with the line to paste.
- The train dock already drawn shows each car: pausing, paused,
  skipped, and why.
- Resume brings back exactly the sessions this train parked,
  never one the owner had closed.
- State lives in the ledgers, so a train survives a restart of
  nexus.
- A session that has not parked in two minutes is shown as still
  running. It is never killed.
- **Smallest slice worth shipping:** pause and resume for hosted
  sessions only, with terminal ones listed as skipped.
- **What it will not do.** Does not touch the cloud loop, which
  has its own pause. Does not stop a session by force.

## Acceptance

- **A1** Pressing Pause all with two hosted sessions parks both,
  with their claims, worktrees and uncommitted work kept.
- **A2** Resume all brings back those two on the same star,
  worktree and conversation.
- **A3** A linked terminal session receives the park line, and
  its car turns paused when its ledger says so.
- **A4** An unlinked terminal session reads skipped, with the
  line to paste.
- **A5** `POST /api/train` is gone from `MISSING`, and the
  README no longer says it is unbuilt.

## Open questions

- Whether a train should time out and offer Resume all by
  itself.

## Chunks
Measure: 5 open · 0 closed · next A6

- [ ] **93.1** `POST /api/train` pauses every hosted
  session, keeping claims and work · M · closes A1, A4 ·
  needs —
  - Parks the way a shutdown parks it (`parkAll`'s
    per-session ledger patch, `server.mjs:802`), not a new
    mechanism.
  - A session not parked within two minutes still reads
    running, never killed (spec Design).
  - An unlinked terminal session reads skipped, with the
    line to paste (A4).
- [ ] **93.2** `POST /api/train` resume brings back exactly
  what this train parked · S · closes A2 · needs 93.1
  - Never a session the owner had closed separately.
- [ ] **93.3** A linked terminal session is steered into
  `/reboot-ready` and its car turns paused · M · closes A3 ·
  needs 93.1
  - Delivery through the existing steer hook
    (`.claude/hooks/steer.mjs`), not a new channel.
- [ ] **93.4** Fleet's train dock reads real `/api/train`
  state; the route leaves `MISSING` · S · closes A5 · needs
  93.1, 93.2, 93.3
  - `data/hooks.js`'s `POST /api/train` row goes;
    `packages/cli/README.md`'s "not built yet" line updates.
