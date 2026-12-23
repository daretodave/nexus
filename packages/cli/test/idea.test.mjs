// Make (server/idea.mjs): what the box does per folder, versions and going back, what goes online and what never does,
// and the preview's own origin.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createIdea, createPreview, ideaFolder, isDressed, kindOf, mayServe, readMarker, readSpec } from '../server/idea.mjs';
import { gitRun, initRepo } from '../server/repo-start.mjs';
import { SPARKS, doingOf, doneLine, headOf, saidOf, stageOf } from '../src/screens/make/model.js';

const dir = (t) => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'nexus-idea-'));
  t.after(() => fs.rmSync(d, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }));
  return d;
};
const put = (d, f, s) => { fs.mkdirSync(path.dirname(path.join(d, f)), { recursive: true }); fs.writeFileSync(path.join(d, f), s); };
const git = (d, ...a) => execFileSync('git', a, { cwd: d, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const until = async (fn) => { for (let i = 0; i < 200; i += 1) { if (await fn()) return; await new Promise((r) => setTimeout(r, 20)); } assert.fail('it never came'); };
const get = (url, headers = {}) => new Promise((ok, no) => {
  const u = new URL(url);
  http.get({ host: u.hostname, port: u.port, path: url.slice(u.origin.length), headers }, (r) => { let s = ''; r.on('data', (x) => { s += x; }); r.on('end', () => ok({ status: r.statusCode, body: s, headers: r.headers })); }).on('error', no);
});

const SPEC = '# Tide Clock\n> For my kitchen.\n\n## What it does\n- [x] Shows the tide\n- [ ] Remembers it\n\n## I assumed\n- One hand\n\n## Not yet\n- No alarm\n';

/** An idea over a real folder and real git, with a session that writes when told to and a GitHub that only notes. */
function rig(t, { adopted = false, gh = { installed: true, signedIn: true, login: 'ada', id: 7 }, taken = [] } = {}) {
  const repo = dir(t);
  const sent = [];
  const calls = [];
  const pushes = [];
  const started = [];
  const session = { id: 's1', claude: 'c1', busy: false, async send(p) { sent.push(p); this.busy = true; } };
  const info = async () => ({ place: fs.existsSync(path.join(repo, '.git')) ? 'local' : 'none', isGit: fs.existsSync(path.join(repo, '.git')), adopted, name: 'tide' });
  const run = async (cmd, args, o = {}) => {
    calls.push([cmd, ...args].join(' '));
    const ok = (stdout) => ({ ok: true, stdout, stderr: '' });
    if (args[0] === 'repo') return ok('');
    if (args.includes('POST')) { assert.deepEqual(JSON.parse(o.input), { source: { branch: 'main', path: '/' } }); return ok('{"html_url":"https://ada.github.io/tide-clock/"}'); }
    const name = /^repos\/ada\/([\w-]+)$/.exec(args[1])?.[1];
    return name && taken.includes(name) ? ok('{}') : { ok: false, stdout: '', stderr: 'HTTP 404: Not Found' };
  };
  const idea = createIdea({
    repo, info, run, everyMs: 10,
    initRepo: (b) => initRepo(repo, b, { run: async () => ({ ok: false, missing: true, stdout: '', stderr: '' }), home: os.homedir() }),
    probe: async () => ({ gh }),
    open: async () => session,
    startSession: async (b) => { started.push(b.prompt); return { status: 200, id: 'n1' }; },
    origins: () => ['http://127.0.0.1:1'],
    git: async (cwd, args, o) => { if (args.includes('push')) { pushes.push(args); return { ok: true, out: '', err: '' }; } return gitRun(cwd, args, o); },
  });
  t.after(() => idea.close());
  const turn = async (files) => {
    const n = readMarker(repo).versions.length;
    for (const [f, s] of Object.entries(files)) put(repo, f, s);
    session.busy = false;
    await until(() => readMarker(repo).versions.length > n);
  };
  return { repo, idea, session, sent, calls, pushes, started, turn };
}

test('the box follows the folder: new, planned, a branch, or a plain no', (t) => {
  const d = dir(t);
  assert.equal(kindOf(d, { place: 'none' }).kind, 'new');
  put(d, 'README.md', 'hi');
  put(d, 'spec.md', '# mine');
  assert.equal(kindOf(d, { place: 'local' }).kind, 'new', 'words about a project are not a project');
  put(d, 'src/app.js', '1');
  assert.equal(kindOf(d, { place: 'local', lastCommit: 'abc x' }).kind, 'change');
  assert.equal(kindOf(d, { place: 'none' }).kind, 'blocked', 'unsaved files are never built over');
  assert.equal(kindOf(d, { place: 'local', adopted: true }).kind, 'plan');
  assert.match(kindOf(d, { place: 'nested', top: '/up' }).why, /\/up/);
  assert.equal(kindOf(d, { place: 'refused' }).kind, 'blocked');
});

test('spec.md reads as the screen draws it', () => {
  const s = readSpec(SPEC);
  assert.deepEqual([s.title, s.line], ['Tide Clock', 'For my kitchen.']);
  assert.deepEqual(s.does, [{ t: 'Shows the tide', done: true }, { t: 'Remembers it', done: false }]);
  assert.deepEqual([s.assumed, s.later], [['One hand'], ['No alarm']]);
  assert.deepEqual(readSpec('').does, []);
});

test('one press starts it; each finished turn is a version; going back is a version too', async (t) => {
  const r = rig(t);
  assert.equal((await r.idea.start({ text: ' x ' })).status, 400);
  assert.deepEqual(await r.idea.start({ text: 'a tide clock' }), { status: 200, kind: 'new', session: 's1' });
  assert.match(r.sent[0], /<idea>\na tide clock\n<\/idea>/);
  assert.equal((await r.idea.view()).made.busy, true);
  assert.equal((await r.idea.start({ text: 'another one' })).status, 409, 'one folder, one idea');
  await r.turn({ 'spec.md': SPEC, 'index.html': '<head></head>one', 'extra.css': 'x' });
  await r.idea.more({ text: 'make it red' });
  assert.match(r.sent[1], /<wish>\nmake it red\n<\/wish>/);
  assert.equal((await r.idea.back({ n: 1 })).status, 409, 'not while it works');
  fs.rmSync(path.join(r.repo, 'extra.css'));
  await r.turn({ 'index.html': '<head></head>two', 'more.js': '2' });
  assert.deepEqual(await r.idea.back({ n: 1 }), { status: 200, n: 3 });
  assert.equal(fs.readFileSync(path.join(r.repo, 'index.html'), 'utf8'), '<head></head>one');
  assert.ok(fs.existsSync(path.join(r.repo, 'extra.css')));
  assert.ok(!fs.existsSync(path.join(r.repo, 'more.js')));
  assert.equal((await r.idea.back({ n: 2 })).n, 4, 'and forward again');
  assert.equal(fs.readFileSync(path.join(r.repo, 'index.html'), 'utf8'), '<head></head>two');
  assert.equal((await r.idea.view()).made.versions[2].back, 1);
  assert.equal(git(r.repo, 'status', '--porcelain'), '', 'nothing of nexus shows in git');
});

test('a turn that wrote nothing is no version, and trying again starts over from the idea', async (t) => {
  const r = rig(t);
  await r.idea.start({ text: 'a tide clock' });
  r.session.busy = false;
  await until(async () => !(await r.idea.view()).made.busy);
  await new Promise((ok) => setTimeout(ok, 60));
  await until(async () => !(await r.idea.view()).made.busy);
  const { made } = await r.idea.view();
  assert.deepEqual([made.versions.length, made.preview, stageOf(made)], [0, null, 'stuck']);
  await r.idea.more({ text: 'a tide clock' });
  assert.match(r.sent[1], /<idea>\na tide clock\n<\/idea>/);
});

test('a repo on nexus gets the idea planned and built; it never becomes a new thing there', async (t) => {
  const r = rig(t, { adopted: true });
  assert.equal((await r.idea.start({ text: 'export\nas PDF' })).kind, 'plan');
  assert.deepEqual(r.started, ['/plot asap export as PDF and do']);
  assert.equal(readMarker(r.repo), null);
});

test('online: only on a yes, one commit of the files, no history, no email, and later versions wait', async (t) => {
  const r = rig(t, { taken: ['tide-clock'] });
  await r.idea.start({ text: 'a tide clock for my secret kitchen' });
  assert.equal((await r.idea.share({ confirm: true })).status, 409, 'nothing finished yet');
  await r.turn({ 'spec.md': SPEC, 'index.html': '<head></head>one' });
  assert.equal((await r.idea.share({})).status, 400);
  assert.equal(r.calls.length, 0, 'GitHub hears nothing before the yes');
  const s = await r.idea.share({ confirm: true });
  assert.equal(s.url, 'https://ada.github.io/tide-clock/');
  assert.ok(r.calls.includes('gh repo create ada/tide-clock-2 --public'), 'a name in use is never touched');
  const sha = r.pushes[0].at(-1).split(':')[0];
  assert.ok(!r.pushes[0].some((a) => /force|^\+/.test(a)));
  assert.equal(git(r.repo, 'log', '--format=%an|%ae|%s|%P', sha), 'ada|7+ada@users.noreply.github.com|version 1|');
  await r.idea.more({ text: 'red' });
  await r.turn({ 'index.html': '<head></head>two' });
  assert.equal(r.pushes.length, 1, 'a new version stays here until the next press');
  assert.equal((await r.idea.view()).made.share.n, 1);
  await r.idea.share({ confirm: true });
  assert.equal(git(r.repo, 'log', '-1', '--format=%P', r.pushes[1].at(-1).split(':')[0]), sha);
  assert.equal(r.calls.filter((c) => c.includes('repo create')).length, 1);
});

test('signed out of GitHub, it says what to do and changes nothing', async (t) => {
  const r = rig(t, { gh: { installed: true, signedIn: false } });
  await r.idea.start({ text: 'a tide clock' });
  await r.turn({ 'index.html': 'x' });
  assert.match((await r.idea.share({ confirm: true })).error, /gh auth login/);
  assert.equal(readMarker(r.repo).share, undefined);
});

test('the preview: this folder only, never a dot file or a link out, framed by nexus alone, errors reported', async (t) => {
  const d = dir(t);
  const out = dir(t);
  put(out, 'key.txt', 'secret');
  put(d, 'index.html', '<!doctype html><head><title>x</title></head>');
  put(d, '.env', 'KEY=1');
  put(d, '.nexus/server.json', '{}');
  try { fs.symlinkSync(out, path.join(d, 'away'), 'junction'); } catch { /* no links on this machine */ }
  const p = await createPreview({ root: d, framedBy: ['http://127.0.0.1:5'] });
  t.after(() => p.close());
  const page = await get(p.url);
  assert.match(page.body, /^<!doctype html><head><script>.*nexus:'broke'.*<\/script><title>x/);
  assert.equal(page.headers['content-security-policy'], 'frame-ancestors http://127.0.0.1:5');
  assert.ok(!fs.readFileSync(path.join(d, 'index.html'), 'utf8').includes('script'), 'the file itself is untouched');
  for (const bad of ['.env', '.nexus/server.json', '%2e%2e/key.txt', '..%5ckey.txt', 'away/key.txt', '.git/config', 'nope.html', '%zz']) {
    const r = await get(p.url + bad);
    assert.ok(r.status >= 400 && !/secret|KEY/.test(r.body), `${bad} -> ${r.status}`);
  }
  assert.equal((await get(p.url, { host: 'evil.example' })).status, 403);
  assert.deepEqual(['a/b.js', '.env', 'a/.b/c', 'node_modules/x', ''].map(mayServe), [true, false, false, false, false]);
});

test('a first draft is shown once its stylesheet is there', (t) => {
  const d = dir(t);
  put(d, 'index.html', '<link rel="icon" href="i.svg"><link href="css/a.css?v=1" rel="stylesheet">');
  assert.equal(isDressed(d, 'index.html'), false);
  put(d, 'css/a.css', 'x');
  assert.equal(isDressed(d, 'index.html'), true);
});

test('npx make: a new folder named after the idea, never one that exists', (t) => {
  const d = dir(t);
  assert.equal(path.basename(ideaFolder(d, 'A tide clock for my kitchen!')), 'tide-clock-kitchen');
  assert.equal(path.basename(ideaFolder(d, 'a TIDE clock for the kitchen')), 'tide-clock-kitchen-2');
  assert.equal(path.basename(ideaFolder(d, '../..')), 'my-idea');
  assert.equal(path.basename(ideaFolder(d, '潮')), 'my-idea-2');
});

test('the words on the screen stand on facts', () => {
  const made = (o) => ({ busy: true, preview: null, spec: null, versions: [], ...o });
  assert.deepEqual([made(), made({ spec: { title: 'T' } }), made({ preview: 'u' }), made({ busy: false }), made({ busy: false, preview: 'u' })].map(stageOf), ['read', 'write', 'build', 'stuck', 'ready']);
  assert.equal(headOf(made({ preview: 'u', versions: [1] })), 'Changing it');
  assert.equal(doneLine(readSpec(SPEC)), '1 of 2 built');
  const tx = [{ kind: 'user' }, { kind: 'text', text: 'Hello.' }, { kind: 'tool', name: 'Write', summary: 'C:\\x\\index.html' }];
  assert.equal(doingOf(tx), 'Writing index.html');
  assert.deepEqual(saidOf(tx), { text: 'Hello.', error: false });
  assert.equal(saidOf([...tx, { kind: 'user' }]), null, 'old words are not an answer to a new wish');
  assert.ok(SPARKS.every((s) => s.idea.length > 40));
});
