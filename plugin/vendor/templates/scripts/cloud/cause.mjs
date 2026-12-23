#!/usr/bin/env node
// templates/scripts/cloud/cause.mjs: names the cause. A cloud tick's crash alarm (march.yml's "Open cloud-failed
// issue if action crashed" step) names only the step that failed, never why -- it cannot ask the model, since the
// model is what broke. This script reads the run's own execution file instead (no model, no network beyond gh) and
// sorts a failure into a cause it knows: sign-in refused (an organization with Claude subscription access turned
// off, `api_error_code: oauth_not_allowed_for_organization`), sign-in expired (a revoked or rotated token, a 401 or
// an authentication_error), rate-limited (a 429, a rate-limit-named api_error_code, or a rate_limit_info/
// rate_limit_event signal -- quota.mjs's own shape, read here only to detect it, never to re-run its pause logic),
// or tool-network-fault (a transient network error -- ECONNRESET and the like -- or a bare is_error result with no
// api_error_code at all, meaning the fault never reached the API layer). A failure that matches none of those, or
// whose execution file cannot even be read, still gets an honest answer: the `unknown` cause, which never guesses --
// it names what it has (a quote when the run left one) and points at the run itself (spec 91's A5). Each cause gets
// its own issue, deduped by cause rather than one shared fixed title, with one sentence, one action, and the
// error's own words quoted, trimmed and secrets-masked. A repeat of the same cause bumps a count on the open issue
// instead of opening a second one; the first successful tick closes it.
//
//   node templates/scripts/cloud/cause.mjs alarm [<execution file>] --run-url <url>
//       Classifies the run's messages (claude-code-action's execution_file, a JSON array, or a CLI run's
//       stream-json lines; default $RUNNER_TEMP/claude-execution-output.json). Every failure classifies as one of
//       the five causes above -- opens its own issue, or bumps the count on one already open for that cause --
//       and sets `classified` (always 'true') and `key` on $GITHUB_OUTPUT, so the generic crash step never fires
//       (it stays only as a safety net for a crash before this step could even run). Never fails the job.
//   node templates/scripts/cloud/cause.mjs recover --run-url <url>
//       A successful tick's close: every open issue this script opened closes, with a comment naming the run that
//       cleared it. Never fails the job.
//
// What this never does (spec 91's own words): never retries anything on its own, never switches the loop to paid
// API use, never prints the raw log into a public issue -- only the error's own quoted words, trimmed and masked.
// It never guesses a cause either (A5): the run's own messages decide, or the `unknown` cause says so plainly.
//
// Environment: GITHUB_OUTPUT, GITHUB_STEP_SUMMARY, RUNNER_TEMP, GH_TOKEN (for gh), plus whichever of GH_TOKEN,
// ACTIONS_PAT, CLAUDE_CODE_OAUTH_TOKEN, GITHUB_TOKEN, ANTHROPIC_API_KEY and NEXUS_APP_PRIVATE_KEY are set (read only
// to mask their value out of the quote, never for anything else). Zero dependencies beside quota.mjs's parser,
// lost.mjs's result-text reader and secrets-scan.mjs's mask.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseMessages } from './quota.mjs';
import { resultText } from './lost.mjs';
import { isSecretShaped, maskText } from '../secrets-scan.mjs';

/** The 403 this spec's Why section was filed against (issues #211, #212): an organization with Claude subscription
 * access for Claude Code turned off. */
export const SIGN_IN_REFUSED = 'oauth_not_allowed_for_organization';

/** A transient tool or network fault's own words: no api_error_code reaches this, only a lower-layer error (a
 * refused or reset connection, a DNS lookup, a timeout) -- quota.mjs never parses these, they are a different
 * concern entirely. */
const NETWORK_RE = /ECONNRESET|ECONNREFUSED|ETIMEDOUT|ENOTFOUND|ENETUNREACH|EAI_AGAIN|EPIPE|socket hang up|network (?:error|timeout)|fetch failed/i;

/** One sentence and one action per cause this script knows (templates/.github/CLOUD_LOOP.md's own failure table
 * names the two sign-in rows; rate-limited and tool-network-fault are spec 91.2's own, and `unknown` is the honest
 * answer A5 requires when the other four do not fit, or the execution file could not even be read). */
