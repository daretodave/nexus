# nexus roadmap (nexus on nexus)

> What is still to build for the kit, one spec per initiative,
> each ending in chunks sized to one session. `/march` and
> `/ship-a-chunk` pick from here; a finished chunk leaves as
> one line in [`ARCHIVE.md`](ARCHIVE.md). The plan only
> shrinks. The shape is the one the kit teaches:
> [`concepts/plan-shape.md`](../concepts/plan-shape.md).

---

Style guardrails for every chunk: match the voice exemplars
in [`bearings.md`](bearings.md); every new doc discoverable
(linked + in the README tree) in the same commit; every new
invariant teaches the gate in the same commit; hard-wrap
~62–64 cols.

## Lanes

**Asap** (built before the table, in this order, once their
needs are done):

- (none)

**Held** (waits on the owner's word; never picked until the
line goes; each line is a lock that times out, so it carries
`since:`, `until:` and `max_age:`):

- 81 · auto-promoted, veto until 2026-12-10 (#176) · max_age: 2d · fallback: release
- 82 · auto-promoted, veto until 2026-12-10 (#177) · max_age: 2d · fallback: release
- 83 · auto-promoted, veto until 2026-12-10 (#178) · max_age: 2d · fallback: release
- 84 · auto-promoted, veto until 2026-12-11 (#184) · max_age: 2d · fallback: release
- 85 · auto-promoted, veto until 2026-12-11 (#185) · max_age: 2d · fallback: release

## Specs

| # | Initiative | Spec | Status | Progress |
|---|---|---|---|---|
| 73 | Prompt audit joins the kit's prompt-maintenance story | [73-prompt-audit-story.md](73-prompt-audit-story.md) | planned | 0 of 2 chunks |
| 81 | Whether the chunk-build loop needs a checkpoint before the final gate | [81-builder-drift-checkpoint.md](81-builder-drift-checkpoint.md) | planned | not chunked yet |
| 82 | Whether the builder's own brief states a retry cap before it escalates | [82-builder-retry-cap.md](82-builder-retry-cap.md) | planned | not chunked yet |
| 83 | Whether the flatline alarm needs the same lock the realized-cadence alarm already carries | [83-flatline-lock.md](83-flatline-lock.md) | planned | not chunked yet |
| 84 | Whether `claims.mjs claim()` should refuse a chunk whose `needs` aren't done, instead of catching it only at gate time | [84-claim-needs-check.md](84-claim-needs-check.md) | planned | not chunked yet |
| 85 | Whether `/next`'s stated pick is checked against what `order.mjs` would compute, instead of trusted on its own say | [85-pick-order-check.md](85-pick-order-check.md) | planned | not chunked yet |

Spec numbers continue from the v1 phase numbers (phases 1–33
are archived; 20 and 32 were the two left blocked when the
plan moved to chunks on 2026-10-20). The next new spec is 86.
New specs arrive through `/plot`, `/messy`, or `/oversight`
promoting a [`CANDIDATES.md`](CANDIDATES.md)
entry. A row whose Status reads `planned · priority N` is
picked after the Asap lane, `priority 1` first; the other
rows follow in table order.

> **When no chunk is ready,** `/march` transitions to
> `/iterate`: the audit dimensions (drift, completeness, voice,
> friction, freshness, lessons) always have food, and
> `/expand` grows the candidates from evidence.

## Chunks, measure, archive

- A chunk line: `- [ ] **NN.k** <title> · S|M|L · closes A1 ·
  needs —`. S ≈ an hour, M a few hours, L one session at most.
- Closing a chunk, in its shipping commit: line out, its A-IDs
  out, the `Measure:` line fixed, `needs` and lanes cleaned,
  the row's `N left` updated, one line in `ARCHIVE.md`.
- A spec with nothing left: its lasting rules move into
  `bearings.md` or the doc it shipped, the file is deleted,
  and the archive gets `· NN · spec complete: …`.
- The gate's `chunks` leg (`node scripts/verify.mjs`) checks
  all of it against HEAD.

## Carry-overs

- `AUDIT.md`'s Pending section holds iterate-sized findings;
  they wait until no chunk is ready. Read the file for the
  live count.
- `CANDIDATES.md`'s Pending section holds candidates
  awaiting `/oversight` promotion into specs. Read the file
  for the live count.
- Workflow-file pushes: since 2026-11-21 a cloud tick lands
  `.github/workflows/*.yml` changes itself (`agents.md`
  "Operational secrets"); no chunk waits for a local session
  on that account.
