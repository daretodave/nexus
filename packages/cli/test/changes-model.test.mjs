// The cockpit's Changes view grouping (spec 96.1): pure logic only, mirroring switcher.test.mjs's own pattern for
// a cockpit/*.js companion (no rendering).
import test from 'node:test';
import assert from 'node:assert/strict';
import { folderOf, foldedSummary, groupChanges } from '../src/screens/cockpit/changes.js';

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
