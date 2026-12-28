// The cockpit's Changes view (spec 96, A1 + A2): a temp git repo and worktree, mirroring git.test.mjs's own
// fixture style. diff.mjs is read-only: nothing here closes a worktree or writes a tracked file.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { changedFiles, fileDiffText, foldOf, parseRange, rangeDiff, sessionDiff } from '../server/diff.mjs';
import { startServer } from '../server/server.mjs';

const KIT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

const sh = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const write = (f, text) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
const fakeProvider = () => ({ kind: 'fake', send() {}, async interrupt() {}, async stop() {}, async fresh() {} });

function req(port, token, pathname) {
  return new Promise((resolve, reject) => {
    const r = http.request({ host: '127.0.0.1', port, method: 'GET', path: pathname, headers: { host: `127.0.0.1:${port}`, 'x-nexus-token': token } }, (res) => {
      let data = '';
      res.on('data', (d) => { data += d; });
      res.on('end', () => resolve({ status: res.statusCode, data: data ? JSON.parse(data) : null }));
    });
    r.on('error', reject);
    r.end();
  });
}

/**
 * A worktree one commit ahead of base (keep.txt modified, added.txt added) plus one file only in
 * the working tree, untracked (working.txt) -- A1's "three changed files", one of each kind.
 */
function fixture() {
  const base = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'nexus-cli-diff-')));
  const root = path.join(base, 'repo');
  const wt = path.join(base, 'wt1');
  fs.mkdirSync(root);
  sh(root, 'init', '-q', '-b', 'main');
  sh(root, 'config', 'user.email', 't@example.com');
  sh(root, 'config', 'user.name', 'T');
  write(path.join(root, 'keep.txt'), 'line1\nline2\nline3\n');
  sh(root, 'add', '-A');
  sh(root, 'commit', '-q', '-m', 'feat: first');

  sh(root, 'worktree', 'add', '-q', '-b', 'nexus/work-1', wt);
  write(path.join(wt, 'keep.txt'), 'line1\nCHANGED\nline3\n');
  write(path.join(wt, 'added.txt'), 'new file content\n');
  sh(wt, 'add', '-A');
  sh(wt, '-c', 'user.email=t@example.com', '-c', 'user.name=T', 'commit', '-q', '-m', 'feat: work');
  write(path.join(wt, 'working.txt'), 'untracked content\n');
  return { base, root, wt };
}

test('changedFiles: committed-ahead and uncommitted, de-duplicated and labelled (A1)', async () => {
  const { wt } = fixture();
  const files = await changedFiles(wt, 'main');
  const byPath = Object.fromEntries(files.map((f) => [f.path, f.status]));
  assert.deepEqual(Object.keys(byPath).sort(), ['added.txt', 'keep.txt', 'working.txt']);
  assert.equal(byPath['keep.txt'], 'modified', 'a file changed by a commit beyond base');
  assert.equal(byPath['added.txt'], 'added', 'a file added by a commit beyond base');
  assert.equal(byPath['working.txt'], 'added', 'an untracked file seen only in the working tree');
});

test('fileDiffText: before is the content at base, after is what is on disk now, for each of the three kinds (A1)', async () => {
  const { wt } = fixture();
  const keep = await fileDiffText(wt, 'main', 'keep.txt');
  assert.equal(keep.before.trim(), 'line1\nline2\nline3', 'before is the base commit\'s content');
  assert.equal(keep.after, 'line1\nCHANGED\nline3\n', 'after is the current file on disk');

  const added = await fileDiffText(wt, 'main', 'added.txt');
  assert.equal(added.before, '', 'added since base: nothing to show before');
  assert.equal(added.after, 'new file content\n');

  const working = await fileDiffText(wt, 'main', 'working.txt');
  assert.equal(working.before, '', 'never committed: nothing at base either');
  assert.equal(working.after, 'untracked content\n');
});

test('sessionDiff composes status, before/after and fold for every changed file (A1)', async () => {
  const { wt } = fixture();
  const files = await sessionDiff(wt, 'main');
  assert.equal(files.length, 3);
  const byPath = Object.fromEntries(files.map((f) => [f.path, f]));
  assert.equal(byPath['keep.txt'].fold, null, 'ordinary code shows first');
  assert.equal(byPath['keep.txt'].after, 'line1\nCHANGED\nline3\n');
  assert.equal(byPath['added.txt'].status, 'added');
});

test('an uncommitted edit between two reads shows the new content the second time (A2)', async () => {
  const { wt } = fixture();
  const first = await fileDiffText(wt, 'main', 'working.txt');
  assert.equal(first.after, 'untracked content\n');
  write(path.join(wt, 'working.txt'), 'edited after the first read\n');
  const second = await fileDiffText(wt, 'main', 'working.txt');
  assert.equal(second.after, 'edited after the first read\n', 'the second read sees the edit, no poll or timer needed');
  assert.notEqual(first.after, second.after);
});

