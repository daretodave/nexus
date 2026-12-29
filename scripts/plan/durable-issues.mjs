// scripts/plan/durable-issues.mjs: mirror every open durable question as one GitHub issue (spec 98, A1 + A4 half).
//
// A question the loop cannot settle on its own waits in plan/ — a `[needs-user-call]` row anywhere under plan/
// (excluding plan/messy/), or a bullet under a spec's own "## Open questions" heading — until the owner is back at a
// desk. GitHub is already on the owner's phone and already signed in, so each open one gets one issue: the question,
// why it matters (the row's own `- category:`/`- evidence:`/`- observation:` lines, when it has any), lettered
// choices with the row's own `- suggested fix:`/`- fix:`/`- recommendation:`/`- next:` line as the recommended one,
// and what happens if nobody answers. The find/parse logic below reimplements
// packages/cli/server/repo.mjs's `durableQuestions`/`questionsIn`/`specNumber`/`settledItem` standalone (no CLI
// server to call into from a tick); the two readings of the same files must agree, so keep them in step on any
// future edit to either.
//
// A row has no stable line number across ticks (files edit, lines shift), so the identity a mirror issue is found
// by is content-based: sha1(file + "\0" + text).slice(0, 10), carried in the issue's title as `Question <id> — ...`
// (the same find-by-label-then-title-prefix idiom templates/scripts/loop-issue.mjs's spec mirror uses, one issue per
// question row rather than one per spec). One open issue per id; a second tick with nothing changed opens no other
// (A1). A row no longer open — answered in the GUI, by /oversight, or by any other skill, or simply edited away —
// whose mirror issue is still open gets closed with a comment, the way scripts/generators/mirror-orphan.mjs closes a
// mirror whose source row is gone (A4's first half: an answer given in the GUI closes the issue). The other
// direction — closing the GitHub issue directly, with no lettered reply, marking the row settled — is NOT built
// here: it needs new plan-row-mutation machinery and reading the reply itself, which is chunk 98.2's job (reads the
// owner's reply and applies it next tick).
//
//   node scripts/plan/durable-issues.mjs [--write] [--root <path>] [--issues <file>]
//
// Without --write it prints what it would open/close and writes nothing. `gh` is never called in a test: `list`,
// `create`, `close` and `ensureLabel` are injectable (the scripts/generators/mirror-orphan.mjs `main(argv, { issues,
// close })` seam), or --issues <file> feeds canned `gh issue list` JSON straight in. Last line `<n> opened, <m>
// closed` or `clean`; exit 0, or 1 when the issue list can't be read (gh missing or unauthenticated, and no
// --issues).
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const LABEL = 'loop:durable-question';
export const LABEL_COLOR = '5319e7';
export const LABEL_DESCRIPTION = 'A durable question mirrored from plan/ for the owner to answer by phone';

// --- parsing: a standalone reread of packages/cli/server/repo.mjs, kept in step on purpose ------------------------

/** A spec file's number, from its path (plan/47-x.md, plan/specs/07-y.md), or null. */
export function specNumber(rel) {
  const m = /^plan\/(?:specs\/)?(\d{1,3})-[^/]+\.md$/.exec(rel || '');
  return m ? m[1] : null;
}

/** An item that is not a question any more: settled, struck, checked, or "None". */
export function settledItem(body) {
  const t = String(body || '').trim();
  if (/^\[x\]/i.test(t) || t.startsWith('~~')) return true;
  const bare = t.replace(/[*_]/g, '').trimStart();
  return /^(settled|decided|answered|resolved|done)\b/i.test(bare) || /^\(none/i.test(bare) || /^none\./i.test(bare) || /^(none|n\/a)\.?$/i.test(bare);
}

const ITEM = /^(\s*)(?:[-*+]|\d{1,9}[.)])\s+(?:\[ \]\s+)?(.*\S)\s*$/;
const FLAG = /(^|[^`])\[needs-user(?:-call)?\]/i;

/** Durable questions in one file's text: [{ id, file, line, text, source: 'plan'|'needs-user-call', spec? }]. */
export function questionsIn(text, rel) {
  const out = [];
  const lines = String(text || '').split(/\r?\n/);
  const n = specNumber(rel);
  const h1 = lines.find((l) => /^#\s+\S/.test(l));
  const spec = n ? { n, title: h1 ? h1.replace(/^#\s+/, '').replace(/^(?:spec\s+)?\d+(?:\s*[-:.—–·|]+)?\s+/i, '').trim() : '' } : null;
  let inOpen = false;
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const start = i + 1;
    const h = /^(#{1,6})\s+(.*)$/.exec(line);
    if (h) { inOpen = !!spec && /\bopen questions?\b/i.test(h[2]); continue; }
    const item = ITEM.exec(line);
    const flagged = /^\s*(?:[-*+]|\d+\.|\|)\s/.test(line) && FLAG.test(line);
    if (!flagged && !(inOpen && item)) continue;
    let body = item ? item[2] : line.trim();
    if (item) {
      const indent = item[1].length;
      let j = i + 1;
      for (; j < lines.length; j += 1) {
        const next = lines[j];
        if (!next.trim() || /^#{1,6}\s/.test(next) || /^\s*```/.test(next)) break;
        const nextIndent = /^\s*/.exec(next)[0].length;
        const isItem = ITEM.test(next);
        if (isItem && nextIndent <= indent) break;
        if (!isItem && nextIndent <= indent && /^\s*\|/.test(next)) break;
        body += isItem ? `\n${next.slice(indent)}` : ` ${next.trim()}`;
      }
      i = j - 1;
    }
    body = body.replace(/\[needs-user(?:-call)?\]\s*/i, '').trim();
    if (!body || settledItem(body)) continue;
    out.push({ id: `${rel}:${start}`, file: rel, line: start, text: body.slice(0, 2000), source: flagged ? 'needs-user-call' : 'plan', ...(spec ? { spec } : {}) });
  }
  return out;
}

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else yield p;
  }
}

