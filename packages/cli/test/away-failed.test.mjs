// While you were away (spec 95.3, closes A2): the Failed/stalled section (src/screens/away/FailedPanel.jsx) is
// presentational (runs/cause as props, no hooks of its own), so it renders straight from fake rows here, the
// same pattern as test/away-needs.test.mjs and test/cloud-cause-banner.test.mjs. Away.jsx's own wiring (which
// runs count as "every tick failing", and where the section sits) is away/model.js's job, tested in
// away-model.test.mjs — this file only checks what the section itself draws once it is told to.
import './jsx.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

globalThis.window ||= { location: { href: 'http://localhost/' }, history: { replaceState() {} } };

const { FailedPanel } = await import('../src/screens/away/FailedPanel.jsx');

const text = (h) => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const render = (props) => renderToStaticMarkup(createElement(FailedPanel, props));

const cause = {
  key: 'rate-limited', name: 'rate limited',
  sentence: 'The run hit a rate limit (a 429, or the subscription\'s own usage limit) before it could finish.',
  action: 'No action needed -- the next scheduled or chained tick tries again on its own.',
  quote: '429 Too Many Requests', since: '2026-12-23T14:00:00', count: 3, number: 9, url: 'https://github.com/x/y/issues/9',
};

const run = (id, t, d, url) => ({ id, when: '03:30', day: 'tonight', t, d, url });

test('no runs at all: renders nothing, not even the wrapper', () => {
  assert.equal(render({ runs: [] }), '');
  assert.doesNotMatch(render({ runs: [] }), /awy-failed/);
});

test('A2: leading (every tick failed) carries the cause banner above the row list', () => {
  const html = render({ runs: [run('r1', 'Run #42', 'scheduled tick')], cause, now: Date.parse('2026-12-23T18:00:00'), lead: true });
  const t = text(html);
  assert.match(t, /The run hit a rate limit/, 'the cause sentence leads');
  assert.match(t, /Run #42/);
  assert.match(html, /cl-cause/);
  assert.match(html, /awy-failed/);
});

test('not leading (some but not all failed): the section shows, but no cause banner', () => {
  const html = render({ runs: [run('r1', 'Run #42', 'scheduled tick')], cause, now: Date.now(), lead: false });
  assert.doesNotMatch(html, /cl-cause/);
  assert.match(text(html), /Run #42/);
});

test('each row carries when/title/detail and a logs link when the run has a url', () => {
  const html = render({ runs: [run('r1', 'Run #42', 'scheduled tick', 'https://example.com/run/42')] });
  const t = text(html);
  assert.match(t, /03:30/);
  assert.match(t, /tonight/);
  assert.match(t, /Run #42/);
  assert.match(t, /scheduled tick/);
  assert.match(html, /href="https:\/\/example\.com\/run\/42"/);
  assert.match(t, /Logs/);
});

test('a run with no url: no logs link, no crash', () => {
  const html = render({ runs: [run('r1', 'Run #42', 'scheduled tick', '')] });
  assert.doesNotMatch(html, /Logs/);
});

test('leading with no open cause: the banner renders nothing, the row list still does', () => {
  const html = render({ runs: [run('r1', 'Run #42', 'scheduled tick')], cause: null, lead: true });
  assert.doesNotMatch(html, /cl-cause/);
  assert.match(text(html), /Run #42/);
});
