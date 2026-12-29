// The durable-question mirror (spec 98.1, A1 + A4 half): scripts/plan/durable-issues.mjs finds every open
// `[needs-user-call]` row and spec "Open questions" bullet across plan/ (a standalone reread of
// packages/cli/server/repo.mjs's durableQuestions/questionsIn/specNumber/settledItem, which must agree with this
// one), opens one GitHub issue per row (idempotent across ticks), and closes a mirror whose row settled. `gh` is
// never called for real: list/create/close/ensureLabel are injected, as scripts/generators/mirror-orphan.mjs's
// main(argv, { issues, close }) is.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import {
  closeComment,
  durableQuestions,
  idFromTitle,
  issueBody,
  LABEL,
  main,
  plan,
  questionId,
  questionsIn,
  rowFields,
  settledItem,
  specNumber,
  titleFor,
  USAGE,
} from '../plan/durable-issues.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'nexus-dq-'));
const rmrf = (dir) => fs.rmSync(dir, { recursive: true, force: true });
const writeFile = (root, rel, text) => {
  const p = path.join(root, ...rel.split('/'));
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, text);
};

describe('durable-issues: parsing agrees with packages/cli/server/repo.mjs', () => {
  it('finds needs-user-call rows and Open questions bullets the same way', () => {
    const text = [
      '# 12 — Export',
      '- [ ] **12.1** build it · S',
      '## Open questions',
      '- Should export include archived rows?',
      '- None.',
      '## Notes',
      '- not a question',
      '- [ ] [needs-user-call] pick the default branch name',
      '  (prose that mentions [needs-user-call] rows is not one)',
      '',
      '- skills answer `[needs-user-call]` rows inline',
    ].join('\n');
    const q = questionsIn(text, 'plan/specs/12-export.md');
    assert.deepEqual(q.map((x) => [x.line, x.source, x.text]), [
      [4, 'plan', 'Should export include archived rows?'],
      [8, 'needs-user-call', 'pick the default branch name (prose that mentions [needs-user-call] rows is not one)'],
    ]);
    assert.deepEqual(q[0].spec, { n: '12', title: 'Export' });
    assert.equal(q[0].id, 'plan/specs/12-export.md:4');
  });

  it('settledItem and specNumber match the GUI reading', () => {
    for (const s of ['Settled 2026-10-13: done.', '[x] picked', '~~Which?~~ first', '(None.)', 'none']) {
      assert.equal(settledItem(s), true, s);
    }
    assert.equal(settledItem('Doneness of the export: what counts?'), false);
    assert.equal(specNumber('plan/47-gui.md'), '47');
    assert.equal(specNumber('plan/specs/03-x.md'), '03');
    assert.equal(specNumber('plan/AUDIT.md'), null);
  });

  it('durableQuestions walks plan/, skipping plan/messy/', () => {
    const dir = tmp();
    try {
      writeFile(dir, 'plan/05-a.md', '# 05 — Alpha\n## Open questions\n- Real one?\n');
      writeFile(dir, 'plan/messy/01-raw.md', '## Open questions\n- raw?\n');
      const q = durableQuestions(dir);
      assert.deepEqual(q.map((x) => [x.file, x.text]), [['plan/05-a.md', 'Real one?']]);
    } finally { rmrf(dir); }
  });
});

describe('durable-issues: identity is content-based, not line-based', () => {
  it('the same file+text keeps the same id as the line number shifts', () => {
    const a = { file: 'plan/AUDIT.md', line: 10, text: 'pick a release day' };
    const b = { file: 'plan/AUDIT.md', line: 55, text: 'pick a release day' };
    assert.equal(questionId(a), questionId(b));
  });

  it('a different file or different text gets a different id', () => {
    const base = { file: 'plan/AUDIT.md', line: 10, text: 'pick a release day' };
    assert.notEqual(questionId(base), questionId({ ...base, file: 'plan/CRITIQUE.md' }));
    assert.notEqual(questionId(base), questionId({ ...base, text: 'pick a release week' }));
  });

  it('titleFor embeds the id as a findable prefix idFromTitle reads back', () => {
    const q = { file: 'plan/AUDIT.md', line: 10, text: 'pick a release day' };
    const title = titleFor(q);
    assert.match(title, /^Question [0-9a-f]{10} — pick a release day$/);
    assert.equal(idFromTitle(title), questionId(q));
    assert.equal(idFromTitle('Spec 12 — Export'), null);
  });

  it('truncates a long question in the title without losing the id', () => {
    const q = { file: 'plan/AUDIT.md', line: 1, text: 'x'.repeat(200) };
    const title = titleFor(q);
    assert.equal(idFromTitle(title), questionId(q));
    assert.ok(title.length < 120, title.length);
  });
});

