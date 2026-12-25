# 95 — While you were away

> Come back to one screen that tells the night as a story: what
> shipped, what it looks like, what went wrong, and what needs
> you.

## Why

The night shift writes `plan/DIGEST.md`: a headline, a table of
ticks, what shipped, the queues. It is the best account of what
the loop did, and no screen shows it. The GUI knows `digest`
only as a command name.

On 2026-12-23 the facts that mattered (the loop dead for two
days, eight security alerts, 33 CLI commits not released) had to
be gathered from five places by hand.

## Design

- A page that opens by itself on the first visit after eight
  hours away, and from the rail at any time.
- At the top, at most three things that need you, each with its
  button. Then what shipped, in the change feed's plain
  sentences grouped by spec. Then what failed or stalled. Then
  what comes next, from `order.mjs`.
- Built from what is on disk and on GitHub: the archive, the
  feed, the ledgers, the runs. When a digest exists its headline
  leads; when the digest itself is dead the page still works and
  says so.
- "Since" is the owner's own last visit on this machine, and can
  be moved.
- An empty night says nothing shipped, and why.
- **Smallest slice worth shipping:** the page from the archive
  and the runs, for a window the owner picks.
- **What it will not do.** No model call to load it. No score or
  streak; it reports, it does not cheer.

## Acceptance

- **A1** With three chunks closed since the last visit, the page
  lists all three with their commits.
- **A2** With every tick failing in the window, the failure is
  first on the page, with its cause where spec 91 knows it.
- **A3** With no digest for two days the page still loads and
  says when the last one was written.
- **A4** "Needs you" holds the same items as Oversight, never a
  different count.
- **A5** It opens by itself once after eight hours away, and not
  again until the next absence.

## Open questions

- Whether the digest should be written from this page's data, so
  the two cannot disagree.

## Chunks
Measure: 5 open · 0 closed · next A6

- [ ] **95.1** Core page: headline, what shipped since a
  window the owner can move, grouped by spec; empty night
  says why · M · closes A1, A3 · needs —
  - Headline leads from `plan/DIGEST.md` when fresh; dead or
    missing, the page still loads and names the last one's
    date (Design, "Built from what is on disk and on
    GitHub").
  - Shipped list from `ARCHIVE.md` plus the change feed
    (`packages/cli/src/ui/change-feed.js`), grouped by spec,
    in the feed's plain sentences, with each commit.
- [ ] **95.2** Needs-you panel (Oversight's own source, at
  most three) and the "what comes next" line from
  `order.mjs` · S · closes A4 · needs 95.1
  - The comes-next line is Design-only, no Acceptance ID:
    Design's section order puts it last on the page.
- [ ] **95.3** Failed/stalled section: the window's failing
  ticks lead, each cause named from spec 91's cause table
  (`templates/scripts/cloud/cause.mjs`) · M · closes A2 ·
  needs 95.1
- [ ] **95.4** Opens itself once after eight hours away, and
  from the rail at any time; not again until the next
  absence · S · closes A5 · needs 95.1
