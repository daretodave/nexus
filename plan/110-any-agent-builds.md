# 110 — Bring another agent

> Point a session at a different coding agent, and it claims,
> builds, gates and lands by the same rules.

## Why

The README's second door is "Any other agent", and names Cursor
and Codex. Behind that door there is a prompt and no more:
claims, the steer hook, the ledger and the cockpit all assume
Claude Code. `packages/cli/server/provider.mjs` is by its own
words the only module that starts a session, which makes it the
one place to change.

A loop that depends on one sign-in stops when that sign-in does,
as it did on 2026-12-21.

## Design

- Write down what a session must provide as a contract with a
  test suite: start, send, stream, ask, permit, stop, resume.
- A second provider that drives an agent's command line in its
  worktree. What it cannot do is declared, and the cockpit hides
  that control and does not fake it.
- Guard rules move to where every agent meets them: the git
  hooks and the gate. The Claude Code hook stays as the earlier
  warning.
- The tile and the archive line say which agent built it.
- The first one is chosen by which command line passes the
  contract with the fewest gaps, tried and written up in the
  spec.
- **Smallest slice worth shipping:** the contract and its suite,
  passed by today's provider.
- **What it will not do.** No key handling: the agent uses its
  own sign-in. No blending of two agents inside one chunk.

## Acceptance

- **A1** Today's provider passes the contract suite unchanged.
- **A2** A second agent takes an S chunk from claim to landed,
  through the same gate.
- **A3** A control the agent cannot support is absent, with one
  line that says why.
- **A4** Its commits meet the repo's message rules, held by the
  git hook.
- **A5** A push outside owner mode is refused for it as it is
  for Claude Code.

## Open questions

- Which agent is second. The owner may have a preference;
  otherwise the trial decides.

## Chunks
Measure: 5 open · 0 closed · next A6

Not chunked yet.
