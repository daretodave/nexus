# 105 — Your computer takes over when the cloud stops

> If the cloud loop cannot run, the nexus open on your desk
> offers to carry on, and hands back when the cloud returns.

## Why

The cloud loop produced nothing from 2026-12-21, on a sign-in
the cloud no longer had. Chunks were ready the whole time, on a
machine where Claude Code still worked.

Both halves speak the same language already: claims, ledgers,
one `order.mjs`. Nothing connects "the cloud is down" to "this
machine could do it".

## Design

- Fleet watches the loop's runs. After two failed ticks in a
  row, or none for twice the expected gap, it shows one card:
  what is wrong, how many chunks are ready, Run here.
- Run here starts an infinite session on the loop's own rules
  and quota ceiling, in its own worktree, claiming as it goes.
- A lease on the claims branch says who is driving. A cloud tick
  that starts while a local session holds it stands down and
  says so in its log.
- When the cloud has a good run again, the local session
  finishes its chunk and offers to hand back.
- It can be set to take over without asking, off by default.
- **Smallest slice worth shipping:** the card, and Run here
  started by hand.
- **What it will not do.** Never starts by itself unless the
  owner has said so. Never moves a credential between the
  machine and GitHub.

## Acceptance

- **A1** Two failed ticks in a row show the card, with the cause
  where spec 91 knows it.
- **A2** Run here builds the first ready chunk, and a cloud tick
  meanwhile does not claim any.
- **A3** A machine that sleeps mid-chunk loses the lease after
  its time, and the claim frees as it does today.
- **A4** After a good cloud run the local session ends at a
  chunk's end, never in the middle.
- **A5** With takeover off, nothing starts without a press.

## Open questions

- Whether both should run at once on different specs when quota
  allows.

## Chunks
Measure: 5 open · 0 closed · next A6

Not chunked yet.
