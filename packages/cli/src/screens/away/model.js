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

/** The chunk /next would build next, from GET /api/plan's raw shape (order.mjs under it) -> { id, title, spec } | null. */
export function nextUp(plan) {
  if (!plan || plan.available === false) return null;
  const n = (plan.next || [])[0];
  if (!n) return null;
  const spec = (plan.specs || []).find((s) => String(s.id) === String(n.spec));
  const chunk = spec?.chunks?.find((c) => String(c.id) === String(n.id));
  return { id: String(n.id), title: chunk?.title || '', spec: String(n.spec) };
}
