// While you were away (spec 95, A1 + A3): plan/ARCHIVE.md and plan/DIGEST.md, read and shaped by buildAway()
// (server/away.mjs), then one check that GET /api/away actually wires it. No gh, no model, no provider needed.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import { startServer } from '../server/server.mjs';
import { removeTree } from './helpers/tmp.mjs';
import {
  buildAway, dayOf, entriesSince, feedLineFor, groupBySpec, isFresh, parseArchive, parseDigest,
} from '../server/away.mjs';

const NO_DIST = path.join(os.tmpdir(), 'nexus-cli-no-dist');
const DAY = 24 * 60 * 60 * 1000;

const ARCHIVE = [
  '# Archive', '',
  '- 2026-12-20 · 60 · something older than the window · 11111111..11111111',
  '- 2026-12-24 · 95.1 · Core page ships the headline and the shipped list · aaaaaaa1..aaaaaaa2',
  '- 2026-12-24 · 95.2 · Needs-you panel lands beside it · bbbbbbb1..bbbbbbb1',
  '- 2026-12-25 · 95 · spec complete: while you were away, the core page and its panels · (this commit)',
  '',
].join('\n');

const DIGEST_FRESH = [
  '# Digest — 2026-12-25', '',
  '## Headline', '',
  'A quiet morning: nothing chunked and ready, three chunks of',
  "spec 95 landed overnight on the owner's own review.", '',
  '## While you were out', '', 'nothing else here matters for this test', '',
].join('\n');

const DIGEST_DEAD = [
  '# Digest — 2026-12-10', '',
  '## Headline', '',
  'An old headline that should never lead once the page is this stale.', '',
].join('\n');

// ---- pure rules -------------------------------------------------------------

test('parseArchive reads date, spec and commits, grouping a chunk id under its bare spec id', () => {
  const entries = parseArchive(ARCHIVE);
  assert.deepEqual(entries.map((e) => [e.date, e.id, e.specId, e.commits]), [
    ['2026-12-20', '60', '60', '11111111..11111111'],
    ['2026-12-24', '95.1', '95', 'aaaaaaa1..aaaaaaa2'],
    ['2026-12-24', '95.2', '95', 'bbbbbbb1..bbbbbbb1'],
    ['2026-12-25', '95', '95', '(this commit)'],
  ]);
  assert.equal(entries[1].sentence, 'Core page ships the headline and the shipped list');
});

test('a blank line, a title line and prose with no leading "- YYYY-MM-DD" are skipped, never thrown on', () => {
  assert.deepEqual(parseArchive('# Archive\n\nnot a line\n- nope\n'), []);
  assert.deepEqual(parseArchive(''), []);
});

test('entriesSince keeps a day on or after the window, by calendar day (ARCHIVE.md has no finer grain)', () => {
  const entries = parseArchive(ARCHIVE);
  const since = Date.parse('2026-12-24T18:00:00Z'); // mid-day: still keeps every entry dated that day
  const kept = entriesSince(entries, since);
  assert.deepEqual(kept.map((e) => e.id), ['95.1', '95.2', '95']);
  assert.equal(dayOf(since), '2026-12-24');
});

test('A1: three chunks closed since the last visit group under their spec, newest first', () => {
  const entries = entriesSince(parseArchive(ARCHIVE), Date.parse('2026-12-21T00:00:00Z'));
  const groups = groupBySpec(entries);
  assert.equal(groups.length, 1);
  assert.equal(groups[0].spec, '95');
  assert.deepEqual(groups[0].entries.map((e) => e.id), ['95', '95.2', '95.1']); // newest first within the spec
  assert.equal(groups[0].entries.length, 3);
});

test('A3: a digest heading two days stale reads as dead (fresh=false) but its date still comes through', () => {
  const digest = parseDigest(DIGEST_DEAD);
  assert.equal(digest.date, '2026-12-10');
  const now = Date.parse('2026-12-25T00:00:00Z'); // 15 days later
  assert.equal(isFresh(digest.date, now), false);
});

test('a fresh digest (written today) reads fresh, and its headline comes through as one line', () => {
  const digest = parseDigest(DIGEST_FRESH);
  assert.equal(digest.date, '2026-12-25');
  const now = Date.parse('2026-12-25T06:00:00Z');
  assert.equal(isFresh(digest.date, now), true);
  assert.match(digest.headline, /^A quiet morning:.*review\.$/);
});

test('a missing or unreadable digest has never been one: no date, no headline, never a throw', () => {
  assert.deepEqual(parseDigest(''), { date: null, headline: null });
  assert.deepEqual(parseDigest(null), { date: null, headline: null });
  assert.deepEqual(parseDigest('not a digest at all'), { date: null, headline: null });
});

test('feedLineFor overlays the feed\'s own line only when a commit sha matches; otherwise null', () => {
  const entry = { commits: 'aaaaaaa1..aaaaaaa2' };
  const hit = feedLineFor(entry, [{ line: 'Shipped the core page, plainly.', commits: [{ oid: 'aaaaaaa2bbbbbbb' }] }]);
  assert.equal(hit, 'Shipped the core page, plainly.');
  assert.equal(feedLineFor(entry, [{ line: 'unrelated', commits: [{ oid: 'ffffffff' }] }]), null);
  assert.equal(feedLineFor({ commits: '(this commit)' }, [{ line: 'x', commits: [{ oid: 'aaaaaaa2' }] }]), null);
});

// ---- buildAway: the whole payload --------------------------------------------

