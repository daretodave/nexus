# 111 — Share a build as a film

> Turn a finished chunk into a ten-second film of how it was
> made, ready to post.

## Why

The best thing in the README is a film of the GUI at work. It
comes from `npm run record`, which plays a demo scenario. Nobody
can make one of their own project, so the moment worth showing,
"it built this while I slept", has no picture.

The recorder, the scenario player and the ledgers that hold the
real beats all exist. The change needed is to feed the player
from a real session.

## Design

- A Share button on a closed chunk builds a scenario from its
  ledger, commits and before-and-after pictures, and plays it at
  speed on the stage: claim, agents out, gate, land.
- You see the film first and pick what is in it. Titles, paths
  and code are off until turned on; the project's name is a
  choice.
- Everything passes the vault's mask and the secrets scan before
  a frame is drawn.
- Out come a GIF, a still, and one line of alt text. They are
  saved to a folder; nexus uploads nothing.
- A small "built with nexus" mark can be left off.
- **Smallest slice worth shipping:** the film from a hosted
  session's ledger, with names and code left out.
- **What it will not do.** No upload, no gallery, no tracking.
  Never invents a beat: what the ledger lacks is not shown.

## Acceptance

- **A1** A closed chunk from a hosted session yields a GIF
  within the recorder's own budget.
- **A2** With the defaults, no file path, code or question text
  is in any frame.
- **A3** A vault value planted in a chunk's title appears in no
  output.
- **A4** The film's order and counts match the ledger's.
- **A5** With no Chrome installed the button says what it needs.

## Open questions

- Whether a whole night, not one chunk, is the film people would
  rather share.

## Chunks
Measure: 5 open · 0 closed · next A6

Not chunked yet.