export const CAUSES = Object.freeze({
  'sign-in-refused': {
    name: 'sign-in refused',
    sentence: 'Claude Code\'s sign-in is refused: the organization has turned subscription access for Claude Code off.',
    action: 'An admin turns Claude Code subscription access back on for this organization, or this loop moves to a seat where it is already on. The loop never retries this on its own and never switches to paid API use.',
  },
  'sign-in-expired': {
    name: 'sign-in expired',
    sentence: 'Claude Code\'s sign-in token no longer works: it has expired or been revoked.',
    action: 'Mint a fresh token (`claude setup-token`) and set it as the `CLAUDE_CODE_OAUTH_TOKEN` repo secret.',
  },
  'rate-limited': {
    name: 'rate limited',
    sentence: 'The run hit a rate limit (a 429, or the subscription\'s own usage limit) before it could finish.',
    action: 'No action needed -- the loop never retries within a tick, but the next scheduled or chained tick runs on its regular cadence and tries again on its own.',
  },
  'tool-network-fault': {
    name: 'tool or network fault',
    sentence: 'A tool call or network request failed transiently (a reset or refused connection, a timeout, a DNS lookup) -- not a sign-in or rate-limit problem.',
    action: 'Usually nothing: a one-off runner or network blip. If it repeats, check the runner\'s outbound network and whatever host the failing tool call reached.',
  },
  unknown: {
    name: 'unknown',
    sentence: 'The cause could not be identified from this run\'s own messages.',
    action: 'Read the run log directly -- the Run link in this issue\'s own body points at it.',
  },
});

export const TITLE_PREFIX = 'Cloud loop blocked:';
export const CAUSE_LABEL = 'loop:cause';
export const OPENED_LABEL = 'loop:opened';
/** Issue text is untrusted; the unlabelled fallback trusts only the workflow's own token (quota.mjs, motion.mjs). */
export const CAUSE_AUTHOR = 'app/github-actions';
const MAX_QUOTE = 400;
const SECRET_ENV_NAMES = ['GH_TOKEN', 'ACTIONS_PAT', 'CLAUDE_CODE_OAUTH_TOKEN', 'GITHUB_TOKEN', 'ANTHROPIC_API_KEY', 'NEXUS_APP_PRIVATE_KEY'];

// ---- classifying --------------------------------------------------------------------------------------------

function deepFind(value, pred, out = []) {
  if (Array.isArray(value)) for (const v of value) deepFind(v, pred, out);
  else if (value && typeof value === 'object') {
    if (pred(value)) out.push(value);
    for (const v of Object.values(value)) deepFind(v, pred, out);
  }
  return out;
}

/** Every object anywhere in a run's messages that names its own api_error_code, in document order. */
export function apiErrors(messages) {
  return deepFind(messages, (o) => typeof o.api_error_code === 'string' && o.api_error_code !== '');
}

/** Every object anywhere in a run's messages that signals a rate limit, in document order: a 429 status, an
 * api_error_code or api_error naming rate-limiting, or a rate_limit_info/rate_limit_event object -- the same shape
 * quota.mjs parses, read here only to detect it, never to repeat quota.mjs's own pause/reset logic (a different
 * concern: that one paces the loop, this one just names the cause of this one crashed tick). */
export function rateLimitSignals(messages) {
  return deepFind(messages, (o) =>
    o.api_error_status === 429 ||
    /rate.?limit/i.test(String(o.api_error_code ?? o.api_error ?? '')) ||
    o.type === 'rate_limit_event' ||
    (o.rate_limit_info !== null && typeof o.rate_limit_info === 'object'));
}

/** Every object anywhere in a run's messages that is a bare tool/network fault: a `result` message marked is_error
 * with no api_error_code at all -- the fault never reached the API layer, so there is nothing for sign-in or
 * rate-limit detection to read. */
export function bareFaultResults(messages) {
  return deepFind(messages, (o) => o.type === 'result' && o.is_error === true && !o.api_error_code);
}

/** The error's own words, as one trimmed line (no raw log, ever): whitespace collapsed, capped at MAX_QUOTE. */
export function quoteOf(text) {
  const t = String(text ?? '').replace(/\s+/g, ' ').trim();
  return t.length > MAX_QUOTE ? `${t.slice(0, MAX_QUOTE)}…` : t;
}

/**
 * The run's cause: { key, code, quote } (key is a CAUSES entry). Never null (A5): a failure that matches none of
 * the four named causes still comes back as `unknown`, carrying whatever quote the run left (none, when the
 * execution file could not be read at all -- an empty `messages` reads the same as a parsed-but-silent run, and
 * both are honestly `unknown` rather than a guess). No model: only the execution file's own api_error_code, status
 * and result text decide.
 */
