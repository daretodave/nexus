// Typed hooks over the server. Each returns a Resource:
//
//   { status: 'loading' | 'ready' | 'missing' | 'error', data, error, endpoint, reload }
//
// 'missing' means the server does not provide this yet (it answered 404):
// screens render their designed empty state for it, never invented data.
// A hook for a missing endpoint still asks the server, so the screen lights
// up on its own the day the endpoint lands. MISSING lists them.
import { useCallback, useEffect, useRef, useState } from 'react';
import { api, STALE } from './client.js';
import { drawsAnswer } from './order.js';

/**
 * @typedef {object} Resource
 * @property {'loading'|'ready'|'missing'|'error'} status
 * @property {any} data
 * @property {string} [error]
 * @property {string} endpoint
 * @property {() => void} reload
 */

// The last answer for each path, kept for this page: coming back to a screen draws what it showed last at once, and
// the read that refreshes it runs behind (the same stale-while-revalidate the server keeps, server/swr.mjs).
const LAST = new Map();
const keptFor = (path) => (path && LAST.has(path) ? { status: 'ready', data: LAST.get(path), error: null, path } : null);

/** Fetch `path` once (and on reload, or every `poll` ms). @returns {Resource} */
export function useResource(path, { poll, skip } = {}) {
  const [st, setSt] = useState(() => (skip ? null : keptFor(path)) || { status: skip ? 'missing' : 'loading', data: null, error: null });
  const alive = useRef(true);
  const gone = useRef(false);
  // Each ask is numbered; which answers draw: data/order.js.
  const asked = useRef(0);
  const drawn = useRef(0);
  const freshing = useRef(0);
  const load = useCallback(async (fresh = false) => {
    if (skip || !path) return;
    const isFresh = fresh === true;
    const n = ++asked.current;
    if (isFresh) freshing.current += 1;
    try {
      const data = await api(path, undefined, { fresh: isFresh });
      const stale = !!(data && data[STALE]);
      if (!drawsAnswer({ n, drawn: drawn.current, stale, fresh: isFresh, freshing: freshing.current })) return;
      drawn.current = n;
      LAST.set(path, data);
      if (alive.current) setSt({ status: 'ready', data, error: null, path });
      // Served from what the server last read: ask once more, for the read it is running now.
      if (stale && !isFresh && alive.current) load(true);
    } catch (e) {
      if (!alive.current) return;
      if (e.status === 404) { gone.current = true; setSt({ status: 'missing', data: null, error: null }); }
      // A failed poll keeps the last good data, but only this path's: a new path (Recover's ?dir=) that fails
      // reads as an error, not as the previous path's data.
      else setSt((s) => (s.data && s.path === path ? { ...s, error: e.message } : { status: 'error', data: null, error: e.message, path }));
    } finally {
      if (isFresh) freshing.current -= 1;
    }
  }, [path, skip]);
  useEffect(() => {
    alive.current = true;
    gone.current = false;
    // A new path (a session's own ledger, Recover's ?dir=) starts from what that path showed last, if anything.
    const was = skip ? null : keptFor(path);
    if (was) setSt((s) => (s.path === path ? s : was));
    load();
    // A missing endpoint is asked once per mount, not on every poll.
    const t = poll ? setInterval(() => { if (!gone.current) load(); }, poll) : null;
    return () => { alive.current = false; if (t) clearInterval(t); };
  }, [load, poll]);
  return { ...st, endpoint: `GET ${path}`, reload: load };
}

/** Reload resources when `key` changes after the first render (a live channel moved), not on mount. */
export function useReloadOn(key, ...resources) {
  const seen = useRef(key);
  const reloads = resources.map((r) => r.reload);
  useEffect(() => {
    if (seen.current === key) return;
    seen.current = key;
    for (const reload of reloads) reload();
  }, [key, ...reloads]);
}

/** The key that moves when a live store's chunks change stage (claim, build, gate, archive). */
export const chunkStagesOf = (live) => Object.values(live?.stage?.chunks || {}).map((c) => `${c.id}:${c.stage}`).join(' ');

// ---- served today ---------------------------------------------------------

/** GET /api/state: { info: { repo, name, branch, remote, lastCommit, owner, adopted, kit, shape, nextSpec }, prefs, commands, provider, permissionModes }. */
export const useAppState = () => useResource('/api/state');

/** GET /api/preflight: the Detect step's checks. */
export const usePreflight = () => useResource('/api/preflight');

/** GET /api/prompts: { paste, adopt, pitch } for "give this to another agent". */
export const usePrompts = () => useResource('/api/prompts');

/** GET /api/plan-answers: { answers: { "<file:line>": { answer, how, at, sent?, to? } } }, the plan answers kept until a Continue sends them (spec 53). Writes: server.savePlanAnswers. */
export const usePlanAnswers = (poll) => useResource('/api/plan-answers', { poll });