/** Every durable question under <root>/plan/ (plan/messy/ excluded), file order then line order. */
export function durableQuestions(root) {
  const base = path.join(root, 'plan');
  const out = [];
  if (!fs.existsSync(base)) return out;
  for (const file of walk(base)) {
    if (!file.endsWith('.md')) continue;
    const rel = path.relative(root, file).split(path.sep).join('/');
    if (rel.startsWith('plan/messy/')) continue;
    out.push(...questionsIn(fs.readFileSync(file, 'utf8'), rel));
  }
  return out;
}

// --- identity: content-based, so a shifted line number across ticks still maps to the same issue -------------------

/** The stable id for "the same question row" across ticks: sha1(file + text), first 10 hex. Line numbers shift as
 * files edit; this does not. A row reworded enough to change its text gets a fresh id (and a fresh issue) — accepted
 * cost, documented, not solved here: there is no reliable way to tell "reworded" from "a new question" without a
 * human in the loop, and that loop is exactly what this chunk mirrors to GitHub. */
export function questionId(q) {
  return crypto.createHash('sha1').update(`${q.file}\u0000${q.text}`).digest('hex').slice(0, 10);
}

const TITLE_RE = /^Question ([0-9a-f]{10}) — /;

/** The issue title carrying a question's id as a findable prefix (templates/scripts/loop-issue.mjs's idiom). */
export function titleFor(q, qid = questionId(q)) {
  const short = String(q.text || '').replace(/\s+/g, ' ').trim().slice(0, 80);
  return `Question ${qid} — ${short}`;
}

/** The id a mirror issue's title carries, or null when it is not one of ours. */
export function idFromTitle(title) {
  return TITLE_RE.exec(title || '')?.[1] ?? null;
}

// --- fields: the row's own category/evidence/suggested-fix sub-bullets, read gracefully when absent -----------------

const FIELD_RE = /^-\s*(category|evidence|observation|suggested fix|fix|recommendation|recommend|next)\s*:\s*(.*)$/i;

/** A row's text split into { question, why, fix }: the question itself, a why-it-matters line built from its own
 * `- category:` and `- evidence:`/`- observation:` sub-bullets (joined, either or both may be absent), and its own
 * `- suggested fix:`/`- fix:`/`- recommendation:`/`- next:` sub-bullet as the thing to recommend. A plain
 * `[needs-user-call]` row with no sub-bullets at all yields just { question }: handled, not an error. */
export function rowFields(text) {
  const lines = String(text || '').split('\n');
  const questionLines = [];
  let category;
  let why;
  let fix;
  for (const raw of lines) {
    const line = raw.trim();
    const m = FIELD_RE.exec(line);
    if (!m) {
      if (category === undefined && why === undefined && fix === undefined) questionLines.push(raw);
      continue;
    }
    const key = m[1].toLowerCase();
    const val = m[2].trim();
    if (!val) continue;
    if (key === 'category') category = category ? `${category} ${val}` : val;
    else if (key === 'evidence' || key === 'observation') why = why ? `${why} ${val}` : val;
    else fix = fix ? `${fix} ${val}` : val;
  }
  const question = questionLines.join(' ').replace(/\s+/g, ' ').trim() || String(text || '').trim();
  const whyLine = category && why ? `${category} — ${why}` : (category || why || undefined);
  return { question, why: whyLine, fix };
}

// --- issue body: the question, why it matters, lettered choices, and the no-reply default --------------------------

/** The lettered choices for a row's fields: { A, B? } — A is the row's own suggested fix (recommended) with B as the
 * free-words fallback when it has one, else just A inviting plain words. scripts/plan/durable-replies.mjs (98.2)
 * reads this same mapping back to turn a bare "A"/"B" reply into the answer it stands for — keep the two in step. */
export function choices(fields) {
  return fields.fix
    ? { A: fields.fix, B: 'Something else — reply in your own words' }
    : { A: 'Reply in your own words — this row names no suggested fix to recommend.' };
}

