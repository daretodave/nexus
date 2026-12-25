# 94 — A waiting question reaches you

> When an agent stops to ask, your computer tells you before it
> goes ahead without you.

## Why

A live question waits six minutes, then the session takes its
default (`packages/cli/README.md`, Cockpit). Nothing outside the
page says so: the front end uses no browser notification and
never changes the tab's title. Someone in another window learns
of the question after it was answered for them.

## Design

- A desktop notification when a session starts waiting: its
  star, the question, and the default it will take. A second one
  a minute before the default is taken.
- Up to two answers sit on the notification where the browser
  allows it; a click opens the question itself.
- The tab's title and icon carry the count of open questions, so
  a pinned tab is a signal with no permission at all.
- Permission is asked once, at the first real question, never
  during setup.
- Settings holds three choices: every question, only those with
  no safe default, none. A linked terminal's parked questions
  count the same.
- With several tabs open, one notifies.
- **Smallest slice worth shipping:** the count in the tab's
  title and icon, then one notification per question.
- **What it will not do.** No push service and no account:
  nothing leaves the machine. No sounds by default.

## Acceptance

- **A2** Answering anywhere clears the notification and the
  count in every open tab.

## Open questions

- Whether six minutes should stretch while the owner is known to
  be away.

## Chunks
Measure: 1 open · 4 closed · next A6

- [ ] **94.4** Answering a question, from any tab, closes its
  outstanding notification and clears the title/icon count
  everywhere · S · closes A2 · needs —