test('buildAway: A1 end to end — three chunks since the window, with their commits, grouped by spec', () => {
  const out = buildAway({ archiveText: ARCHIVE, digestText: DIGEST_FRESH, since: '2026-12-21T00:00:00.000Z', now: Date.parse('2026-12-25T06:00:00Z') });
  assert.equal(out.empty, false);
  assert.equal(out.shipped.length, 1);
  assert.equal(out.shipped[0].spec, '95');
  assert.deepEqual(out.shipped[0].entries.map((e) => [e.id, e.commits]), [
    ['95', '(this commit)'],
    ['95.2', 'bbbbbbb1..bbbbbbb1'],
    ['95.1', 'aaaaaaa1..aaaaaaa2'],
  ]);
  assert.equal(out.headline.fresh, true);
  assert.match(out.headline.text, /A quiet morning/);
});

test('buildAway: A3 end to end — dead digest still loads and names the last one\'s date, not its headline', () => {
  const out = buildAway({ archiveText: ARCHIVE, digestText: DIGEST_DEAD, since: '2026-12-24T00:00:00.000Z', now: Date.parse('2026-12-25T06:00:00Z') });
  assert.equal(out.headline.fresh, false);
  assert.equal(out.headline.date, '2026-12-10');
  assert.equal(out.headline.text, null);
  assert.equal(out.headline.ever, true);
  // the page still has shipped entries in the window regardless of the digest's own health
  assert.ok(out.shipped.length > 0);
});

test('buildAway: no digest file at all says there has never been one, not a crash', () => {
  const out = buildAway({ archiveText: ARCHIVE, digestText: '', since: '2026-12-24T00:00:00.000Z' });
  assert.equal(out.headline.ever, false);
  assert.equal(out.headline.date, null);
  assert.equal(out.headline.fresh, false);
});

test('buildAway: an empty night says nothing shipped, and why — the fresh headline\'s own words when there is one', () => {
  const out = buildAway({ archiveText: ARCHIVE, digestText: DIGEST_FRESH, since: '2026-12-26T00:00:00.000Z', now: Date.parse('2026-12-26T06:00:00Z') });
  assert.equal(out.empty, true);
  assert.deepEqual(out.shipped, []);
  assert.match(out.emptyReason, /Nothing shipped since 2026-12-26/);
  assert.match(out.emptyReason, /A quiet morning/);
});

test('buildAway: an empty night with no fresh digest still says why, plainly', () => {
  const out = buildAway({ archiveText: ARCHIVE, digestText: '', since: '2026-12-26T00:00:00.000Z', now: Date.parse('2026-12-26T06:00:00Z') });
  assert.equal(out.empty, true);
  assert.match(out.emptyReason, /No fresh digest explains why/);
});

test('buildAway: no since given defaults to the last day (DEFAULT_WINDOW_MS ago), never a crash', () => {
  const now = Date.parse('2026-12-25T06:00:00Z');
  const out = buildAway({ archiveText: ARCHIVE, digestText: '', now });
  assert.equal(out.since, new Date(now - DAY).toISOString());
});

// ---- GET /api/away wiring -----------------------------------------------------

function fixtureRepo() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nexus-away-'));
  execFileSync('git', ['init', '-q', '-b', 'main'], { cwd: dir });
  fs.mkdirSync(path.join(dir, 'plan'));
  fs.writeFileSync(path.join(dir, 'plan', 'ARCHIVE.md'), ARCHIVE);
  fs.writeFileSync(path.join(dir, 'plan', 'DIGEST.md'), DIGEST_DEAD);
  return dir;
}

function get(app, pathname) {
  return new Promise((resolve, reject) => {
    const r = http.request({ host: '127.0.0.1', port: app.port, path: pathname, headers: { host: `127.0.0.1:${app.port}`, 'x-nexus-token': app.token } }, (res) => {
      let data = '';
      res.on('data', (d) => { data += d; });
      res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(data) }));
    });
    r.on('error', reject);
    r.end();
  });
}

test('GET /api/away reads plan/ARCHIVE.md and plan/DIGEST.md off the real repo', async () => {
  const dir = fixtureRepo();
  const app = await startServer({ repo: dir, provider: { kind: 'fake', send() {}, async interrupt() {}, async stop() {}, async fresh() {} }, pollRuns: false, dist: NO_DIST });
  try {
    const { status, body } = await get(app, `/api/away?since=${encodeURIComponent('2026-12-21T00:00:00.000Z')}`);
    assert.equal(status, 200);
    assert.equal(body.shipped[0].spec, '95');
    assert.deepEqual(body.shipped[0].entries.map((e) => e.id), ['95', '95.2', '95.1']);
    // the fixture's own digest is 15 days stale by the time this runs for real, so this only pins what buildAway
    // itself would: a date comes through, whether or not it is fresh today.
    assert.equal(body.headline.date, '2026-12-10');
    assert.equal(body.headline.ever, true);
  } finally {
    await removeTree(dir, { stop: [() => app.close()] });
  }
});

test('GET /api/away with no plan/ files at all still answers 200, empty and honest', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nexus-away-empty-'));
  execFileSync('git', ['init', '-q', '-b', 'main'], { cwd: dir });
  const app = await startServer({ repo: dir, provider: { kind: 'fake', send() {}, async interrupt() {}, async stop() {}, async fresh() {} }, pollRuns: false, dist: NO_DIST });
  try {
    const { status, body } = await get(app, '/api/away');
    assert.equal(status, 200);
    assert.equal(body.empty, true);
    assert.equal(body.headline.ever, false);
  } finally {
    await removeTree(dir, { stop: [() => app.close()] });
  }
});
