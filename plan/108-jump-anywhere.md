# 108 — Jump anywhere, do anything, from the keyboard

> One key opens a box that finds any session, chunk, question,
> file or command, and acts on it.

## Why

The GUI has nine places in its rail and actions spread over all
of them: claiming is on a row of the Plan, linking on a tile, a
dry-run tidy under Git. Keyboard handling exists on single
screens (Grill, Heads-down), each with its own keys, and nothing
works from everywhere.

## Design

- Ctrl+K, or Cmd+K, opens it from any screen. With nothing typed
  it shows what is most likely next here: the oldest waiting
  question, the current session, the next ready chunk.
- It finds sessions by star, chunks and specs by number or
  words, questions, archive lines, settings and screens.
- Every result has its actions one key away: open, claim, answer
  with the default, pause, copy the command.
- Actions are the same functions the buttons call, registered
  once by each screen, so a new button is in the box from the
  day it ships.
- `?` lists every key on the current screen, from the same
  registry.
- **Smallest slice worth shipping:** finding and opening
  sessions, chunks and screens.
- **What it will not do.** No model call: matching is local and
  instant. Anything a button asks to confirm asks here too.

## Acceptance

- **A1** From any screen, typing a chunk's number and Enter
  opens it.
- **A2** "Answer with the default" on a waiting question does
  what the button does.
- **A3** Results appear within 50 ms on a plan of 500 chunks.
- **A4** It works by keyboard alone and announces results to a
  screen reader.
- **A5** A test fails when a screen adds a key that another
  already uses.

## Open questions

- Whether plain words that match nothing should offer to be sent
  to the current session.

## Chunks
Measure: 5 open · 0 closed · next A6

Not chunked yet.