/** GET /api/oversight: { live: asks, durable: [{ file, line, text }] }. */
export const useOversight = (poll) => useResource('/api/oversight', { poll });

/** GET /api/claims: { available, rows, me?, error? } (claims.mjs list and whoami --json, as the home session). Writes: server.claimAction. */
export const useClaims = (poll) => useResource('/api/claims', { poll });

/** GET /api/progress?spec: { available, text } (ASCII progress). */
export const useProgress = (spec) => useResource(`/api/progress${spec ? `?spec=${encodeURIComponent(spec)}` : ''}`);

/** GET /api/actions: the cloud loop's workflows, secret and repo state. */
export const useActions = () => useResource('/api/actions');

/** GET /api/runs: recent Actions runs. */
export const useRuns = (poll) => useResource('/api/runs', { poll });

/** GET /api/away?since=<ISO>: the night's headline (plan/DIGEST.md) and shipped list (plan/ARCHIVE.md + the change
 * feed), for a window the owner moves (spec 95, A1 + A3). `since` omitted: the server's own default (the last day). */
export const useAway = (since) => useResource(`/api/away${since ? `?since=${encodeURIComponent(since)}` : ''}`);

// ---- not served yet: designed empty states until they land -------------------

/**
 * Endpoints the design needs and the server does not provide yet. Each hook
 * below asks for its endpoint and reports status 'missing' on a 404.
 */
export const MISSING = [
  { endpoint: 'GET /api/cloud (in part)', hook: 'useCloudLoop', for: 'Cloud loop: runs as a timeline (served: the loop workflow, paused, running, the PRs opened tonight, the schedule and next tick; runs today: /api/actions + /api/runs)' },
  { endpoint: 'POST /api/pin', hook: 'pinNote', for: 'a pinned note every agent reads on its next step ({ session, text })' },
  { endpoint: 'POST /api/sessions/:id/questions', hook: 'cockpit', for: 'answer a start question ({ index, answer, how }) or take every default ({ defaults: true })' },
  { endpoint: 'POST /api/sessions/:id/start', hook: 'cockpit', for: 'leave the start questions and begin working' },
  { endpoint: 'POST /api/sessions/:id/package', hook: 'cockpit', for: 'open the package PR ({ action: "open" }) or save its description' },
  { endpoint: 'POST /api/plan/chunk', hook: 'Board', for: 'Chunk it: { spec } returns questions, { spec, answers } writes the chunks' },
  { endpoint: 'POST /api/git/tidy', hook: 'GitPanel', for: 'the tidy itself (GET /api/git/tidy, the dry run, is served; /tidy closes worktrees in a terminal)' },
  { endpoint: 'POST /api/pick-folder', hook: 'Recover', for: 'optional: an OS folder picker, since a browser cannot hand back an absolute path' },
];

/** GET /api/sessions (served): the live local sessions -> [{ id, claude, name, kind: 'local'|'terminal', state, chunk, git, parked, beat, linked, steer: 'sdk'|'hook', hosted? }]. POST /api/sessions starts one (server.startSession); POST /api/sessions/:id/(link|steer|parked|pause|resume|close) act on one. Full shape: screens/fleet/model.js. */
export const useSessions = (poll = 4000) => useResource('/api/sessions', { poll });

/** GET /api/sessions/:id -> the session ledger. Shape: screens/cockpit/model.js (cockpit), screens/headsdown-inbox/headsModel.js (heads-down). */
export const useSession = (id) => useResource(id ? `/api/sessions/${encodeURIComponent(id)}` : null, { skip: !id });

/** GET /api/sessions/:id/diff (served) -> { base, cwd, files: [{ path, status, before, after, fold }] }: the cockpit's read-only Changes view (spec 96.1), a hosted session's worktree against its base, committed or not. Polled every 4s so an uncommitted edit shows within one poll. Shape: server/diff.mjs. */
export const useSessionDiff = (id, { skip } = {}) => useResource(id ? `/api/sessions/${encodeURIComponent(id)}/diff` : null, { poll: 4000, skip: skip || !id });

/** GET /api/diff?range= (served) -> { from, to, files: [{ path, status, before, after, fold }] }: the Plan's Changes view on a closed chunk's archive range (spec 96.4, A4), read purely from its own two commits -- fixed history, so unlike useSessionDiff this never polls. Shape: server/diff.mjs rangeDiff. */
export const useRangeDiff = (range) => useResource(range ? `/api/diff?range=${encodeURIComponent(range)}` : null, { skip: !range });

