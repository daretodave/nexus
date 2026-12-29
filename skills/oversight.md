# Skill: oversight (nexus)

> **User-in-the-loop. The general-purpose skill that asks**
> (`lessons-pr` carries the one narrow planning-step
> carve-out). Audit the kit's state, brief the user in ~20
> lines, ask 1–4 computed questions, apply the answers to the
> plan files, commit. The emergency brake and the calibration
> touch.

## 1. Purpose

The loop decides everything else; this is where the human
steers. Promote candidates, unblock chunks, set bias, prune
queues, answer `[needs-user-call]` rows.

## 2. Invocation

```
/oversight                   # full audit + questionnaire
/oversight reset             # clear/set the > Bias: line
/oversight audit             # READ-ONLY briefing: ask nothing,
                             # change nothing, commit nothing
```

`audit` is the cloud-safe instrument panel — every cloud tick
ends by printing it into the Actions log. All other modes
require a present user; under `/loop` they are a
misconfiguration (§6).

## 3. What it reads (parallel where independent)

0. `node scripts/pulse.mjs` — the fast aggregate: chunks
   left/held, AUDIT pending, CRITIQUE pending + last
   pass age, candidates pending + oldest-pending age. Items
   3–6 below still get read in full — the briefing needs row
   *content* (blocked reasons, durable rows, bias) that an
   aggregate count can't carry.
1. `git log --oneline -20` — velocity + verb mix.
2. `git status --short` — uncommitted anything.
3. `plan/README.md` — the Held lane (with reasons) and the
   spec table (`N left`).
4. `plan/AUDIT.md` — pending count, durable rows, bias.
5. `plan/CRITIQUE.md` — pending count + last pass age.
6. `plan/CANDIDATES.md` — pending candidates.
7. Open `triage:needs-user` issues.
8. Secret requests: `[needs-user-call] secret request <id>`
   rows (`plan/pending/secrets-<id>.md`, then `plan/notes.md`)
   and `node scripts/secrets.mjs status`. The owner sets each
   with `node scripts/secrets.mjs set <NAME>` in their own
   terminal, never pasted here; then delete the row. The
   names-only presence check against the custody table is
   `customization/external-services.md`'s "/oversight
   checks the custody row".

9. `node scripts/plan/promote.mjs sweep` — auto-promotions
   still in their veto window (dry: it writes nothing).
10. `node scripts/plan/locks.mjs list` and the open
   `loop:lock` issues — every lock with its age; one past its
   time with no fallback has its one `Lock past max_age` ask.
11. `node scripts/plan/durable-issues.mjs` and `node
   scripts/plan/durable-replies.mjs` — open durable-question
   mirrors (spec 98) and any owner reply on one, waiting to
   apply (dry: neither writes here).

## 4. The briefing (~20 lines)

Locks past their time first, as `<slug> · <why> (#N)`, then
the auto-promoted: each spec in its veto window, as `NN
<title> · veto until <date> (#N)`, so the owner sees what
waits on them and what the loop is about to build before
anything else · Shipping (chunks archived since last oversight, verbs mix) · Queues
(AUDIT n / CRITIQUE n / candidates n / needs-user n) · Blocked
rows with reasons · Flags (anything unusual: fix-streaks,
stale critique, gate additions). Plain text, no questions yet.

## 5. The procedure

1. Sync (`git pull --ff-only`) → read §3 → print §4.
2. `audit` mode stops here.
3. Build 1–4 questions **computed from the flags** (multiple
   choice, recommended option first, last question free-form).
   Ask via the client's question mechanism.
4. Apply answers: promote candidate (move to Promoted, write
   `plan/<NN>-<slug>.md` with the next free number, A-IDs and
   `Not chunked yet.`, add its roadmap row) · unhold (remove
   the Held line, spec amended per the answer) · hold
   (`- **<NN.k>** · held: <reason> · since: <today> · until:
   <date or condition> · max_age: 14d`) · answer a lock's ask
   (remove the lock, set a new `since:`, or add a `fallback:`;
   the next lock sweep closes the ask) · drop (chunk
   and its A-IDs out, Measure fixed, archive line `dropped:
   <reason>`) · release an auto-promotion early (remove its
   Held line; once landed, close its veto issue with "released
   early by the owner") · veto one (close its issue; the next
   tick's sweep deletes the spec, or run `node
   scripts/plan/promote.mjs sweep --write` now) · bias
   (`> Bias: <dim>` in AUDIT) · prune
   (delete named rows) · answer `[needs-user-call]` rows
   inline, including one already answered by the owner's
   GitHub reply on its mirror issue (`node
   scripts/plan/durable-issues.mjs --write` then `node
   scripts/plan/durable-replies.mjs --write` — same two
   commands `/march` Step 0 runs every tick; a bare letter
   lands that issue's own lettered choice, anything else lands
   word for word (A2), a non-owner comment changes nothing
   (A3); each lands the row, comments on the mirror and closes
   it, with or without a question asked this session).
5. `node scripts/verify.mjs` → single commit
   `oversight: <summary>` with the literal Q&A in the body →
   push.

## 6. Hard rules

1. The skill that asks anything, any time (any other skill asks
   only before its first write: `agents.md` rule 8). And
   `audit` mode doesn't.
2. Never edits kit docs/templates — plan files only.
3. The Q&A transcript goes in the commit body verbatim —
   that's the audit trail.
4. No empty commits (nothing applied → no commit).

## 7. Failure modes

1. **Invoked under `/loop` in an interactive mode** —
   misconfiguration; print the briefing, ask nothing, exit.
2. **User abandons the questionnaire** — apply nothing, exit
   cleanly.
3. **`git pull` divergence** — stop.

## 8. Quick reference

```bash
node scripts/pulse.mjs               # the fast aggregate
plan/README.md + plan/<NN>-*.md      # promote (new spec), unhold, split, drop targets
plan/AUDIT.md                        # bias line + durable rows
plan/CANDIDATES.md             # promotion source
gh issue list --label triage:needs-user
node scripts/plan/durable-issues.mjs --write   # mirror open durable questions as issues
node scripts/plan/durable-replies.mjs --write  # apply the owner's reply to one, close it
git commit -m "oversight: <summary>"   # then land per owner mode (next/land.md §6)
```