describe('durable-issues: rowFields reads category/evidence/suggested fix gracefully', () => {
  it('a plain needs-user-call row with no sub-bullets yields just the question', () => {
    const f = rowFields('pick the default branch name');
    assert.equal(f.question, 'pick the default branch name');
    assert.equal(f.why, undefined);
    assert.equal(f.fix, undefined);
  });

  it('reads category + evidence as why, and suggested fix as the recommendation', () => {
    const text = [
      'ACTIONS_PAT expiry is unconfirmed',
      '- category: key-custody',
      '- evidence: identity/key-custody.md lists Expires as unconfirmed',
      '- suggested fix: ask the owner to check the token settings page',
    ].join('\n');
    const f = rowFields(text);
    assert.equal(f.question, 'ACTIONS_PAT expiry is unconfirmed');
    assert.equal(f.why, 'key-custody — identity/key-custody.md lists Expires as unconfirmed');
    assert.equal(f.fix, 'ask the owner to check the token settings page');
  });

  it('accepts fix/recommendation/next as synonyms for suggested fix', () => {
    assert.equal(rowFields('q\n- fix: do X').fix, 'do X');
    assert.equal(rowFields('q\n- recommendation: do Y').fix, 'do Y');
    assert.equal(rowFields('q\n- next: do Z').fix, 'do Z');
  });

  it('category alone, or evidence alone, still produces a why line', () => {
    assert.equal(rowFields('q\n- category: voice').why, 'voice');
    assert.equal(rowFields('q\n- evidence: README.md:12').why, 'README.md:12');
  });
});

describe('durable-issues: issueBody', () => {
  it('recommends the suggested fix as choice A, with a plain-words fallback as B', () => {
    const q = { file: 'plan/AUDIT.md', line: 10, text: 'q\n- suggested fix: do X' };
    const body = issueBody(q);
    assert.match(body, /A\. do X \(recommended\)/);
    assert.match(body, /B\. Something else/);
    assert.match(body, /stays open/);
    assert.match(body, /plan\/AUDIT\.md:10/);
  });

  it('a row with no suggested fix still offers a lettered choice', () => {
    const q = { file: 'plan/AUDIT.md', line: 1, text: 'pick a name' };
    const body = issueBody(q);
    assert.match(body, /A\. Reply in your own words — this row names no suggested fix/);
    assert.doesNotMatch(body, /\bB\./);
  });
});

describe('durable-issues: plan() — A1 (one issue, idempotent) and A4 (orphan close)', () => {
  it('a question with no matching open issue is due to open', () => {
    const q = { file: 'plan/AUDIT.md', line: 1, text: 'pick a name' };
    const { toOpen, toClose } = plan([q], []);
    assert.equal(toOpen.length, 1);
    assert.equal(toOpen[0].title, titleFor(q));
    assert.equal(toClose.length, 0);
  });

  it('a second tick with the same row and its own open issue opens no other (A1)', () => {
    const q = { file: 'plan/AUDIT.md', line: 1, text: 'pick a name' };
    const existing = { number: 7, title: titleFor(q), state: 'OPEN' };
    const { toOpen, toClose } = plan([q], [existing]);
    assert.equal(toOpen.length, 0);
    assert.equal(toClose.length, 0);
  });

  it('a row no longer open whose mirror is still open gets closed (A4: GUI/skill answer closes the issue)', () => {
    const q = { file: 'plan/AUDIT.md', line: 1, text: 'pick a name' };
    const stale = { number: 9, title: titleFor(q), state: 'OPEN' };
    const { toOpen, toClose } = plan([], [stale]);
    assert.equal(toOpen.length, 0);
    assert.deepEqual(toClose, [{ number: 9, comment: closeComment(stale) }]);
  });

  it('a closed issue is never re-closed and never blocks reopening for the same id', () => {
    const q = { file: 'plan/AUDIT.md', line: 1, text: 'pick a name' };
    const closed = { number: 3, title: titleFor(q), state: 'CLOSED' };
    const { toOpen, toClose } = plan([q], [closed]);
    assert.equal(toClose.length, 0);
    assert.equal(toOpen.length, 1, 'no OPEN match for the id, so a fresh issue is due');
  });

  it('an issue title not carrying the Question prefix is ignored entirely', () => {
    const other = { number: 1, title: 'Spec 12 — Export', state: 'OPEN' };
    const { toOpen, toClose } = plan([], [other]);
    assert.equal(toOpen.length, 0);
    assert.equal(toClose.length, 0);
  });
});

