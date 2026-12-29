// undo.mjs: archive-line and range parsing, the "newest chunk" conflict guard, and the spec/roadmap restore —
// settle's closeChunk and setLeft read backwards. Pure functions on strings, no git. node:test, no deps.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { closeChunk, setLeft } from '../plan/settle.mjs';
import {
  allArchiveLines,
  appendUnderChunk,
  appendUndoLine,
  archiveLines,
  bumpLeft,
  chunkForCommit,
  conflictLabels,
  isMigrationPath,
  laterTouches,
  migrationPaths,
  parseRange,
  reasonLine,
  restoreRoadmapRow,
  restoreSpec,
  tenWords,
} from '../plan/undo.mjs';

const SPEC = [
  '# 07 — Search',
  '',
  '## Acceptance',
  '',
  '- **A6** A query finds places',
  '  with a zip.',
  '- **A7** Near you',
  '- **A8** The index',
  '',
  '## Chunks',
  '',
  'Measure: 3 open · 5 closed · next A9',
  '',
  '- [ ] **07.3** Where an office is · S · closes A6 · needs —',
  '  - Contract first: the resolver.',
  '- [ ] **07.4** Near you · M · closes A7 · needs 07.3',
  '- [ ] **07.5** The index · M · closes A8 · needs 07.4, 07.3',
  '',
].join('\n');

const ARCHIVE = ['# Archive', '', '---', '', '- 2026-07-02 · 02 · The kit\'s own verify gate · 84ea179', '- 2026-07-03 · 07.1 · Reads land as first class · 30a55bdc..4c99eb6e', ''].join('\n');

describe('archiveLines', () => {
  it('finds a single-commit line', () => {
    assert.deepEqual(archiveLines(ARCHIVE, '02'), [{ date: '2026-07-02', id: '02', says: "The kit's own verify gate", range: '84ea179' }]);
  });
  it('finds a range line', () => {
    assert.deepEqual(archiveLines(ARCHIVE, '07.1'), [{ date: '2026-07-03', id: '07.1', says: 'Reads land as first class', range: '30a55bdc..4c99eb6e' }]);
  });
  it('is empty for a chunk never archived', () => {
    assert.deepEqual(archiveLines(ARCHIVE, '07.9'), []);
  });
  it('never matches a longer id by prefix (07.1 vs 07.10)', () => {
    const archive = `${ARCHIVE}- 2026-07-04 · 07.10 · Something else · abc1234\n`;
    assert.equal(archiveLines(archive, '07.1').length, 1);
  });
  it('lists more than one line when a chunk closed in pieces', () => {
    const twice = `${ARCHIVE}- 2026-07-05 · 07.1 (#9) · Finished the rest · 1234567\n`;
    assert.equal(archiveLines(twice, '07.1').length, 2);
  });
});

describe('parseRange', () => {
  it('reads a lone commit as both ends', () => {
    assert.deepEqual(parseRange('84ea179'), { first: '84ea179', last: '84ea179' });
  });
  it('reads a first..last range', () => {
    assert.deepEqual(parseRange('30a55bdc..4c99eb6e'), { first: '30a55bdc', last: '4c99eb6e' });
  });
  it('is null for anything else ("plan only", empty, prose)', () => {
    assert.equal(parseRange('plan only'), null);
    assert.equal(parseRange(''), null);
    assert.equal(parseRange(undefined), null);
  });
});

describe('laterTouches', () => {
  const commits = [
    { sha: 'aaa', subject: 'feat: unrelated', files: ['scripts/other.mjs'] },
    { sha: 'bbb', subject: 'feat: touches it too', files: ['scripts/plan/undo.mjs', 'scripts/other.mjs'] },
  ];
  it('is empty when nothing later shares a path', () => {
    assert.deepEqual(laterTouches(commits, ['scripts/claims.mjs']), []);
  });
  it('names every later commit that shares a path, in order', () => {
    assert.deepEqual(laterTouches(commits, ['scripts/plan/undo.mjs']), [commits[1]]);
  });
  it('is empty with no later commits at all', () => {
    assert.deepEqual(laterTouches([], ['scripts/plan/undo.mjs']), []);
  });
});

describe('isMigrationPath', () => {
  it('flags a supabase migration file', () => {
    assert.equal(isMigrationPath('supabase/migrations/0001_init.sql'), true);
  });
  it('flags a prisma migration file nested one level deeper', () => {
    assert.equal(isMigrationPath('prisma/migrations/20230101_init/migration.sql'), true);
  });
  it('flags a bare migrations/ directory', () => {
    assert.equal(isMigrationPath('migrations/foo.sql'), true);
  });
  it('is case-insensitive', () => {
    assert.equal(isMigrationPath('Migrations/x.sql'), true);
  });
  it('is false for a non-migration path', () => {
    assert.equal(isMigrationPath('scripts/plan/undo.mjs'), false);
  });
  it('is false for a path that merely contains the substring, no real segment', () => {
    assert.equal(isMigrationPath('my-migrations-notes.md'), false);
  });
});

