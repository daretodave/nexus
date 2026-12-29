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

- **A2** The owner's "B" is applied at the next tick, with the
  exchange kept in the commit body.
- **A3** The same comment from anyone else changes nothing.
- **A5** A comment that looks like a key is not applied; the
  reply says to revoke it and use the vault.

## Open questions

- Whether an adopter's public repo should be able to keep these
  private, and where they would go.
- Whether `scripts/plan/durable-issues.mjs` gets its own
  `skills/march.md` step, or is wired in together with 98.2's
  reply-reading step — left for 98.2's builder to decide.

## Chunks
Measure: 3 open · 2 closed · next A6

- [ ] **98.2** Read the owner's reply and apply it next tick ·
  M · closes A2, A3 · needs —
  - Lists open mirror issues whose newest comment is not the
    loop's own and comes from the repo's owner, by login and
    author association — the same `gh api
    repos/{owner}/{repo}/issues/<n>` read
    `scripts/plan/support.mjs` already does to check who
    commented.
  - A letter maps to its issue's lettered choice; any other
    words are kept verbatim as the answer. A comment from
    anyone else changes nothing.
  - `/march` and `/oversight` treat a found reply as that
    row's answer, applied the way `/oversight` step 4 already
    applies one, then the tick says what it did in one issue
    comment and closes the issue.
- [ ] **98.3** Refuse a reply that looks like a key · S ·
  closes A5 · needs 98.2
  - Before 98.2 reads a reply as an answer, a long,
    high-entropy, space-free token in it is never applied.
  - The tick's reply says to revoke it and use the vault
    (`scripts/secrets-vault.mjs`), and never quotes the value
    back.
