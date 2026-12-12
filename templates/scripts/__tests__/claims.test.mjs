// claims.mjs over git: the claims branch is a compare-and-swap (two clones racing for one chunk: exactly one wins), a
// contributor claims one chunk (or a package) and never takes the owner's, claims belong to their session, a stale
// claim is reclaimed and a PR'd or held one isn't, an unreadable file is never overwritten, prune and audit drop what
// is done (a pending close counts), claim() refuses an id whose live status (order.mjs's statusOf()) isn't ready, and
// every command speaks JSON with --json. Each case builds scratch repositories in the temp folder: offline, but every
// case spawns git (the opt-in `scripts-git` gate leg). node:test, no deps.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, beforeEach, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { HOOKS_DIR, HOOK_FRESH_MS, PRIVILEGED, TTL_MS, assign, attachPr, audit, claim, fetchClaims, hookProblem, main, parse, prune, pushCount, redrawBoard, release, renew, sessionId, verdict } from '../claims.mjs';

// A git hook's GIT_DIR or GIT_WORK_TREE would point these commands at the real repository: never inherit them.
const ENV = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
for (const k of Object.keys(process.env)) if (k.startsWith('GIT_')) delete process.env[k];

// This repo's own tree names it `claude/`; a copied-in adopter only has `.claude/`.
const up2 = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const HOOKS_DIRNAME = fs.existsSync(path.join(up2, 'claude')) ? 'claude' : '.claude';
const dirs = [];
after(() => {
  for (const d of dirs) fs.rmSync(d, { recursive: true, force: true });
});

function git(cwd, ...args) {
  const res = spawnSync('git', ['-C', cwd, ...args], { encoding: 'utf8', env: ENV });
  if (res.status !== 0) throw new Error(`git ${args.join(' ')}: ${res.stderr}`);
  return res.stdout.trim();
}

let dir, origin, a, b;
function clone(name) {
  const p = path.join(dir, name);
  git(dir, 'clone', '-q', origin, p);
  git(p, 'config', 'user.name', name);
  git(p, 'config', 'user.email', `${name}@example.com`);
  git(p, 'config', 'core.hooksPath', path.join(dir, 'no-hooks'));
  return p;
}