/** GET /api/inbox (served): every session's questions, tagged by star -> [{ id, src: 'ask'|'perm'|'inbox'|'durable', session: { id, name, kind }, kind: 'now'|'parked'|'cloud'|'plan' (a plan question: src durable), question, options, default, chunk, at }]; POST /api/inbox/:id { answer, how } settles a parked one (or a permission). Shapes: server/fleet-home.mjs, screens/headsdown-inbox/inboxModel.js. */
export const useInbox = (poll = 5000) => useResource('/api/inbox', { poll });

/** GET /api/plan (served): order.mjs --json and progress.mjs --json joined -> { available, specs: [{ id, title, file, unchunked, percent, counts, chunks }], order, next, asap, held, unchunked, mark }. Shape: server/plan.mjs. */
export const usePlan = () => useResource('/api/plan');

/** GET /api/summaries (served) -> { [chunkId]: { text, ai: true } }: Haiku one-liners for undescribed chunks, cached in .nexus/cache/, {} when Settings turns them off. Shape: server/summaries.mjs. */
export const useSummaries = () => useResource('/api/summaries');

/** GET /api/git (served) -> { repo, root, worktrees, main, prs, gh }: every worktree from worktree.mjs list --json with its session and flag, the primary checkout, main's recent commits, open PRs with CI. GET /api/git/tidy is the /tidy dry run; POST /api/git/fetch prunes remote refs. Shape: server/git.mjs. Each session's own git rides on GET /api/sessions. */
export const useGitRepo = () => useResource('/api/git');

/** GET /api/cloud (served in part: server/gh.mjs cloudLoop, cloud.mjs loopSchedule) -> { live, workflow, paused, running, tonight: { since, prs }, schedule: { crons, cron, human, label, raw, path }, next }; still missing: runs. 404 when the repo has no loop workflow. */
export const useCloudLoop = () => useResource('/api/cloud');

/** GET /api/recover?dir= (served) -> { run, agents, resume, recent }: a Workflow run folder read as a timeline (journal.jsonl), and this repo's recent runs. POST /api/recover/resume { dir } resumes it in a hosted session. Shape: server/recover.mjs. */
export const useRecover = (dir) => useResource(`/api/recover${dir ? `?dir=${encodeURIComponent(dir)}` : ''}`);

/** GET /api/design (served) -> { available, script, note, handoffs: [{ id, ok, problems, pages, boards }] }: every design handoff and each board's port status, from the repo's scripts/design/port-map.mjs. POST /api/design/handoff { link, session? } runs /design ingest. Shape: server/design.mjs. */
export const useDesign = () => useResource('/api/design');

/** GET /api/local (served) -> { owner, ownerMode, effective, runMode, phase }: .nexus/local.json at the primary checkout (POST /api/local writes it; server/local.mjs). */
export const useLocalSettings = () => useResource('/api/local');

/** GET /api/secrets (served, spec 42) -> { available, mode, owner, projectSecretsNeeded, manifest, vault, secrets: [{ name, for, where, chunk, declared, set, rings, destinations: [{ destination, state, at, stale? }], age, setAt, rotate }], localKeys: [{ name, rings }], nudges, rotateDays, audit: [event], sinks, requests: [{ chunk, names, missing, file, line, date }], envFiles }: names and status, never a value. Plus vaultState ('ready' | 'missing'), rootEnv { exists, names, undeclared? } (counts only) and docs. A repo without the secrets scripts answers 200 with available false and vaultState 'missing' (an empty state: Set up the vault); scripts too old answer 409 (status 'error', its reason). Shape: server/secrets.mjs; the view model: screens/vault/model.js. */
export const useSecrets = (poll, { skip } = {}) => useResource('/api/secrets', { poll, skip });

/** GET /api/needs (served) -> { at, items }: who needs the owner now, one row per session (shared/needs.mjs). The same answer rides the `needs` event on every live channel; this is the fallback look. */
export const useNeeds = (poll = 15000) => useResource('/api/needs', { poll });
/** GET /api/stack (served; server/stack.mjs) -> { available, vaultState, owner, picked, inputs, apps, app, fresh, targets: [{ id, label, on, locked?, disabled?, why }], appNote, names: { NAME: { service, key, vault, app?, workspaceJson?, drift } }, values: { 'svc.key': { names, saved, notes? } }, checks, actions, ticks, vercelLink? }: names and status, never a value. View model: screens/vault/stack/model.js. */
export const useStack = (poll, { skip } = {}) => useResource('/api/stack', { poll, skip });
/** GET /api/feed (served) -> { on, at, events }: the change feed, newest first (server/feed.mjs). The `feed` event on every live channel carries the same; this is the fallback look. */
export const useFeed = (poll = 60000, skip = false) => useResource('/api/feed?limit=40', { poll, skip });
