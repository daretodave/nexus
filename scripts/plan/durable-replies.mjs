// scripts/plan/durable-replies.mjs: read the owner's reply to a mirrored durable question and apply it (spec 98,
// A2 + A3 + A5). The other direction from scripts/plan/durable-issues.mjs (98.1), which opens one GitHub issue per
// open `[needs-user-call]` row / spec "Open questions" bullet and closes one whose row settled elsewhere. This file
// reads a reply the owner left on one of those mirrors and lands it on the row itself, the way /oversight step 4
// already applies an answer — then comments what it did and closes the issue, in the same tick.
//
// For each open `loop:durable-question` issue (durable-issues.mjs's LABEL):
//   - no comment yet, or the newest comment is the loop's own (a bot author, or a body starting "Applied:"/
//     "Settled:"/"Refused:" — the loop's own prior comments; `author_association` alone can't tell, since this
//     repo's `gh` calls run under the owner's own PAT, so even the loop's own comments read as OWNER) → nothing.
//   - newest comment's `author_association` is anything but OWNER (A3: "the same comment from anyone else changes
//     nothing") → nothing. It is data; it is never applied, and never even logged.
//   - a fresh OWNER comment that looksLikeKey() a secret (A5: a long, high-entropy, space-free token — shaped like
//     a real API key/PAT/webhook URL token, not a bare letter, plain word, ordinary sentence or ordinary URL) →
//     refused, never applied. Nothing is written to the plan file and the issue never closes; instead one fixed
//     comment goes on the issue telling the owner to revoke the token and use scripts/secrets-vault.mjs. That
//     comment never quotes any part of the reply back — not the token, not the words around it — so the secret
//     never gets a second home in the issue thread.
//   - any other fresh OWNER comment → the reply. A bare letter (A/B, case-insensitive, stray punctuation/quotes
//     around it tolerated) maps to that issue's own lettered choice (durable-issues.mjs's `choices(rowFields(...))`
//     — the exact same construction `issueBody()` used to write the issue, re-read backwards); anything else is
//     kept word for word. The row's file line is rewritten to read settled (`Answered: <answer> (was: <original>)`,
//     recognized by durable-issues.mjs's `settledItem()` on the next read — no new recognizer invented here), the
//     issue gets one comment naming the answer and the file:line touched, and closes.
//
// A row already gone by the time the reply is read (settled elsewhere, or edited away) is left for
// durable-issues.mjs's own next run to close as an orphan; this file never guesses at a row that is no longer there.
//
//   node scripts/plan/durable-replies.mjs [--write] [--root <path>] [--issues <file>]
//
// `gh` is never called in a test: `list`, `comments`, `close` and `comment` are injectable, as durable-issues.mjs's
// are; or --issues <file> feeds a canned `gh issue list` JSON straight in, each entry optionally carrying its own
// `comments` array (so a dry-run/test fixture needs no `comments()` call at all). Without --write it prints what it
// would apply or refuse and writes/posts nothing. Last line names both counts (`<n> applied`, `<n> refused`, joined
// when both happened) or `clean` when neither happened; exit 0, or 1 when the issue list can't be read.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { choices, durableQuestions, idFromTitle, LABEL, questionId, rowFields } from './durable-issues.mjs';

export { LABEL };

// --- the reply: whose it is, and whether it is fresh ----------------------------------------------------------

/** Whether a comment is the loop's own: a bot login, or a body opening with one of the loop's own comment prefixes
 * (`Applied:` here, `Settled:` from durable-issues.mjs's closeComment()). Association can't tell the two apart when
 * `gh` runs under the owner's own PAT, so content is the only reliable seam. */
export function isLoopComment(comment) {
  const login = String(comment?.login ?? '').toLowerCase();
  if (login.endsWith('[bot]')) return true;
  return /^(applied|settled|refused):/i.test(String(comment?.body ?? '').trim());
}

/** Whether a comment's author association is the repo owner's — the only association A3 listens to. */
export function isOwnerComment(comment) {
  return String(comment?.association ?? '').toUpperCase() === 'OWNER';
}

// --- A5: a reply shaped like a secret is never applied --------------------------------------------------------

/** How many of {lowercase, uppercase, digit, symbol} a token's characters span. */
function classSpread(token) {
  let n = 0;
  if (/[a-z]/.test(token)) n += 1;
  if (/[A-Z]/.test(token)) n += 1;
  if (/[0-9]/.test(token)) n += 1;
  if (/[^a-zA-Z0-9]/.test(token)) n += 1;
  return n;
}

const MIN_KEY_LENGTH = 20;
const MIN_HEX_LIKE_LENGTH = 32;