test('foldOf: tests, lockfiles and generated files fold; ordinary code does not', () => {
  assert.equal(foldOf('src/widget.test.js'), 'test');
  assert.equal(foldOf('src/widget.spec.ts'), 'test');
  assert.equal(foldOf('test/helpers/thing.js'), 'test');
  assert.equal(foldOf('packages/cli/tests/fixture.js'), 'test');
  assert.equal(foldOf('package-lock.json'), 'lockfile');
  assert.equal(foldOf('yarn.lock'), 'lockfile');
  assert.equal(foldOf('pnpm-lock.yaml'), 'lockfile');
  assert.equal(foldOf('Cargo.lock'), 'lockfile');
  assert.equal(foldOf('vendor/thing.lock'), 'lockfile');
  assert.equal(foldOf('dist/bundle.js'), 'generated');
  assert.equal(foldOf('build/out.js'), 'generated');
  assert.equal(foldOf('src/made.js', '// Generated by some-tool\nx'), 'generated');
  assert.equal(foldOf('src/normal.js'), null);
  assert.equal(foldOf('README.md'), null);
});

test('GET /api/sessions/:id/diff serves the home session\'s own changes; an unknown id answers the same 404 as the plain session GET', async () => {
  const base = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'nexus-cli-diff-root-')));
  const root = path.join(base, 'repo');
  fs.mkdirSync(root);
  sh(root, 'init', '-q', '-b', 'main');
  sh(root, 'config', 'user.email', 't@example.com');
  sh(root, 'config', 'user.name', 'T');
  write(path.join(root, 'tracked.txt'), 'before\n');
  sh(root, 'add', '-A');
  sh(root, 'commit', '-q', '-m', 'feat: first');
  write(path.join(root, 'tracked.txt'), 'after\n');
  write(path.join(root, 'untracked.txt'), 'new\n');

  const app = await startServer({ repo: root, provider: fakeProvider(), pollRuns: false, dist: path.join(os.tmpdir(), 'nexus-cli-no-dist') });
  try {
    // 'main' is the home session's own shorthand (fleet.test.mjs uses it the same way); the home session hosts
    // at the repo root with no worktree, so its diff is the repo's own working tree against its base branch.
    const r = await req(app.port, app.token, '/api/sessions/main/diff');
    assert.equal(r.status, 200);
    assert.equal(path.resolve(r.data.cwd), path.resolve(root));
    const byPath = Object.fromEntries(r.data.files.map((f) => [f.path, f]));
    assert.equal(byPath['tracked.txt'].status, 'modified');
    assert.equal(byPath['tracked.txt'].after, 'after\n');
    assert.equal(byPath['untracked.txt'].status, 'added');

    const missing = await req(app.port, app.token, '/api/sessions/no-such-id/diff');
    assert.equal(missing.status, 404);
    assert.equal(missing.data.error, 'no such live session');
  } finally {
    await app.close();
  }
});

test('sessionDiff: a renamed-and-edited file finds its before content at the OLD path, not the new one', async () => {
  const base = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'nexus-cli-diff-rename-')));
  const root = path.join(base, 'repo');
  fs.mkdirSync(root);
  sh(root, 'init', '-q', '-b', 'main');
  sh(root, 'config', 'user.email', 't@example.com');
  sh(root, 'config', 'user.name', 'T');
  write(path.join(root, 'old.txt'), 'line1\nline2\nline3\nline4\nline5\n');
  sh(root, 'add', '-A');
  sh(root, 'commit', '-q', '-m', 'feat: old');

  sh(root, 'mv', 'old.txt', 'new.txt');
  write(path.join(root, 'new.txt'), 'line1\nCHANGED\nline3\nline4\nline5\n');
  sh(root, 'add', '-A');
  sh(root, 'commit', '-q', '-m', 'feat: rename and edit');

  const files = await sessionDiff(root, 'HEAD~1');
  const renamed = files.find((f) => f.path === 'new.txt');
  assert.ok(renamed, 'new.txt shows up in the changed files');
  assert.equal(renamed.status, 'renamed');
  assert.equal(renamed.before.trim(), 'line1\nline2\nline3\nline4\nline5', 'before is the old path\'s content at base, not empty');
  assert.equal(renamed.after, 'line1\nCHANGED\nline3\nline4\nline5\n');
});

