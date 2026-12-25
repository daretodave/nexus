// While you were away (spec 95.2, closes A4): the needs-you panel is presentational (items in as a prop, no
// hooks of its own), so it renders straight from fake items here — the guarantee that it never holds a different
// count than Oversight lives in Away.jsx calling the very same headsdown-inbox/inboxModel.js collect() Inbox.jsx
// does (see src/screens/Away.jsx), not in this component. Pattern: test/run-now-btn.test.mjs.
import './jsx.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';

globalThis.window ||= { location: { href: 'http://localhost/' }, history: { replaceState() {} } };

const { NeedsYouPanel } = await import('../src/screens/away/NeedsYouPanel.jsx');

const item = (id, q) => ({ id, q });
const routed = (items) => renderToStaticMarkup(createElement(MemoryRouter, null, createElement(NeedsYouPanel, { items })));

test('two items: both show, each its own link into Oversight, no "+N more"', () => {
  const html = routed([item('a', 'Ties on points?'), item('b', 'Which store?')]);
  assert.match(html, /Ties on points\?/);
  assert.match(html, /Which store\?/);
  assert.equal((html.match(/href="\/inbox"/g) || []).length, 2, 'one link per item');
  assert.doesNotMatch(html, /more in Oversight/);
});

test('five items: only three show, the rest behind a +2 more link into Oversight', () => {
  const items = ['a', 'b', 'c', 'd', 'e'].map((id) => item(id, `question ${id}`));
  const html = routed(items);
  assert.match(html, /question a/);
  assert.match(html, /question b/);
  assert.match(html, /question c/);
  assert.doesNotMatch(html, /question d/);
  assert.doesNotMatch(html, /question e/);
  assert.match(html, /\+2 more in Oversight/);
});

test('a long question clips rather than running the row long', () => {
  const long = 'x'.repeat(200);
  const html = routed([item('a', long)]);
  assert.match(html, /x{50,109}…/);
  assert.doesNotMatch(html, new RegExp(`${long}<`));
});

test('zero items: renders nothing, no .awy-needs wrapper at all', () => {
  assert.equal(routed([]), '');
  assert.doesNotMatch(routed([]), /awy-needs/);
});