const dev = (who, host = `${who}-pc`, session = `${who}-s1`) => ({ owner: false, who, ip: '10.0.0.2', host, session });
const owner = { owner: true, who: PRIVILEGED, ip: '10.0.0.1', host: 'owner-pc', session: 'loop-a' };
const owner2 = { ...owner, session: 'loop-b' };

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nexus-claims-'));
  dirs.push(dir);
  origin = path.join(dir, 'origin.git');
  git(dir, 'init', '-q', '--bare', '-b', 'main', origin);
  const seed = path.join(dir, 'seed');
  git(dir, 'init', '-q', '-b', 'main', seed);
  fs.mkdirSync(path.join(seed, 'plan', 'pending'), { recursive: true });
  // The roadmap table and each spec below back every id these tests claim, so claim()'s new readiness gate
  // (order.mjs's statusOf(), spec 84) reads 'ready' for them, same as /next would. 61-dep.md is the one spec built
  // to exercise that gate directly: 61.1 is already closed (pending), so 61.2 (needs 61.1) reads ready; 61.3 sits in
  // the README's Held lane, so 61.4 (needs 61.3) never does.
  fs.writeFileSync(
    path.join(seed, 'plan', '16-search.md'),
    '## Chunks\n\n- [ ] **16.1** a · S · closes A1 · needs —\n- [ ] **16.2** b · S · closes A2 · needs —\n- [ ] **16.3** c · S · closes A3 · needs —\n- [ ] **16.4** d · S · closes A4 · needs —\n- [ ] **16.5** e · S · closes A5 · needs —\n- [ ] **16.6** f · S · closes A6 · needs —\n- [ ] **16.7** g · S · closes A7 · needs —\n- [ ] **16.8** h · S · closes A8 · needs —\n- [ ] **16.9** i · S · closes A9 · needs —\n',
  );
  fs.writeFileSync(path.join(seed, 'plan', '37-x.md'), '## Chunks\n\n- [ ] **37.1** a · S · closes A1 · needs —\n- [ ] **37.2** b · S · closes A2 · needs —\n');
  fs.writeFileSync(path.join(seed, 'plan', '39-y.md'), '## Chunks\n\n- [ ] **39.4** a · S · closes A1 · needs —\n');
  fs.writeFileSync(path.join(seed, 'plan', '42-z.md'), '## Chunks\n\n- [ ] **42.5** a · S · closes A1 · needs —\n');
  fs.writeFileSync(
    path.join(seed, 'plan', '61-dep.md'),
    '## Chunks\n\n- [ ] **61.1** a · S · closes A1 · needs —\n- [ ] **61.2** b · S · closes A2 · needs 61.1\n- [ ] **61.3** c · S · closes A3 · needs —\n- [ ] **61.4** d · S · closes A4 · needs 61.3\n',
  );
  fs.writeFileSync(
    path.join(seed, 'plan', 'README.md'),
    '# plan\n\n## Lanes\n\n**Asap**:\n\n- (none)\n\n**Held**:\n\n- 61.3 (blocked for the test)\n\n## Specs\n\n| # | Initiative | Spec | Status | Progress |\n|---|---|---|---|---|\n| 16 | search | [16-search.md](16-search.md) | planned | 0 of 9 |\n| 37 | thirty-seven | [37-x.md](37-x.md) | planned | 0 of 2 |\n| 39 | thirty-nine | [39-y.md](39-y.md) | planned | 0 of 1 |\n| 42 | forty-two | [42-z.md](42-z.md) | planned | 0 of 1 |\n| 61 | dep | [61-dep.md](61-dep.md) | planned | 0 of 4 |\n',
  );
  fs.writeFileSync(path.join(seed, 'plan', 'ARCHIVE.md'), '# Archive\n\n- 2026-10-01 · 16.0 · the first · abc1234\n');
  fs.writeFileSync(path.join(seed, 'plan', 'pending', '61.1.md'), '---\nclose: 61.1\ndate: 2026-10-10\nsays: already done, for the needs check\n---\n');
  git(seed, 'add', '-A');
  git(seed, '-c', 'user.name=s', '-c', 'user.email=s@example.com', 'commit', '-q', '-m', 'seed');
  git(seed, 'push', '-q', origin, 'main');
  a = clone('alex');
  b = clone('sam');
});

