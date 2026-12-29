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

- **A5** A comment that looks like a key is not applied; the
  reply says to revoke it and use the vault.

## Open questions

- Whether an adopter's public repo should be able to keep these
  private, and where they would go.
- Settled: wired in together, as one Step 0 paragraph in
  `skills/march.md` (98.2) running both
  `durable-issues.mjs --write` and `durable-replies.mjs
  --write` in sequence.

## Chunks
Measure: 1 open · 4 closed · next A6

- [ ] **98.3** Refuse a reply that looks like a key · S ·
  closes A5 · needs —
  - Before 98.2 reads a reply as an answer, a long,
    high-entropy, space-free token in it is never applied.
  - The tick's reply says to revoke it and use the vault
    (`scripts/secrets-vault.mjs`), and never quotes the value
    back.
