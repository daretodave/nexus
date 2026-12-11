// RunNowBtn (CloudLoop.jsx): the "Run one pass now" button must never stay fully active next to a missing
// sign-in secret (plan/CRITIQUE.md, closes #188) — a dispatch with no secret is guaranteed to fail, the same
// way LoopDot already treats a missing secret like paused (closes #186, loop-dot.test.mjs).
import './jsx.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

globalThis.window ||= { location: { href: 'http://localhost/' }, history: { replaceState() {} } };

const { RunNowBtn } = await import('../src/screens/CloudLoop.jsx');

const render = (props) => renderToStaticMarkup(createElement(RunNowBtn, props));

test('secret missing: the button disables and names why', () => {
  const html = render({ loop: { secret: { ok: false } }, ask: null, onClick: () => {} });
  assert.match(html, /disabled=""/);
  assert.match(html, /Sign in first/);
  assert.match(html, /Run one pass now/);
});

test('secret set or unknown: enabled, no warning title', () => {
  for (const secret of [{ ok: true }, { ok: null }, undefined]) {
    const html = render({ loop: { secret }, ask: null, onClick: () => {} });
    assert.doesNotMatch(html, /disabled=""/);
    assert.doesNotMatch(html, /title=/);
  }
});

test('a pass already starting disables it regardless of the secret', () => {
  const html = render({ loop: { secret: { ok: true } }, ask: { at: Date.now() }, onClick: () => {} });
  assert.match(html, /disabled=""/);
  assert.match(html, /Running…/);
});
