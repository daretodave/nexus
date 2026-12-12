# Playbook: existing project (brownfield retrofit)

> Adopt the autonomous-loop methodology in a repo that already
> has code, tests, conventions, history. Estimated time: **3–5
> hours** of setup. Harder than greenfield because you're
> overlaying without disrupting.
>
> The principle: **the methodology is non-destructive**. Skills,
> plan, agents, and gates layer on top. The existing code stays
> untouched until the loop is asked to modify it.

---

## Prerequisites

- An existing repo, in any state. Has code. Has commits. Has
  some kind of build / test setup.
- A working dev environment — you can run the existing code
  locally.
- A `spec.md` (write one if it doesn't exist — see
  [`new-project.md`](./new-project.md) "Lock the spec").
- The same hosting/CI providers you already use. Don't switch
  hosts during retrofit.

---

## The plan

1. Audit what's there [30 min]
2. Write a (possibly retrospective) spec [30 min, often more]
3. Add the methodology overlay (skills, plan, agents) [45 min]
4. Wire the verify gate against the existing test setup [30 min]
5. Wire the deploy gate against the existing CI [30 min]
6. Write specs from where you ARE, not where you started [45 min]
7. Smoke test with a small, low-risk chunk [30 min]
8. Ratchet up [variable]

The expensive parts (versus greenfield):
- The plan has to start from current state, not zero.
- The verify gate has to harmonize with whatever tests exist.
- The deploy gate has to slot into the existing CI without
  breaking it.

---

## 1. Audit what's there

Before adding anything, document the current state. This becomes
the baseline you write the plan against.

