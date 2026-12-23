# 107 — Talk your idea into a spec

> Say what you want to make, answer a few sharp questions, and
> watch the spec write itself beside the conversation.

## Why

No spec is the first wall. `prompts/pitch.md` and
`playbooks/pre-spec.md` run the interview, but only as a paste
into a terminal. The server already serves the pitch prompt at
`GET /api/prompts`; no screen runs it. Onboarding goes from
Detect to Plot and expects the thinking to be done.

The parts of a good interview exist in the GUI: grill mode,
answer cards, images, saved drafts.

The Make screen writes a short `spec.md` from one sentence and
lists what it assumed, with no questions asked. What is left
here is the interview, for an idea that deserves one, and the
step from that file to starter specs and adoption.

## Design

- Onboarding offers a door for a repo with no spec: an idea in
  your own words, a picture if you have one.
- The pre-spec interview runs in grill mode, one question at a
  time. The spec grows in the side panel, and the words each
  answer changed light up.
- Every decision shows whether you said it or it was assumed. An
  assumption is one press to change.
- A line at the top always says what is still too vague to
  build.
- The end is a `spec.md`, two starter specs, and the first chunk
  waiting. It then goes on to adoption.
- **Smallest slice worth shipping:** the interview in grill
  mode, writing `spec.md` at the end.
- **What it will not do.** Never invents product direction; the
  pitch prompt's rule stands. Not a chat to brainstorm in: it
  ends.

## Acceptance

- **A1** From one paragraph to a committed `spec.md` with no
  terminal.
- **A2** Every assumed decision is marked as assumed in the file
  until the owner confirms it.
- **A3** Closing the tab halfway and coming back continues at
  the same question.
- **A4** The result passes the check adoption makes for a usable
  spec.
- **A5** "I do not know" is accepted as an answer and lands
  under Open questions.

## Open questions

- Whether an existing app with no spec gets the same interview,
  seeded from its code.

## Chunks
Measure: 5 open · 0 closed · next A6

Not chunked yet.
