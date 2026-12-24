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

- **A1** A question asked while the tab is hidden shows a
  notification that names the star and the default.
- **A2** Answering anywhere clears the notification and the
  count in every open tab.
- **A3** With permission refused, the title and icon still
  count, and the page never asks again.
- **A4** Two open tabs give one notification.
- **A5** A secret's value never appears in a notification,
  through the same mask the server uses.

## Open questions

- Whether six minutes should stretch while the owner is known to
  be away.

## Chunks
Measure: 5 open · 0 closed · next A6

- [ ] **94.1** Tab title and favicon badge carry the live
  count of open questions, clearing in every open tab the
  moment any one is answered · S · closes A3 · partial A2 ·
  needs —
  - Follows `Make.jsx`'s existing `document.title` swap
    (`src/screens/Make.jsx`); this generalizes it to every
    open question across sessions, not just `/make`'s own.
  - Notification permission is requested once, at the first
    real question, never during onboarding; the choice
    (granted or refused) is remembered so the page never asks
    twice.
- [ ] **94.2** Settings gains the three-way notification
  choice (every question, only those with no safe default,
  none) · S · partial A1 · needs 94.1
  - "No safe default" reads the same recommended-option data
    the six-minute countdown already computes
    (`server/session.mjs`'s `askDefaults`), not a new rule.
- [ ] **94.3** A desktop notification fires for a question
  that matches the Settings choice while its tab is hidden —
  the star, the question and the default — a second one a
  minute before the deadline already on the ask view
  (`deadline`, `server/session.mjs`), and only one notification
  across several open tabs for the same question · L · closes
  A1, A4, A5 · needs 94.2
  - The notification's text comes from what the hub already
    sent the tab (masked server-side, `server/secrets.mjs`'s
    mask); it never reads an un-masked field to build the
    body.
  - Up to two answers sit on the notification where the
    browser's Notification actions are supported; a click
    opens the question.
- [ ] **94.4** Answering a question, from any tab, closes its
  outstanding notification and clears the title/icon count
  everywhere · S · closes A2 · needs 94.1, 94.3
