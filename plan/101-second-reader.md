# 101 — A second reader signs every chunk

> Before a chunk lands, a fresh reader who never saw the build
> checks the promise against the code, and can say no.

## Why

`concepts/loop-honesty.md` is candid: at the build step
self-approval, spec gaming and misreporting all rest on trust.
The one who reads the diff is the session that wrote the brief,
on the same model, holding the builder's own account.

The verify gate proves the tests pass. Nothing proves the tests
test the promise.

## Design

- After the gate, a reader starts with an empty context. It gets
  the acceptance bullets, the diff and the repo, and is not
  given the builder's report.
- For each acceptance ID it answers met, not met or cannot tell,
  with the file and line that shows it. "Met" without a line
  counts as "cannot tell".
- One "not met" sends the chunk back once, with the reason. A
  second leaves it parked for the owner, never landed.
- Where another model is available it reads on that one. The
  model is recorded either way.
- The verdict is kept beside the close, and the Plan shows it on
  the chunk.
- M and L chunks by default; one knob in `plan/bearings.md`
  widens or stops it.
- **Smallest slice worth shipping:** the reader on M chunks,
  advisory, with its verdict in the close.
- **What it will not do.** Not a style review. Not a replacement
  for the gate, which still decides first.

## Acceptance

- **A1** A seeded chunk whose test passes without meeting its
  acceptance bullet is marked not met.
- **A2** The reader's prompt holds the bullets and the diff, and
  not the builder's report.
- **A3** A chunk refused twice is parked with both reasons and
  is not on main.
- **A4** Every M or L close names the reader's model and its
  verdict per ID.
- **A5** `concepts/loop-honesty.md` moves the cells this covers
  from trust to checked, and says what is still trust.

## Open questions

- What it costs per chunk, measured over the first ten, before
  it stops being advisory.

## Chunks
Measure: 5 open · 0 closed · next A6

- [ ] **101.1** A fresh-context reader checks an M/L chunk's
  diff against its acceptance bullets, advisory, its verdict
  and model recorded beside the close · M · closes A2, A4 ·
  needs —
  - The reader's prompt carries the acceptance bullets and the
    diff only — never the builder's report (spec Design,
    bullet 1).
  - Each A-ID gets met, not met or cannot tell, with the file
    and line that shows it; "met" with no line is "cannot
    tell" (Design, bullet 2).
  - Default scope is M and L chunks; a knob in
    `plan/bearings.md` widens it to S or stops the pass
    (Design, bullet 6).
  - Where another model is available the reader runs on it;
    either way the model used is recorded next to the verdict
    (Design, bullet 4).
- [ ] **101.2** A seeded chunk whose test passes without
  meeting its acceptance bullet is marked not met · S · closes
  A1 · needs 101.1
- [ ] **101.3** A chunk the reader marks not met twice is
  parked for the owner, with both reasons, and never lands ·
  M · closes A3 · needs 101.1
- [ ] **101.4** `concepts/loop-honesty.md` names the cells the
  reader now checks and says what is still trust · S · closes
  A5 · needs 101.1
