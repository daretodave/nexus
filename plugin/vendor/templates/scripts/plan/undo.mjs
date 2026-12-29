#!/usr/bin/env node
// scripts/plan/undo.mjs: take back a shipped chunk. Reads its ARCHIVE.md line, reverts the commits it names as one
// new commit, puts its line and its acceptance IDs back in its spec (recovering the spec file from git first when a
// later "spec complete" close deleted it), and appends the undo's own ARCHIVE.md line (append-only: the old line is
// never touched). Never rewrites history, never force-pushes: the revert is a new commit, built and gated in a
// worktree like any other.
//
// This is 97.1's slice only: the newest chunk on main, when nothing later touched its files. "Newest" is checked
// two ways, both conservative (refuse by name rather than guess): no commit after the chunk's own range touches any
// path that range touched, and the chunk's spec file (and, when it moved, plan/README.md's roadmap row and any
// other spec whose `needs` named it) read today exactly as closing it would leave them — not one byte of drift from
// anything else since. A conflict names the later chunk precisely (97.2), and a migration anywhere in the range
// refuses outright, pointing to the recovery playbook, rather than attempt to reverse one (97.3).
//
//   node scripts/plan/undo.mjs <chunk id> <reason...> [--no-commit]
//
// Exit 0 = reverted (one commit) and the plan restored (a second commit, or staged with --no-commit), 1 = refused
// (named why), 64 = a bad argument. --no-commit leaves the plan restoration staged, uncommitted, for the gate to
// run before it's made (the revert commit itself is never left uncommitted: it is the one thing this script always
// finishes, the smallest unit "undid NN.k" can mean).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadConfig } from './config.mjs';
import { closeChunk, dropNeeds, listedChunks, setLeft } from './settle.mjs';

function esc(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// ---- pure logic (no git, no fs): archive lines, ranges, the restore itself ----

/**
 * This chunk's own ARCHIVE.md line(s), oldest first: `{ date, id, says, range }`. A chunk closed whole has one; a
 * partial close (one day, or split across more than one) could have more — 97.1 doesn't resolve that shape, so a
 * caller finding more than one refuses by count rather than guess which to revert.
 */
export function archiveLines(archive, id) {
  const re = new RegExp(`^- (\\d{4}-\\d{2}-\\d{2}) · (${esc(id)})(?: \\([^)]*\\))? · (.+) · (\\S+)$`, 'gm');
  return [...(archive ?? '').matchAll(re)].map((m) => ({ date: m[1], id: m[2], says: m[3], range: m[4] }));
}

/** An archive line's `commit or range` field: `{ first, last }`, a lone commit reading as both. Null if it's not
 * one (a `plan only` line, say — nothing to revert). */
export function parseRange(field) {
  const m = /^([0-9a-f]{7,40})(?:\.\.([0-9a-f]{7,40}))?$/.exec(String(field ?? ''));
  return m ? { first: m[1], last: m[2] ?? m[1] } : null;
}

/** The commits after the chunk's own range (oldest first, `{ sha, subject, files }`) that touch any path the range
 * itself touched: the newest-chunk guard's other half, kept conservative on purpose (naming precisely whose chunk
 * collided, if any, is 97.2's job — this only says a later commit got there first). */
export function laterTouches(laterCommits, paths) {
  const set = new Set(paths);
  return laterCommits.filter((c) => c.files.some((f) => set.has(f)));
}

/** Whether `file` sits under a directory segment named "migrations" (any case, any depth): the convention every
 * data-layer pattern in this kit uses (`customization/data-layer.md`) — `supabase/migrations/`, `prisma/migrations/`,
 * a bare `migrations/`. 97.1's shape never reverses one; this only detects it so main() can refuse by name (97.3). */
export function isMigrationPath(file) {
  return /(^|\/)migrations\//i.test(file);
}

/** `paths` filtered to the ones `isMigrationPath` flags, in order — named in the refusal rather than just counted. */
export function migrationPaths(paths) {
  return paths.filter(isMigrationPath);
}

/** Every ARCHIVE.md line across every chunk id (not just one, unlike `archiveLines`) — the same shape, unscoped,
 * so a conflicting commit's own chunk can be found by checking every range rather than the chunk being undone. */
export function allArchiveLines(archive) {
  const re = /^- (\d{4}-\d{2}-\d{2}) · (\d{2,}(?:\.\w+)?)(?: \([^)]*\))? · (.+) · (\S+)$/gm;
  return [...(archive ?? '').matchAll(re)].map((m) => ({ date: m[1], id: m[2], says: m[3], range: m[4] }));
}

