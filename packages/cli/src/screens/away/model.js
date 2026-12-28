// While you were away (spec 95): the owner's own "since" mark, moved by a control on the page and kept per
// machine (Design, "'Since' is the owner's own last visit on this machine, and can be moved"). Server state, never
// — localStorage only, same carve-out src/ui/theme.jsx takes for its own per-browser pick.
const KEY = 'nexus-away-since';

// The server's own default window when no `since` is given at all (server/away.mjs DEFAULT_WINDOW_MS): the first
// visit, before anything is kept here, shows the same "since" the server would have picked on its own.
export const DEFAULT_WINDOW_MS = 24 * 60 * 60 * 1000;

/** The kept "since" mark, or null (never set, or storage blocked — a private window, a preview). */
export function readSince() {
  try {
    const v = localStorage.getItem(KEY);
    return v && Number.isFinite(Date.parse(v)) ? v : null;
  } catch { return null; }
}

/** Move the mark and keep it in this browser; a blocked store still lets the page work for this load. */
export function writeSince(iso) {
  try { localStorage.setItem(KEY, iso); } catch { /* this load only */ }
}

/** The mark to show before anything is kept: the server's own default, the last day. */
export const defaultSince = (now = Date.now()) => new Date(now - DEFAULT_WINDOW_MS).toISOString();

/** An ISO timestamp -> `<input type="datetime-local">`'s local-time value ("2026-12-24T18:00"), '' for nothing. */
export function toInputValue(iso) {
  const t = Date.parse(iso || '');
  if (!Number.isFinite(t)) return '';
  const d = new Date(t);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** The reverse: a `datetime-local` value (read as local time) -> an ISO timestamp, or null for an empty/bad one. */
export function fromInputValue(value) {
  if (!value) return null;
  const t = new Date(value).getTime();
  return Number.isFinite(t) ? new Date(t).toISOString() : null;
}

// Failed/stalled (spec 95.3, closes A2): the cloud loop's own runs (cloud-settings/loop.js useLoop(), rows.js
// toRow()) filtered to this page's own "since" window, pure rules only -- no React, no fs, so these read straight
// off plain { state, startedAt, chips } objects in a test.

/** Runs from `loop.runs` whose own startedAt falls at or after the window's `sinceMs`. */
export function runsSince(runs, sinceMs) {
  return (runs || []).filter((r) => Date.parse(r?.startedAt) >= sinceMs);
}

/** A run reads as stalled (rows.js toRow(): queued over 2 min, or a per-step stall) -- still running, not yet a
 * failure, but not progress either. It belongs in this section same as a true failure (the chunk's own title is
 * "Failed/stalled"), just never counts toward A2's "every tick failing". */
export function isStalled(run) {
  return run?.state === 'running' && (run?.chips || []).some((c) => /^stalled/.test(c?.label || ''));
}

/** A run that belongs in the Failed/stalled section at all: a true failure, or one that reads as stalled. */
export function isFailedOrStalled(run) {
  return run?.state === 'red' || isStalled(run);
}

/** A2: every run in the window is a true failure -- "with every tick failing in the window", the one case that
 * leads the page with its cause. An empty window (no runs at all) is not "every tick failing": nothing ran, so
 * nothing failed. A merely-stalled run does not count as a failure here either; only a true red one does. */
export function allFailing(runs) {
  return runs.length > 0 && runs.every((r) => r?.state === 'red');
}

/** The chunk /next would build next, from GET /api/plan's raw shape (order.mjs under it) -> { id, title, spec } | null. */
export function nextUp(plan) {
  if (!plan || plan.available === false) return null;
  const n = (plan.next || [])[0];
  if (!n) return null;
  const spec = (plan.specs || []).find((s) => String(s.id) === String(n.spec));
  const chunk = spec?.chunks?.find((c) => String(c.id) === String(n.id));
  return { id: String(n.id), title: chunk?.title || '', spec: String(n.spec) };
}

// Auto-open (spec 95.4, closes A5): a separate mark from "since" above (`nexus-away-since` is the owner's own
// moved window; this one tracks the last time the app was known open on this machine, so App.jsx can decide
// whether to send the owner here on its own). Pure rule only -- App.jsx owns the actual <Navigate>.
const LAST_SEEN_KEY = 'nexus-last-seen';

/** Away is due once eight hours have passed since the last mark. */
export const AWAY_AUTO_OPEN_GAP_MS = 8 * 60 * 60 * 1000;

/** The kept "last seen" mark, or null (never marked, or storage blocked). */
export function readLastSeen() {
  try {
    const v = localStorage.getItem(LAST_SEEN_KEY);
    return v && Number.isFinite(Date.parse(v)) ? v : null;
  } catch { return null; }
}

/** Mark this machine as seen now; a blocked store still lets the page work for this load. */
export function markSeen(now = Date.now()) {
  try { localStorage.setItem(LAST_SEEN_KEY, new Date(now).toISOString()); } catch { /* this load only */ }
}

/** Whether the away page should open itself: a real mark, at least `AWAY_AUTO_OPEN_GAP_MS` old. No mark at all
 * (first-ever run) is never due -- that is onboarding's moment, not this page's. */
export function awayDue(lastSeenIso, now = Date.now()) {
  const t = Date.parse(lastSeenIso || '');
  if (!Number.isFinite(t)) return false;
  return now - t >= AWAY_AUTO_OPEN_GAP_MS;
}
