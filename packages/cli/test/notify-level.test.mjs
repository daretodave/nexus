// Notifications (spec 94, A1 partial): Settings saves the three-way notification choice per checkout through
// POST /api/prefs (notifyLevel, 'noDefault' by default) — this chunk only stores and shows the choice; 94.3 is
// what actually fires a notification off it.
import './jsx.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { startServer } from '../server/server.mjs';
import { removeTreeSync } from './helpers/tmp.mjs';

const read = (rel) => fs.readFileSync(new URL(rel, import.meta.url), 'utf8');

const NOTIFY_LEVELS = ['all', 'noDefault', 'off'];

function tmpRepo() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nexus-notify-'));
  execFileSync('git', ['init', '-q'], { cwd: dir });
  execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-q', '--allow-empty', '-m', 'init'], { cwd: dir });
  return dir;
}

function req(port, { method = 'GET', pathname, headers = {}, body }) {
  return new Promise((resolve, reject) => {
    const r = http.request({ host: '127.0.0.1', port, method, path: pathname, headers }, (res) => {
      let data = '';
      res.on('data', (d) => { data += d; });
      res.on('end', () => resolve({ status: res.statusCode, data: data ? JSON.parse(data) : null }));
    });
    r.on('error', reject);
    r.end(body);
  });
}

test('POST /api/prefs takes every notify level per checkout, no-safe-default by default, drops anything else', async () => {
  const repo = tmpRepo();
  const provider = () => ({ kind: 'fake', active: false, send() {}, async interrupt() {}, async stop() {}, async fresh() {} });
  const app = await startServer({ repo, provider, pollRuns: false, dist: path.join(os.tmpdir(), 'nexus-cli-no-dist') });
  const { port, token } = app;
  const get = { 'x-nexus-token': token };
  const post = { ...get, 'content-type': 'application/json', origin: `http://127.0.0.1:${port}` };
  const set = (b) => req(port, { method: 'POST', pathname: '/api/prefs', headers: post, body: JSON.stringify(b) });
  try {
    const state = await req(port, { pathname: '/api/state', headers: get });
    assert.equal(state.data.prefs.notifyLevel, 'noDefault', 'no safe default only, by default');
    for (const lvl of NOTIFY_LEVELS) {
      assert.equal((await set({ notifyLevel: lvl })).data.notifyLevel, lvl);
    }
    assert.equal((await set({ notifyLevel: 'nope' })).data.notifyLevel, 'off', 'an unknown level is dropped, the saved one stays');
    assert.equal((await set({ notifyLevel: '' })).data.notifyLevel, 'off');
    const saved = JSON.parse(fs.readFileSync(path.join(repo, '.git', 'nexus-gui.json'), 'utf8'));
    assert.equal(saved.notifyLevel, 'off', 'kept in the checkout\'s own prefs');
  } finally {
    await app.close();
    removeTreeSync(repo);
  }
});

test('Settings\' control: three radios with one-line explanations, no-safe-default checked by default', async () => {
  // .jsx loads through test/jsx.mjs's hooks, registered before this dynamic import.
  const { NotifyLevels, NOTIFY_CHOICES, shownNotifyLevel } = await import('../src/screens/cloud-settings/notify-level.jsx');
  const html = (props) => renderToStaticMarkup(createElement(NotifyLevels, props));
  assert.deepEqual(NOTIFY_CHOICES.map((c) => c.value), ['all', 'noDefault', 'off']);
  for (const c of NOTIFY_CHOICES) assert.ok(c.sub && !c.sub.includes('\n'), `${c.label} has a one-line explanation`);

  const def = html({ value: undefined });
  assert.equal((def.match(/type="radio"/g) || []).length, 3);
  assert.match(def, /role="radiogroup" aria-label="Notify for a waiting question"/);
  assert.match(def, /checked="" value="noDefault"/);
  assert.equal(shownNotifyLevel('nope'), 'noDefault');

  const all = html({ value: 'all' });
  assert.match(all, /checked="" value="all"/);

  const src = read('../src/screens/Settings.jsx');
  assert.match(src, /Notifications/);
  assert.match(src, /api\('\/api\/prefs', \{ notifyLevel: level \}\)/);
  assert.match(src, /import '\.\.\/styles\/notify-level\.css'/);
  const css = read('../src/styles/notify-level.css');
  assert.doesNotMatch(css, /#[0-9a-fA-F]{3,8}\b/, 'tokens only, so both themes follow');
});