/**
 * The chunk id whose archived range contains commit `sha`, or null when no line's range brackets it (it landed
 * outside any chunk close — a settle-only or lock-sweep commit, say): the caller falls back to sha+subject rather
 * than guess. `order` is every commit on the branch, oldest first (history here is a straight line — this repo
 * never force-pushes or merges feature work — so a plain index comparison is enough, no merge-base needed);
 * `lines` is `allArchiveLines`'s own output. A range's first/last may be an abbreviated sha, matched by prefix.
 */
export function chunkForCommit(order, lines, sha) {
  const indexOf = (abbrev) => order.findIndex((full) => full.startsWith(abbrev));
  const shaIdx = indexOf(sha);
  if (shaIdx < 0) return null;
  for (const line of lines) {
    const range = parseRange(line.range);
    if (!range) continue;
    const firstIdx = indexOf(range.first);
    const lastIdx = indexOf(range.last);
    if (firstIdx < 0 || lastIdx < 0) continue;
    if (shaIdx >= firstIdx && shaIdx <= lastIdx) return line.id;
  }
  return null;
}

/**
 * `laterTouches`'s conflicts, named for the refusal message: each commit's own chunk id when `chunkForCommit`
 * resolves one — deduped, since one chunk's range can touch the conflicting path more than once but should only be
 * named once — else that commit's sha+subject, as 97.1 always named it. Order follows `conflicts`.
 */
export function conflictLabels(conflicts, order, lines) {
  const seen = new Set();
  const labels = [];
  for (const c of conflicts) {
    const chunkId = chunkForCommit(order, lines, c.sha);
    if (chunkId) {
      if (seen.has(chunkId)) continue;
      seen.add(chunkId);
      labels.push(chunkId);
    } else {
      labels.push(`${c.sha.slice(0, 8)} (${c.subject})`);
    }
  }
  return labels;
}

/** A sub-bullet line, two-space indented like every other one under a chunk, saying why it's back. */
export function reasonLine(date, reason) {
  return `  - Undone ${date}: ${reason}`;
}

/** The chunk id's own block (its head line plus every sub-bullet and wrapped line under it) past its last line. */
function blockEnd(lines, i) {
  let j = i + 1;
  while (j < lines.length && /^ {2,}\S/.test(lines[j])) j++;
  return j;
}

/** One more line under chunk `id`'s own block: the reason it's back. Throws when `id` isn't in `spec`. */
export function appendUnderChunk(spec, id, line) {
  const lines = spec.split('\n');
  const i = lines.findIndex((l) => new RegExp(`^- \\[ \\] \\*\\*${esc(id)}\\*\\*`).test(l));
  if (i < 0) throw new Error(`chunk ${id} isn't in this spec text`);
  lines.splice(blockEnd(lines, i), 0, line);
  return lines.join('\n');
}

/**
 * The spec text with chunk `id` and the acceptance IDs it closed put back: `before` is its text exactly as it
 * stood the moment before the close (recovered from git), `now` is today's. `closeChunk(before, id).text` is
 * exactly what that close produced — settle's own forward function, read as a check: when it equals `now` to the
 * byte, nothing else has touched the spec since, and `before` itself (plus the reason line) is the restore, lossless.
 * Throws, naming why, when that doesn't hold (id isn't in `before`, or `now` has moved) — never a guessed splice.
 */
