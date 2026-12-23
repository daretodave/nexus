// cloud/cause.mjs: a sign-in refusal or expiry, a rate limit, a tool/network fault, or the honest unknown each gets
// its own classified, cause-deduped issue instead of sharing the generic "Cloud march tick crashed" bucket. The
// REFUSED fixture is the exact shape run 50830853158 (issue #211) carried: `api_error_code:
// oauth_not_allowed_for_organization`, result text "Your organization has disabled Claude subscription access for
// Claude Code...". node:test, gh stubbed, zero network.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import {
  apiErrors, bareFaultResults, CAUSE_LABEL, CAUSES, classify, envSecrets, findCauseIssue, findCauseIssues, issueBody,
  issueTitle, main, maskSecrets, OPENED_LABEL, parseSeen, quoteOf, rateLimitSignals, TITLE_PREFIX,
} from '../cloud/cause.mjs';

const REFUSED_TEXT = 'Your organization has disabled Claude subscription access for Claude Code · Use an Anthropic API key instead, or ask your admin to enable access';

// The real shape run 50830853158 carried (gh run view --log), trimmed to what classify() reads.
const REFUSED = [
  { type: 'system', subtype: 'init', session_id: 's' },
  {
    type: 'assistant',
    message: { content: [{ type: 'text', text: REFUSED_TEXT }] },
    error: 'oauth_org_not_allowed',
    is_api_error_message: true,
    api_error_status: 403,
    api_error_code: 'oauth_not_allowed_for_organization',
    api_error_type: 'permission_error',
    api_error_origin: 'first_party',
  },
  {
    type: 'result', subtype: 'success', is_error: true, result: REFUSED_TEXT,
    api_error_status: 403, api_error_code: 'oauth_not_allowed_for_organization', api_error_type: 'permission_error',
  },
];

const EXPIRED_TEXT = 'This credential is no longer valid. Run `claude setup-token` to mint a new one.';
const EXPIRED = [
  {
    type: 'result', subtype: 'success', is_error: true, result: EXPIRED_TEXT,
    api_error_status: 401, api_error_code: 'authentication_error', api_error_type: 'authentication_error',
  },
];

// A transient network fault: no api_error_code at all, and the result text names a familiar network error.
const TOOL_NETWORK_FAULT = [{ type: 'result', subtype: 'error_during_execution', is_error: true, result: 'ECONNRESET' }];

// A rate limit: the quota-style rate_limit_event (quota.mjs's own shape), then a 429 on the crashed result.
const RATE_TEXT = 'This request would exceed the rate limit for your organization. Please retry after some time.';
const RATE_LIMITED = [
  {
    type: 'rate_limit_event',
    rate_limit_info: { status: 'rejected', rateLimitType: 'five_hour', resetsAt: 1792105200 },
  },
  {
    type: 'result', subtype: 'error_during_execution', is_error: true, result: RATE_TEXT,
    api_error_status: 429, api_error: 'rate_limit_error',
  },
];

// Parses fine, but matches none of the four named causes -- the honest unknown still quotes what the run left.
const UNKNOWN_TEXT = 'Something went sideways nobody has seen before.';
const UNKNOWN_PARSED = [{ type: 'result', subtype: 'error_during_execution', is_error: true, api_error_code: 'a_new_code_this_script_does_not_know', result: UNKNOWN_TEXT }];

const RUN = 'https://github.com/o/r/actions/runs/1';

