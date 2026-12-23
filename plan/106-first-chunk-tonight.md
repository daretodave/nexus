# 106 — Your first chunk in ten minutes

> One command takes a stranger from nothing to a real change
> shipped by an agent, before they are asked to believe
> anything.

## Why

The README asks for a definite spec and 2 to 3 hours of setup
before the first `/next`. The GUI's demo plays a script: it
shows the loop, and nothing the visitor did.

So the first real proof that the loop works comes after the
largest investment.

`npx @usenexus/cli make "<idea>"` now covers the first ten
minutes with the visitor's own idea instead of a sample: a box,
one press, a live page, versions, a link to share. What is left
here is the part it does not show: a plan, a gate and a chunk
landing.

## Design

- `npx @usenexus/cli try` makes a small complete project in a
  new folder: a working web page, a test, a gate that runs in
  seconds, a spec with three chunks, already adopted, with no
  remote.
- The cockpit opens on the first chunk with one question to
  answer. Its default is fine.
- The agent builds it for real on the visitor's own Claude Code
  login. The page reloads in a frame beside the stage when the
  chunk lands.
- Then two ways on: change a line of the spec and run the next
  chunk, or bring this to your own repo, which goes to
  onboarding.
- It says up front that it spends a little of their plan, and
  shows how much each chunk took.
- **Smallest slice worth shipping:** the starter project and the
  first chunk, with the page opened in a normal tab.
- **What it will not do.** Not a template gallery: one project.
  Creates nothing on GitHub.

## Acceptance

- **A1** On a machine with Claude Code signed in, the command
  reaches a landed chunk with no edit to any file by hand.
- **A2** The project's gate finishes in under 20 seconds on
  Windows, macOS and Linux.
- **A3** Without Claude Code signed in, it stops at once and
  says what to do.
- **A4** Changing the spec's words changes what the next chunk
  builds.
- **A5** Deleting the folder removes everything it made.

## Open questions

- Which project: it has to change visibly in one small chunk and
  be worth showing someone.

## Chunks
Measure: 5 open · 0 closed · next A6

Not chunked yet.