describe('the claims branch', () => {
  it('is an orphan branch made by the first claim; a race for one chunk has one winner', async () => {
    assert.equal(fetchClaims(a).tip, null);
    assert.equal((await claim(a, ['16.1'], dev('alex'))).ok, true);
    const { tip, map } = fetchClaims(b);
    assert.deepEqual(Object.keys(map), ['16.1']);
    assert.equal(parse(map['16.1']).who, 'alex');
    assert.deepEqual(git(b, 'ls-tree', '--name-only', tip).split('\n').sort(), ['README.md', 'claims.json']);
    assert.equal(git(b, 'rev-list', '--max-parents=0', tip), tip);
    const lost = await claim(b, ['16.1'], dev('sam'));
    assert.equal(lost.ok, false);
    assert.match(lost.results[0].why, /held by alex/);
  });

  it('a stale local tip loses the push and retries on the new tip, keeping both claims', async () => {
    assert.equal((await claim(a, ['16.1'], dev('alex'))).ok, true);
    fetchClaims(b);
    assert.equal((await claim(a, ['16.2'], dev('alex', 'alex-pc', 'alex-s2'))).ok, true);
    assert.equal((await claim(b, ['16.3'], dev('sam'))).ok, true);
    assert.deepEqual(Object.keys(fetchClaims(a).map), ['16.1', '16.2', '16.3']);
  });

  it('a contributor claims one id per call or a package; the owner claims a group; all or nothing', async () => {
    await assert.rejects(() => claim(a, ['16.1', '16.2'], dev('alex')), /one chunk at a time/);
    await assert.rejects(() => claim(a, ['nonsense'], owner), /not a chunk id/);
    assert.equal((await claim(b, ['16.2'], dev('sam'))).ok, true);
    assert.equal((await claim(a, ['16.1', '16.2', '16.3'], owner)).ok, false);
    assert.deepEqual(Object.keys(fetchClaims(a).map), ['16.2']);
    assert.equal((await claim(a, ['16.1', '16.3'], dev('alex'), { pkg: true })).ok, true);
    assert.deepEqual(Object.keys(fetchClaims(a).map), ['16.1', '16.2', '16.3']);
  });

  it("belongs to its session: one owner loop renews and releases only its own, never a crashed loop's", async () => {
    assert.equal((await claim(a, ['37.1', '37.2'], owner, { now: () => Date.now() - TTL_MS + 60_000 })).ok, true);
    assert.equal((await claim(a, ['39.4'], owner2)).ok, true);
    assert.equal((await claim(a, ['37.1'], owner2)).ok, false);
    assert.deepEqual(renew(a, [], owner2), ['39.4']);
    assert.deepEqual(release(a, ['37.1', '39.4'], owner2), { gone: ['39.4'], kept: ['37.1'] });
    assert.equal((await claim(a, ['37.2'], owner2, { force: true })).results[0].why, 'taken over');
    assert.equal((await claim(a, ['37.1'], owner2, { now: () => Date.now() + 120_000 })).results[0].why, 'reclaimed');
  });

  it('a spec being chunked and its chunks exclude each other; a stale one is reclaimed, a PR kept through renewals', async () => {
    assert.equal((await claim(a, ['06'], owner)).ok, true);
    assert.match((await claim(b, ['06.3'], dev('sam'))).results[0].why, /06 is held/);
    assert.equal((await claim(b, ['16.1'], dev('sam'), { now: () => Date.now() - 2 * TTL_MS })).ok, true);
    assert.equal((await claim(a, ['16.1'], dev('alex'))).results[0].why, 'reclaimed');
    assert.equal(attachPr(a, '16.1', 9, dev('alex')), true);
    assert.equal(attachPr(b, '16.1', 10, dev('sam')), false);
    assert.deepEqual(renew(a, ['16.1'], dev('alex')), ['16.1']);
    assert.equal(parse(fetchClaims(a).map['16.1']).pr, 9);
  });

  it('refuses to write over a claims file it cannot read, rather than wiping it', async () => {
    assert.equal((await claim(a, ['16.1'], dev('alex'))).ok, true);
    const bad = spawnSync('git', ['-C', a, 'hash-object', '-w', '--stdin'], { input: 'not json', encoding: 'utf8', env: ENV }).stdout.trim();
    const tree = spawnSync('git', ['-C', a, 'mktree'], { input: `100644 blob ${bad}\tclaims.json\n`, encoding: 'utf8', env: ENV }).stdout.trim();
    const tip = git(a, 'rev-parse', 'refs/remotes/origin/claims');
    const commit = git(a, 'commit-tree', tree, '-p', tip, '-m', 'broken');
    git(a, 'push', '-q', 'origin', `${commit}:refs/heads/claims`);
    await assert.rejects(() => claim(b, ['16.2'], dev('sam')), /can't be read/);
    assert.equal(git(b, 'rev-parse', 'refs/remotes/origin/claims'), commit);
  });

  it('prune drops merged and closed PRs; a held claim keeps its hold when its PR closes', async () => {
    assert.throws(() => assign(a, ['42.5'], dev('alex'), { to: 'sam', login: 'sam-gh' }), /only the owner/);
    assert.equal(assign(a, ['42.5'], owner, { to: 'sam', login: '@sam-gh' }).ok, true);
    assert.equal((await claim(a, ['42.5'], dev('alex'))).ok, false);
    assert.equal((await claim(b, ['42.5'], dev('sam', 'laptop', 's7'))).results[0].why, 'yours');
    assert.equal(attachPr(b, '42.5', 8, dev('sam', 'laptop', 's8')), true);
    await claim(a, ['16.4'], dev('alex'));
    attachPr(a, '16.4', 6, dev('alex'));
    const states = { 6: 'MERGED', 8: 'CLOSED' };
    assert.deepEqual(prune(a, { prState: (n) => states[n] }).sort(), ['16.4 (PR #6 merged)', '42.5 (PR #8 closed, still held for sam)']);
    assert.deepEqual([parse(fetchClaims(a).map['42.5']).held, parse(fetchClaims(a).map['42.5']).pr], ['sam-gh', null]);
  });

  it('audit: a pending close counts as archived, a chunk no spec lists is gone; --release drops them', async () => {
    const before = pushCount();
    assert.equal((await claim(a, ['16.1', '16.2', '16.9'], owner)).ok, true);
    assert.equal(pushCount(), before + 1);
    // 16.2 closes and 16.9 leaves the spec only after being claimed: both land on main while the claims are
    // still live, so claim() itself never has to refuse them (it saw them open and listed, same as /next would).
    fs.mkdirSync(path.join(a, 'plan', 'pending'), { recursive: true });
    fs.writeFileSync(path.join(a, 'plan', 'pending', '16.2.md'), '---\nclose: 16.2\ndate: 2026-10-10\nsays: b works\n---\n');
    const spec16 = fs.readFileSync(path.join(a, 'plan', '16-search.md'), 'utf8');
    fs.writeFileSync(
      path.join(a, 'plan', '16-search.md'),
      spec16
        .split('\n')
        .filter((l) => !l.includes('**16.9**'))
        .join('\n'),
    );
    git(a, 'add', '-A');
    git(a, '-c', 'user.name=s', '-c', 'user.email=s@example.com', 'commit', '-q', '-m', 'close 16.2, drop 16.9');
    git(a, 'push', '-q', 'origin', 'main');
    const r = audit(a, owner, { prState: () => 'UNKNOWN' });
    assert.deepEqual(r.rows.map((x) => [x.id, x.why]), [['16.1', null], ['16.2', 'archived'], ['16.9', 'gone']]);
    const rel = audit(a, owner, { doRelease: true, prState: () => 'UNKNOWN' });
    assert.deepEqual(rel.released, ['16.2', '16.9']);
    assert.deepEqual(Object.keys(fetchClaims(a).map), ['16.1']);
    const held = { who: 'x', host: 'h', at: new Date(0).toISOString(), session: '', pr: null, held: 'x', base: '' };
    assert.equal(verdict('16.1', held, { archive: '', specs: ['**16.1**'], names: [] }), null);
    // A bare number no spec holds yet is a new spec's reservation (/plot): kept while fresh, gone once stale.
    const fresh = { ...held, held: null, at: new Date().toISOString() };
    assert.equal(verdict('77', fresh, { archive: '', specs: [], names: [] }), null);
    assert.equal(verdict('77', { ...fresh, at: new Date(0).toISOString() }, { archive: '', specs: [], names: [] }), 'gone');
  });

  it("claim() refuses an id whose live status (order.mjs's statusOf()) isn't ready, naming the id and the read", async () => {
    // 61.2 needs 61.1, already closed (pending): the need is genuinely met, so the claim goes through as usual.
    assert.equal((await claim(a, ['61.2'], dev('alex'))).ok, true);
    // 61.3 sits in the README's Held lane: a direct claim of it is refused with that reading.
    const held = await claim(b, ['61.3'], dev('sam'));
    assert.equal(held.ok, false);
    assert.equal(held.results[0].why, 'held');
    // 61.4 needs 61.3, which never clears the Held lane: the claim is refused naming the id and the unmet need,
    // not silently taken (the gap spec 84 closes: claims.mjs claim() used to check ownership only).
    const needs = await claim(b, ['61.4'], dev('sam'));
    assert.equal(needs.ok, false);
    assert.equal(needs.results[0].why, 'needs 61.3');
    // A chunk no spec lists any more (closed, or never existed) reads 'closed', and is refused the same way.
    const closed = await claim(b, ['61.1'], dev('sam'));
    assert.equal(closed.ok, false);
    assert.equal(closed.results[0].why, 'closed');
    // Nothing was written for any of the refused ids.
    assert.deepEqual(Object.keys(fetchClaims(a).map), ['61.2']);
  });

  it('a bare spec number (a spec being chunked, not a chunk) carries no live-status reading: claim() checks it the same as before', async () => {
    // 90 names no spec and no chunk: the readiness gate only reads dotted ids, so this still turns only on
    // idsProblem's shape check and claimInto's own ownership rules, unaffected by spec 84.
    assert.equal((await claim(a, ['90'], owner)).ok, true);
  });
});

describe('the CLI', () => {
  // The hook check is off here (this suite may itself run inside a Claude Code session); its own case turns it on.
  const env = (extra = {}) => ({ ...ENV, NEXUS_SESSION: 'cli-s1', NEXUS_GH_LOGIN: '', NEXUS_CONTRIBUTOR: '', NEXUS_NO_HOOK_CHECK: '1', ...extra });
  const run = async (cwd, argv, extra) => {
    const out = [];
    const code = await main(argv, { cwd, env: env(extra), out: (t) => out.push(t), err: (t) => out.push(t) });
    return { code, out: out.join('\n') };
  };

  it('answers --json for whoami, claim, list, free, renew, release and audit', async () => {
    fs.writeFileSync(path.join(a, '.owner'), '');
    const who = JSON.parse((await run(a, ['whoami', '--json'])).out);
    assert.deepEqual([who.owner, who.who, who.session], [true, PRIVILEGED, 'cli-s1']);
    assert.equal(JSON.parse((await run(a, ['whoami', '--json'], { NEXUS_CONTRIBUTOR: '1' })).out).owner, false);
    const c = await run(a, ['claim', '16.1', '16.3', '--json']);
    assert.equal(c.code, 0);
    assert.deepEqual(JSON.parse(c.out).results.map((x) => x.why), ['free', 'free']);
    const rows = JSON.parse((await run(b, ['list', '--json'])).out);
    assert.deepEqual(rows.map((x) => [x.id, x.state, x.mine]), [['16.1', 'live', false], ['16.3', 'live', false]]);
    assert.equal(JSON.parse((await run(a, ['list', '--json'])).out)[0].mine, true);
    const free = await run(b, ['free', '16.1', '--json']);
    assert.equal(free.code, 1);
    assert.match(JSON.parse(free.out).why, /held by privileged_agent_session/);
    assert.deepEqual(JSON.parse((await run(a, ['renew', '--json'])).out).renewed, ['16.1', '16.3']);
    assert.deepEqual(JSON.parse((await run(a, ['release', '16.3', '--json'])).out), { released: ['16.3'], kept: [] });
    const au = JSON.parse((await run(a, ['audit', '--json'])).out);
    assert.deepEqual(au.rows.map((x) => [x.id, x.why]), [['16.1', null]]);
    assert.match((await run(a, ['claim', '16.2', '--session', 'other'])).out, /16\.2: free/);
    assert.equal((await run(a, ['nope'])).code, 2);
  });

  it("tags a claim with the session's ledger star, shows it in whoami and list, and never orphans an older tag", async () => {
    const ledger = (id, star, state = 'live') => {
      const d = path.join(a, '.nexus', 'sessions');
      fs.mkdirSync(d, { recursive: true });
      fs.writeFileSync(path.join(d, `${id}.json`), JSON.stringify({ id, star, state, claims: id.slice(0, 8) }));
    };
    const tag = (id) => fetchClaims(a).map[id].split('|')[4];
    // No ledger yet: today's tag, no star.
    assert.equal(JSON.parse((await run(a, ['whoami', '--json'])).out).star, '');
    assert.equal((await run(a, ['claim', '16.1'])).code, 0);
    assert.equal(tag('16.1'), 's:cli-s1');
    // The ledger names this session vega: whoami and a new claim carry it, and the older claim stays this session's.
    ledger('cli-s1', 'vega');
    const who = JSON.parse((await run(a, ['whoami', '--json'])).out);
    assert.deepEqual([who.session, who.star], ['cli-s1', 'vega']);
    assert.match((await run(a, ['whoami'])).out, /session cli-s1~vega/);
    assert.equal((await run(a, ['release', '16.1'])).code, 0);
    assert.equal((await run(a, ['claim', '16.1'])).code, 0);
    assert.equal(tag('16.1'), 's:cli-s1~vega');
    const rows = JSON.parse((await run(a, ['list', '--json'])).out);
    assert.deepEqual(rows.map((x) => [x.id, x.session, x.star, x.mine]), [['16.1', 'cli-s1', 'vega', true]]);
    assert.match((await run(b, ['list'])).out, /cli-s1~vega/);
    // An older tag (written before the star) renews and releases by the id alone; the renew gives it the star.
    await run(a, ['claim', '16.3'], { NEXUS_SESSION: 'cli-s2' });
    ledger('cli-s2', 'sirius');
    assert.equal(tag('16.3'), 's:cli-s2');
    assert.deepEqual(JSON.parse((await run(a, ['renew', '--json'], { NEXUS_SESSION: 'cli-s2' })).out).renewed, ['16.3']);
    assert.equal(tag('16.3'), 's:cli-s2~sirius');
    assert.deepEqual(JSON.parse((await run(a, ['release', '16.3', '--json'], { NEXUS_SESSION: 'cli-s2' })).out), { released: ['16.3'], kept: [] });
    // The Claude Code session finds its ledger by the full id; --session finds one by its claims id.
    ledger('abcdef123456', 'polaris');
    assert.equal(JSON.parse((await run(a, ['whoami', '--json'], { NEXUS_SESSION: '', CLAUDE_CODE_SESSION_ID: 'abcdef123456' })).out).star, 'polaris');
    assert.equal(JSON.parse((await run(a, ['whoami', '--json', '--session', 'abcdef12'])).out).star, 'polaris');
    assert.equal(JSON.parse((await run(a, ['whoami', '--json', '--session', 'nobody'])).out).star, '');
    // A session that took a ledger (/reboot-resume, ledger.mjs take) carries that ledger's star: the loop it runs.
    const d = path.join(a, '.nexus', 'sessions');
    fs.writeFileSync(path.join(d, 'taken.json'), JSON.stringify({ id: 'c5b0f488-old', star: 'deneb', state: 'resuming', claims: 'c5b0f488', runner: 'abcdef12' }));
    assert.equal(JSON.parse((await run(a, ['whoami', '--json'], { NEXUS_SESSION: '', CLAUDE_CODE_SESSION_ID: 'abcdef123456' })).out).star, 'deneb');
  });

  it('cuts a full Claude Code session id given to --session to its claims id; keeps any other value whole', async () => {
    const uuid = '3f2a9c1e-7b4d-4e8a-9c0f-1a2b3c4d5e6f';
    // Claimed in that Claude Code session: stored by its first 8.
    assert.equal((await run(a, ['claim', '16.7'], { NEXUS_SESSION: '', CLAUDE_CODE_SESSION_ID: uuid })).code, 0);
    assert.equal(fetchClaims(a).map['16.7'].split('|')[4], 's:3f2a9c1e');
    // A later terminal names the session by its full id: renew and release match it.
    assert.deepEqual(JSON.parse((await run(a, ['renew', '--json', '--session', uuid], { NEXUS_SESSION: 'elsewhere' })).out).renewed, ['16.7']);
    assert.equal(JSON.parse((await run(a, ['whoami', '--json', '--session', uuid])).out).session, '3f2a9c1e');
    assert.deepEqual(JSON.parse((await run(a, ['release', '16.7', '--json', '--session', uuid])).out), { released: ['16.7'], kept: [] });
    // A longer custom name is stored whole, so it is matched whole.
    const name = 'hosted-session-twelve';
    assert.equal((await run(a, ['claim', '16.8'], { NEXUS_SESSION: name })).code, 0);
    assert.deepEqual(JSON.parse((await run(a, ['renew', '--json', '--session', name], { NEXUS_SESSION: 'elsewhere' })).out).renewed, ['16.8']);
    assert.equal(JSON.parse((await run(a, ['whoami', '--json', '--session', `${uuid}x`])).out).session, `${uuid}x`);
    assert.equal((await run(a, ['release', '16.8', '--session', name])).code, 0);
  });

  it('takes the session from NEXUS_SESSION, then the Claude Code session, and dispatches no board unless asked', () => {
    assert.equal(sessionId({ NEXUS_SESSION: 'x1' }), 'x1');
    assert.equal(sessionId({ CLAUDE_CODE_SESSION_ID: 'abcdef123456' }), 'abcdef12');
    assert.match(sessionId({}), /^pid\d+$/);
    const calls = [];
    assert.equal(redrawBoard({ env: {}, run: (...x) => calls.push(x) }), false);
    assert.equal(calls.length, 0);
    assert.equal(redrawBoard({ env: { NEXUS_CLAIMS_BOARD: 'board.yml' }, run: (...x) => (calls.push(x), { status: 0 }) }), true);
    assert.deepEqual(calls[0][1], ['workflow', 'run', 'board.yml', '--ref', 'main']);
  });

  it('whoami warns on stderr, in one line naming NEXUS_SESSION, when the session falls back to the parent pid', async () => {
    const say = async (extra, argv = ['whoami']) => {
      const out = [];
      const err = [];
      const code = await main(argv, { cwd: a, env: env(extra), out: (t) => out.push(t), err: (t) => err.push(t) });
      return { code, out: out.join('\n'), err };
    };
    const bare = await say({ NEXUS_SESSION: '', CLAUDE_CODE_SESSION_ID: '' });
    assert.equal(bare.code, 0);
    assert.match(bare.out, /session pid\d+/);
    assert.equal(bare.err.length, 1);
    assert.doesNotMatch(bare.err[0], /\n/);
    assert.match(bare.err[0], /NEXUS_SESSION/);
    const json = await say({ NEXUS_SESSION: '', CLAUDE_CODE_SESSION_ID: '' }, ['whoami', '--json']);
    assert.match(JSON.parse(json.out).session, /^pid\d+$/);
    assert.equal(json.err.length, 1);
    assert.deepEqual((await say({})).err, []);
    assert.deepEqual((await say({ NEXUS_SESSION: '', CLAUDE_CODE_SESSION_ID: 'abcdef123456' })).err, []);
    assert.deepEqual((await say({ NEXUS_SESSION: '', CLAUDE_CODE_SESSION_ID: '' }, ['whoami', '--session', 'mine'])).err, []);
  });
  it("refuses whoami and claim in a Claude Code session that loaded no hooks; the guard hook's marker, worktree or not, lets it", async () => {
    const SID = 'f00dfeed-0000-4000-8000-000000000001';
    const cc = { NEXUS_NO_HOOK_CHECK: '', CLAUDECODE: '1', CLAUDE_CODE_SESSION_ID: SID, NEXUS_SESSION: '' };
    // No marker: whoami and claim refuse, naming the fix and the override; nothing is claimed; list still reads.
    await assert.rejects(() => run(a, ['whoami'], cc), /loaded no project hooks.*\.claude\/settings\.json.*NEXUS_NO_HOOK_CHECK=1/s);
    await assert.rejects(() => run(a, ['claim', '16.1'], cc), /loaded no project hooks/);
    assert.equal(fetchClaims(a).tip, null);
    assert.equal((await run(a, ['list'], cc)).code, 0);
    // The guard hook, fired in the primary checkout with the session id on stdin, writes the marker there.
    const guard = path.join(up2, HOOKS_DIRNAME, 'hooks', 'guard.mjs');
    const input = JSON.stringify({ session_id: SID, cwd: a, tool_input: { command: 'ls' } });
    const hook = spawnSync(process.execPath, [guard, 'pre-bash'], { cwd: a, input, encoding: 'utf8', env: { ...ENV, CLAUDE_CODE_SESSION_ID: '', CLAUDE_PROJECT_DIR: '' } });
    assert.equal(hook.status, 0, hook.stderr);
    assert.ok(fs.existsSync(path.join(a, HOOKS_DIR, SID)), 'the guard wrote the marker');
    assert.equal(JSON.parse((await run(a, ['whoami', '--json'], cc)).out).session, SID.slice(0, 8));
    // A worktree of that checkout reads the same marker (the primary checkout's .nexus/).
    const wt = path.join(dir, 'wt-a');
    git(a, 'worktree', 'add', '-q', '--detach', wt);
    assert.equal(hookProblem(wt, cc), '');
    assert.equal((await run(wt, ['claim', '16.1'], cc)).code, 0);
    // Another session's marker is not this one's; a stale marker refuses until the hook touches it again.
    assert.match(hookProblem(a, { ...cc, CLAUDE_CODE_SESSION_ID: 'other-session' }), /other-session/);
    const old = (Date.now() - HOOK_FRESH_MS - 60_000) / 1000;
    fs.utimesSync(path.join(a, HOOKS_DIR, SID), old, old);
    assert.match(hookProblem(wt, cc), /loaded no project hooks/);
    // CLAUDECODE with no session id: any fresh marker will do.
    assert.match(hookProblem(a, { ...cc, CLAUDE_CODE_SESSION_ID: '' }), /loaded no project hooks/);
    fs.writeFileSync(path.join(a, HOOKS_DIR, 'some-session'), new Date().toISOString());
    assert.equal(hookProblem(a, { ...cc, CLAUDE_CODE_SESSION_ID: '' }), '');
    // The override, and any shell outside Claude Code, skip the check.
    assert.equal(hookProblem(b, { ...cc, NEXUS_NO_HOOK_CHECK: '1' }), '');
    assert.equal(hookProblem(b, { CLAUDECODE: '', CLAUDE_CODE_SESSION_ID: '' }), '');
    assert.equal((await run(b, ['claim', '16.3'], { ...cc, CLAUDECODE: '', CLAUDE_CODE_SESSION_ID: '', NEXUS_SESSION: 'term-1' })).code, 0);
  });
});