/** The issue body for one durable question row: its text, why it matters when the row says, lettered choices with
 * its own suggested fix as the recommended one, and what happens if nobody answers (it stays open; the loop keeps
 * whatever default it already would — no new default is invented here). */
export function issueBody(q, fields = rowFields(q.text)) {
  const lines = [fields.question, ''];
  if (fields.why) lines.push(`Why it matters: ${fields.why}`, '');
  lines.push('Reply with a letter, or your own words:', '');
  const ch = choices(fields);
  lines.push(`A. ${ch.A}${fields.fix ? ' (recommended)' : ''}`);
  if (ch.B) lines.push(`B. ${ch.B}`);
  lines.push('');
  lines.push('If nobody answers: this stays open, and the loop keeps whatever default it already would.');
  lines.push('');
  lines.push(`_Mirrors ${q.file}:${q.line} — a durable question the loop left open. Answering it where it lives (the GUI, /oversight, or any other skill) closes this issue too._`);
  return lines.join('\n');
}

/** The comment a closed-source mirror closes with, citing the row it mirrored. */
export function closeComment(issue) {
  const short = (issue.title || '').replace(TITLE_RE, '');
  return `Settled: the plan row behind "${short}" is no longer open — answered, or removed. Closing this mirror too.`;
}

// --- plan: which ids need a fresh issue, which open issues have no row behind them any more -------------------------

/** { toOpen: [{ qid, title, body }], toClose: [{ number, comment }] } — one row maps to at most one open issue
 * (find by id in the title, label already narrows the search); idempotent across ticks run with the same inputs. */
export function plan(questions, openIssues) {
  const rows = new Map();
  for (const q of questions) rows.set(questionId(q), q);
  const byQid = new Map();
  for (const issue of Array.isArray(openIssues) ? openIssues : []) {
    if (String(issue.state ?? 'OPEN').toUpperCase() !== 'OPEN') continue;
    const qid = idFromTitle(issue.title);
    if (qid) byQid.set(qid, issue);
  }
  const toOpen = [];
  for (const [qid, q] of rows) {
    if (byQid.has(qid)) continue;
    toOpen.push({ qid, title: titleFor(q, qid), body: issueBody(q) });
  }
  const toClose = [];
  for (const [qid, issue] of byQid) {
    if (rows.has(qid)) continue;
    if (!Number.isInteger(issue.number)) continue;
    toClose.push({ number: issue.number, comment: closeComment(issue) });
  }
  toOpen.sort((a, b) => a.qid.localeCompare(b.qid));
  toClose.sort((a, b) => a.number - b.number);
  return { toOpen, toClose };
}

// --- gh wrappers (overridable; never called from a test) ------------------------------------------------------------

function ghListIssues() {
  const out = execFileSync('gh', ['issue', 'list', '--state', 'open', '--label', LABEL, '--json', 'number,title,state', '--limit', '200'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  return JSON.parse(out);
}

function ghEnsureLabel() {
  try {
    execFileSync('gh', ['label', 'create', LABEL, '--color', LABEL_COLOR, '--description', LABEL_DESCRIPTION], { stdio: ['ignore', 'ignore', 'pipe'] });
  } catch (e) {
    if (!/already exists/i.test(String(e.stderr || ''))) throw e;
  }
}

function ghCreateIssue({ title, body }) {
  const out = execFileSync('gh', ['issue', 'create', '--title', title, '--body', body, '--label', LABEL], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  const m = /\/issues\/(\d+)\s*$/.exec(out.trim());
  return m ? Number(m[1]) : null;
}

function ghCloseIssue(number, comment) {
  execFileSync('gh', ['issue', 'close', String(number), '--comment', comment], { stdio: ['ignore', 'ignore', 'pipe'] });
}

// --- entry point -------------------------------------------------------------------------------------------------

export const USAGE = 'usage: durable-issues.mjs [--write] [--root <path>] [--issues <file>]';

export function main(argv, { log = console.log, list = ghListIssues, create = ghCreateIssue, close = ghCloseIssue, ensureLabel = ghEnsureLabel } = {}) {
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
    console.error(`durable-issues: cannot read the open issues (${e instanceof Error ? e.message.split('\n')[0] : e})`);
    return 1;
  }
  const questions = durableQuestions(root);
  const { toOpen, toClose } = plan(questions, openIssues);
  const write = argv.includes('--write');
  for (const o of toOpen) log(`${write ? 'open' : 'would open'} ${o.title}`);
  for (const c of toClose) log(`${write ? 'close' : 'would close'} #${c.number}`);
  if (write) {
    if (toOpen.length) ensureLabel();
    for (const o of toOpen) create({ title: o.title, body: o.body });
    for (const c of toClose) close(c.number, c.comment);
  }
  log(toOpen.length || toClose.length ? `${toOpen.length} opened, ${toClose.length} closed${write ? '' : ' (dry run)'}` : 'clean');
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