export function restoreSpec(before, now, id, line) {
  const closed = closeChunk(before, id);
  if (!closed) throw new Error(`chunk ${id} isn't in its own pre-close text — nothing to restore from`);
  if (closed.text !== now) throw new Error(`the spec moved since ${id} closed: restoring it blind would lose that change — fix it by hand first`);
  return appendUnderChunk(before, id, line);
}

/**
 * plan/README.md's roadmap row for `specFile`, its chunk count bumped back up by one — the exact reverse of
 * settle's setLeft, read off the row as it stands now rather than replayed from history (another close may have
 * touched the same row since; this only needs to be right relative to what it says today). Returns `readme`
 * unchanged if the row names no count in either shape.
 */
export function bumpLeft(readme, specFile) {
  return readme
    .split('\n')
    .map((l) => {
      if (!(l.startsWith('|') && l.includes(`](${specFile})`))) return l;
      const left = /\| (\d+) left \|\s*$/.exec(l);
      if (left) return l.replace(left[0], `| ${Number(left[1]) + 1} left |`);
      const of = /\| (\d+) of (\d+) chunks \|\s*$/.exec(l);
      if (of) return l.replace(of[0], `| ${Math.max(0, Number(of[1]) - 1)} of ${of[2]} chunks |`);
      return l;
    })
    .join('\n');
}

/**
 * The roadmap row for a spec a "spec complete" close deleted, recovered from `beforeReadme` (its text the moment
 * before the row went) and spliced back into `nowReadme` beside the nearest row the two still share — right after
 * one found above it in `beforeReadme`, else right before one found below. Null when no such anchor survives (the
 * table moved too much to splice safely) or the row isn't in `beforeReadme` either: the caller refuses rather than
 * guess where it goes.
 */
export function restoreRoadmapRow(nowReadme, beforeReadme, specFile) {
  const rowRe = new RegExp(`^\\|.*\\]\\(${esc(specFile)}\\)`);
  const beforeLines = beforeReadme.split('\n');
  const rowAt = beforeLines.findIndex((l) => rowRe.test(l));
  if (rowAt < 0) return null;
  const nowLines = nowReadme.split('\n');
  if (nowLines.some((l) => rowRe.test(l))) return nowReadme;
  for (let i = rowAt - 1; i >= 0 && beforeLines[i].startsWith('|'); i--) {
    const at = nowLines.indexOf(beforeLines[i]);
    if (at >= 0) {
      nowLines.splice(at + 1, 0, beforeLines[rowAt]);
      return nowLines.join('\n');
    }
  }
  for (let i = rowAt + 1; i < beforeLines.length && beforeLines[i].startsWith('|'); i++) {
    const at = nowLines.indexOf(beforeLines[i]);
    if (at >= 0) {
      nowLines.splice(at, 0, beforeLines[rowAt]);
      return nowLines.join('\n');
    }
  }
  return null;
}

/** `reason` cut to ten words (plan/ARCHIVE.md's own style), an ellipsis marking the cut. */
export function tenWords(reason) {
  const words = String(reason).trim().split(/\s+/);
  return words.length <= 10 ? words.join(' ') : `${words.slice(0, 10).join(' ')}…`;
}

/** The undo's own ARCHIVE.md line, appended, never touching the one it undoes. */
export function appendUndoLine(archive, { date, id, reason, sha }) {
  const says = `Undid ${id}: ${tenWords(reason)}`;
  return `${(archive ?? '').replace(/\n*$/, '\n')}- ${date} · ${id} · ${says} · ${sha}\n`;
}

// ---- the run (git and the files) ----

function git(args, cwd) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

/** `git show <ref>` verbatim (never trimmed: a file's own trailing newline is part of its text, and `restoreSpec`'s
 * byte-for-byte check depends on it), or null when the ref doesn't resolve (no such file there, a bad sha). */
