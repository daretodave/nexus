// The Changes view's "Preview undo" (spec 97.4): server/undo.mjs's previewUndo runs the same two guards
// scripts/plan/undo.mjs itself runs (migration, 97.3; conflict, 97.2) purely from git history, never a write.
// Fixture style mirrors diff.test.mjs (a temp git repo, a no-shell git() runner) and reorder.test.mjs (copying the
// kit's own scripts/plan/*.mjs into a fixture repo so the module under test imports the real thing, not a mock).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { previewUndo } from '../server/undo.mjs';
import { startServer } from '../server/server.mjs';

const KIT_SCRIPTS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', 'templates', 'scripts');
const NO_DIST = path.join(os.tmpdir(), 'nexus-cli-no-dist');
const fakeProvider = () => ({ kind: 'fake', send() {}, async interrupt() {}, async stop() {}, async fresh() {} });

const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const write = (f, text) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };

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

/** A fresh repo with the kit's own scripts/plan/undo.mjs (and its siblings, config.mjs/settle.mjs) and an empty
 * plan/ARCHIVE.md, one seed commit. `skipUndoScript` leaves scripts/plan empty, for the "no script" case. */
function repoFixture({ skipUndoScript = false } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nexus-undo-preview-'));
  git(dir, 'init', '-q', '-b', 'main');
  git(dir, 'config', 'user.name', 'T');
  git(dir, 'config', 'user.email', 't@example.com');
  if (!skipUndoScript) {
    fs.mkdirSync(path.join(dir, 'scripts', 'plan'), { recursive: true });
    for (const f of fs.readdirSync(path.join(KIT_SCRIPTS, 'plan'))) fs.copyFileSync(path.join(KIT_SCRIPTS, 'plan', f), path.join(dir, 'scripts', 'plan', f));
    fs.copyFileSync(path.join(KIT_SCRIPTS, 'owner.mjs'), path.join(dir, 'scripts', 'owner.mjs'));
  }
  write(path.join(dir, 'plan', 'ARCHIVE.md'), '# Archive\n\n');
  write(path.join(dir, 'seed.txt'), 'seed\n');
  git(dir, 'add', '-A');
  git(dir, 'commit', '-q', '-m', 'seed');
  return dir;
}

/** One more commit touching `file`, returning its full sha. */
function commitFile(dir, file, content, msg) {
  write(path.join(dir, file), content);
  git(dir, 'add', '-A');
  git(dir, 'commit', '-q', '-m', msg);
  return git(dir, 'rev-parse', 'HEAD');
}

function appendArchiveLine(dir, id, range, { date = '2024-01-01', says = 'did a thing' } = {}) {
  fs.appendFileSync(path.join(dir, 'plan', 'ARCHIVE.md'), `- ${date} · ${id} · ${says} · ${range}\n`);
}

test('previewUndo: both guards clear -- ok:true, naming the range\'s own files and commit count', async () => {
  const dir = repoFixture();
  const c1 = commitFile(dir, 'a.txt', 'a\n', 'feat: a');
  const c2 = commitFile(dir, 'b.txt', 'b\n', 'feat: b');
  appendArchiveLine(dir, '50.1', `${c1}..${c2}`);

  const r = await previewUndo(dir, '50.1');
  assert.equal(r.ok, true);
  assert.deepEqual(r.range, { first: c1, last: c2 });
  assert.deepEqual([...r.files].sort(), ['a.txt', 'b.txt']);
  assert.equal(r.commits, 2);
});

test('previewUndo: a migration anywhere in the range refuses, naming it and pointing to the recovery playbook (A5)', async () => {
  const dir = repoFixture();
  const c1 = commitFile(dir, 'migrations/0001_init.sql', 'create table x;\n', 'feat: a migration');
  appendArchiveLine(dir, '51.1', c1);

  const r = await previewUndo(dir, '51.1');
  assert.equal(r.ok, false);
  assert.deepEqual(r.migrations, ['migrations/0001_init.sql']);
  assert.match(r.reason, /migration/);
  assert.match(r.reason, /playbooks\/recovery\.md/);
});

test('previewUndo: a later chunk touching the same file refuses, naming that chunk', async () => {
  const dir = repoFixture();
  const c1 = commitFile(dir, 'shared.txt', 'v1\n', 'feat: v1');
  appendArchiveLine(dir, '52.1', c1);
  const c2 = commitFile(dir, 'shared.txt', 'v2\n', 'feat: v2 touches it again');
  appendArchiveLine(dir, '52.2', c2);

  const r = await previewUndo(dir, '52.1');
  assert.equal(r.ok, false);
  assert.deepEqual(r.conflicts, ['52.2']);
  assert.match(r.reason, /52\.2/);
  assert.match(r.reason, /isn't the newest/);
});

test('previewUndo: a chunk with no ARCHIVE.md line refuses, naming why -- never an empty diff', async () => {
  const dir = repoFixture();
  const r = await previewUndo(dir, '60.9');
  assert.equal(r.ok, false);
  assert.match(r.reason, /no ARCHIVE\.md line/);
});

test('previewUndo: a repo with no scripts/plan/undo.mjs answers { available: false }, never throws', async () => {
  const dir = repoFixture({ skipUndoScript: true });
  const r = await previewUndo(dir, '50.1');
  assert.deepEqual(r, { available: false });
});

test('GET /api/plan/undo/preview: a clean range answers 200 ok:true; a bad id shape answers 400; no script answers 404', async () => {
  const dir = repoFixture();
  const c1 = commitFile(dir, 'a.txt', 'a\n', 'feat: a');
  appendArchiveLine(dir, '53.1', c1);

  const app = await startServer({ repo: dir, provider: fakeProvider(), pollRuns: false, dist: NO_DIST });
  try {
    const ok = await req(app.port, app.token, '/api/plan/undo/preview?id=53.1');
    assert.equal(ok.status, 200);
    assert.equal(ok.data.ok, true);
    assert.deepEqual(ok.data.files, ['a.txt']);

    const bad = await req(app.port, app.token, '/api/plan/undo/preview?id=not-a-chunk-id');
    assert.equal(bad.status, 400);
  } finally {
    await app.close();
  }

  const noScript = repoFixture({ skipUndoScript: true });
  const app2 = await startServer({ repo: noScript, provider: fakeProvider(), pollRuns: false, dist: NO_DIST });
  try {
    const r = await req(app2.port, app2.token, '/api/plan/undo/preview?id=53.1');
    assert.equal(r.status, 404);
  } finally {
    await app2.close();
  }
});
