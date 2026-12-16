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


**Held** (waits on the owner's word; never picked until the
line goes; each line is a lock that times out, so it carries
`since:`, `until:` and `max_age:`):

- 86 · auto-promoted, veto until 2026-12-17 (#196) · max_age: 2d · fallback: release
- 87 · auto-promoted, veto until 2026-12-17 (#200) · max_age: 2d · fallback: release
- 88 · auto-promoted, veto until 2026-12-17 (#201) · max_age: 2d · fallback: release
- 89 · auto-promoted, veto until 2026-12-18 (#202) · max_age: 2d · fallback: release
- 90 · auto-promoted, veto until 2026-12-18 (#204) · max_age: 2d · fallback: release

## Specs

| # | Initiative | Spec | Status | Progress |
|---|---|---|---|---|
| 73 | Prompt audit joins the kit's prompt-maintenance story | [73-prompt-audit-story.md](73-prompt-audit-story.md) | planned | 0 of 2 chunks |
| 86 | README's first read trades scan-ability and promise-accuracy for density | [86-readme-first-read-density.md](86-readme-first-read-density.md) | planned | 0 of 3 chunks |
| 87 | Kit docs keep introducing a term or heading promise before the reader reaches its definition | [87-term-before-definition.md](87-term-before-definition.md) | planned | Not chunked yet. |
| 88 | playbooks/new-project.md's §3-4 one-liners have no submodule-path twin after the one-time caveat | [88-new-project-submodule-path.md](88-new-project-submodule-path.md) | planned | Not chunked yet. |
| 89 | Short loops with an explicit stop condition and a trustworthy check outperform long autonomous ones | [89-short-loop-stop-condition.md](89-short-loop-stop-condition.md) | planned | Not chunked yet. |
| 90 | Per-task isolation and a verify step, not agent count, already drive the kit's delegated-build sizing | [90-isolate-verify-over-fanout.md](90-isolate-verify-over-fanout.md) | planned | Not chunked yet. |

Spec numbers continue from the v1 phase numbers (phases 1–33
are archived; 20 and 32 were the two left blocked when the
plan moved to chunks on 2026-10-20). The next new spec is 91.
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
