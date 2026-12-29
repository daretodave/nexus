// The durable-question reply reader (spec 98, A2 + A3 + A5): scripts/plan/durable-replies.mjs reads the newest
// comment on each open loop:durable-question mirror, applies the owner's letter-or-words reply to the plan row it
// mirrors, comments what it did and closes the issue — or does nothing when the newest comment is the loop's own,
// or isn't the owner's — or, when the reply looks like a secret (A5), refuses it: never applies it, never touches
// the plan file, and posts one fixed, non-quoting comment pointing at scripts/secrets-vault.mjs instead. `gh` is
// never called for real: list/comments/close/comment are injected.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { durableQuestions, rowFields, titleFor } from '../plan/durable-issues.mjs';
import {
  answerFor,
  appliedComment,
  evaluate,
  isLoopComment,
  isOwnerComment,
  looksLikeKey,
  main,
  REFUSAL_COMMENT,
  settleFileText,
  settleLine,
  USAGE,
} from '../plan/durable-replies.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'nexus-dr-'));
const rmrf = (dir) => fs.rmSync(dir, { recursive: true, force: true });
const writeFile = (root, rel, text) => {
  const p = path.join(root, ...rel.split('/'));
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, text);
};

const owner = (body) => ({ login: 'daretodave', association: 'OWNER', body });
const collaborator = (body) => ({ login: 'someone-else', association: 'COLLABORATOR', body });
const loopBot = (body) => ({ login: 'nexus-loop[bot]', association: 'OWNER', body });

describe('durable-replies: isLoopComment / isOwnerComment', () => {
  it('a bot login is the loop\'s own, whatever its association', () => {
    assert.equal(isLoopComment(loopBot('B')), true);
  });

  it('a body opening "Applied:" or "Settled:" is the loop\'s own even from the owner\'s own account', () => {
    assert.equal(isLoopComment(owner('Applied: do X. plan/AUDIT.md:4 updated.')), true);
    assert.equal(isLoopComment(owner('Settled: the plan row behind "x" is no longer open.')), true);
  });

  it('a plain owner reply is not the loop\'s own', () => {
    assert.equal(isLoopComment(owner('B')), false);
  });

  it('A5: a body opening "Refused:" is also the loop\'s own, so a refusal is never re-read as a fresh reply', () => {
    assert.equal(isLoopComment(owner(REFUSAL_COMMENT)), true);
    assert.equal(isLoopComment(owner('Refused: this reply looks like it contains a secret...')), true);
  });

  it('only OWNER association passes isOwnerComment', () => {
    assert.equal(isOwnerComment(owner('B')), true);
    assert.equal(isOwnerComment(collaborator('B')), false);
    assert.equal(isOwnerComment({ login: 'x', association: 'MEMBER', body: 'B' }), false);
  });
});

describe('durable-replies: looksLikeKey — A5, a reply shaped like a real secret', () => {
  it('flags a realistic fake API-key shape (mixed case, digits, hyphens)', () => {
    assert.equal(looksLikeKey('sk-ant-api03-AbCdEfGhIjKlMnOpQrStUvWxYz0123456789'), true);
  });

  it('flags a bare 40-char hex-looking token even though it only spans two character classes', () => {
    assert.equal(looksLikeKey('a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0'), true);
  });

  it('flags a key-shaped token sitting inside an ordinary sentence, not just a bare reply', () => {
    assert.equal(looksLikeKey('Oops, use this one instead: sk-ant-api03-AbCdEfGhIjKlMnOpQrStUvWxYz0123456789 thanks'), true);
  });

  it('does not flag a bare letter reply', () => {
    assert.equal(looksLikeKey('B'), false);
    assert.equal(looksLikeKey('A.'), false);
  });

  it('does not flag an ordinary sentence', () => {
    assert.equal(looksLikeKey("Actually, let's call it something else entirely, please."), false);
  });

  it('does not flag a plain long word with no digits', () => {
    assert.equal(looksLikeKey('pneumonoultramicroscopicsilicovolcanoconiosis'), false);
  });

  it('avoided false positive: a long ordinary URL with a query string is not flagged', () => {
    // A URL this long spans 3 classes (lowercase, digit, symbol) same as a real secret would, but it is
    // deliberately exempted (the "://" guard) so a long link is never mistaken for a credential.
    assert.equal(looksLikeKey('https://example.com/path/to/a/page?id=42&key=val&other=abc123def456'), false);
  });

  it('avoided false positive: a long hyphenated sentence with no spaces around punctuation is not flagged', () => {
    // This spans 3 classes too (upper, lower, symbol) but carries no digit, which real secrets reliably do.
    assert.equal(looksLikeKey('This-is-one-long-sentence-with-no-spaces-at-all-in-it.'), false);
  });
});

