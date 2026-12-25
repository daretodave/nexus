// The pure rules behind a waiting question's desktop notification (plan/94, A1 + A4 + A5): whether Settings'
// choice allows it, which asks are newly eligible, the body text (built only from an ask's own masked fields),
// the up-to-two action labels, the deadline-minus-a-minute warning time, and the cross-tab election that keeps
// several open tabs to one notification. No DOM, no React effects -- those run in src/ui/ask-notify.js's
// useAskNotify, exercised by hand in the real app (same split tab-signal.test.mjs uses for useTabSignal).
import test from 'node:test';
import assert from 'node:assert/strict';
import { canFire, isElectionWinner, newlyNotifiable, notifyActions, notifyLevelAllows, notifyText, warnAt } from '../src/ui/ask-notify.js';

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