describe('classify', () => {
  it('names sign-in-refused for oauth_not_allowed_for_organization, quoting the error\'s own words', () => {
    const c = classify(REFUSED);
    assert.equal(c.key, 'sign-in-refused');
    assert.equal(c.code, 'oauth_not_allowed_for_organization');
    assert.equal(c.quote, REFUSED_TEXT);
  });

  it('names sign-in-expired for a 401 / authentication_error', () => {
    const c = classify(EXPIRED);
    assert.equal(c.key, 'sign-in-expired');
    assert.equal(c.quote, EXPIRED_TEXT);
  });

  it('names rate-limited for a 429 / rate_limit_info signal, the quota.mjs shape read only to detect it', () => {
    const c = classify(RATE_LIMITED);
    assert.equal(c.key, 'rate-limited');
    assert.equal(c.quote, RATE_TEXT);
  });

  it('names tool-network-fault for a bare is_error result with no api_error_code, naming a familiar network error', () => {
    const c = classify(TOOL_NETWORK_FAULT);
    assert.equal(c.key, 'tool-network-fault');
    assert.equal(c.quote, 'ECONNRESET');
  });

  it('names tool-network-fault for any is_error result with no api_error_code, even with no recognizable network text', () => {
    const c = classify([{ type: 'result', subtype: 'error_during_execution', is_error: true, result: 'runner died with no further detail' }]);
    assert.equal(c.key, 'tool-network-fault');
  });

  it('never returns null: an api_error_code this script does not recognize still names the honest unknown (A5)', () => {
    const c = classify(UNKNOWN_PARSED);
    assert.equal(c.key, 'unknown');
    assert.equal(c.code, 'a_new_code_this_script_does_not_know');
    assert.equal(c.quote, UNKNOWN_TEXT);
  });

  it('never returns null: no messages at all (an unreadable or empty execution file) still names the honest unknown, with nothing to quote (A5)', () => {
    const c = classify([]);
    assert.equal(c.key, 'unknown');
    assert.equal(c.quote, '');
  });

  it('reads only the LAST api_error_code in document order', () => {
    const two = [...EXPIRED, ...REFUSED];
    assert.equal(classify(two).key, 'sign-in-refused');
  });

  it('a sign-in cause wins over a rate-limit or bare-fault signal also present in the same run', () => {
    assert.equal(classify([...RATE_LIMITED, ...REFUSED]).key, 'sign-in-refused');
  });
});

describe('rateLimitSignals and bareFaultResults', () => {
  it('finds a rate_limit_info object however deep, and a 429 status even with no rate_limit_info at all', () => {
    assert.equal(rateLimitSignals(RATE_LIMITED).length, 2);
    assert.equal(rateLimitSignals([{ a: { api_error_params: { rate_limit_info: { status: 'rejected' } } } }]).length, 1);
    assert.equal(rateLimitSignals([{ api_error_status: 429 }]).length, 1);
    assert.equal(rateLimitSignals(REFUSED).length, 0);
  });

  it('finds a result marked is_error with no api_error_code, and ignores one that carries a code', () => {
    assert.equal(bareFaultResults(TOOL_NETWORK_FAULT).length, 1);
    assert.equal(bareFaultResults(UNKNOWN_PARSED).length, 0);
    assert.equal(bareFaultResults(REFUSED).length, 0);
  });
});

describe('apiErrors and quoteOf', () => {
  it('finds every object carrying its own api_error_code, however deep', () => {
    assert.equal(apiErrors(REFUSED).length, 2);
    assert.equal(apiErrors([{ a: { b: [{ api_error_code: 'x' }] } }]).length, 1);
  });

  it('collapses whitespace, trims, and caps a long quote with an ellipsis', () => {
    assert.equal(quoteOf('  a \n b  '), 'a b');
    assert.equal(quoteOf(''), '');
    const long = 'x'.repeat(500);
    assert.match(quoteOf(long), /…$/);
    assert.ok(quoteOf(long).length < 500);
  });
});

describe('secrets masking', () => {
  it('masks a declared secret env var out of the quote, and ignores values too short or plain to be real', () => {
    const env = { CLAUDE_CODE_OAUTH_TOKEN: 'sk-ant-oat01-abcdefghijklmnop', GH_TOKEN: 'short', OTHER: 'sk-ant-oat01-abcdefghijklmnop' };
    assert.deepEqual(envSecrets(env), [['CLAUDE_CODE_OAUTH_TOKEN', 'sk-ant-oat01-abcdefghijklmnop']]);
    assert.equal(maskSecrets(`token sk-ant-oat01-abcdefghijklmnop leaked`, env), 'token [secret CLAUDE_CODE_OAUTH_TOKEN] leaked');
  });

  it('never prints the raw log: a masked quote never holds the secret value', () => {
    const env = { ACTIONS_PAT: 'github_pat_11ABCDEFGHIJKLMNOPQRSTUVWXYZ' };
    const masked = maskSecrets(`auth failed for github_pat_11ABCDEFGHIJKLMNOPQRSTUVWXYZ`, env);
    assert.ok(!masked.includes(env.ACTIONS_PAT));
    assert.match(masked, /\[secret ACTIONS_PAT\]/);
  });
});