test('fileDiffText: a committed symlink never leaks its target\'s content, even when the target lives outside the repo', async () => {
  const base = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'nexus-cli-diff-symlink-')));
  const root = path.join(base, 'repo');
  const secretFile = path.join(base, 'secret.txt');
  write(secretFile, 'TOP SECRET squirrel launch codes\n');
  fs.mkdirSync(root);
  sh(root, 'init', '-q', '-b', 'main');
  sh(root, 'config', 'user.email', 't@example.com');
  sh(root, 'config', 'user.name', 'T');
  write(path.join(root, 'keep.txt'), 'line1\n');
  sh(root, 'add', '-A');
  sh(root, 'commit', '-q', '-m', 'feat: first');

  fs.symlinkSync(secretFile, path.join(root, 'link.txt'));
  sh(root, 'add', '-A');
  sh(root, 'commit', '-q', '-m', 'feat: add symlink');

  const { after } = await fileDiffText(root, 'HEAD~1', 'link.txt');
  assert.doesNotMatch(after, /TOP SECRET/, 'the symlink target\'s content never surfaces through the diff');
});

test('GET /api/sessions/:id/diff masks a vault value in a changed file\'s before/after text (A5)', async () => {
  // Test value only: secret-shaped (8+ characters, not one plain word), never a real token.
  const GH = 'ghp_TESTONLY_a1b2c3d4e5f6g7h8';
  const base = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'nexus-cli-diff-vault-')));
  const root = path.join(base, 'repo');
  fs.mkdirSync(root);
  sh(root, 'init', '-q', '-b', 'main');
  sh(root, 'config', 'user.email', 't@example.com');
  sh(root, 'config', 'user.name', 'T');
  // The kit's own secrets scripts, so the server recognises this repo as having a vault at all.
  fs.cpSync(path.join(KIT, 'templates', 'scripts'), path.join(root, 'scripts'), { recursive: true });
  write(path.join(root, '.gitignore'), '.env\n.env.workspace\n.nexus/\n.owner\n');
  write(path.join(root, 'tracked.txt'), 'before\n');
  sh(root, 'add', '-A');
  sh(root, 'commit', '-q', '-m', 'feat: first');

  // The vault file: untracked (gitignored), never committed, like a real local .env. No manifest declares the name --
  // vaultValues picks up any name the .env file holds regardless (secrets-vault.mjs's status()).
  write(path.join(root, '.env'), `GH_TOKEN=${GH}\n`);
  // An edited tracked file whose new content holds the secret (before/after differ) and a newly added file that
  // holds nothing but the secret (status 'added', before is empty, after is all secret).
  write(path.join(root, 'tracked.txt'), `after ${GH} end\n`);
  write(path.join(root, 'added.txt'), `${GH}\n`);

  const app = await startServer({ repo: root, provider: fakeProvider(), pollRuns: false, dist: path.join(os.tmpdir(), 'nexus-cli-no-dist') });
  try {
    const r = await req(app.port, app.token, '/api/sessions/main/diff');
    assert.equal(r.status, 200);
    const raw = JSON.stringify(r.data);
    assert.ok(!raw.includes(GH), 'the raw vault value never reaches the response');
    assert.match(raw, /\[secret GH_TOKEN\]/, 'the vault value is masked by name in its place');

    const byPath = Object.fromEntries(r.data.files.map((f) => [f.path, f]));
    assert.equal(byPath['tracked.txt'].status, 'modified');
    assert.equal(byPath['tracked.txt'].before.trim(), 'before');
    assert.equal(byPath['tracked.txt'].after, 'after [secret GH_TOKEN] end\n');
    assert.equal(byPath['added.txt'].status, 'added');
    assert.equal(byPath['added.txt'].after, '[secret GH_TOKEN]\n');
  } finally {
    await app.close();
  }
});

// --- a closed chunk's fixed range (spec 96.4, A4) ----------------------------------------------------------

test('parseRange: the archive\'s four shapes -- two-dot for sha..sha, a single commit against its own parent, no commit for the other two', () => {
  assert.deepEqual(parseRange('a1b2c3d..ec8af4d'), { from: 'a1b2c3d', to: 'ec8af4d' });
  assert.deepEqual(parseRange('deleted in a1b2c3d'), { from: 'a1b2c3d^', to: 'a1b2c3d' });
  assert.deepEqual(parseRange('a1b2c3d'), { from: 'a1b2c3d^', to: 'a1b2c3d' });
  assert.equal(parseRange('plan only'), null, 'no commit at all: the Plan never offers this shape');
  assert.equal(parseRange('(this commit)'), null);
  assert.equal(parseRange(''), null);
  assert.equal(parseRange(null), null);
});

