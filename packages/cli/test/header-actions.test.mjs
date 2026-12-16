// HeaderActions (CloudLoop.jsx): the header's primary button must never read "Pause loop" next to a loop
// that has never run and can't start without its secret (plan/CRITIQUE.md, closes #204) — the same
// sign-in-missing condition LoopDot (closes #186) and RunNowBtn (closes #188) already treat as blocking.
import './jsx.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

globalThis.window ||= { location: { href: 'http://localhost/' }, history: { replaceState() {} } };

const { HeaderActions } = await import('../src/screens/CloudLoop.jsx');

const render = (props) => renderToStaticMarkup(createElement(HeaderActions, {
  ask: null, pauseState: 'run', pauseSub: '', onPause: () => {}, onRun: () => {}, onSignIn: () => {}, ...props,
}));

test('sign-in missing, never run: a single "Set up sign-in" CTA, no Pause', () => {
  const html = render({ loop: { secret: { ok: false }, runs: [] } });
  assert.match(html, /Set up sign-in/);
  assert.doesNotMatch(html, /Pause loop/);
  assert.doesNotMatch(html, /Run one pass now/);
});

test('sign-in missing but the loop has run before: Pause + Run stay, disabled by RunNowBtn', () => {
  const html = render({ loop: { secret: { ok: false }, runs: [{ id: 1 }] } });
  assert.match(html, /Pause loop/);
  assert.match(html, /Run one pass now/);
  assert.doesNotMatch(html, /Set up sign-in/);
});

test('secret set or unknown: Pause + Run, regardless of run history', () => {
  for (const secret of [{ ok: true }, { ok: null }, undefined]) {
    const html = render({ loop: { secret, runs: [] } });
    assert.match(html, /Pause loop/);
    assert.match(html, /Run one pass now/);
    assert.doesNotMatch(html, /Set up sign-in/);
  }
});