describe('migrationPaths', () => {
  it('filters a mixed array down to just the matching ones, in order', () => {
    assert.deepEqual(
      migrationPaths(['scripts/plan/undo.mjs', 'supabase/migrations/0001_init.sql', 'my-migrations-notes.md', 'prisma/migrations/20230101_init/migration.sql']),
      ['supabase/migrations/0001_init.sql', 'prisma/migrations/20230101_init/migration.sql'],
    );
  });
  it('is empty when nothing matches', () => {
    assert.deepEqual(migrationPaths(['scripts/plan/undo.mjs']), []);
  });
});

describe('allArchiveLines', () => {
  it('finds every id\'s lines, not just one (unlike archiveLines)', () => {
    assert.deepEqual(allArchiveLines(ARCHIVE), [
      { date: '2026-07-02', id: '02', says: "The kit's own verify gate", range: '84ea179' },
      { date: '2026-07-03', id: '07.1', says: 'Reads land as first class', range: '30a55bdc..4c99eb6e' },
    ]);
  });
  it('is empty for an empty archive', () => {
    assert.deepEqual(allArchiveLines(''), []);
  });
});

describe('chunkForCommit', () => {
  const ORDER = ['aaaaaaa', 'bbbbbbb', 'ccccccc', 'ddddddd', 'eeeeeee', 'fffffff', '1111111'];
  const LINES = [
    { date: '2026-07-01', id: '95.3', says: 'adds thing', range: 'bbbbbbb..ccccccc' },
    { date: '2026-07-05', id: '96.1', says: 'adds another', range: 'eeeeeee' },
  ];
  it('names the chunk whose range brackets the commit (either end)', () => {
    assert.equal(chunkForCommit(ORDER, LINES, 'bbbbbbb'), '95.3');
    assert.equal(chunkForCommit(ORDER, LINES, 'ccccccc'), '95.3');
  });
  it('names the chunk for a lone-commit range too', () => {
    assert.equal(chunkForCommit(ORDER, LINES, 'eeeeeee'), '96.1');
  });
  it('is null when no range brackets the commit', () => {
    assert.equal(chunkForCommit(ORDER, LINES, 'fffffff'), null);
    assert.equal(chunkForCommit(ORDER, LINES, '1111111'), null);
  });
  it('is null when the commit is not even in order', () => {
    assert.equal(chunkForCommit(ORDER, LINES, 'zzzzzzz'), null);
  });
  it('matches an abbreviated range sha against a fuller one in order', () => {
    const order = ['aaaaaaaaaaaaaaaaaaaa', 'bbbbbbbbbbbbbbbbbbbb', 'cccccccccccccccccccc'];
    const lines = [{ date: '2026-07-01', id: '95.3', says: 'x', range: 'bbbbbbb' }];
    assert.equal(chunkForCommit(order, lines, 'bbbbbbbbbbbbbbbbbbbb'), '95.3');
  });
});

describe('conflictLabels', () => {
  const ORDER = ['aaaaaaa', 'bbbbbbb', 'ccccccc', 'ddddddd', 'eeeeeee', 'fffffff', '1111111'];
  const LINES = [
    { date: '2026-07-01', id: '95.3', says: 'adds thing', range: 'bbbbbbb..ccccccc' },
    { date: '2026-07-05', id: '96.1', says: 'adds another', range: 'eeeeeee' },
  ];
  it('names the chunk id when the conflicting commit resolves to one', () => {
    const conflicts = [{ sha: 'bbbbbbb', subject: 'feat: touches it', files: [] }];
    assert.deepEqual(conflictLabels(conflicts, ORDER, LINES), ['95.3']);
  });
  it('dedups when two conflicting commits resolve to the same chunk', () => {
    const conflicts = [
      { sha: 'bbbbbbb', subject: 'feat: touches it', files: [] },
      { sha: 'ccccccc', subject: 'feat: touches it again', files: [] },
    ];
    assert.deepEqual(conflictLabels(conflicts, ORDER, LINES), ['95.3']);
  });
  it('falls back to sha+subject when a conflicting commit resolves to no chunk', () => {
    const conflicts = [{ sha: 'fffffff', subject: 'chore: settle only', files: [] }];
    assert.deepEqual(conflictLabels(conflicts, ORDER, LINES), ['fffffff (chore: settle only)']);
  });
  it('mixes chunk ids and sha fallbacks, in order, each deduped on its own terms', () => {
    const conflicts = [
      { sha: 'fffffff', subject: 'chore: settle only', files: [] },
      { sha: 'bbbbbbb', subject: 'feat: touches it', files: [] },
      { sha: 'eeeeeee', subject: 'feat: another chunk', files: [] },
    ];
    assert.deepEqual(conflictLabels(conflicts, ORDER, LINES), ['fffffff (chore: settle only)', '95.3', '96.1']);
  });
});

