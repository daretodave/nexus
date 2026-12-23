# 102 — Every finished chunk carries its proof

> Click a finished promise and run the very test that proves it.

## Why

A builder reports each acceptance ID with the file and test that
meets it (`skills/next/build.md` §2.5). That line is read once,
by the lead, and thrown away. The archive keeps ten words and a
commit range.

This absorbs the 5.5 candidate of 2026-11 that found the claimed
file and test is never written anywhere the gate can check.

## Design

- The pending close gains a `proof:` list: one entry per
  acceptance ID with the file, the test's name, and the command
  that runs it alone.
- The gate refuses a close whose ID has no entry, or whose file
  or test name does not exist. An ID that no test can prove says
  `by eye` and who looked.
- Proof moves to one small file per spec, so it outlives the
  spec file.
- The Plan board shows each ID of a closed chunk with its test
  and a Run button that streams the result.
- The nightly run replays every proof. One that has gone red
  names the chunk that made the promise.
- **Smallest slice worth shipping:** the `proof:` field and its
  gate check.
- **What it will not do.** Does not judge whether a test is a
  good one; that is spec 101. Does not backfill chunks closed
  before it.

## Acceptance

- **A1** A close with an ID missing from `proof:` fails the
  gate, naming the ID.
- **A2** A `proof:` entry that points at a test name that does
  not exist fails the gate.
- **A3** Run on a closed ID runs that one test and shows pass or
  fail.
- **A4** A proof that goes red overnight files one row naming
  its chunk and ID.
- **A5** A `by eye` entry is counted and shown apart from the
  tested ones.

## Open questions

- How to name one test the same way across runners; `node
  --test` first, the rest through one line in `bearings.md`.

## Chunks
Measure: 5 open · 0 closed · next A6

Not chunked yet.