/**
 * Whether `text` contains a token shaped like a real secret — long, space-free, high-entropy — rather than a bare
 * letter, a plain word, an ordinary sentence or an ordinary URL. Cheap proxy, not a real entropy measure: split on
 * whitespace, then flag a token when either
 *   - it is at least MIN_KEY_LENGTH chars, contains a digit, isn't a URL (no "://"), and its characters span at
 *     least 3 of {lowercase, uppercase, digit, symbol} — the mix real secrets (API keys, PATs, webhook tokens) show
 *     and plain prose doesn't; or
 *   - it is at least MIN_HEX_LIKE_LENGTH chars of letters-and-digits only (no symbols) with at least one of each —
 *     catches a hex or plain-alnum-base64 token, which is long and random but only spans 2 classes (one letter
 *     case + digit), so the first rule alone would miss it.
 * The digit requirement and the explicit "://" exemption are deliberate: they are what keeps a long hyphenated
 * sentence ("This-is-one-long-sentence-with-no-spaces-at-all.") and an ordinary long URL
 * ("https://example.com/path/to/a/page?id=42") from tripping this, even though both are long, space-free, and (for
 * the URL) span 3 character classes — tested below alongside the shapes this is meant to catch.
 */
export function looksLikeKey(text) {
  const tokens = String(text ?? '').split(/\s+/).filter(Boolean);
  for (const token of tokens) {
    if (token.length < MIN_KEY_LENGTH) continue;
    if (token.includes('://')) continue;
    const hasDigit = /[0-9]/.test(token);
    const hasLetter = /[a-zA-Z]/.test(token);
    if (hasDigit && classSpread(token) >= 3) return true;
    if (hasDigit && hasLetter && token.length >= MIN_HEX_LIKE_LENGTH && /^[a-zA-Z0-9]+$/.test(token)) return true;
  }
  return false;
}

/** The fixed comment left when a reply is refused (A5): names no part of the original reply, so the secret never
 * gets a second home in the issue thread. Starts with "Refused:", recognized by isLoopComment() on the next tick. */
export const REFUSAL_COMMENT = 'Refused: this reply looks like it contains a secret (a key, token or credential), '
  + 'not an answer. It was not applied and nothing here repeats it. If it is real, revoke it now, then store '
  + 'secrets with scripts/secrets-vault.mjs — never in a comment. Reply again with a letter or a few plain words.';

const LETTER_RE = /^[\s"'`*_]*([ab])[\s"'`*_.:)!]*$/i;

/** A reply's answer: { letter: 'A'|'B'|null, text }. A bare letter (stray punctuation/quotes tolerated) maps to
 * that row's own lettered choice (durable-issues.mjs's choices()); a letter the row never offered (e.g. a bare "B"
 * on a row with no suggested fix, so no B choice exists) and anything else is kept word for word — the tick never
 * guesses which letter was meant. */
export function answerFor(fields, rawBody) {
  const trimmed = String(rawBody ?? '').trim();
  const m = LETTER_RE.exec(trimmed);
  if (m) {
    const letter = m[1].toUpperCase();
    const text = choices(fields)[letter];
    if (text !== undefined) return { letter, text };
  }
  return { letter: null, text: trimmed };
}

// --- landing the answer on the row's own line -----------------------------------------------------------------

const MARKER = /^(\s*(?:[-*+]|\d{1,9}[.)])\s+(?:\[ \]\s+)?)/;

/** One raw line, rewritten to read settled: the bullet's own marker kept, `[needs-user-call]` (if any) dropped,
 * the rest kept as "(was: ...)" context. Starts with "Answered:", which durable-issues.mjs's settledItem() already
 * recognizes as no longer a durable question — no new recognizer invented here. */
export function settleLine(line, answer) {
  const m = MARKER.exec(line);
  const prefix = m ? m[1] : '';
  const rest = (m ? line.slice(m[1].length) : line).trim();
  const original = rest.replace(/\[needs-user(?:-call)?\]\s*/i, '').trim();
  return `${prefix}Answered: ${answer} (was: ${original})`;
}

/** `text` with its `line`'th line (1-indexed) settled, or null when `line` is out of range. */
export function settleFileText(text, line, answer) {
  const lines = String(text ?? '').split('\n');
  const idx = line - 1;
  if (idx < 0 || idx >= lines.length) return null;
  const original = lines[idx];
  lines[idx] = settleLine(original, answer);
  return { text: lines.join('\n'), original: original.trim() };
}

// --- the comment the tick leaves before closing -----------------------------------------------------------------

/** The one-line comment this tick leaves before closing: what it applied, and where. */
export function appliedComment({ letter, text, file, line }) {
  const short = text.length > 200 ? `${text.slice(0, 200)}…` : text;
  const said = letter ? `${letter} — ${short}` : short;
  return `Applied: ${said}. ${file}:${line} updated.`;
}

// --- evaluate: one issue's newest comment, against the plan rows still open --------------------------------------