/** Two commits: `from` before a chunk's own work, `to` its closing commit -- keep.txt modified, old.txt deleted, new.txt added. */
function rangeFixture() {
  const base = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'nexus-cli-diff-range-')));
  const root = path.join(base, 'repo');
  fs.mkdirSync(root);
  sh(root, 'init', '-q', '-b', 'main');
  sh(root, 'config', 'user.email', 't@example.com');
  sh(root, 'config', 'user.name', 'T');
  write(path.join(root, 'keep.txt'), 'line1\nline2\n');
  write(path.join(root, 'old.txt'), 'going away\n');
  sh(root, 'add', '-A');
  sh(root, 'commit', '-q', '-m', 'feat: before the chunk');
  const from = sh(root, 'rev-parse', 'HEAD');
  write(path.join(root, 'keep.txt'), 'line1\nCHANGED\n');
  write(path.join(root, 'new.txt'), 'added by the chunk\n');
  fs.rmSync(path.join(root, 'old.txt'));
  sh(root, 'add', '-A');
  sh(root, 'commit', '-q', '-m', 'feat: the chunk lands');
  const to = sh(root, 'rev-parse', 'HEAD');
  return { root, from, to };
}

test('rangeDiff: a sha..sha range reads two fixed commits -- modified, added and deleted, never the working tree', async () => {
  const { root, from, to } = rangeFixture();
  const d = await rangeDiff(root, `${from}..${to}`);
  assert.equal(d.from, from);
  assert.equal(d.to, to);
  const byPath = Object.fromEntries(d.files.map((f) => [f.path, f]));
  assert.deepEqual(Object.keys(byPath).sort(), ['keep.txt', 'new.txt', 'old.txt']);
  assert.equal(byPath['keep.txt'].status, 'modified');
  // Both sides come from `git show` here (never disk), which the no-shell git() runner trims -- unlike
  // sessionDiff's `after`, a plain disk read that keeps its trailing newline.
  assert.equal(byPath['keep.txt'].before.trim(), 'line1\nline2');
  assert.equal(byPath['keep.txt'].after.trim(), 'line1\nCHANGED');
  assert.equal(byPath['new.txt'].status, 'added');
  assert.equal(byPath['new.txt'].before, '');
  assert.equal(byPath['new.txt'].after.trim(), 'added by the chunk');
  assert.equal(byPath['old.txt'].status, 'deleted');
  assert.equal(byPath['old.txt'].before.trim(), 'going away');
  assert.equal(byPath['old.txt'].after, '');

  // A working tree edit past the closing commit never leaks into a fixed range's read: history alone, never disk.
  write(path.join(root, 'keep.txt'), 'this edit happened after the chunk closed\n');
  const again = await rangeDiff(root, `${from}..${to}`);
  assert.equal(Object.fromEntries(again.files.map((f) => [f.path, f]))['keep.txt'].after.trim(), 'line1\nCHANGED', 'reads the commit, not the dirty disk');
});

test('rangeDiff: `deleted in <sha>` and a bare single sha both diff that commit against its own parent', async () => {
  const { root, from, to } = rangeFixture();
  const direct = await rangeDiff(root, `${from}..${to}`);
  const viaDeleted = await rangeDiff(root, `deleted in ${to}`);
  const viaBare = await rangeDiff(root, to);
  assert.deepEqual(viaDeleted.files.map((f) => f.path).sort(), direct.files.map((f) => f.path).sort());
  assert.deepEqual(viaBare.files.map((f) => f.path).sort(), direct.files.map((f) => f.path).sort());
});

test('rangeDiff: `plan only` and `(this commit)` name no commit at all -- null, never an empty diff', async () => {
  const { root } = rangeFixture();
  assert.equal(await rangeDiff(root, 'plan only'), null);
  assert.equal(await rangeDiff(root, '(this commit)'), null);
});

test('GET /api/diff serves a closed chunk\'s fixed range; a range with no commit (plan only) answers 404', async () => {
  const { root, from, to } = rangeFixture();
  const app = await startServer({ repo: root, provider: fakeProvider(), pollRuns: false, dist: path.join(os.tmpdir(), 'nexus-cli-no-dist') });
  try {
    const r = await req(app.port, app.token, `/api/diff?range=${encodeURIComponent(`${from}..${to}`)}`);
    assert.equal(r.status, 200);
    const byPath = Object.fromEntries(r.data.files.map((f) => [f.path, f]));
    assert.equal(byPath['keep.txt'].status, 'modified');
    assert.equal(byPath['new.txt'].status, 'added');
    assert.equal(byPath['old.txt'].status, 'deleted');

    const missing = await req(app.port, app.token, `/api/diff?range=${encodeURIComponent('plan only')}`);
    assert.equal(missing.status, 404);
    assert.equal(missing.data.error, 'no commit to diff for this range');
  } finally {
    await app.close();
  }
});