describe('durable-replies: answerFor — letter maps to the row\'s own choice, else kept verbatim', () => {
  const withFix = rowFields('q\n- suggested fix: do X');
  const noFix = rowFields('pick a name');

  it('a bare "B" maps to the row\'s B choice', () => {
    const a = answerFor(withFix, 'B');
    assert.equal(a.letter, 'B');
    assert.equal(a.text, 'Something else — reply in your own words');
  });

  it('a bare "A" maps to the row\'s recommended fix', () => {
    const a = answerFor(withFix, ' a. ');
    assert.equal(a.letter, 'A');
    assert.equal(a.text, 'do X');
  });

  it('stray punctuation and quotes around the letter are tolerated', () => {
    assert.equal(answerFor(withFix, '"B"').letter, 'B');
    assert.equal(answerFor(withFix, '**A**').letter, 'A');
  });

  it('a letter the row never offered (no suggested fix, so no B) is kept verbatim, not guessed', () => {
    const a = answerFor(noFix, 'B');
    assert.equal(a.letter, null);
    assert.equal(a.text, 'B');
  });

  it('free text is kept word for word', () => {
    const a = answerFor(withFix, "Let's call it something else entirely.");
    assert.equal(a.letter, null);
    assert.equal(a.text, "Let's call it something else entirely.");
  });
});

describe('durable-replies: settleLine / settleFileText — the row reads settled afterward', () => {
  it('a plain Open-questions bullet keeps its marker, drops nothing, and reads Answered', () => {
    const out = settleLine('- Should export include archived rows?', 'Yes, always.');
    assert.equal(out, '- Answered: Yes, always. (was: Should export include archived rows?)');
  });

  it('a [needs-user-call] row drops the flag token from the "was" text', () => {
    const out = settleLine('- [needs-user-call] pick the default branch name', 'main');
    assert.equal(out, '- Answered: main (was: pick the default branch name)');
  });

  it('settleFileText rewrites only the named line, 1-indexed', () => {
    const text = ['# 12 — Export', '## Open questions', '- Should export include archived rows?', '- None.'].join('\n');
    const out = settleFileText(text, 3, 'Yes, always.');
    assert.equal(out.original, '- Should export include archived rows?');
    assert.deepEqual(out.text.split('\n'), [
      '# 12 — Export',
      '## Open questions',
      '- Answered: Yes, always. (was: Should export include archived rows?)',
      '- None.',
    ]);
  });

  it('the settled row no longer reads as an open durable question', () => {
    const dir = tmp();
    try {
      writeFile(dir, 'plan/12-export.md', ['# 12 — Export', '## Open questions', '- Should export include archived rows?'].join('\n'));
      const before = durableQuestions(dir);
      assert.equal(before.length, 1);
      const file = path.join(dir, 'plan/12-export.md');
      const settled = settleFileText(fs.readFileSync(file, 'utf8'), before[0].line, 'Yes, always.');
      fs.writeFileSync(file, settled.text);
      assert.equal(durableQuestions(dir).length, 0);
    } finally { rmrf(dir); }
  });

  it('out of range returns null', () => {
    assert.equal(settleFileText('a\nb', 9, 'x'), null);
  });
});

describe('durable-replies: appliedComment', () => {
  it('names the letter, the answer and the file:line touched', () => {
    const c = appliedComment({ letter: 'B', text: 'Something else — reply in your own words', file: 'plan/AUDIT.md', line: 4 });
    assert.equal(c, 'Applied: B — Something else — reply in your own words. plan/AUDIT.md:4 updated.');
  });

  it('free text (no letter) reads the same without the "X — " prefix', () => {
    const c = appliedComment({ letter: null, text: 'main', file: 'plan/AUDIT.md', line: 4 });
    assert.equal(c, 'Applied: main. plan/AUDIT.md:4 updated.');
  });
});

