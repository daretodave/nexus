// While you were away (spec 95.2, Design-only line, no A-ID): nextUp() reads GET /api/plan's raw shape
// (server/plan.mjs boardFrom) for the chunk /next would build next. Pure rule only — no server, no fixture repo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { nextUp } from '../src/screens/away/model.js';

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