export function classify(messages) {
  const errs = apiErrors(messages);
  const err = errs[errs.length - 1] ?? null;
  const quote = quoteOf(resultText(messages));
  if (err) {
    const code = err.api_error_code;
    if (code === SIGN_IN_REFUSED) return { key: 'sign-in-refused', code, quote };
    const status = err.api_error_status ?? null;
    const type = String(err.api_error_type ?? '');
    if (status === 401 || /authentication/i.test(type) || /expired|revoked/i.test(code)) {
      return { key: 'sign-in-expired', code, quote };
    }
  }
  const limits = rateLimitSignals(messages);
  if (limits.length) {
    const sig = limits[limits.length - 1];
    const code = sig.api_error_code || sig.api_error || 'rate_limit';
    return { key: 'rate-limited', code, quote };
  }
  const netMatch = NETWORK_RE.exec(quote);
  if (netMatch || bareFaultResults(messages).length) {
    return { key: 'tool-network-fault', code: netMatch ? netMatch[0] : 'no_api_error_code', quote };
  }
  return { key: 'unknown', code: err?.api_error_code ?? '', quote };
}

// ---- masking -------------------------------------------------------------------------------------------------

/** The declared secret names whose value `env` actually holds, shaped like a real secret (secrets-scan.mjs's own
 * isSecretShaped: long enough, not plain configuration) -- the only ones worth masking out of a quote. */
export function envSecrets(env) {
  return SECRET_ENV_NAMES.filter((n) => isSecretShaped(env?.[n])).map((n) => [n, env[n]]);
}

/** The quote with every value envSecrets() finds replaced by `[secret NAME]` (secrets-scan.mjs's own convention --
 * no second masking scheme invented here). */
export const maskSecrets = (text, env) => maskText(text, envSecrets(env));

// ---- the issue -------------------------------------------------------------------------------------------------

export const issueTitle = (cause) => `${TITLE_PREFIX} ${CAUSES[cause.key].name}`;

const SEEN_RE = /^Seen (\d+) times?\. First (\S+), last \S+\. Run: \S+$/m;

/** The count and first-seen timestamp an open cause issue's own body carries, read back on the next repeat; null
 * for a first sighting (no existing issue, or a body this script did not write). */
export function parseSeen(body) {
  const m = SEEN_RE.exec(String(body ?? ''));
  return m ? { count: Number(m[1]), first: m[2] } : null;
}

/** The issue body: the cause's fixed sentence and action, the error's own quoted (already masked) words, and the
 * running count line parseSeen() reads back next time. */
export function issueBody(cause, { runUrl, now, seen }) {
  const def = CAUSES[cause.key];
  const count = (seen?.count ?? 0) + 1;
  const first = seen?.first ?? now;
  return [
    def.sentence,
    `**Action:** ${def.action}`,
    cause.quote ? `> "${cause.quote.replace(/"/g, '\'')}"` : '',
    `Seen ${count} time${count === 1 ? '' : 's'}. First ${first}, last ${now}. Run: ${runUrl}`,
  ].filter(Boolean).join('\n\n');
}

// ---- gh --------------------------------------------------------------------------------------------------------

function shRun(cmd, args) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', timeout: 60000 });
  return { ok: r.status === 0, stdout: r.stdout ?? '', stderr: r.stderr ?? (r.error ? String(r.error.message) : '') };
}

/** The open issue for this exact cause title ({ number, title, body }), or null (none open, or gh could not say).
 * Trusted the same way the heartbeat's own alarms are (motion.mjs, quota.mjs): the loop:cause label (only a
 * triage-level user sets one), or, the unlabelled fallback, when the workflow's own token opened it. */
export function findCauseIssue(run, title) {
  for (const [args, trusted] of [
    [['issue', 'list', '--state', 'open', '--label', CAUSE_LABEL, '--search', `in:title "${title}"`, '--json', 'number,title,body', '--limit', '5'], () => true],
    [
      ['issue', 'list', '--state', 'open', '--author', CAUSE_AUTHOR, '--search', `in:title "${title}"`, '--json', 'number,title,body,author', '--limit', '5'],
      (i) => i?.author?.login === CAUSE_AUTHOR,
    ],
  ]) {
    const r = run('gh', args);
    if (!r.ok) continue;
    try {
      const list = JSON.parse(r.stdout || '[]').filter((i) => i.title === title && trusted(i));
      if (list.length) return list.sort((a, b) => a.number - b.number)[0];
    } catch {}
  }
  return null;
}

/** Every open issue this script could have opened, any cause -- recover()'s close-on-success sweep. */
export function findCauseIssues(run) {
  for (const [args, trusted] of [
    [['issue', 'list', '--state', 'open', '--label', CAUSE_LABEL, '--json', 'number,title', '--limit', '20'], () => true],
    [
      ['issue', 'list', '--state', 'open', '--author', CAUSE_AUTHOR, '--search', `in:title "${TITLE_PREFIX}"`, '--json', 'number,title,author', '--limit', '20'],
      (i) => i?.author?.login === CAUSE_AUTHOR,
    ],
  ]) {
    const r = run('gh', args);
    if (!r.ok) continue;
    try {
      const list = JSON.parse(r.stdout || '[]').filter((i) => String(i.title).startsWith(TITLE_PREFIX) && trusted(i));
      if (list.length) return list;
    } catch {}
  }
  return [];
}

