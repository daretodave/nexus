# Footguns

Traps actually stepped in while building nexus (the kit and its own loop), and the
rule that keeps us out. Read the **Open** lines before
building. **Watch** holds single sightings settle moved out to
keep Open in budget: search it before adding a line, don't
read it before building. **Guarded** lines are automated.
`/next`, `/bug` and any run that trips over something add or
bump lines through a pending file (rules:
[README.md](README.md)).

One line each, at most 500 bytes, never wrapped (this file
merges with git's `union` driver):
`- **slug** · trap → rule · seen N× · last YYYY-MM-DD · open | watch | guarded by <test/hook/file>`

## Open (a rule, not yet automated)

- **fake-gh-path** · a Windows path (C:/...) put on PATH in Git Bash splits at its colon, so a fake gh never shadows the real one and a test files a real issue → prepend the POSIX form (/c/...) and run `command -v gh` before any test that stubs it · seen 1× · last 2026-10-21 · open
- **npm-install-lockfile-drift** · `npm install` in `packages/cli` rewrites `package-lock.json`'s optional-dep `libc` fields on an npm version mismatch → diff `package-lock.json` before committing; revert npm-version-only drift · seen 1× · last 2026-10-24 · open
- **nudge-twin-version-bump** · bumping an action version in `templates/.github/workflows/nudge.yml` breaks the `workflows` leg's byte-identity twin check against `.github/workflows/nudge.yml`, so a bump to one copy alone is red → bump both copies in the same commit · seen 1× · last 2026-11-05 · open
- **ci-eval-sandbox-userns** · `claude plugin eval`'s per-case Bash sandbox refuses to arm on GitHub-hosted `ubuntu-latest` (`apply-seccomp: write /proc/self/setgroups ... Permission denied`); bubblewrap+socat, two sysctls and three settings layers (user, process `--settings`, managed) were each tried for real and none reached the case's own isolated sandbox arming → don't re-try those six; read `playbooks/plugin.md`'s "CI's eval job" section first · seen 1× · last 2026-11-21 · open
- **no-mid-build-checkpoint** · a background Agent dispatch (an S/M builder, or one Workflow phase) is one-shot and can't be interrupted or peeked mid-run, so a first-commit "approach note" still only surfaces at the lead's one end-of-run diff read, after the work is already sunk → trust Step 3's single diff read; only a second deliberate dispatch is genuinely earlier, and that cost isn't worth paying (plan/81) · seen 1× · last 2026-12-11 · open
- **cause-mjs-bootstrap-install** · a new `scripts/cloud/*.mjs` call wired into march.yml or night.yml needs its own `LOOP_FILES` entry in `templates/scripts/bootstrap.mjs`, or the install silently omits it until the `scripts` gate's bootstrap test catches it at gate time → wire the call and the `LOOP_FILES` entry in the same commit. · seen 1× · last 2026-12-23 · open
- **lead-builds-primary-checkout** · the lead skipped Step 1's claim-before-write and Step 3's worktree+delegated builder, editing a chunk inline in the primary checkout, claiming only after the commit → cut the worktree and claim the chunk before any edit, even an S chunk · seen 1× · last 2026-12-23 · open
- **walk-demo-clock-race** · a demo scenario with a live beat script can change the board between a route's desktop and mobile captures (walk()'s viewport-then-route loop order puts them real wall-clock minutes apart), so A2's vanished-landmark check reads a false positive from the clock, not the page → pick a scenario with no board-mutating beats for any walk gated on findings (walk-ci.mjs: `stack`) · seen 1× · last 2026-12-23 · open
- **norm-kind-state-override** · `fleet/model.js`'s `norm()` force-reset every terminal row's `state` to `observing` outside a short allow-list, silently discarding a ledger-driven state the allow-list never anticipated → when a row's `state` can take a new value from the ledger, add it to `norm`'s allow-list in the same commit, not just where the UI reads it · seen 1× · last 2026-12-24 · open
- **stale-gate-at-fire-time** · a firing condition (tab hidden, Notification permission) checked once when a delayed cross-tab election starts can be stale by the time its `setTimeout` actually fires → re-check every gate fresh inside the delayed callback, immediately before the side effect · seen 1× · last 2026-12-25 · open
- **diff-before-after-rename-symlink** · a file-diff's "before" looked up by a file's new path returns empty for any rename, and its "after" read straight off disk can leak a symlinked file's external target → look up a rename's before at its *old* path; gate any disk read with `lstat().isFile()` so a symlink is never followed · seen 1× · last 2026-12-28 · open
## Watch (seen once: searched before adding a line, not read before building)

## Guarded (automated: the line says by what)
- **md-anchor-rename** · renaming or relocating a heading can silently break another file's #anchor link because the gate's links leg only checks the target file exists, not the fragment → grep every heading's slug across the repo before renaming or moving it; keep heading text unchanged if anything external links to it · seen 2× · last 2026-11-09 · guarded by scripts/verify.mjs's links leg (anchor check)
- **byte-diff-crlf** · a gate leg that byte-compares a generated or vendored file against its source goes red on a Windows `core.autocrlf` checkout, where the two can sit on disk as CRLF and LF with one LF blob behind both → compare text line-ending-blind (binary byte for byte), or pin both sides `eol=lf` in `.gitattributes` · seen 1× · last 2026-11-21 · guarded by scripts/__tests__/build-plugin.test.mjs (the CRLF and LF test)
- **generated-tree-partial-wipe** · a generator that clears its whole output directory before regenerating also deletes any hand-authored exception meant to live inside it (plugin/evals/, under scripts/build-plugin.mjs's old whole-`plugin/`-tree rm) → clear only the generator's own named subpaths, never the parent directory, once a hand-authored exception lives inside a generated tree · seen 1× · last 2026-11-21 · guarded by scripts/__tests__/build-plugin.test.mjs
- **verify-import-runs-main** · importing scripts/verify.mjs for a pure export (e.g. a test) used to run the whole gate and call process.exit as an import side effect, with no guard around the top-level main() call → guard main() behind an import.meta.url === process.argv[1] check, the pattern scripts/plan/ui-rows.mjs already uses · seen 1× · last 2026-11-24 · guarded by scripts/verify.mjs's own main() guard
- **guard-rule-heredoc-only** · a new guard.mjs RULES entry tested only against a plain quoted commit message passes self-test but never fires on this repo's real multi-line heredoc commits, since extractCommitMessage's heredoc branch returned only the body's first line → self-test any new rule against the heredoc shape too, not just a plain quoted string · seen 1× · last 2026-11-25 · guarded by .claude/hooks/guard.mjs's self-test heredoc cases
- **templates-plugin-regen** · editing `templates/scripts/*.mjs` (or its `__tests__`) without re-running `node scripts/build-plugin.mjs` leaves `plugin/vendor/templates/...` stale and the gate's `plugin` leg red → after any `templates/` edit, run `node scripts/build-plugin.mjs` before the gate · seen 2× · last 2026-12-12 · guarded by .claude/hooks/guard.mjs's pre-bash commit check
