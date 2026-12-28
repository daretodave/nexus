// The cockpit's Changes view grouping (spec 96.1): pure logic only, mirroring switcher.test.mjs's own pattern for
// a cockpit/*.js companion (no rendering).
import test from 'node:test';
import assert from 'node:assert/strict';
import { commentLine, commentTug, folderOf, foldedSummary, groupChanges } from '../src/screens/cockpit/changes.js';

test('folderOf: everything before the filename, "" for a root-level file', () => {
  assert.equal(folderOf('src/ui/code.jsx'), 'src/ui');
  assert.equal(folderOf('README.md'), '');
  assert.equal(folderOf('a/b/c.js'), 'a/b');
});

test('groupChanges: ordinary code groups by folder, sorted; tests/lockfiles/generated fold apart', () => {
  const files = [
    { path: 'src/ui/code.jsx', status: 'modified', fold: null },
    { path: 'src/ui/icons.jsx', status: 'added', fold: null },
    { path: 'README.md', status: 'modified', fold: null },
    { path: 'src/ui/code.test.jsx', status: 'modified', fold: 'test' },
    { path: 'package-lock.json', status: 'modified', fold: 'lockfile' },
  ];
  const { sections, folded } = groupChanges(files);
  assert.deepEqual(sections.map((s) => s.folder), ['', 'src/ui']);
  assert.equal(sections[0].label, '(root)');
  assert.deepEqual(sections[1].files.map((f) => f.path), ['src/ui/code.jsx', 'src/ui/icons.jsx']);
  assert.deepEqual(folded.map((f) => f.path), ['package-lock.json', 'src/ui/code.test.jsx']);
});

test('foldedSummary: the kinds actually present, with a count', () => {
  assert.equal(foldedSummary([{ fold: 'test' }, { fold: 'test' }, { fold: 'lockfile' }]), 'tests, lockfiles · 3');
  assert.equal(foldedSummary([]), 'folded · 0');
  assert.equal(foldedSummary(undefined), 'folded · 0');
});

test('commentLine: file, line, quoted source and comment, quoted whitespace collapsed', () => {
  assert.equal(commentLine('src/ui/code.jsx', 42, 'const x =  1;', 'why this?'), 'src/ui/code.jsx:42 `const x = 1;` — why this?');
  assert.equal(commentLine('src/ui/code.jsx', 42, '  a\n  b  ', 'fix'), 'src/ui/code.jsx:42 `a b` — fix');
});

test('commentLine: no quoted text omits the backticked snippet', () => {
  assert.equal(commentLine('README.md', 3, '', 'typo'), 'README.md:3 — typo');
  assert.equal(commentLine('README.md', 3, undefined, 'typo'), 'README.md:3 — typo');
});

test('commentTug: the tug whose text matches exactly, or null', () => {
  const tugs = [
    { id: 'sdk:2', text: 'README.md:3 — typo', state: 'seen' },
    { id: 'sdk:1', text: 'README.md:3 — typo fixed', state: 'applied' },
  ];
  assert.deepEqual(commentTug(tugs, 'README.md:3 — typo'), tugs[0]);
  assert.equal(commentTug(tugs, 'no match'), null);
  assert.equal(commentTug([], 'README.md:3 — typo'), null);
  assert.equal(commentTug(undefined, 'README.md:3 — typo'), null);
});
