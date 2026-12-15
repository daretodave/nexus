# 86 — README's first read trades scan-ability and promise-accuracy for density

> A stranger's top-to-bottom read of `README.md` hits five
> independent scan/trust breaks; each gets fixed in one pass
> instead of five separate ticks.

## Why

Five separate `/critique` dry-run passes (48, 50, 51, 52, plus
the original filing) each found a distinct defect in the one
document every stranger reads first, `README.md`, all the same
shape: the document asks for more scanning or trust than its
own format earns.

- `README.md:266-281` — the "Pick a playbook" table packs
  full-caveat prose into table cells, undercutting the table's
  own scan-first purpose.
- `README.md:311-345` — the "What's in this kit" tree crams
  8-15 sub-items into single-line inline comments, reading as
  a manifest rather than an introduction at the point a
  first-time reader is still on the top-to-bottom pass.
- The "Review what landed" (TL;DR step 3) expected-file list
  omits `.gitattributes`/`.gitignore`, though
  `playbooks/new-project.md`'s "Git plumbing" step always
  writes both for a greenfield repo — a stranger reviewing the
  adoption diff sees files the README never promised.
- `README.md:490-503` — Hard rule 6 bundles the rule itself,
  the loop exception, and two named carve-outs into one dense
  run-on sentence.
- Door 2 labels the link to `prompts/adopt.md` as "Full
  authorization," while the TL;DR section two screens later
  labels the identical link "Full instructions" — the same
  link, two different promises of what it is.

## Design

- **Pick a playbook table**: trim each cell to one scannable
  line (what the playbook is for); move any caveat prose below
  the table as a short paragraph, keyed to the row it qualifies
  by playbook name.
- **What's in this kit tree**: shorten each inline comment to
  one short clause (≤ 8 words); move the fuller enumeration
  this kit's own `agents.md` "Repo shape" table already carries
  closer to it, or to the subdirectory's own doc, rather than
  duplicating depth in the README's first-read tree.
- **Review what landed**: add `.gitattributes` and `.gitignore`
  to the TL;DR step 3 expected-file list, matching what
  `playbooks/new-project.md`'s "Git plumbing" step actually
  writes.
- **Hard rule 6**: split the one run-on sentence into the rule,
  then the loop exception, then the two carve-outs, as separate
  sentences or a short sub-list, unchanged in substance.
- **Door 2 vs TL;DR link label**: pick one label for the
  `prompts/adopt.md` link and use it both places. "Full
  instructions" describes the link's content more literally
  (the file is a paste-prompt with instructions, not an
  authorization step); use it at both call sites.

## Acceptance

- **A1** The "Pick a playbook" table's cells are one line each;
  caveat prose moved below the table.
- **A2** The "What's in this kit" tree's inline comments are
  one short clause each.
- **A3** The TL;DR "Review what landed" file list includes
  `.gitattributes` and `.gitignore`.
- **A4** Hard rule 6 is split so the rule, the loop exception,
  and the two carve-outs each read as their own sentence or
  list item.
- **A5** The `prompts/adopt.md` link carries the same label at
  Door 2 and in the TL;DR section.

## Chunks
Measure: 5 open · 0 closed · next A6

- [ ] **86.1** Pick a playbook table's cells trimmed to one
  line; caveat prose moved below the table · M · closes A1 ·
  needs —
- [ ] **86.2** What's in this kit tree's inline comments
  shortened to one clause, duplication folded into the
  subdirectory doc or `agents.md`'s own tree · M · closes A2 ·
  needs —
- [ ] **86.3** TL;DR file list, hard rule 6 split, and the
  `prompts/adopt.md` link label made consistent · S · closes
  A3, A4, A5 · needs —
