// LoopDot (cloud-settings/parts.jsx): the topbar's cloud loop dot. A missing sign-in secret must never read
// "live" or "next HH:MM" next to the Sign-in card's own "missing" state (plan/CRITIQUE.md, closes #186) —
// a run cannot start without the secret any more than it can while paused, so the dot reads the same way.
import './jsx.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

globalThis.window ||= { location: { href: 'http://localhost/' }, history: { replaceState() {} } };

const { LoopDot } = await import('../src/screens/cloud-settings/parts.jsx');

const text = (h) => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const render = (loop) => text(renderToStaticMarkup(createElement(LoopDot, { loop })));

test('no workflow, or paused state unknown: nothing rendered', () => {
  assert.equal(render({ wf: null, paused: false }), '');
  assert.equal(render({ wf: {}, paused: null }), '');
});

test('secret missing reads "sign-in needed", hollow dot like paused — even when a next run is scheduled', () => {
  const html = renderToStaticMarkup(createElement(LoopDot, { loop: { wf: {}, paused: false, next: Date.now() + 60000, secret: { ok: false } } }));
  assert.match(html, /loop-dot is-paused/);
  assert.match(text(html), /Cloud loop sign-in needed/);
});

test('secret set or unknown: the ordinary paused/live/next text, untouched', () => {
  assert.equal(render({ wf: {}, paused: true, secret: { ok: true } }), 'Cloud loop paused');
  assert.equal(render({ wf: {}, paused: false, next: null, secret: { ok: true } }), 'Cloud loop live');
  assert.equal(render({ wf: {}, paused: false, next: null, secret: { ok: null } }), 'Cloud loop live');
});