describe('the issue title and body', () => {
  it('names sign-in in the title, one per cause', () => {
    assert.equal(issueTitle({ key: 'sign-in-refused' }), 'Cloud loop blocked: sign-in refused');
    assert.equal(issueTitle({ key: 'sign-in-expired' }), 'Cloud loop blocked: sign-in expired');
    assert.notEqual(issueTitle({ key: 'sign-in-refused' }), issueTitle({ key: 'sign-in-expired' }));
  });

  it('holds the action to take, and the quoted error as data (not a raw log dump)', () => {
    const body = issueBody({ key: 'sign-in-refused', quote: REFUSED_TEXT }, { runUrl: RUN, now: '2026-12-23T09:00:00Z', seen: null });
    assert.match(body, /\*\*Action:\*\*/);
    assert.match(body, new RegExp(CAUSES['sign-in-refused'].action.slice(0, 20).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    assert.ok(body.includes(`"${REFUSED_TEXT}"`));
    assert.match(body, /^Seen 1 time\. First 2026-12-23T09:00:00Z, last 2026-12-23T09:00:00Z\. Run: /m);
  });

  it('parses its own "Seen N times" line back, carrying the first-seen timestamp forward', () => {
    const first = issueBody({ key: 'sign-in-refused', quote: '' }, { runUrl: RUN, now: '2026-12-23T09:00:00Z', seen: null });
    assert.equal(parseSeen(first).count, 1);
    const seen = parseSeen(first);
    const again = issueBody({ key: 'sign-in-refused', quote: '' }, { runUrl: RUN, now: '2026-12-24T09:00:00Z', seen });
    assert.match(again, /^Seen 2 times\. First 2026-12-23T09:00:00Z, last 2026-12-24T09:00:00Z\./m);
    assert.equal(parseSeen(again).count, 2);
    assert.equal(parseSeen('no such line here'), null);
  });
});

// ---- a gh stub carrying several independent cause issues (and the generic bucket's own, which this script must
// never touch), modelled on scripts/plan/motion.mjs's test fakeGh ----
function fakeGh({ labelled = true } = {}) {
  const state = { issues: [], created: [], edited: [], commented: [], closed: [], next: 100 };
  const searchTitle = (args) => {
    const i = args.indexOf('--search');
    if (i === -1) return null;
    const m = /"([^"]+)"/.exec(args[i + 1]);
    return m ? m[1] : null;
  };
  const run = (cmd, args) => {
    const a = args.join(' ');
    if (a.startsWith('issue list') && a.includes(`--label ${CAUSE_LABEL}`)) {
      const needle = searchTitle(args);
      const open = state.issues.filter((i) => i.labelled && (needle === null || i.title === needle || i.title.startsWith(needle)));
      return { ok: true, stdout: JSON.stringify(open.map(({ number, title, body }) => ({ number, title, body }))), stderr: '' };
    }
    if (a.startsWith('issue list') && a.includes('--author')) {
      const needle = searchTitle(args);
      const matches = state.issues
        .filter((i) => needle === null || i.title === needle || i.title.startsWith(needle))
        .map((i) => ({ ...i, author: { login: 'app/github-actions' } }));
      return { ok: true, stdout: JSON.stringify(matches), stderr: '' };
    }
    if (a.startsWith('label create')) return { ok: true, stdout: '', stderr: '' };
    if (a.startsWith('issue create')) {
      const withLabels = a.includes('--label');
      if (withLabels && !labelled) return { ok: false, stdout: '', stderr: 'label not found' };
      const issue = {
        number: state.next++,
        title: args[args.indexOf('--title') + 1],
        body: args[args.indexOf('--body') + 1],
        labelled: withLabels,
      };
      state.issues.push(issue);
      state.created.push(args);
      return { ok: true, stdout: '', stderr: '' };
    }
    if (a.startsWith('issue edit')) {
      const n = Number(args[2]);
      const issue = state.issues.find((i) => i.number === n);
      if (issue) issue.body = args[args.indexOf('--body') + 1];
      state.edited.push(args);
      return { ok: true, stdout: '', stderr: '' };
    }
    if (a.startsWith('issue comment')) {
      state.commented.push(args);
      return { ok: true, stdout: '', stderr: '' };
    }
    if (a.startsWith('issue close')) {
      const n = Number(args[2]);
      state.issues = state.issues.filter((i) => i.number !== n);
      state.closed.push(args[2]);
      return { ok: true, stdout: '', stderr: '' };
    }
    return { ok: false, stdout: '', stderr: `unexpected gh ${a}` };
  };
  return { state, run };
}