These are `git`/`node`-native — no POSIX text tools (`wc`,
`grep -c`, `tail`) — so the block runs unchanged in bash/zsh
or PowerShell (see [`windows-notes.md`](./windows-notes.md)
if a command still doesn't resolve on your setup):

```bash
# Code health
git rev-list --count HEAD                          # commit count
git rev-list --count --since="3 months ago" HEAD    # recent activity
git ls-files -- '*/package.json' '*/Cargo.toml' '*/pyproject.toml'  # multi-stack?

# Test coverage (whatever applies)
pnpm test --coverage
pytest --cov
go test ./... -cover

# Build health
pnpm build
pnpm typecheck
pnpm lint

# Deploy state
# (provider-specific — check the dashboard or CLI)
```

(Long output? Pipe through `tail -20`/`Select-Object -Last
20` per shell — that part's cosmetic, not load-bearing.)

`plan/` doesn't exist yet at this point, so create it before
copying `CURRENT-STATE.md` in:

```bash
mkdir -p plan
cp ../nexus/templates/plan/CURRENT-STATE.md plan/CURRENT-STATE.md
```

The PowerShell twin, Windows native:

```powershell
New-Item -ItemType Directory -Force plan | Out-Null
Copy-Item ..\nexus\templates\plan\CURRENT-STATE.md plan\CURRENT-STATE.md
```

Then fill in its one-page **current-state assessment** — what's
there, what works, what's known broken, what's missing for v1,
conventions worth keeping vs. breaking — from what step 1's
commands above just showed you.

This is the baseline. The plan in step 6 starts from here.

---

## 2. Spec — possibly retrospective

If a spec exists: re-read it. Update it to reflect reality.

If no spec: write one. It's harder than greenfield because the
codebase has informed-but-unwritten decisions. Capture them.

Sections to include (compress to 1–2 pages):

- **Product** — what is this thing?
- **Audience** — who uses it?
- **Scope (v1 + 6 months out)** — what's done, what's queued,
  what's never.
- **Stack** — what's actually running.
- **Contracts** — public URLs / API endpoints / CLI surface that
  must not break.
- **Non-goals** — explicit "we don't do this."

If the existing code has drifted from the spec you write — that
drift is a chunk in your plan (or a `triage:loop-queued`
finding for `/iterate`).

Commit `spec.md` and `plan/CURRENT-STATE.md`.

---

## 3. The overlay

Now add the methodology files. **None of these should touch
existing source code.**

One `node` command (Node 20+), from your repo root, with
`nexus/` accessible at `../nexus` or wherever — runs
identically in bash/zsh, PowerShell, or `cmd.exe`, and appends
the `.env` gitignore lines in the same pass (see
[`windows-notes.md`](./windows-notes.md) for the hazards this
overlay step can trip on Windows):

```bash
node -e "const fs=require('fs');fs.mkdirSync('plan',{recursive:true});for(const [s,d] of [['templates/skills','skills'],['templates/claude','.claude'],['templates/claude/CLAUDE.md','CLAUDE.md'],['templates/scripts','scripts'],['templates/agents.md','agents.md'],['templates/env/env.example','.env.example'],['templates/env/nexus.secrets.json','nexus.secrets.json'],['templates/plan/README.md','plan/README.md'],['templates/plan/bearings.md','plan/bearings.md'],['templates/plan/AUDIT.md','plan/AUDIT.md'],['templates/plan/CRITIQUE.md','plan/CRITIQUE.md'],['templates/plan/CANDIDATES.md','plan/CANDIDATES.md'],['templates/plan/ARCHIVE.md','plan/ARCHIVE.md'],['templates/plan/nexus.lock','plan/nexus.lock']]) fs.cpSync('../nexus/'+s,d,{recursive:true});fs.rmSync('.claude/CLAUDE.md',{force:true});const gi=fs.existsSync('.gitignore')?fs.readFileSync('.gitignore','utf-8'):'';const add=['.env','.env.local','.env.*.local'].filter(l=>!gi.includes(l));if(add.length) fs.appendFileSync('.gitignore','\n'+add.join('\n')+'\n')"
```

(The `CLAUDE.md` line is deliberate, not redundant with the
`.claude` copy above it: Claude Code auto-loads `CLAUDE.md`
from the repo root, not from `.claude/`, so the pointer file
needs both copies to actually fire. The trailing `rmSync`
removes the stray duplicate the bulk `.claude` copy would
otherwise leave at `.claude/CLAUDE.md` — nexus's own checkout
doesn't carry one either.)

(If using GitHub-as-DB:
`mkdir -p ./data && cp -r ../nexus/templates/data/* ./data/`.)

No starter spec is copied here — unlike `new-project.md`'s
step 3, this overlay doesn't assume a bootstrap. §6 below
writes your first spec from the current state; the shape is in
[`concepts/plan-shape.md`](../concepts/plan-shape.md), and
`../nexus/templates/plan/02-canonical-sibling.md` is a good
starting point to copy and edit. Delete `plan/ARCHIVE.md`'s
example lines, and replace the two starter rows in
`plan/README.md`'s spec table with your own specs:
`plan-check` fails on a row whose spec file is missing.

Search-and-replace placeholders (see
[`new-project.md`](./new-project.md) §4 for the mapping table
— bash and PowerShell forms, both exhaustive over all eight
placeholders).

Pay special attention in `bearings.md`:

- **Stack section** — fill in what's *actually* there, not what
  you wish was there. The loop assumes bearings is truth.
- **URL / API / CLI contract** — list every public surface
  the existing code already exposes. These are LOCKED. The
  plan adds new surfaces; it does not change existing
  ones except via deliberate specs.
- **Standing decisions** — code-style conventions, naming, etc.
  Read 5–10 existing files; encode the patterns.

Now that `Surface` / `Structured data` / UGC are locked, prune
the skill files the bulk copy landed but your project doesn't
need — see [`new-project.md`](./new-project.md) §4 "Prune
adopt-by-need files" for the mapping and worked `rm` /
`Remove-Item` commands.

Set the mode you chose before the first write, owner or
contributor (the adopt prompt asks it; owner is the default
when you own the repo): either way, add `.owner` and
`.nexus/` to `.gitignore` if missing; the owner's checkout
also gets an untracked `.owner`. Keep
`scripts/install-hooks.mjs` through the prune: it is not
adopt-by-need.

Commit the overlay as one commit: `chore: nexus methodology
overlay (no source changes)`. Then, before the first push,
run `node scripts/install-hooks.mjs` in either mode: it arms
the verify gate as pre-commit and the push policy as
pre-push, and rewrites a hook it wrote before with the
current body. A team that already lands through pull
requests is in contributor mode on every checkout but the
owner's ([`owner-mode.md`](./owner-mode.md)).

---

## 4. Verify gate against existing tests

The verify gate is `pnpm verify` (or whatever your equivalent
is). For an existing project, it harmonizes with what's there:

```json
{
  "scripts": {
    "typecheck": "<your existing typecheck cmd>",
    "test:run": "<your existing test cmd>",
    "build": "<your existing build cmd>",
    "e2e": "<your existing e2e cmd, if any>",
    "lint": "<your existing lint, if any>",
    "verify": "pnpm typecheck && pnpm test:run && pnpm build && pnpm e2e"
  }
}
```

If a check is currently red and you don't have time to fix it:
**don't skip it from verify**. Instead, document in
`bearings.md` Hard Rules:

> The verify gate is currently red on test X. Until chunk Y
> ships the fix, the loop CANNOT autonomously commit; manual
> chunks only.

This prevents the loop from learning to ignore red gates.

If your project has no tests at all: that's the first
chunk's deliverable. Add a smoke test (anything that runs and
passes) so the gate has a green baseline. The next chunk
expands coverage.

See [`customization/verify-gate.md`](../customization/verify-gate.md)
for stack-specific compositions.

---

## 5. Deploy gate against existing CI

You already have CI/CD. The deploy gate is read-only against
that pipeline — it polls for the deploy state of the just-pushed
commit. It does **not** replace your CI.

Wire `pnpm deploy:check` per
[`ci-providers.md`](./ci-providers.md). Set the auth token in
`.env`.

Special case: **if your existing CI requires PR review before
merge**, the deploy gate runs on `main` after merge. The shipping
skills push to `main` directly (per the methodology); if your
team requires PRs, the loop cannot ship to main. Two options:

**A. Override the methodology to push to a branch.** Add to
`bearings.md`:

> Loop pushes to `loop/<chunk-id>` not `main`. The user
> reviews and merges manually. Deploy gate polls preview
> deploys (Vercel/Netlify) instead of production.

Two mechanics make this concrete (see
[`ci-providers.md`](./ci-providers.md) "Preview-branch deploy
gate" for the full version):

1. **Targeting the preview build.** No script change needed —
   `deploy-check.mjs` already matches by commit SHA regardless
   of branch. Set `VERCEL_TARGET=preview` so a stray production
   poll never masks a preview failure; Netlify branch deploys
   already live on the same site, so `NETLIFY_SITE_NAME` is
   unchanged.
2. **Not re-shipping the same chunk next tick.** With `main`
   untouched until merge, the chunk's line would look ready
   forever. `ship-a-chunk` adds it to the **Held** lane as
   `- **<NN.k>** · blocked: awaiting PR merge · since: <date>
   · until: PR #<n> merges · max_age: 14d` (a lock that times
   out: `concepts/plan-shape.md`) in
   the same commit that ships the chunk to the branch, and the
   pick order already skips Held. Once the PR merges, the
   close (line out, A-IDs out, archive line in) lands on `main`
   with it, and the Held line goes in the same edit.

**B. Use trunk-based development for loop work.** Allow the
loop direct push to `main`; reserve PRs for human-driven work.

Most teams pick (A) for the first month, (B) once they trust
the loop. The methodology supports both; pick one and document.

---

## 6. Specs from current state

The plan describes what's *next*, not what's *done*: one spec
per initiative that takes the project from here to v1 (or
v1.5), each ending in chunks sized to one session. What
already shipped lives in git and `plan/CURRENT-STATE.md`, not
in the plan.

Write the roadmap's spec table in `plan/README.md` (the
overlay copied it in), then the first spec,
`plan/01-<slug>.md`:

```markdown
## Acceptance

- **A1** <first observable outcome the loop should deliver>
- **A2** <next>

## Chunks
Measure: 2 open · 0 closed · next A3

- [ ] **01.1** <first thing the loop should do> · S · closes A1 · needs —
- [ ] **01.2** <next> · M · closes A2 · needs 01.1
```

The first chunk should be **small and low-risk**:
- Adding a missing test.
- Cleaning up a known dead module.
- Bumping a dependency.
- Adding an `<aside>` to one page.

Resist the urge to make the first loop chunk ambitious. The
goal is to **prove the loop works in this codebase** —
including the verify gate, the deploy gate, the rollback
story. Once that's proven, the chunks can grow to M and L.

Aim for a handful of specs, only the first one or two chunked.
Unchunked specs say `Not chunked yet.` under `## Chunks`; the
loop chunks each on its first pick. Run `node
scripts/plan-check.mjs` until it's green.

Commit the roadmap and the specs.

---

## 7. Smoke test

Run `/ship-a-chunk` (or follow `skills/ship-a-chunk.md`
manually).

What you're watching for:

- Does it pick the right chunk from the roadmap?
- Does it respect the existing code conventions (bearings says
  "we use X" — does it use X)?
- Does verify run cleanly against the existing test suite?
- Does the commit subject match your team's commit style? (If
  not, add a Hard Rule to `agents.md`.)
- Does the push trigger the deploy gate cleanly?

If any step is wrong, **fix the methodology files, not the
code**. The first chunk is a calibration run for the
methodology, not a real feature.

If the smoke test ships cleanly: you're calibrated. Move to
real chunks.

---

## 8. Ratchet up

Same progression as
[`new-project.md`](./new-project.md) §10:

- 2–3 chunks manually.
- Then `/loop /march` for a working session.
- Then unattended afternoon.
- Then unattended overnight.
- Then 80-hour beast.

Brownfield starts the ratchet ~1 chunk ahead of greenfield (the
substrate already exists), but takes ~2 chunks longer to trust
the loop (the existing code introduces conventions the
methodology has to learn).

---

## Common brownfield gotchas

### Existing tests fail intermittently

The loop treats verify-gate failures as blockers. Flaky tests
will block chunks. Either:

- Mark the flaky tests `skip` and add a chunk to fix them, OR
- Document in bearings: "Test X is known-flaky; the loop may
  retry the verify gate up to 3 times before treating as red."

The latter is a cop-out; do the former whenever possible.

### CI requires manual approval before deploy

See §5 above. Pick option A (loop pushes to branches) or B
(loop has trunk access). Either works; mixing them confuses the
loop.

### The team has commit-message conventions

Add to `agents.md` Standing Rules:

> Commit subjects follow `<type>(<scope>): <subject>` per the
> team's existing convention. Types: feat, fix, chore, docs,
> refactor, test. Examples: `feat(api): add /v2/users endpoint`.

The skill templates use `feat:`, `data:`, `fix:` prefixes; align
or override.

### The codebase has dead code / debt

The loop won't clean up dead code unless you queue an `/iterate`
finding for it (or add a dedicated cleanup chunk). It's not
intrinsically motivated to refactor.

If you want the loop to address debt, write findings:

```markdown
# plan/AUDIT.md — Pending

### [HIGH] Dead module apps/web/src/components/legacy/OldHeader.tsx
- category: refactor
- impact: 6 (~200 lines, blocks header rewrite)
- ease: 8 (one-shot delete + grep callers)
- next: /iterate will pick up
```

`/iterate` ships the cleanup as a normal tick.

### Existing branding / naming differs

Brownfield projects have a name. Don't lowercase it just because
nexus templates do. Update the Hard Rules section of `agents.md`
to reflect your project's actual conventions.

---

## When brownfield retrofit is the wrong move

Some signals that suggest you should **not** apply the autonomous
loop to this project:

- The codebase is in active flux from multiple humans, daily.
  The loop's autonomous commits will conflict.
- The product is in deep discovery — you're rewriting the spec
  weekly. The loop assumes the spec is stable.
- The codebase has security/compliance review on every commit.
  The loop bypasses human review by design.
- The codebase has no tests and no time to add them. Without a
  verify gate, the loop is dangerous.

In those cases: use the agent conversationally instead. The
methodology is for projects where the structure is known and
the work is known but the time isn't there.

---

## You're ready when

- [ ] `spec.md` reflects the current product (retrospective if
      needed).
- [ ] `plan/CURRENT-STATE.md` documents the baseline.
- [ ] `plan/bearings.md` matches what's actually there, not what
      you wish.
- [ ] `plan/README.md`'s first spec starts with a small,
      low-risk chunk, and `node scripts/plan-check.mjs` is
      green.
- [ ] `pnpm verify` runs against your existing tests and is
      green (or known-red with a Hard Rule).
- [ ] `pnpm deploy:check` reads your existing provider's deploy
      state.
- [ ] The mode is set (`node scripts/claims.mjs whoami`) and
      `node scripts/install-hooks.mjs` has armed the hooks.
- [ ] Sub-agents are tuned for your domain.
- [ ] You've smoke-tested with one chunk.

When all 9 pass: ratchet up.
