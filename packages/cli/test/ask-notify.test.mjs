// The pure rules behind a waiting question's desktop notification (plan/94, A1 + A4 + A5): whether Settings'
// choice allows it, which asks are newly eligible, the body text (built only from an ask's own masked fields),
// the up-to-two action labels, the deadline-minus-a-minute warning time, and the cross-tab election that keeps
// several open tabs to one notification. No DOM, no React effects -- those run in src/ui/ask-notify.js's
// useAskNotify, exercised by hand in the real app (same split tab-signal.test.mjs uses for useTabSignal).
import test from 'node:test';
import assert from 'node:assert/strict';
import { canFire, claim, claimKey, goneIds, isElectionWinner, newlyNotifiable, notifyActions, notifyLevelAllows, notifyText, warnAt } from '../src/ui/ask-notify.js';

test('notifyLevelAllows: off never, all always, noDefault only without a safe default', () => {
  const withDefault = { deadline: 1000 };
  const withoutDefault = { deadline: null };
  assert.equal(notifyLevelAllows('off', withDefault), false);
  assert.equal(notifyLevelAllows('off', withoutDefault), false);
  assert.equal(notifyLevelAllows('all', withDefault), true);
  assert.equal(notifyLevelAllows('all', withoutDefault), true);
  assert.equal(notifyLevelAllows('noDefault', withDefault), false, 'a safe default exists: noDefault skips it');
  assert.equal(notifyLevelAllows('noDefault', withoutDefault), true, 'no safe default: noDefault notifies');
});

test('newlyNotifiable: present now, absent before, and allowed by the level', () => {
  const asks = [{ id: 'a1', deadline: 1000 }, { id: 'a2', deadline: null }, { id: 'a3', deadline: 2000 }];
  assert.deepEqual(newlyNotifiable([], asks, 'all').map((a) => a.id), ['a1', 'a2', 'a3']);
  assert.deepEqual(newlyNotifiable(['a1'], asks, 'all').map((a) => a.id), ['a2', 'a3'], 'already seen: skipped');
  assert.deepEqual(newlyNotifiable([], asks, 'noDefault').map((a) => a.id), ['a2'], 'only the one with no default');
  assert.deepEqual(newlyNotifiable([], asks, 'off'), [], 'off: never notifiable');
  assert.deepEqual(newlyNotifiable([], [], 'all'), [], 'no asks: nothing');
  assert.deepEqual(newlyNotifiable(undefined, null, 'all'), [], 'never throws on missing input');
});

test('goneIds: present before, absent now -- answered or closed everywhere since', () => {
  const asks = [{ id: 'a1' }, { id: 'a3' }];
  assert.deepEqual(goneIds(['a1', 'a2', 'a3'], asks), ['a2'], 'a2 is the only one that left');
  assert.deepEqual(goneIds([], asks), [], 'nothing tracked before: nothing can be gone');
  assert.deepEqual(goneIds(['a1'], asks), [], 'still present: not gone');
  assert.deepEqual(goneIds(['a1', 'a2'], []), ['a1', 'a2'], 'every ask closed at once: all gone');
  assert.deepEqual(goneIds(undefined, null), [], 'never throws on missing input');
  assert.deepEqual(goneIds(null, undefined), [], 'never throws on missing input, either order');
});

test('canFire: only while hidden and already granted -- never asks, never fires on a visible tab', () => {
  assert.equal(canFire({ hidden: true, permission: 'granted' }), true);
  assert.equal(canFire({ hidden: false, permission: 'granted' }), false, 'the tab you are looking at never pops one over itself');
  assert.equal(canFire({ hidden: true, permission: 'default' }), false, 'not decided yet: never fires (and never asks itself)');
  assert.equal(canFire({ hidden: true, permission: 'denied' }), false);
  assert.equal(canFire({}), false, 'nothing given: never throws, never fires');
});

test('notifyText: names the star and the default, from the ask\'s own fields alone', () => {
  const ask = {
    agent: 'vega',
    deadline: 1000,
    questions: [{ question: 'Ties on points?', options: [{ label: 'Goal difference (recommended)' }, { label: 'Head to head' }] }],
  };
  const t = notifyText(ask);
  assert.equal(t.title, 'vega asks');
  assert.equal(t.body, 'Ties on points? — default: Goal difference');
});

test('notifyText: no safe default (deadline null) never claims one, even if options carry a recommendation', () => {
  const ask = { agent: 'deneb', deadline: null, questions: [{ question: 'Name the service?', options: [] }] };
  const t = notifyText(ask);
  assert.equal(t.title, 'deneb asks');
  assert.equal(t.body, 'Name the service?');
});

test('notifyText: several questions in one ask count the rest without printing them', () => {
  const ask = { agent: 'mira', deadline: 5000, questions: [{ question: 'A?', options: ['x (recommended)', 'y'] }, { question: 'B?', options: ['z'] }] };
  const t = notifyText(ask);
  assert.equal(t.body, 'A? (+1 more) — default: x');
});

test('notifyText: missing agent falls back to "nexus", missing question text never throws', () => {
  const t1 = notifyText({ deadline: null, questions: [{ options: [] }] });
  assert.equal(t1.title, 'nexus asks');
  const t2 = notifyText({});
  assert.equal(t2.title, 'nexus asks');
  assert.match(t2.body, /waiting on a question/);
});

