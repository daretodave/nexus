// While you were away (spec 95.2, Design-only line, no A-ID): nextUp() reads GET /api/plan's raw shape
// (server/plan.mjs boardFrom) for the chunk /next would build next. Pure rule only — no server, no fixture repo.
//
// Also 95.3 (closes A2): runsSince/isStalled/isFailedOrStalled/allFailing, the Failed/stalled section's own pure
// rules over cloud-settings/rows.js's toRow() shape ({ id, state, startedAt, chips }) — no React, no fs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { allFailing, awayDue, isFailedOrStalled, isStalled, nextUp, runsSince } from '../src/screens/away/model.js';

test('no plan at all: null, never a throw', () => {
  assert.equal(nextUp(null), null);
  assert.equal(nextUp(undefined), null);
  assert.equal(nextUp({ available: false }), null);
});

test('a plan with no next list: null', () => {
  assert.equal(nextUp({ available: true, specs: [], next: [] }), null);
  assert.equal(nextUp({ available: true, specs: [] }), null);
});

test('next[0] whose chunk is found in specs: its title and spec come through', () => {
  const plan = {
    available: true,
    specs: [{ id: '95', title: 'While you were away', chunks: [{ id: '95.2', title: 'Needs-you panel' }, { id: '95.3', title: 'Failed/stalled' }] }],
    next: [{ id: '95.3', spec: '95', lane: 'anytime', eta: '1h' }],
  };
  assert.deepEqual(nextUp(plan), { id: '95.3', title: 'Failed/stalled', spec: '95' });
});

test('next[0] whose chunk is NOT in specs: title falls back to "", never throws', () => {
  const plan = {
    available: true,
    specs: [{ id: '95', title: 'While you were away', chunks: [{ id: '95.2', title: 'Needs-you panel' }] }],
    next: [{ id: '95.9', spec: '95', lane: 'anytime', eta: '1h' }],
  };
  assert.deepEqual(nextUp(plan), { id: '95.9', title: '', spec: '95' });
});

test('next[0] whose spec is not in specs at all: still answers with an empty title', () => {
  const plan = { available: true, specs: [], next: [{ id: '12.1', spec: '12', lane: 'anytime', eta: '1h' }] };
  assert.deepEqual(nextUp(plan), { id: '12.1', title: '', spec: '12' });
});

// ---- 95.3: Failed/stalled, A2 ------------------------------------------------

const run = (id, state, startedAt, chips = []) => ({ id, state, startedAt, chips });

test('runsSince keeps only runs whose startedAt is at or after the window', () => {
  const runs = [
    run('a', 'green', '2026-12-24T10:00:00Z'),
    run('b', 'red', '2026-12-25T10:00:00Z'),
    run('c', 'red', '2026-12-26T10:00:00Z'),
  ];
  const kept = runsSince(runs, Date.parse('2026-12-25T00:00:00Z'));
  assert.deepEqual(kept.map((r) => r.id), ['b', 'c']);
});

test('isStalled: a running run with a "stalled" chip reads as stalled; a red or green run never does', () => {
  assert.equal(isStalled(run('a', 'running', null, [{ kind: 'plain', label: 'stalled · queued over 2 min' }])), true);
  assert.equal(isStalled(run('b', 'running', null, [{ kind: 'parked', label: 'stalled · Run /march · 34m 10s' }])), true);
  assert.equal(isStalled(run('c', 'running', null, [{ kind: 'ci', state: 'running', label: 'running · build' }])), false);
  assert.equal(isStalled(run('d', 'red', null, [{ kind: 'plain', label: 'stalled · queued over 2 min' }])), false);
  assert.equal(isStalled(run('e', 'green', null)), false);
  assert.equal(isStalled(null), false);
});

test('isFailedOrStalled: a red run or a stalled run both count; green/running/idle never do', () => {
  assert.equal(isFailedOrStalled(run('a', 'red', null)), true);
  assert.equal(isFailedOrStalled(run('b', 'running', null, [{ label: 'stalled · queued over 2 min' }])), true);
  assert.equal(isFailedOrStalled(run('c', 'green', null)), false);
  assert.equal(isFailedOrStalled(run('d', 'running', null)), false);
  assert.equal(isFailedOrStalled(run('e', 'idle', null)), false);
});

test('A2: every run in the window failing reads as allFailing — the case that leads the page with its cause', () => {
  assert.equal(allFailing([run('a', 'red', null), run('b', 'red', null)]), true);
});

test('allFailing: one green run among the reds means not every tick failed', () => {
  assert.equal(allFailing([run('a', 'red', null), run('b', 'green', null)]), false);
});

test('allFailing: a stalled-but-running run is not itself a failure, so it is not "every tick failing" either', () => {
  assert.equal(allFailing([run('a', 'red', null), run('b', 'running', null, [{ label: 'stalled · queued over 2 min' }])]), false);
});

test('allFailing: an empty window (nothing ran) is not "every tick failing" — nothing ran, so nothing failed', () => {
  assert.equal(allFailing([]), false);
});

// ---- 95.4: auto-open, A5 -----------------------------------------------------

const EIGHT_HOURS = 8 * 60 * 60 * 1000;

test('awayDue: no mark at all (null) is never due — that is onboarding\'s moment, not this page\'s', () => {
  assert.equal(awayDue(null, Date.now()), false);
  assert.equal(awayDue(undefined, Date.now()), false);
  assert.equal(awayDue('', Date.now()), false);
});

test('awayDue: a mark well under eight hours old is not due', () => {
  const now = Date.parse('2026-12-28T12:00:00Z');
  const lastSeen = new Date(now - (EIGHT_HOURS - 60000)).toISOString();
  assert.equal(awayDue(lastSeen, now), false);
});

test('awayDue: a mark exactly eight hours old, or older, is due', () => {
  const now = Date.parse('2026-12-28T12:00:00Z');
  assert.equal(awayDue(new Date(now - EIGHT_HOURS).toISOString(), now), true);
  assert.equal(awayDue(new Date(now - EIGHT_HOURS - 60000).toISOString(), now), true);
});

test('awayDue: an unparseable mark is never due, never a throw', () => {
  assert.equal(awayDue('not a date', Date.now()), false);
  assert.equal(awayDue('2026-99-99T99:99:99Z', Date.now()), false);
});