describe('durable-issues: main() — gh only through injected seams', () => {
  it('dry run (no --write) logs what it would do and calls create/close/ensureLabel never', () => {
    const dir = tmp();
    try {
      writeFile(dir, 'plan/AUDIT.md', '## Open questions\n- [needs-user-call] pick a name\n');
      const logs = [];
      let created = 0;
      let closed = 0;
      let labeled = 0;
      const code = main(['--root', dir], {
        log: (l) => logs.push(l),
        list: () => [],
        create: () => { created += 1; return 1; },
        close: () => { closed += 1; },
        ensureLabel: () => { labeled += 1; },
      });
      assert.equal(code, 0);
      assert.ok(logs.some((l) => l.startsWith('would open Question ')), logs.join('\n'));
      assert.ok(logs.some((l) => l === '1 opened, 0 closed (dry run)'), logs.join('\n'));
      assert.equal(created, 0);
      assert.equal(closed, 0);
      assert.equal(labeled, 0);
    } finally { rmrf(dir); }
  });

  it('--write creates the due issue once, through the injected create(), and ensures the label', () => {
    const dir = tmp();
    try {
      writeFile(dir, 'plan/AUDIT.md', '## Open questions\n- [needs-user-call] pick a name\n');
      const created = [];
      let labeled = 0;
      const code = main(['--root', dir, '--write'], {
        log: () => {},
        list: () => [],
        create: (payload) => { created.push(payload); return 42; },
        close: () => { throw new Error('should not close anything here'); },
        ensureLabel: () => { labeled += 1; },
      });
      assert.equal(code, 0);
      assert.equal(created.length, 1);
      assert.match(created[0].title, /^Question [0-9a-f]{10} — pick a name$/);
      assert.equal(labeled, 1);
    } finally { rmrf(dir); }
  });

  it('--write closes an orphaned mirror through the injected close(), never create()', () => {
    const dir = tmp();
    try {
      writeFile(dir, 'plan/AUDIT.md', '## Open questions\n- None.\n');
      const q = { file: 'plan/AUDIT.md', line: 2, text: 'pick a name' };
      const stale = { number: 9, title: titleFor(q), state: 'OPEN' };
      const closedCalls = [];
      const code = main(['--root', dir, '--write'], {
        log: () => {},
        list: () => [stale],
        create: () => { throw new Error('should not create anything here'); },
        close: (number, comment) => { closedCalls.push({ number, comment }); },
        ensureLabel: () => { throw new Error('nothing to open, label never touched'); },
      });
      assert.equal(code, 0);
      assert.deepEqual(closedCalls, [{ number: 9, comment: closeComment(stale) }]);
    } finally { rmrf(dir); }
  });

  it('a second tick with nothing changed opens and closes nothing (A1, end to end)', () => {
    const dir = tmp();
    try {
      writeFile(dir, 'plan/AUDIT.md', '## Open questions\n- [needs-user-call] pick a name\n');
      const q = { file: 'plan/AUDIT.md', line: 2, text: 'pick a name' };
      const already = { number: 5, title: titleFor(q), state: 'OPEN' };
      const logs = [];
      const code = main(['--root', dir, '--write'], {
        log: (l) => logs.push(l),
        list: () => [already],
        create: () => { throw new Error('idempotent: must not create a second issue'); },
        close: () => { throw new Error('the row is still open: must not close'); },
        ensureLabel: () => { throw new Error('nothing to open, label never touched'); },
      });
      assert.equal(code, 0);
      assert.ok(logs.includes('clean'), logs.join('\n'));
    } finally { rmrf(dir); }
  });

  it('--issues <file> feeds canned gh JSON in, bypassing the injected list() default', () => {
    const dir = tmp();
    try {
      writeFile(dir, 'plan/AUDIT.md', '## Open questions\n- None.\n');
      writeFile(dir, 'issues.json', JSON.stringify([{ number: 2, title: 'Question deadbeefde — gone', state: 'OPEN' }]));
      const logs = [];
      const code = main(['--root', dir, '--issues', 'issues.json'], {
        log: (l) => logs.push(l),
        list: () => { throw new Error('must not call the injected list() when --issues is given'); },
      });
      assert.equal(code, 0);
      assert.ok(logs.some((l) => l.startsWith('would close #2')), logs.join('\n'));
    } finally { rmrf(dir); }
  });

  it('a failing issue read returns exit 1 and touches no gh write seam', () => {
    const dir = tmp();
    try {
      writeFile(dir, 'plan/AUDIT.md', '## Open questions\n- None.\n');
      const code = main(['--root', dir], { log: () => {}, list: () => { throw new Error('gh: not authenticated'); } });
      assert.equal(code, 1);
    } finally { rmrf(dir); }
  });

  it('exports a usage string and the label name for the skill that will wire this in later', () => {
    assert.match(USAGE, /durable-issues\.mjs/);
    assert.equal(LABEL, 'loop:durable-question');
  });
});
