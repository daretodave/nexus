# 96 — Read what an agent changed, where it changed it

> See a session's real changes in the cockpit, sorted by the
> promise each one keeps, and send a comment back to the line.

## Why

A tool row shows a diffstat, such as +42 -7, and stops there. To
see the lines, the owner leaves for an editor or GitHub. In
owner mode there is no pull request to read either: a chunk
lands straight on main.

`concepts/loop-honesty.md` lists the build step as trust: the
lead and the builder are the same model, and nobody outside
reads the diff.

## Design

- A Changes view in the cockpit: every file changed in the
  session's worktree against its base, committed or not, with
  the syntax colours the transcript already uses.
- Files group by acceptance ID when the builder has said which
  file meets which, and by folder until then.
- A comment on a line goes to the session as an owner line with
  the file, the line and the quoted code, and shows sent, seen
  and applied like a tug.
- Tests, generated files and lockfiles fold. The first thing
  shown is the code that matters.
- A shipped chunk opens the same view from its archive line.
- **Smallest slice worth shipping:** a read-only view of a
  hosted session's diff.
- **What it will not do.** Not an editor: no edits, no staging,
  no merge. No approval gate on owner-mode landings; spec 101
  covers checking.

## Acceptance

- **A1** A hosted session with three changed files shows all
  three, with added and removed lines.
- **A2** An uncommitted change appears within one poll of being
  written.
- **A3** A comment on a line reaches the session with its file,
  line and code, and its state is shown.
- **A4** A closed chunk's range opens from the Plan and shows
  the same files git does.
- **A5** A vault value in a changed file is masked.

## Open questions

- How large a diff may be before the view opens on a summary.

## Chunks
Measure: 5 open · 0 closed · next A6

- [ ] **96.1** A read-only Changes view shows a hosted
  session's committed and uncommitted diff · L · closes A1,
  A2 · needs —
  - Files group by acceptance ID when the builder has said
    which file meets which, else by folder; tests, generated
    files and lockfiles fold first.
  - Syntax colours reuse the transcript's existing
    highlighting.
- [ ] **96.2** A vault value in a changed file's diff is
  masked · S · closes A5 · needs 96.1
- [ ] **96.3** A line comment reaches the session as an owner
  line and shows sent, seen, applied · M · closes A3 · needs
  96.1
- [ ] **96.4** A closed chunk's archive line opens its range
  in the same view · S · closes A4 · needs 96.1