test('notifyText: a masked value already in a question\'s text flows through unchanged -- nothing here unmasks it', () => {
  const ask = { agent: 'rigel', deadline: null, questions: [{ question: 'Use the ●●●● token?', options: [] }] };
  assert.equal(notifyText(ask).body, 'Use the ●●●● token?');
});

test('notifyActions: up to two option labels, "(recommended)" stripped, [] without options', () => {
  const ask = { questions: [{ question: 'Pick', options: [{ label: 'A (recommended)' }, 'B', 'C'] }] };
  assert.deepEqual(notifyActions(ask), [{ action: 'A', title: 'A' }, { action: 'B', title: 'B' }]);
  assert.deepEqual(notifyActions({ questions: [{ question: 'x', options: [] }] }), []);
  assert.deepEqual(notifyActions({}), []);
});

test('warnAt: a minute before the deadline, null without one, handles a date string too', () => {
  assert.equal(warnAt({ deadline: 120000 }), 60000);
  assert.equal(warnAt({ deadline: null }), null);
  assert.equal(warnAt({}), null);
  assert.equal(warnAt({ deadline: '2026-01-01T00:02:00.000Z' }), Date.parse('2026-01-01T00:01:00.000Z'));
  assert.equal(warnAt({ deadline: 120000 }, 30000), 90000, 'a custom warn window');
});

test('isElectionWinner: the earliest announcement wins; a tie is broken by token; alone, it always wins', () => {
  const mine = { token: 'b', at: 1000 };
  assert.equal(isElectionWinner(mine, []), true, 'no one else heard from: wins by default');
  assert.equal(isElectionWinner(mine, [{ token: 'z', at: 2000 }]), true, 'earlier at: wins');
  assert.equal(isElectionWinner(mine, [{ token: 'z', at: 500 }]), false, 'a strictly earlier rival: loses');
  assert.equal(isElectionWinner(mine, [{ token: 'a', at: 1000 }]), false, 'a tie on at: the lower token wins, and it is not mine');
  assert.equal(isElectionWinner(mine, [{ token: 'c', at: 1000 }]), true, 'a tie on at: mine is the lower token');
  assert.equal(isElectionWinner(mine, [{ token: 'z', at: 2000 }, { token: 'a', at: 1000 }]), false, 'loses against the field\'s best rival');
});

test('the warn phase is gated by notifyLevelAllows exactly like the first phase (bug: it used to fire unconditionally)', () => {
  const withDefault = { deadline: 1000 }; // warnAt is non-null for this one -- it is the case that used to leak through
  const withoutDefault = { deadline: null };
  assert.equal(warnAt(withDefault) != null, true, 'this ask does have a warn time');
  assert.equal(notifyLevelAllows('off', withDefault), false, 'off: the warn phase must not be scheduled or allowed to fire either');
  assert.equal(notifyLevelAllows('noDefault', withDefault), false, 'noDefault: a safe default exists, so no warning about it being taken');
  assert.equal(notifyLevelAllows('all', withDefault), true, 'all: the warn phase is allowed');
  assert.equal(warnAt(withoutDefault), null, 'no deadline: never a warn phase to gate in the first place');
});

test('claimKey: namespaced per ask id and phase, so "first" and "warn" never collide', () => {
  assert.equal(claimKey('a1', 'first'), 'nexus-ask-notify:a1:first');
  assert.notEqual(claimKey('a1', 'first'), claimKey('a1', 'warn'));
  assert.notEqual(claimKey('a1', 'first'), claimKey('a2', 'first'));
});

test('claim: a fresh key claims', () => {
  assert.deepEqual(claim(null, 'tok-a', 1000, 5000), { token: 'tok-a', at: 1000 });
});

test('claim: held by a rival inside the TTL refuses', () => {
  const stored = { token: 'tok-rival', at: 1000 };
  assert.equal(claim(stored, 'tok-mine', 1500, 5000), null, 'only 500ms old, well inside a 5000ms TTL');
  assert.equal(claim(stored, 'tok-mine', 5999, 5000), null, 'still just inside the TTL');
});

test('claim: held by a rival past the TTL claims (an abandoned/crashed claim is up for grabs again)', () => {
  const stored = { token: 'tok-rival', at: 1000 };
  assert.deepEqual(claim(stored, 'tok-mine', 6001, 5000), { token: 'tok-mine', at: 6001 }, 'just past the TTL');
  assert.deepEqual(claim(stored, 'tok-mine', 60000, 5000), { token: 'tok-mine', at: 60000 }, 'well past the TTL');
});

test('claim: your own token already in the key is still "yours" -- idempotently re-claimable regardless of age', () => {
  const stored = { token: 'tok-mine', at: 1000 };
  assert.deepEqual(claim(stored, 'tok-mine', 1001, 5000), { token: 'tok-mine', at: 1001 }, 'well inside the TTL, and it is mine anyway');
  assert.deepEqual(claim(stored, 'tok-mine', 999999, 5000), { token: 'tok-mine', at: 999999 }, 'long past the TTL, but still my own claim');
});
