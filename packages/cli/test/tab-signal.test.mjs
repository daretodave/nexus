// The tab's open-question signal (plan/94, A3 and the counting half of A2): the title's count prefix composed with
// a screen's own suffix, the favicon badge label, and the one-time Notification permission gate. Pure logic only —
// no DOM, no React effects (those run in src/ui/tab-signal.js's useTabSignal, exercised by hand in the real app).
import test from 'node:test';
import assert from 'node:assert/strict';
import { badgeLabel, currentTitle, setOpenCount, setTitleSuffix, shouldAskPermission, titleWithCount } from '../src/ui/tab-signal.js';

test('titleWithCount: a prefix only while the count is above zero', () => {
  assert.equal(titleWithCount(0, 'nexus'), 'nexus');
  assert.equal(titleWithCount(1, 'nexus'), '(1) nexus');
  assert.equal(titleWithCount(4, 'Making your idea'), '(4) Making your idea');
});

test('badgeLabel: 1-2 digits, "9+" past nine, null when there is nothing to show', () => {
  assert.equal(badgeLabel(0), null);
  assert.equal(badgeLabel(undefined), null);
  assert.equal(badgeLabel(-1), null);
  assert.equal(badgeLabel(1), '1');
  assert.equal(badgeLabel(9), '9');
  assert.equal(badgeLabel(10), '9+');
  assert.equal(badgeLabel(142), '9+');
});

test('the count prefix and a screen\'s own suffix compose without either clobbering the other', () => {
  setOpenCount(0);
  const before = setTitleSuffix('Making your idea');
  assert.equal(currentTitle(), 'Making your idea', 'no open questions: the suffix alone');
  setOpenCount(3);
  assert.equal(currentTitle(), '(3) Making your idea', 'the count lands in front of whatever suffix is already set');
  const restore = setTitleSuffix('Ready · your idea');
  assert.equal(currentTitle(), '(3) Ready · your idea', 'a new suffix keeps the count that was already there');
  restore();
  assert.equal(currentTitle(), '(3) Making your idea', 'restoring undoes just that one claim, to what came right before it');
  before();
  setOpenCount(0);
});

test('shouldAskPermission: only on the 0 -> >0 edge, only once, only while the browser has not decided', () => {
  assert.equal(shouldAskPermission(1, 0, { permission: 'default', asked: false }), true);
  assert.equal(shouldAskPermission(0, 0, { permission: 'default', asked: false }), false, 'no question yet: never ask on load');
  assert.equal(shouldAskPermission(2, 1, { permission: 'default', asked: false }), false, 'already had one open: not a fresh edge');
  assert.equal(shouldAskPermission(1, 0, { permission: 'granted', asked: false }), false, 'the browser already granted it');
  assert.equal(shouldAskPermission(1, 0, { permission: 'denied', asked: false }), false, 'the browser already refused it: never asks again (A3)');
  assert.equal(shouldAskPermission(1, 0, { permission: 'default', asked: true }), false, 'the backstop flag already recorded a decision');
  assert.equal(shouldAskPermission(1, 0, {}), false, 'no Notification info at all: never throws, never asks');
});