describe('findCauseIssue / findCauseIssues', () => {
  it('finds the open issue by its exact title, and is blind to a different cause\'s title', () => {
    const gh = fakeGh();
    gh.state.issues.push({ number: 7, title: 'Cloud loop blocked: sign-in refused', body: 'x', labelled: true });
    assert.equal(findCauseIssue(gh.run, 'Cloud loop blocked: sign-in refused').number, 7);
    assert.equal(findCauseIssue(gh.run, 'Cloud loop blocked: sign-in expired'), null);
  });

  it('dedupes on the unlabelled issue its own token opened when labels could not be set', () => {
    const gh = fakeGh({ labelled: false });
    gh.state.issues.push({ number: 9, title: 'Cloud loop blocked: sign-in refused', body: 'x', labelled: false });
    assert.equal(findCauseIssue(gh.run, 'Cloud loop blocked: sign-in refused').number, 9);
  });

  it('collects every open cause issue for the recover sweep, never the generic bucket\'s own title', () => {
    const gh = fakeGh();
    gh.state.issues.push({ number: 1, title: 'Cloud loop blocked: sign-in refused', body: '', labelled: true });
    gh.state.issues.push({ number: 2, title: 'Cloud loop blocked: sign-in expired', body: '', labelled: true });
    const found = findCauseIssues(gh.run).map((i) => i.number).sort();
    assert.deepEqual(found, [1, 2]);
  });
});

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'cause-'));
const writeExec = (dir, messages) => {
  const file = path.join(dir, 'exec.json');
  fs.writeFileSync(file, JSON.stringify(messages));
  return file;
};