describe('reasonLine and appendUnderChunk', () => {
  it('is a two-space sub-bullet like any other under a chunk', () => {
    assert.equal(reasonLine('2026-12-28', 'the field broke prod'), '  - Undone 2026-12-28: the field broke prod');
  });
  it('lands right after the chunk\'s own block, before the next chunk', () => {
    const line = reasonLine('2026-12-28', 'flaky under load');
    const out = appendUnderChunk(SPEC, '07.3', line);
    assert.ok(out.includes('  - Contract first: the resolver.\n  - Undone 2026-12-28: flaky under load\n- [ ] **07.4**'));
  });
  it('throws naming the chunk when it is not in the text', () => {
    assert.throws(() => appendUnderChunk(SPEC, '07.9', reasonLine('2026-12-28', 'x')), /07\.9/);
  });
});

describe('restoreSpec', () => {
  it('is the exact pre-close text, plus the reason line, when nothing else moved', () => {
    const closed = closeChunk(SPEC, '07.4').text;
    const line = reasonLine('2026-12-28', 'the field broke prod');
    const restored = restoreSpec(SPEC, closed, '07.4', line);
    assert.equal(restored, appendUnderChunk(SPEC, '07.4', line));
    // And it reads as a true inverse: closing it again drops exactly the line this restore added.
    assert.equal(closeChunk(restored, '07.4').text, closed);
  });
  it('throws when the spec moved since the close (never guesses a splice)', () => {
    const closed = closeChunk(SPEC, '07.4').text;
    const driftedAfter = `${closed}\n<!-- an unrelated edit landed here -->\n`;
    assert.throws(() => restoreSpec(SPEC, driftedAfter, '07.4', reasonLine('2026-12-28', 'x')), /moved/);
  });
  it('throws when the chunk is not in the pre-close text at all', () => {
    assert.throws(() => restoreSpec(SPEC, SPEC, '07.9', reasonLine('2026-12-28', 'x')), /07\.9/);
  });
});

describe('bumpLeft', () => {
  const readme = ['| 07 | Search | [07-search.md](07-search.md) | planned | 2 left |', '| 09 | Other | [09-other.md](09-other.md) | planned | 1 of 4 chunks |'].join('\n');
  it('bumps "N left" by one', () => {
    assert.ok(bumpLeft(readme, '07-search.md').includes('| 3 left |'));
  });
  it('bumps the "N of M chunks" shape by moving one back from closed', () => {
    assert.ok(bumpLeft(readme, '09-other.md').includes('| 0 of 4 chunks |'));
  });
  it('is the exact reverse of setLeft for the "N left" shape', () => {
    const after = setLeft(readme, '07-search.md', 1); // a close took it from 2 left to 1 left
    assert.equal(bumpLeft(after, '07-search.md'), readme);
  });
  it('leaves a row with neither shape untouched', () => {
    const plain = '| 11 | Other | [11-x.md](11-x.md) | done |';
    assert.equal(bumpLeft(plain, '11-x.md'), plain);
  });
});

describe('restoreRoadmapRow', () => {
  const before = ['| 06 | Before | [06-before.md](06-before.md) | done |', '| 07 | Search | [07-search.md](07-search.md) | planned | 0 left |', '| 08 | After | [08-after.md](08-after.md) | done |'].join('\n');
  it('splices the row back in after the nearest surviving row above', () => {
    const now = ['| 06 | Before | [06-before.md](06-before.md) | done |', '| 08 | After | [08-after.md](08-after.md) | done |'].join('\n');
    const out = restoreRoadmapRow(now, before, '07-search.md');
    assert.equal(out, before);
  });
  it('splices before the nearest surviving row below when nothing survives above', () => {
    const now = '| 08 | After | [08-after.md](08-after.md) | done |';
    const out = restoreRoadmapRow(now, before, '07-search.md');
    assert.equal(out, ['| 07 | Search | [07-search.md](07-search.md) | planned | 0 left |', '| 08 | After | [08-after.md](08-after.md) | done |'].join('\n'));
  });
  it('is null when no anchor survives on either side', () => {
    assert.equal(restoreRoadmapRow('| 09 | Unrelated | [09-x.md](09-x.md) | done |', before, '07-search.md'), null);
  });
  it('is null when the row is not even in "before" (nothing to recover)', () => {
    assert.equal(restoreRoadmapRow('anything', before, '99-missing.md'), null);
  });
  it('is a no-op when the row is already back', () => {
    assert.equal(restoreRoadmapRow(before, before, '07-search.md'), before);
  });
});

describe('tenWords', () => {
  it('passes short reasons through untouched', () => {
    assert.equal(tenWords('the field broke prod'), 'the field broke prod');
  });
  it('cuts to ten words with an ellipsis', () => {
    const long = 'one two three four five six seven eight nine ten eleven twelve';
    assert.equal(tenWords(long), 'one two three four five six seven eight nine ten…');
  });
});

describe('appendUndoLine', () => {
  it('appends after the old lines, never touching them', () => {
    const out = appendUndoLine(ARCHIVE, { date: '2026-12-28', id: '07.1', reason: 'the field broke prod', sha: 'deadbeef' });
    assert.ok(out.startsWith(ARCHIVE));
    assert.ok(out.endsWith('- 2026-12-28 · 07.1 · Undid 07.1: the field broke prod · deadbeef\n'));
  });
});
