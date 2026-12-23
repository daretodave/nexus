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

- **73.1** · needs the owner at a terminal: `/doctor prompt-audit` is typed by a person, no cloud tick can run it · since: 2026-12-23 · until: the owner runs it on this repo · max_age: 14d
- 113 · auto-promoted, veto until 2026-12-25 (#216) · max_age: 2d · fallback: release
- 114 · auto-promoted, veto until 2026-12-25 (#217) · max_age: 2d · fallback: release
- 115 · auto-promoted, veto until 2026-12-25 (#218) · max_age: 2d · fallback: release
- 116 · auto-promoted, veto until 2026-12-25 (#219) · max_age: 2d · fallback: release

## Specs

| # | Initiative | Spec | Status | Progress |
|---|---|---|---|---|
| 73 | Prompt audit joins the kit's prompt-maintenance story | [73-prompt-audit-story.md](73-prompt-audit-story.md) | planned | 0 of 2 chunks |
| 91 | When the loop stops, it says why and what to do | [91-alarm-names-the-cause.md](91-alarm-names-the-cause.md) | planned · priority 1 | 1 of 3 chunks |
| 92 | The UI walk sees what a person sees | [92-walk-sees-what-people-see.md](92-walk-sees-what-people-see.md) | planned · priority 1 | Not chunked yet. |
| 93 | Pause all really pauses, and resumes | [93-pause-all-works.md](93-pause-all-works.md) | planned · priority 2 | Not chunked yet. |
| 94 | A waiting question reaches you | [94-questions-reach-you.md](94-questions-reach-you.md) | planned · priority 2 | Not chunked yet. |
| 95 | While you were away | [95-while-you-were-away.md](95-while-you-were-away.md) | planned · priority 3 | Not chunked yet. |
| 96 | Read what an agent changed, where it changed it | [96-read-the-diff.md](96-read-the-diff.md) | planned | Not chunked yet. |
| 97 | Undo a chunk | [97-undo-a-chunk.md](97-undo-a-chunk.md) | planned | Not chunked yet. |
| 98 | Answer the loop from your phone | [98-answer-by-phone.md](98-answer-by-phone.md) | planned | Not chunked yet. |
| 101 | A second reader signs every chunk | [101-second-reader.md](101-second-reader.md) | planned | Not chunked yet. |
| 102 | Every finished chunk carries its proof | [102-proof-of-done.md](102-proof-of-done.md) | planned | Not chunked yet. |
| 105 | Your computer takes over when the cloud stops | [105-local-takes-over.md](105-local-takes-over.md) | planned | Not chunked yet. |
| 103 | Before and after, on every change you can see | [103-before-and-after.md](103-before-and-after.md) | planned | Not chunked yet. |
| 109 | See tonight before it happens | [109-tonight-forecast.md](109-tonight-forecast.md) | planned | Not chunked yet. |
| 100 | Every repo in one window | [100-any-repo-one-window.md](100-any-repo-one-window.md) | planned | Not chunked yet. |
| 104 | Shape a spec into chunks on the board | [104-chunk-in-the-page.md](104-chunk-in-the-page.md) | planned | Not chunked yet. |
| 107 | Talk your idea into a spec | [107-spec-from-a-talk.md](107-spec-from-a-talk.md) | planned | Not chunked yet. |
| 106 | Your first chunk in ten minutes | [106-first-chunk-tonight.md](106-first-chunk-tonight.md) | planned | Not chunked yet. |
| 108 | Jump anywhere, do anything, from the keyboard | [108-jump-anywhere.md](108-jump-anywhere.md) | planned | Not chunked yet. |
| 110 | Bring another agent | [110-any-agent-builds.md](110-any-agent-builds.md) | planned | Not chunked yet. |
| 111 | Share a build as a film | [111-share-a-build.md](111-share-a-build.md) | planned | Not chunked yet. |
| 113 | Owner mode's no-merge-gate tradeoff is stated, not implicit | [113-owner-mode-gate-rationale.md](113-owner-mode-gate-rationale.md) | planned | Not chunked yet. |
| 114 | A lane's loop shape is named, not implicit | [114-name-the-loop-shape.md](114-name-the-loop-shape.md) | planned | Not chunked yet. |
| 115 | A new verify leg is designed to block real risk, not add noise | [115-new-leg-blocks-risk-not-noise.md](115-new-leg-blocks-risk-not-noise.md) | planned | Not chunked yet. |
| 116 | Automated review names its blind spots, not just its effort level | [116-review-names-its-blind-spots.md](116-review-names-its-blind-spots.md) | planned | Not chunked yet. |

Spec numbers continue from the v1 phase numbers (phases 1–33
are archived; 20 and 32 were the two left blocked when the
plan moved to chunks on 2026-10-20). The next new spec is 117;
99 is the footgun ladder's and is never handed out.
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