function show(cwd, ref) {
  try {
    return execFileSync('git', ['show', ref], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  } catch {
    return null;
  }
}

const USAGE = 'usage: node scripts/plan/undo.mjs <chunk id> <reason...> [--no-commit]';

export function main(argv, { cwd = process.cwd() } = {}) {
  const noCommit = argv.includes('--no-commit');
  const [id, ...words] = argv.filter((a) => a !== '--no-commit');
  if (!id || !/^\d{2,}\.\w+$/.test(id) || !words.length) {
    console.error(`undo: ${USAGE}`);
    return 64;
  }
  const reason = words.join(' ');
  const root = git(['rev-parse', '--show-toplevel'], cwd);
  let cfg;
  try {
    cfg = loadConfig(root);
  } catch (e) {
    console.error(`undo: ${e.message}`);
    return 64;
  }
  const abs = (p) => path.join(root, p);
  const refuse = (why) => {
    console.error(`undo: ${why}`);
    return 1;
  };

  const archive = fs.readFileSync(abs('plan/ARCHIVE.md'), 'utf8');
  const lines = archiveLines(archive, id);
  if (!lines.length) return refuse(`no ARCHIVE.md line for ${id} — it isn't closed`);
  if (lines.length > 1) return refuse(`${id} has ${lines.length} ARCHIVE.md lines (a partial close) — not 97.1's shape, undo by hand`);
  const entry = lines[0];
  const range = parseRange(entry.range);
  if (!range) return refuse(`${id}'s archive line names no commit ("${entry.range}") — nothing to revert`);

  // The commit that archived id: the only one that ever adds this exact line (ARCHIVE.md is append-only, never
  // edited), so the pickaxe finds it in one.
  const needle = `· ${id} · `;
  const settlers = git(['log', '--format=%H', `-S${needle}`, '--', 'plan/ARCHIVE.md'], root).split('\n').filter(Boolean);
  if (settlers.length !== 1) return refuse(`found ${settlers.length} commits touching "${needle}" in plan/ARCHIVE.md, not 1 — can't find ${id}'s close`);
  const settleCommit = settlers[0];
  const touched = git(['show', '--name-only', '--format=', settleCommit], root).split('\n').filter(Boolean);
  const specNum = id.split('.')[0];
  const specFile = touched.find((f) => new RegExp(`^plan/${esc(specNum)}-[^/]+\\.md$`).test(f));
  if (!specFile) return refuse(`${settleCommit.slice(0, 8)} (which archived ${id}) touches no plan/${specNum}-*.md — can't find its spec`);

  // Guard 1: nothing after the chunk's own range touches what it touched.
  const paths = git(['diff', '--name-only', `${range.first}^..${range.last}`], root).split('\n').filter(Boolean);

  // Guard 0: a migration anywhere in the range is never reversed by this script — refuse by name, pointing to the
  // recovery playbook, rather than attempt it (97.3; the Design's own words: "Does not reverse a database
  // migration or a deploy; it says when a range holds one").
  const migrations = migrationPaths(paths);
  if (migrations.length) return refuse(`${id}'s range holds a migration (${migrations.join(', ')}) — this script never reverses one; see playbooks/recovery.md to roll it back by hand`);

  const laterShas = git(['log', '--format=%H', `${range.last}..HEAD`], root).split('\n').filter(Boolean);
  const laterCommits = laterShas.map((sha) => ({
    sha,
    subject: git(['show', '-s', '--format=%s', sha], root),
    files: git(['show', '--name-only', '--format=', sha], root).split('\n').filter(Boolean),
  }));
  const conflicts = laterTouches(laterCommits, paths);
  if (conflicts.length) {
    // Oldest first, the whole branch: chunkForCommit's own ordering contract (a straight line, no merges).
    const order = git(['log', '--format=%H', '--reverse'], root).split('\n').filter(Boolean);
    const labels = conflictLabels(conflicts, order, allArchiveLines(archive));
    return refuse(`${id} isn't the newest thing on its own files — ${labels.join(', ')} touched them after it landed; undo that first, or plot the change forward`);
  }

  // Guard 2 + the restore itself: the spec, exactly as closing id would leave it, or refuse rather than guess.
  const beforeSpec = show(root, `${settleCommit}^:${specFile}`);
  if (beforeSpec === null) return refuse(`can't read ${specFile} as it stood before ${settleCommit.slice(0, 8)}`);
  let nowSpec = fs.existsSync(abs(specFile)) ? fs.readFileSync(abs(specFile), 'utf8') : null;
  let recreateSpec = false;
  if (nowSpec === null) {
    // "spec complete" deleted the file in a later commit: recover its last text, but only once it's confirmed
    // untouched between the close and the deletion (checkRight after close === checkRight before delete).
    const delCommit = git(['log', '-1', '--format=%H', '--diff-filter=D', '--', specFile], root);
    const rightAfterClose = delCommit ? show(root, `${settleCommit}:${specFile}`) : null;
    const rightBeforeDelete = delCommit ? show(root, `${delCommit}^:${specFile}`) : null;
    if (!delCommit || rightAfterClose === null || rightBeforeDelete === null || rightAfterClose !== rightBeforeDelete) {
      return refuse(`${specFile} is gone and its last text doesn't read as untouched since ${id} closed — recover it by hand first`);
    }
    nowSpec = rightBeforeDelete;
    recreateSpec = true;
  }
  const date = new Date().toLocaleDateString('en-CA');
  const line = reasonLine(date, reason);
  let restoredSpec;
  try {
    restoredSpec = restoreSpec(beforeSpec, nowSpec, id, line);
  } catch (e) {
    return refuse(e.message);
  }
  const closedCount = listedChunks(closeChunk(beforeSpec, id).text).length;

  // Guard 3: every other file the close touched (plan/README.md's row, another spec's `needs`) reads today exactly
  // as that close would leave it too — or refuse, naming it, rather than leave a dangling edit unrestored.
  const specBase = path.basename(specFile);
  const others = touched.filter((f) => f !== specFile);
  const needsFixes = [];
  let readmeFix = null;
  for (const f of others) {
    if (f === 'plan/README.md') {
      // A spec that later went "spec complete" took its own row out in a commit after this one: the recreateSpec
      // block below recovers that row (and verifies README since then) on its own terms; this check only applies
      // when the spec file is still live today.
      if (recreateSpec) continue;
      const beforeReadme = show(root, `${settleCommit}^:plan/README.md`);
      const afterReadme = show(root, `${settleCommit}:plan/README.md`);
      const nowReadme = fs.existsSync(abs('plan/README.md')) ? fs.readFileSync(abs('plan/README.md'), 'utf8') : null;
      if (beforeReadme === null || afterReadme === null || nowReadme === null) return refuse(`can't read plan/README.md around ${settleCommit.slice(0, 8)} to confirm nothing else moved there`);
      const expected = setLeft(beforeReadme, specBase, closedCount);
      if (expected !== afterReadme) return refuse(`${id}'s close also tidied plan/README.md beyond its roadmap row (the Asap lane or build queue named it) — restore that by hand first`);
      if (nowReadme !== afterReadme) return refuse(`plan/README.md moved since ${id} closed — restoring it blind would lose that change`);
      readmeFix = { file: 'plan/README.md', text: bumpLeft(nowReadme, specBase) };
      continue;
    }
    if (f === cfg.queue) return refuse(`${id}'s close also tidied ${cfg.queue} — restore that by hand first (97.1 doesn't reach it)`);
    if (!/^plan\/\d{2,}-[^/]+\.md$/.test(f)) continue; // not a spec: nothing 97.1 restores there
    const before = show(root, `${settleCommit}^:${f}`);
    const after = show(root, `${settleCommit}:${f}`);
    const now = fs.existsSync(abs(f)) ? fs.readFileSync(abs(f), 'utf8') : null;
    if (before === null || after === null || now === null) return refuse(`can't read ${f} around ${settleCommit.slice(0, 8)} to confirm its \`needs ${id}\` is safe to restore`);
    const dropped = dropNeeds(before, id);
    if (dropped === before) continue; // this file's diff is unrelated to id's own needs
    if (dropped !== after || now !== after) return refuse(`${f} moved since ${id} closed — restoring its \`needs ${id}\` blind would lose that change`);
    needsFixes.push({ file: f, text: before });
  }
  if (recreateSpec) {
    const delCommit = git(['log', '-1', '--format=%H', '--diff-filter=D', '--', specFile], root);
    const beforeReadme = show(root, `${delCommit}^:plan/README.md`);
    const afterDelete = show(root, `${delCommit}:plan/README.md`);
    const nowReadme = fs.readFileSync(abs('plan/README.md'), 'utf8');
    if (afterDelete !== null && nowReadme !== afterDelete) return refuse(`plan/README.md moved since ${specFile} was deleted — restoring its row blind would lose that change`);
    const withRow = beforeReadme ? restoreRoadmapRow(nowReadme, beforeReadme, specBase) : null;
    if (withRow === null) return refuse(`${specFile} is back, but its plan/README.md roadmap row needs a hand (no safe anchor to splice it in)`);
    readmeFix = { file: 'plan/README.md', text: bumpLeft(withRow, specBase) };
  }

  // Nothing written or committed until every check above has passed: a refusal above never leaves a half-done
  // worktree. From here on, the two commits this script makes are the only writes.
  try {
    git(['revert', '--no-commit', '--no-merges', `${range.first}^..${range.last}`], root);
  } catch (e) {
    try {
      git(['revert', '--abort'], root);
    } catch {
      // nothing to abort — the first commit of the range may have applied clean before a later one conflicted
    }
    return refuse(`git revert ${range.first}^..${range.last} hit a conflict a plain revert can't resolve: ${(e.stderr || e.message || '').toString().trim().split('\n')[0]}`);
  }
  git(['commit', '-q', '-m', `revert: undo ${id} (${tenWords(reason)})`], root);
  const revertSha = git(['rev-parse', 'HEAD'], root);
  console.log(`undo: reverted ${git(['log', '-1', '--format=%h %s'], root)}`);

  fs.writeFileSync(abs(specFile), restoredSpec);
  git(['add', '--', specFile], root);
  for (const fix of needsFixes) {
    fs.writeFileSync(abs(fix.file), fix.text);
    git(['add', '--', fix.file], root);
  }
  if (readmeFix) {
    fs.writeFileSync(abs(readmeFix.file), readmeFix.text);
    git(['add', '--', readmeFix.file], root);
  }
  const newArchive = appendUndoLine(fs.readFileSync(abs('plan/ARCHIVE.md'), 'utf8'), { date, id, reason, sha: revertSha.slice(0, 8) });
  fs.writeFileSync(abs('plan/ARCHIVE.md'), newArchive);
  git(['add', '--', 'plan/ARCHIVE.md'], root);

  const paths2 = [specFile, ...needsFixes.map((f) => f.file), ...(readmeFix ? [readmeFix.file] : []), 'plan/ARCHIVE.md'];
  const message = `plan: undo ${id}`;
  if (noCommit) {
    console.log(`undo: staged, not committed (--no-commit). Run the gate, then: git commit -q -m "${message}" -- ${paths2.join(' ')}`);
    return 0;
  }
  git(['commit', '-q', '-m', message, '--', ...paths2], root);
  console.log(`undo: committed ${git(['log', '-1', '--format=%h %s'], root)}`);
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