describe('durable-replies: evaluate — one issue\'s newest comment, against the open rows', () => {
  const q = { file: 'plan/AUDIT.md', line: 10, text: 'q\n- suggested fix: do X' };
  const issue = { number: 7, title: titleFor(q), state: 'OPEN' };
  const questions = [q];

  it('A2: a bare "B" from the owner is applied as that row\'s B choice, ready to close with a comment', () => {
    const r = evaluate(issue, [owner('B')], questions);
    assert.equal(r.skip, undefined);
    assert.equal(r.number, 7);
    assert.equal(r.file, 'plan/AUDIT.md');
    assert.equal(r.line, 10);
    assert.equal(r.letter, 'B');
    assert.equal(r.answer, 'Something else — reply in your own words');
    assert.match(r.comment, /^Applied: B — Something else/);
  });

  it('free text from the owner is kept verbatim as the answer', () => {
    const r = evaluate(issue, [owner('Actually, call it something else.')], questions);
    assert.equal(r.letter, null);
    assert.equal(r.answer, 'Actually, call it something else.');
  });

  it('A3: the same comment from a non-owner association changes nothing', () => {
    const r = evaluate(issue, [collaborator('B')], questions);
    assert.deepEqual(r, { skip: 'not-owner' });
  });

  it('the loop\'s own prior comment is skipped, not mistaken for a fresh reply', () => {
    const r = evaluate(issue, [owner('B'), owner('Applied: B — do X. plan/AUDIT.md:10 updated.')], questions);
    assert.deepEqual(r, { skip: 'own' });
  });

  it('no comments at all: nothing to read yet', () => {
    assert.deepEqual(evaluate(issue, [], questions), { skip: 'no-reply' });
  });

  it('a row no longer open (settled or edited away) is left for durable-issues.mjs\'s own sweep', () => {
    assert.deepEqual(evaluate(issue, [owner('B')], []), { skip: 'row-gone' });
  });

  it('only the newest comment is read; an earlier non-owner comment never blocks a later owner reply', () => {
    const r = evaluate(issue, [collaborator('ignore me'), owner('B')], questions);
    assert.equal(r.letter, 'B');
  });

  it('A5: a key-shaped owner reply is refused, not applied — never the skip shape, never the apply shape', () => {
    const fakeKey = 'sk-ant-api03-AbCdEfGhIjKlMnOpQrStUvWxYz0123456789';
    const r = evaluate(issue, [owner(fakeKey)], questions);
    assert.equal(r.skip, undefined);
    assert.equal(r.refuse, true);
    assert.equal(r.number, 7);
    // No field main() could mistake for something to write or apply.
    assert.equal(r.file, undefined);
    assert.equal(r.line, undefined);
    assert.equal(r.letter, undefined);
    assert.equal(r.answer, undefined);
    assert.match(r.comment, /^Refused:/);
    assert.ok(!r.comment.includes(fakeKey), 'the refusal comment must never quote the key back');
  });

  it('A5: a key-shaped reply never touches the plan row, even though evaluate() never writes files anyway', () => {
    const fakeKey = 'sk-ant-api03-AbCdEfGhIjKlMnOpQrStUvWxYz0123456789';
    evaluate(issue, [owner(fakeKey)], questions);
    assert.equal(questions[0].text, 'q\n- suggested fix: do X');
  });
});

