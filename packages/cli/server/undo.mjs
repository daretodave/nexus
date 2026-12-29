// A read-only preview of what `/undo <id>` would do (spec 97, chunk 97.4): the same two guards
// scripts/plan/undo.mjs itself runs before it writes anything -- Guard 0 (a migration anywhere in the range,
// which that script never reverses, 97.3) and Guard 1 (a later commit touching the same files, 97.2) -- read
// here purely from git log/show, so a closed chunk's archive-range Changes view can ask "would this be refused?"
// before anyone presses anything. Guards 2+3 (the spec-restoration checks) and the revert itself stay
// scripts/plan/undo.mjs's own job: this never duplicates its logic, only imports the repo's own copy for its
// already-exported pure functions (the `kitModule` pattern server/upgrade.mjs already uses), and never writes.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { git } from './git.mjs';
import { findKitScript } from './repo.mjs';

/** Same shape `undo.mjs`'s own main() checks (`<chunk id>`, e.g. "97.3"). */
export const CHUNK_ID_RE = /^\d{2,}\.\w+$/;

/** The repo's own scripts/plan/undo.mjs, dynamically imported for its pure exports -- never a second copy of
 * its logic. Null when the repo carries no such script (an adopter who hasn't taken 97.1 yet, or a kit layout
 * that keeps it somewhere kitScripts doesn't look). */
async function loadUndo(root) {
  const rel = findKitScript(root, 'undo.mjs', { home: 'scripts/plan' });
  if (!rel) return null;
  return import(pathToFileURL(path.join(root, rel)).href);
}

/** `git log`/`git show` output -> a clean line list, same split-trim-filter every caller here needs. */
function lines(out) {
  return String(out || '').split('\n').map((l) => l.trim()).filter(Boolean);
}

/**
 * The preview for one chunk id, read purely from history: `{ ok: true, id, range, files, commits }` once both
 * guards clear, or `{ ok: false, id, reason, ... }` naming why -- the same wording `undo.mjs`'s own refusal uses
 * where natural, since the UI should say what the CLI would. `{ available: false }` when the repo has no
 * undo.mjs to preview against at all; the route turns that into 404. No write, ever: this never reverts, never
 * touches the plan, never shells beyond the read-only `git()` calls in git.mjs.
 */
export async function previewUndo(root, id) {
  const mod = await loadUndo(root);
  if (!mod) return { available: false };
  const { archiveLines, parseRange, migrationPaths, laterTouches, allArchiveLines, conflictLabels } = mod;

  const archivePath = path.join(root, 'plan', 'ARCHIVE.md');
  const archive = fs.existsSync(archivePath) ? fs.readFileSync(archivePath, 'utf8') : '';
  const found = archiveLines(archive, id);
  if (!found.length) return { ok: false, id, reason: `no ARCHIVE.md line for ${id} -- it isn't closed` };
  if (found.length > 1) return { ok: false, id, reason: `${id} has ${found.length} ARCHIVE.md lines (a partial close) -- not undo.mjs's shape, undo by hand` };
  const entry = found[0];
  const range = parseRange(entry.range);
  if (!range) return { ok: false, id, reason: `${id}'s archive line names no commit ("${entry.range}") -- nothing to revert` };

  // Guard 0: a migration anywhere in the range is never reversed by undo.mjs -- refuse by name, pointing to the
  // recovery playbook, rather than let the person ask for a revert that script would always refuse too.
  const diffR = await git(root, ['diff', '--name-only', `${range.first}^..${range.last}`]);
  const paths = lines(diffR.out);
  const migrations = migrationPaths(paths);
  if (migrations.length) {
    return {
      ok: false,
      id,
      reason: `${id}'s range holds a migration (${migrations.join(', ')}) -- this would never reverse it; see playbooks/recovery.md to roll it back by hand`,
      migrations,
    };
  }

  // Guard 1: nothing after the chunk's own range touches what it touched.
  const laterShasR = await git(root, ['log', '--format=%H', `${range.last}..HEAD`]);
  const laterShas = lines(laterShasR.out);
  const laterCommits = await Promise.all(laterShas.map(async (sha) => {
    const subjR = await git(root, ['show', '-s', '--format=%s', sha]);
    const filesR = await git(root, ['show', '--name-only', '--format=', sha]);
    return { sha, subject: subjR.ok ? subjR.out.trim() : '', files: lines(filesR.out) };
  }));
  const conflicts = laterTouches(laterCommits, paths);
  if (conflicts.length) {
    const orderR = await git(root, ['log', '--format=%H', '--reverse']);
    const order = lines(orderR.out);
    const labels = conflictLabels(conflicts, order, allArchiveLines(archive));
    return {
      ok: false,
      id,
      reason: `${id} isn't the newest thing on its own files -- ${labels.join(', ')} touched them after it landed; undo that first, or plot the change forward`,
      conflicts: labels,
    };
  }

  const countR = await git(root, ['rev-list', '--count', `${range.first}^..${range.last}`]);
  const commits = countR.ok ? Number(countR.out.trim()) || 0 : 0;
  return { ok: true, id, range, files: paths, commits };
}