describe('cause.mjs alarm (A1, A2)', () => {
  it('A1: a tick refused with oauth_not_allowed_for_organization opens an issue naming sign-in, holding the action', async () => {
    const dir = tmp();
    const file = writeExec(dir, REFUSED);
    const gh = fakeGh();
    const env = { GITHUB_OUTPUT: path.join(dir, 'out') };
    const now = new Date('2026-12-23T09:00:00Z');
    const code = await main(['alarm', file, '--run-url', RUN], { env, run: gh.run, now });
    assert.equal(code, 0);
    assert.equal(gh.state.created.length, 1);
    const [titleArgs] = gh.state.created;
    assert.equal(titleArgs[titleArgs.indexOf('--title') + 1], 'Cloud loop blocked: sign-in refused');
    assert.match(titleArgs[titleArgs.indexOf('--title') + 1], /sign-in/);
    assert.match(titleArgs[titleArgs.indexOf('--body') + 1], /\*\*Action:\*\*/);
    assert.ok(titleArgs.includes(`--label ${OPENED_LABEL}`) || titleArgs.join(' ').includes(`--label ${OPENED_LABEL}`));
    assert.match(fs.readFileSync(env.GITHUB_OUTPUT, 'utf8'), /^classified=true$/m);
    assert.match(fs.readFileSync(env.GITHUB_OUTPUT, 'utf8'), /^key=sign-in-refused$/m);
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('A2: two different causes the same day give two issues; the same cause twice gives one, with its count', async () => {
    const dir = tmp();
    const gh = fakeGh();
    const env = { GITHUB_OUTPUT: path.join(dir, 'out') };
    await main(['alarm', writeExec(dir, REFUSED), '--run-url', RUN], { env, run: gh.run, now: new Date('2026-12-23T09:00:00Z') });
    await main(['alarm', writeExec(dir, EXPIRED), '--run-url', RUN], { env, run: gh.run, now: new Date('2026-12-23T10:00:00Z') });
    assert.equal(gh.state.created.length, 2, 'two distinct causes, two issues');
    assert.deepEqual(gh.state.issues.map((i) => i.title).sort(), ['Cloud loop blocked: sign-in expired', 'Cloud loop blocked: sign-in refused']);

    await main(['alarm', writeExec(dir, REFUSED), '--run-url', RUN], { env, run: gh.run, now: new Date('2026-12-23T11:00:00Z') });
    assert.equal(gh.state.created.length, 2, 'the repeat bumps, it does not open a third issue');
    assert.equal(gh.state.edited.length, 1);
    assert.equal(gh.state.commented.length, 1);
    const refused = gh.state.issues.find((i) => i.title === 'Cloud loop blocked: sign-in refused');
    assert.match(refused.body, /^Seen 2 times\./m);
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('A5: rate-limited and tool-network-fault each open their own issue, classified=true, same as a sign-in cause', async () => {
    const dir = tmp();
    const gh = fakeGh();
    const env = { GITHUB_OUTPUT: path.join(dir, 'out') };
    const code = await main(['alarm', writeExec(dir, RATE_LIMITED), '--run-url', RUN], { env, run: gh.run, now: new Date() });
    assert.equal(code, 0);
    assert.equal(gh.state.created.length, 1);
    assert.equal(gh.state.issues[0].title, 'Cloud loop blocked: rate limited');
    assert.match(fs.readFileSync(env.GITHUB_OUTPUT, 'utf8'), /^classified=true$/m);
    assert.match(fs.readFileSync(env.GITHUB_OUTPUT, 'utf8'), /^key=rate-limited$/m);
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('A5: a tool or network fault (the shape the generic bucket used to catch) now gets its own issue, classified=true', async () => {
    const dir = tmp();
    const gh = fakeGh();
    const env = { GITHUB_OUTPUT: path.join(dir, 'out') };
    const code = await main(['alarm', writeExec(dir, TOOL_NETWORK_FAULT), '--run-url', RUN], { env, run: gh.run, now: new Date() });
    assert.equal(code, 0);
    assert.equal(gh.state.created.length, 1);
    assert.equal(gh.state.issues[0].title, 'Cloud loop blocked: tool or network fault');
    assert.match(fs.readFileSync(env.GITHUB_OUTPUT, 'utf8'), /^classified=true$/m);
    assert.match(fs.readFileSync(env.GITHUB_OUTPUT, 'utf8'), /^key=tool-network-fault$/m);
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('A5: a cause this script cannot read says so honestly instead of guessing -- an unreadable (missing) execution file', async () => {
    const dir = tmp();
    const gh = fakeGh();
    const env = { GITHUB_OUTPUT: path.join(dir, 'out') };
    const code = await main(['alarm', path.join(dir, 'missing.json'), '--run-url', RUN], { env, run: gh.run, now: new Date() });
    assert.equal(code, 0);
    assert.equal(gh.state.created.length, 1);
    assert.equal(gh.state.issues[0].title, 'Cloud loop blocked: unknown');
    assert.match(gh.state.issues[0].body, new RegExp(CAUSES.unknown.sentence.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    assert.doesNotMatch(gh.state.issues[0].body, /> "/, 'nothing to quote for an unreadable run');
    assert.match(gh.state.issues[0].body, new RegExp(`Run: ${RUN.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`));
    assert.match(fs.readFileSync(env.GITHUB_OUTPUT, 'utf8'), /^classified=true$/m);
    assert.match(fs.readFileSync(env.GITHUB_OUTPUT, 'utf8'), /^key=unknown$/m);
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('A5: a cause this script cannot read says so honestly instead of guessing -- the run parses but matches nothing known', async () => {
    const dir = tmp();
    const gh = fakeGh();
    const env = { GITHUB_OUTPUT: path.join(dir, 'out') };
    const code = await main(['alarm', writeExec(dir, UNKNOWN_PARSED), '--run-url', RUN], { env, run: gh.run, now: new Date() });
    assert.equal(code, 0);
    assert.equal(gh.state.created.length, 1);
    assert.equal(gh.state.issues[0].title, 'Cloud loop blocked: unknown');
    assert.ok(gh.state.issues[0].body.includes(`"${UNKNOWN_TEXT}"`), 'the unmatched run still quotes what it left, the same as a named cause');
    assert.match(gh.state.issues[0].body, new RegExp(`Run: ${RUN.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`));
    assert.match(fs.readFileSync(env.GITHUB_OUTPUT, 'utf8'), /^classified=true$/m);
    assert.match(fs.readFileSync(env.GITHUB_OUTPUT, 'utf8'), /^key=unknown$/m);
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('masks a secret out of the quoted error text before it ever reaches gh issue create', async () => {
    const dir = tmp();
    const secret = 'sk-ant-oat01-abcdefghijklmnopqrstuvwxyz';
    const withSecret = [{
      type: 'result', subtype: 'success', is_error: true,
      result: `oauth refused for token ${secret}`,
      api_error_status: 403, api_error_code: 'oauth_not_allowed_for_organization', api_error_type: 'permission_error',
    }];
    const gh = fakeGh();
    const env = { GITHUB_OUTPUT: path.join(dir, 'out'), CLAUDE_CODE_OAUTH_TOKEN: secret };
    await main(['alarm', writeExec(dir, withSecret), '--run-url', RUN], { env, run: gh.run, now: new Date() });
    const body = gh.state.created[0][gh.state.created[0].indexOf('--body') + 1];
    assert.ok(!body.includes(secret));
    assert.match(body, /\[secret CLAUDE_CODE_OAUTH_TOKEN\]/);
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('never fails: a missing execution file still exits clean (classified=true, the unknown cause -- see the A5 test above)', async () => {
    const dir = tmp();
    const gh = fakeGh();
    const env = { GITHUB_OUTPUT: path.join(dir, 'out') };
    assert.equal(await main(['alarm', path.join(dir, 'missing.json'), '--run-url', RUN], { env, run: gh.run, now: new Date() }), 0);
    fs.rmSync(dir, { recursive: true, force: true });
  });
});

describe('cause.mjs recover (A3)', () => {
  it('A3: the first successful tick closes the issue for the cause it cleared', async () => {
    const dir = tmp();
    const gh = fakeGh();
    const env = { GITHUB_OUTPUT: path.join(dir, 'out') };
    await main(['alarm', writeExec(dir, REFUSED), '--run-url', RUN], { env, run: gh.run, now: new Date() });
    assert.equal(gh.state.issues.length, 1);
    const code = await main(['recover', '--run-url', RUN], { env, run: gh.run });
    assert.equal(code, 0);
    assert.deepEqual(gh.state.closed, ['100']);
    assert.equal(gh.state.issues.length, 0);
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('closes every distinct open cause issue, not just the first', async () => {
    const dir = tmp();
    const gh = fakeGh();
    const env = { GITHUB_OUTPUT: path.join(dir, 'out') };
    await main(['alarm', writeExec(dir, REFUSED), '--run-url', RUN], { env, run: gh.run, now: new Date('2026-12-23T09:00:00Z') });
    await main(['alarm', writeExec(dir, EXPIRED), '--run-url', RUN], { env, run: gh.run, now: new Date('2026-12-23T10:00:00Z') });
    await main(['recover', '--run-url', RUN], { env, run: gh.run });
    assert.equal(gh.state.closed.length, 2);
    assert.equal(gh.state.issues.length, 0);
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('does nothing when no cause issue is open', async () => {
    const dir = tmp();
    const gh = fakeGh();
    const env = { GITHUB_OUTPUT: path.join(dir, 'out') };
    const code = await main(['recover', '--run-url', RUN], { env, run: gh.run });
    assert.equal(code, 0);
    assert.equal(gh.state.closed.length, 0);
    fs.rmSync(dir, { recursive: true, force: true });
  });
});

describe('usage', () => {
  it('refuses an unknown command', async () => {
    assert.equal(await main(['nope']), 2);
  });
});
