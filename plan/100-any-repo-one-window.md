# 100 — Every repo in one window

> One nexus shows the sessions, questions and loops of every
> project you run, and a press takes you into any of them.

## Why

One server runs per repo (`packages/cli/README.md`). Someone
with three adopted projects has three ports, three tabs and
three Oversight counts, and must look in each to learn that one
is waiting.

The kit already teaches many repos under one roof
(`playbooks/workspace.md`, `playbooks/polyrepo.md`). The GUI
does not know about it.

## Design

- A small registry in the user's own config folder lists the
  repos nexus has been opened in. Each repo keeps its own
  server, its own token and its own rules.
- Fleet gains a repo switcher, and an All view: tiles by repo,
  one merged Oversight, one line per cloud loop.
- The window you have open asks the other servers over loopback,
  with each token read from that repo's owner-only
  `.nexus/server.json`. No token is copied anywhere new.
- A repo whose server is not running shows what its files say,
  marked as not live, with Start.
- An answer goes to the server that owns the question.
- **Smallest slice worth shipping:** the switcher, with each
  repo's open-question count beside its name.
- **What it will not do.** No shared database and no daemon. No
  repo can read another's vault, not even its names.

## Acceptance

- **A1** With two repos running, one window lists both, with
  their live sessions.
- **A2** A question from the second repo can be answered from
  the first repo's window, and lands in the second.
- **A3** A stopped repo is listed as not live and starts from
  the window.
- **A4** Removing a repo from the list deletes nothing in it.
- **A5** No token appears in the registry, a URL or a log.

## Open questions

- Whether a workspace root should register its members by
  itself.

## Chunks
Measure: 5 open · 0 closed · next A6

Not chunked yet.
