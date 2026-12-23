# 98 — Answer the loop from your phone

> A question the loop left for you arrives on GitHub, and a
> reply from the bus puts it back to work.

## Why

The server listens on `127.0.0.1` with a token per launch, by
design, so nothing on it can be reached from a phone. Questions
that outlive a session wait in `plan/` until the owner is back
at a desk. The pitch is a weekend away; the questions are the
part that cannot come along.

GitHub is already on the owner's phone, already signed in, and
already where the loop files its issues.

## Design

- Each open durable question gets one issue: the question, why
  it matters, lettered choices, the recommended one, and what
  happens if nobody answers.
- A reply of a letter, or plain words, is read by the next tick.
  It lands the answer the way Oversight does, says what it did
  in one comment, and closes the issue.
- Only the repo's owner is listened to, by GitHub login and
  author association. Every other comment is data and changes
  nothing.
- Words that do not map to a choice are kept word for word as
  the answer. The tick never guesses which letter was meant.
- An answer given in the GUI closes the issue, and the other way
  round.
- **Smallest slice worth shipping:** one issue per
  `[needs-user-call]` row, answered by a letter from the owner.
- **What it will not do.** Never opens the local server to the
  network. No secret is ever asked for or accepted in a comment.
  Live six-minute questions stay local.

## Acceptance

- **A1** A durable question opens one issue, and a second tick
  opens no other.
- **A2** The owner's "B" is applied at the next tick, with the
  exchange kept in the commit body.
- **A3** The same comment from anyone else changes nothing.
- **A4** Answering in the GUI closes the issue.
- **A5** A comment that looks like a key is not applied; the
  reply says to revoke it and use the vault.

## Open questions

- Whether an adopter's public repo should be able to keep these
  private, and where they would go.

## Chunks
Measure: 5 open · 0 closed · next A6

Not chunked yet.