// ---- the commands ----------------------------------------------------------------------------------------------

function flags(rest) {
  const out = { _: [] };
  for (let i = 0; i < rest.length; i++) {
    const m = /^--([\w-]+)$/.exec(rest[i]);
    if (m) out[m[1]] = rest[++i] ?? '';
    else out._.push(rest[i]);
  }
  return out;
}

function emit(env, outputs, summary) {
  const lines = Object.entries(outputs).map(([k, v]) => `${k}=${String(v ?? '').replace(/[\r\n]+/g, ' ')}`);
  try {
    if (env.GITHUB_OUTPUT) fs.appendFileSync(env.GITHUB_OUTPUT, lines.join('\n') + '\n');
  } catch {}
  try {
    if (env.GITHUB_STEP_SUMMARY && summary) fs.appendFileSync(env.GITHUB_STEP_SUMMARY, summary + '\n');
  } catch {}
}

function alarmCmd(f, { env, run, now }) {
  const file = f._[0] || path.join(env.RUNNER_TEMP || '.', 'claude-execution-output.json');
  let messages = [];
  try {
    messages = parseMessages(fs.readFileSync(file, 'utf8'));
  } catch {
    messages = [];
  }
  const cause = classify(messages);
  const title = issueTitle(cause);
  const runUrl = f['run-url'] || '';
  const whenNow = now.toISOString().replace(/\.000Z$/, 'Z');
  let open = null;
  try {
    open = findCauseIssue(run, title);
  } catch {
    open = null;
  }
  const seen = open ? parseSeen(open.body) : null;
  const quoted = maskSecrets(cause.quote, env);
  const body = issueBody({ ...cause, quote: quoted }, { runUrl, now: whenNow, seen });
  const line = `cause: ${cause.key} (${cause.code})`;
  if (open) {
    run('gh', ['issue', 'edit', String(open.number), '--body', body]);
    const c = run('gh', ['issue', 'comment', String(open.number), '--body', `Recurred (seen ${(seen?.count ?? 0) + 1} times). Run: ${runUrl}`]);
    console.log(`${line}; bumped #${open.number}${c.ok ? '' : ' (comment failed)'}`);
  } else {
    run('gh', ['label', 'create', OPENED_LABEL, '--color', 'EDEDED', '--description', 'Opened by the loop itself; triage skips it', '--force']);
    run('gh', ['label', 'create', CAUSE_LABEL, '--color', 'B60205', '--description', 'The loop classified a tick\'s own crash, with the action to take', '--force']);
    let c = run('gh', ['issue', 'create', '--title', title, '--body', body, '--label', OPENED_LABEL, '--label', CAUSE_LABEL]);
    if (!c.ok) c = run('gh', ['issue', 'create', '--title', title, '--body', body]);
    console.log(c.ok ? `${line}; opened "${title}"` : `${line}; could not open the issue (${(c.stderr || '').trim().split('\n')[0]})`);
  }
  emit(env, { classified: 'true', key: cause.key }, `cause: ${title}`);
  return 0;
}

function recoverCmd(f, { env, run }) {
  const runUrl = f['run-url'] || '';
  let open = [];
  try {
    open = findCauseIssues(run);
  } catch {
    open = [];
  }
  if (!open.length) {
    console.log('cause: no open cause issue to close');
    emit(env, { closed: '0' }, '');
    return 0;
  }
  for (const i of open) {
    const c = run('gh', ['issue', 'close', String(i.number), '--comment', `A tick ran clean${runUrl ? ` (${runUrl})` : ''}; this cause cleared.`]);
    console.log(c.ok ? `cause: closed #${i.number} (${i.title})` : `cause: could not close #${i.number}`);
  }
  emit(env, { closed: String(open.length) }, '');
  return 0;
}

export async function main(argv, { env = process.env, run = shRun, now = new Date() } = {}) {
  const [cmd, ...rest] = argv;
  const f = flags(rest);
  if (cmd === 'alarm') return alarmCmd(f, { env, run, now });
  if (cmd === 'recover') return recoverCmd(f, { env, run });
  console.error('usage: node templates/scripts/cloud/cause.mjs alarm [<execution file>] --run-url <url> | recover --run-url <url>');
  return 2;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main(process.argv.slice(2)).then(
    (code) => (process.exitCode = code),
    (e) => {
      // A post-tick check never fails a tick.
      console.error(`cause: ${e instanceof Error ? e.message : String(e)}`);
      process.exitCode = 0;
    },
  );
}
