// small-screens.css: the phone columns hold whatever order the sheets load in (each rule is `html ...`, one step more
// specific than the nexus.css base it answers), and a recommended option never says so twice.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { plainLabel } from '../shared/times.mjs';

const read = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const css = read('../src/styles/small-screens.css').replace(/\/\*[\s\S]*?\*\//g, '');

test('every selector in small-screens.css starts with html, and the app loads the sheet', () => {
  const selectors = [...css.matchAll(/([^{}]+)\{/g)].map((m) => m[1].trim()).filter((s) => s && !s.startsWith('@'));
  assert.ok(selectors.length > 10);
  for (const s of selectors) for (const one of s.split(',')) assert.match(one.trim(), /^html /, one.trim());
  assert.match(read('../src/main.jsx'), /import '\.\/styles\/small-screens\.css';/);
});

test('every two-column screen is one column on a phone', () => {
  const phone = css.slice(css.indexOf('(max-width: 760px)'));
  for (const c of ['.pboard', '.inbox', '.rec-wrap', '.gp-wrap', '.vault-wrap', '.shape-grid', '.secrets-grid', '.cloud-grid', '.launch', '.plot-grid']) assert.ok(phone.includes(`html ${c}`), c);
});

test('a badge says recommended, so the label under it does not', () => {
  assert.equal(plainLabel('Goal difference (recommended)'), 'Goal difference');
  assert.equal(plainLabel('Head-to-head (Recommended)'), 'Head-to-head');
  assert.equal(plainLabel('Head-to-head'), 'Head-to-head');
});