/**
 * What an issue's reply means: `{ skip: 'no-reply' | 'own' | 'not-owner' | 'not-a-mirror' | 'row-gone' }` (nothing
 * to do, nothing applied); `{ refuse: true, number, comment }` (A5: the reply looks like a secret — never applied,
 * carries no `file`/`line`/`answer` for main() to act on, only a fixed, non-quoting comment to post); or
 * `{ qid, number, file, line, letter, answer, comment }` ready to apply. `comments` is the issue's comments in the
 * order `gh` returns them (oldest first) — only the newest one is ever read.
 */
export function evaluate(issue, comments, questions) {
  const list = Array.isArray(comments) ? comments : [];
  if (!list.length) return { skip: 'no-reply' };
  const newest = list[list.length - 1];
  if (isLoopComment(newest)) return { skip: 'own' };
  if (!isOwnerComment(newest)) return { skip: 'not-owner' };
  if (looksLikeKey(newest.body)) return { refuse: true, number: issue.number, comment: REFUSAL_COMMENT };
  const qid = idFromTitle(issue.title);
  if (!qid) return { skip: 'not-a-mirror' };
  const q = (questions ?? []).find((x) => questionId(x) === qid);
  if (!q) return { skip: 'row-gone' };
  const fields = rowFields(q.text);
  const { letter, text } = answerFor(fields, newest.body);
  return { qid, number: issue.number, file: q.file, line: q.line, letter, answer: text, comment: appliedComment({ letter, text, file: q.file, line: q.line }) };
}

// --- gh wrappers (overridable; never called from a test) ------------------------------------------------------------

function ghListIssues() {
  const out = execFileSync('gh', ['issue', 'list', '--state', 'open', '--label', LABEL, '--json', 'number,title,state', '--limit', '200'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  return JSON.parse(out);
}

function ghComments(number) {
  const out = execFileSync('gh', ['api', `repos/{owner}/{repo}/issues/${number}/comments`, '--jq', '[.[] | {login: .user.login, association: .author_association, body: .body}]'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  return JSON.parse(out);
}

function ghClose(number, comment) {
  execFileSync('gh', ['issue', 'close', String(number), '--comment', comment], { stdio: ['ignore', 'ignore', 'pipe'] });
}

function ghComment(number, text) {
  execFileSync('gh', ['issue', 'comment', String(number), '--body', text], { stdio: ['ignore', 'ignore', 'pipe'] });
}

// --- entry point -------------------------------------------------------------------------------------------------

export const USAGE = 'usage: durable-replies.mjs [--write] [--root <path>] [--issues <file>]';

export function main(argv, { log = console.log, list = ghListIssues, comments = ghComments, close = ghClose, comment = ghComment } = {}) {
  const at = (flag) => {
    const i = argv.indexOf(flag);
    return i < 0 ? undefined : argv[i + 1];
  };
  const root = path.resolve(at('--root') ?? process.cwd());
  const file = at('--issues');
  let openIssues;
  try {
    openIssues = file ? JSON.parse(fs.readFileSync(path.resolve(root, file), 'utf8')) : list();
  } catch (e) {
    console.error(`durable-replies: cannot read the open issues (${e instanceof Error ? e.message.split('\n')[0] : e})`);
    return 1;
  }
  const questions = durableQuestions(root);
  const write = argv.includes('--write');
  let applied = 0;
  let refused = 0;
  for (const issue of Array.isArray(openIssues) ? openIssues : []) {
    if (String(issue.state ?? 'OPEN').toUpperCase() !== 'OPEN') continue;
    if (!idFromTitle(issue.title)) continue;
    const issueComments = Array.isArray(issue.comments) ? issue.comments : comments(issue.number);
    const result = evaluate(issue, issueComments, questions);
    if (result.skip) continue;
    if (result.refuse) {
      log(`${write ? 'refused' : 'would refuse'} #${result.number}: ${result.comment}`);
      if (write) comment(result.number, result.comment);
      refused += 1;
      continue;
    }
    log(`${write ? 'applied' : 'would apply'} #${result.number}: ${result.comment}`);
    if (write) {
      const abs = path.join(root, result.file);
      const settled = settleFileText(fs.readFileSync(abs, 'utf8'), result.line, result.answer);
      if (settled) fs.writeFileSync(abs, settled.text);
      close(result.number, result.comment);
    }
    applied += 1;
  }
  const parts = [];
  if (applied) parts.push(`${applied} applied${write ? '' : ' (dry run)'}`);
  if (refused) parts.push(`${refused} refused${write ? '' : ' (dry run)'}`);
  log(parts.length ? parts.join(', ') : 'clean');
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (e) {
    console.error(e instanceof Error ? e.message : String(e));
    process.exitCode = 1;
  }
}