describe('durable-replies: main() — gh only through injected seams', () => {
  it('dry run applies nothing and logs what it would do', () => {
    const dir = tmp();
    try {
      writeFile(dir, 'plan/AUDIT.md', '## Open questions\n- [needs-user-call] pick a name\n');
      const q = { file: 'plan/AUDIT.md', line: 2, text: 'pick a name' };
      const issue = { number: 3, title: titleFor(q), state: 'OPEN', comments: [owner('a new name entirely')] };
      const logs = [];
      let closed = 0;
      const code = main(['--root', dir], {
        log: (l) => logs.push(l),
        list: () => [issue],
        comments: () => { throw new Error('must not call comments() when the issue carries its own'); },
        close: () => { closed += 1; },
      });
      assert.equal(code, 0);
      assert.ok(logs.some((l) => l.startsWith('would apply #3:')), logs.join('\n'));
      assert.equal(closed, 0);
      assert.equal(fs.readFileSync(path.join(dir, 'plan/AUDIT.md'), 'utf8'), '## Open questions\n- [needs-user-call] pick a name\n');
    } finally { rmrf(dir); }
  });

  it('--write settles the row, comments and closes the issue through the injected close()', () => {
    const dir = tmp();
    try {
      writeFile(dir, 'plan/AUDIT.md', '## Open questions\n- [needs-user-call] pick a name\n');
      const q = { file: 'plan/AUDIT.md', line: 2, text: 'pick a name' };
      const issue = { number: 3, title: titleFor(q), state: 'OPEN' };
      const closedCalls = [];
      const code = main(['--root', dir, '--write'], {
        log: () => {},
        list: () => [issue],
        comments: (n) => { assert.equal(n, 3); return [owner('main')]; },
        close: (number, comment) => { closedCalls.push({ number, comment }); },
      });
      assert.equal(code, 0);
      assert.equal(closedCalls.length, 1);
      assert.equal(closedCalls[0].number, 3);
      assert.match(closedCalls[0].comment, /^Applied: main\. plan\/AUDIT\.md:2 updated\.$/);
      const text = fs.readFileSync(path.join(dir, 'plan/AUDIT.md'), 'utf8');
      assert.equal(text, '## Open questions\n- Answered: main (was: pick a name)\n');
      assert.equal(durableQuestions(dir).length, 0);
    } finally { rmrf(dir); }
  });

  it('A3 end to end: a non-owner reply writes nothing and closes nothing', () => {
    const dir = tmp();
    try {
      writeFile(dir, 'plan/AUDIT.md', '## Open questions\n- [needs-user-call] pick a name\n');
      const q = { file: 'plan/AUDIT.md', line: 2, text: 'pick a name' };
      const issue = { number: 3, title: titleFor(q), state: 'OPEN', comments: [collaborator('main')] };
      const logs = [];
      const code = main(['--root', dir, '--write'], {
        log: (l) => logs.push(l),
        list: () => [issue],
        comments: () => { throw new Error('must not call comments() when the issue carries its own'); },
        close: () => { throw new Error('a non-owner reply must never close the issue'); },
      });
      assert.equal(code, 0);
      assert.ok(logs.includes('clean'), logs.join('\n'));
      assert.equal(fs.readFileSync(path.join(dir, 'plan/AUDIT.md'), 'utf8'), '## Open questions\n- [needs-user-call] pick a name\n');
    } finally { rmrf(dir); }
  });

  it('the loop\'s own prior comment is skipped end to end: no re-apply, no re-close', () => {
    const dir = tmp();
    try {
      writeFile(dir, 'plan/AUDIT.md', '## Open questions\n- Answered: main (was: pick a name)\n');
      const q = { file: 'plan/AUDIT.md', line: 2, text: 'pick a name' };
      const issue = { number: 3, title: titleFor(q), state: 'OPEN', comments: [owner('main'), owner('Applied: main. plan/AUDIT.md:2 updated.')] };
      const logs = [];
      const code = main(['--root', dir, '--write'], {
        log: (l) => logs.push(l),
        list: () => [issue],
        comments: () => { throw new Error('must not call comments() when the issue carries its own'); },
        close: () => { throw new Error('the loop\'s own comment must never be re-applied'); },
      });
      assert.equal(code, 0);
      assert.ok(logs.includes('clean'), logs.join('\n'));
    } finally { rmrf(dir); }
  });

  it('--issues <file> feeds canned gh JSON in, bypassing the injected list() default', () => {
    const dir = tmp();
    try {
      writeFile(dir, 'plan/AUDIT.md', '## Open questions\n- [needs-user-call] pick a name\n');
      const q = { file: 'plan/AUDIT.md', line: 2, text: 'pick a name' };
      writeFile(dir, 'issues.json', JSON.stringify([{ number: 3, title: titleFor(q), state: 'OPEN', comments: [owner('main')] }]));
      const logs = [];
      const code = main(['--root', dir, '--issues', 'issues.json'], {
        log: (l) => logs.push(l),
        list: () => { throw new Error('must not call the injected list() when --issues is given'); },
      });
      assert.equal(code, 0);
      assert.ok(logs.some((l) => l.startsWith('would apply #3:')), logs.join('\n'));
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

  it('a closed issue, or a title with no Question prefix, is never read for a reply', () => {
    const dir = tmp();
    try {
      writeFile(dir, 'plan/AUDIT.md', '## Open questions\n- [needs-user-call] pick a name\n');
      const q = { file: 'plan/AUDIT.md', line: 2, text: 'pick a name' };
      const closedIssue = { number: 1, title: titleFor(q), state: 'CLOSED', comments: [owner('main')] };
      const otherIssue = { number: 2, title: 'Spec 12 — Export', state: 'OPEN', comments: [owner('main')] };
      const logs = [];
      const code = main(['--root', dir, '--write'], {
        log: (l) => logs.push(l),
        list: () => [closedIssue, otherIssue],
        close: () => { throw new Error('neither issue should ever close here'); },
      });
      assert.equal(code, 0);
      assert.ok(logs.includes('clean'), logs.join('\n'));
    } finally { rmrf(dir); }
  });

  it('exports a usage string', () => {
    assert.match(USAGE, /durable-replies\.mjs/);
  });

  it('A5 end to end, --write: a key-shaped reply posts the refusal comment, never closes, never writes the plan file, never quotes the key', () => {
    const dir = tmp();
    const fakeKey = 'sk-ant-api03-AbCdEfGhIjKlMnOpQrStUvWxYz0123456789';
    try {
      writeFile(dir, 'plan/AUDIT.md', '## Open questions\n- [needs-user-call] pick a name\n');
      const q = { file: 'plan/AUDIT.md', line: 2, text: 'pick a name' };
      const issue = { number: 3, title: titleFor(q), state: 'OPEN', comments: [owner(fakeKey)] };
      const logs = [];
      const commentCalls = [];
      const code = main(['--root', dir, '--write'], {
        log: (l) => logs.push(l),
        list: () => [issue],
        close: () => { throw new Error('a refused reply must never close the issue'); },
        comment: (number, text) => { commentCalls.push({ number, text }); },
      });
      assert.equal(code, 0);
      assert.equal(commentCalls.length, 1);
      assert.equal(commentCalls[0].number, 3);
      assert.match(commentCalls[0].text, /^Refused:/);
      assert.ok(commentCalls[0].text.includes('scripts/secrets-vault.mjs'));
      assert.ok(!commentCalls[0].text.includes(fakeKey), 'the posted comment must never quote the key back');
      assert.ok(!logs.join('\n').includes(fakeKey), 'the logged line must never quote the key back either');
      assert.equal(fs.readFileSync(path.join(dir, 'plan/AUDIT.md'), 'utf8'), '## Open questions\n- [needs-user-call] pick a name\n');
      assert.ok(logs.some((l) => l.startsWith('refused #3:')), logs.join('\n'));
    } finally { rmrf(dir); }
  });

  it('A5 dry run: a key-shaped reply logs what it would refuse and writes/posts nothing', () => {
    const dir = tmp();
    const fakeKey = 'sk-ant-api03-AbCdEfGhIjKlMnOpQrStUvWxYz0123456789';
    try {
      writeFile(dir, 'plan/AUDIT.md', '## Open questions\n- [needs-user-call] pick a name\n');
      const q = { file: 'plan/AUDIT.md', line: 2, text: 'pick a name' };
      const issue = { number: 3, title: titleFor(q), state: 'OPEN', comments: [owner(fakeKey)] };
      const logs = [];
      const code = main(['--root', dir], {
        log: (l) => logs.push(l),
        list: () => [issue],
        close: () => { throw new Error('dry run must never close'); },
        comment: () => { throw new Error('dry run must never post a comment'); },
      });
      assert.equal(code, 0);
      assert.ok(logs.some((l) => l.startsWith('would refuse #3:')), logs.join('\n'));
      assert.ok(!logs.join('\n').includes(fakeKey));
      assert.equal(fs.readFileSync(path.join(dir, 'plan/AUDIT.md'), 'utf8'), '## Open questions\n- [needs-user-call] pick a name\n');
    } finally { rmrf(dir); }
  });
});
