// CauseBanner (src/screens/CloudLoop.jsx, 91.3 A4): the Cloud loop screen leads with the cause, since when, and
// the action, above the run list -- only while a loop:cause issue from GET /api/cloud's `cause` field is open.
import './jsx.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

globalThis.window ||= { location: { href: 'http://localhost/' }, history: { replaceState() {} } };

const { CauseBanner } = await import('../src/screens/CloudLoop.jsx');

const text = (h) => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const render = (props) => text(renderToStaticMarkup(createElement(CauseBanner, props)));

test('no open cause issue: nothing rendered', () => {
  assert.equal(render({ cause: null, now: Date.now() }), '');
});

test('an open cause issue leads with its sentence, since when, and the action', () => {
  const now = Date.parse('2026-12-23T18:00:00');
  const cause = {
    key: 'rate-limited', name: 'rate limited',
    sentence: 'The run hit a rate limit (a 429, or the subscription\'s own usage limit) before it could finish.',
    action: 'No action needed -- the next scheduled or chained tick tries again on its own.',
    quote: '429 Too Many Requests', since: '2026-12-23T14:00:00', count: 3, number: 9, url: 'https://github.com/x/y/issues/9',
  };
  const html = renderToStaticMarkup(createElement(CauseBanner, { cause, now }));
  const t = text(html);
  assert.match(t, /The run hit a rate limit/);
  assert.match(t, /Action: No action needed/);
  assert.match(t, /429 Too Many Requests/);
  assert.match(html, /cl-cause/);
  assert.match(t, /Issue #9/);
});

test('with no issue url, no link; with no quote, no quote line', () => {
  const cause = { name: 'unknown', sentence: 'The cause could not be identified.', action: 'Read the run log.', quote: null, since: '2026-12-23T14:00:00', count: 1, number: null, url: null };
  const t = render({ cause, now: Date.parse('2026-12-23T18:00:00') });
  assert.doesNotMatch(t, /Issue/);
  assert.doesNotMatch(t, /"/);
});
