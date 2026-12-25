// Desktop notifications for a waiting question (plan/94, A1 + A4 + A5): fires when a question matches Settings'
// choice (src/screens/cloud-settings/notify-level.jsx's notifyLevel) while this tab is hidden, a second one a
// minute before its deadline, and only one notification across several open tabs for the same question (a
// BroadcastChannel election -- src/data/health.js's makeChannel is the template this follows -- backed by a
// localStorage claim: BroadcastChannel only reaches tabs already listening when a message goes out, so a tab whose
// election starts a hair after a rival's post can still conclude "no one heard from" and fire too, and a tab that
// opens or reloads after a rival already fired for the same ask has no memory of that at all; localStorage is
// read synchronously and durably, so it catches both).
//
// The body is built only from fields an `asks` entry carries as received over the live channel (questions, agent,
// deadline, at): every SSE frame is already run through server/secrets.mjs's createMask().deep() before it leaves
// the server (server/hub.mjs), so live.asks is already masked by the time it gets here (A5) -- this module never
// reaches past those fields for anything else.
//
// Pure logic lives here, tested in test/ask-notify.test.mjs without a browser. The effectful half -- Notification,
// BroadcastChannel, localStorage, document.hidden -- is useAskNotify below, exercised by hand like tab-signal.js's
// useTabSignal (its own header comment makes the same split).
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { askDefault, plainLabel } from '../../shared/times.mjs';
import { PATHS } from '../routes.js';

export const CHANNEL = 'nexus-ask-notify';
const WARN_MS = 60000; // the second notification fires this long before the deadline
const SETTLE_MS = 200; // the election's window: long enough for a sibling tab's claim to round-trip on one machine
// How long a localStorage claim holds before it is considered abandoned and up for grabs again. Long enough to
// outlast a hidden tab's throttled timers waking late (Chrome can clamp a background tab's timers hard) and any
// realistic clock skew between two processes on one machine; short enough that a tab that dies mid-election (after
// writing its claim but before it could ever re-read and confirm it) does not blackhole the ask's notification for
// every other tab for more than a few seconds.
export const CLAIM_TTL_MS = 10000;

/**
 * Whether Settings' choice lets this ask notify at all: 'off' never, 'all' always, 'noDefault' only when the ask
 * has no safe default -- exactly `ask.deadline == null`, the same reading notify-level.jsx's own comment and
 * server/session.mjs's onAsk use (a deadline is set only when every question has a default).
 */
export function notifyLevelAllows(level, ask) {
  if (level === 'off') return false;
  if (level === 'all') return true;
  return ask?.deadline == null;
}

/** The ask ids newly eligible to notify: present in `asks` now, absent from `prevIds`, and allowed by `level`. */
export function newlyNotifiable(prevIds, asks, level) {
  const prev = new Set(prevIds || []);
  return (Array.isArray(asks) ? asks : []).filter((a) => a && a.id != null && !prev.has(a.id) && notifyLevelAllows(level, a));
}

/**
 * The mirror image of `newlyNotifiable` above (A2): ids present in `prevIds` that are no longer present in `asks`
 * at all -- answered or closed, from any tab's point of view, since the live channel drops an ask from every tab's
 * `asks` the moment that happens. `useAskNotify` uses this to find which of *its own* fired notifications (tracked
 * by id, not by the ask object) it must now close, since nothing else in the browser does that for it.
 */
export function goneIds(prevIds, asks) {
  const now = new Set((Array.isArray(asks) ? asks : []).map((a) => a && a.id).filter((id) => id != null));
  return (Array.isArray(prevIds) ? prevIds : []).filter((id) => id != null && !now.has(id));
}

/**
 * Whether this tab may actually show a Notification right now: permission already granted (94.1 asks once, on the
 * first real question; this never asks again, it only checks), and the tab hidden (A1 -- a question on the tab
 * you're already looking at never pops a notification over itself).
 */
export function canFire({ hidden, permission } = {}) {
  return !!hidden && permission === 'granted';
}

/**
 * The star and the default a notification names (A1), built only from an `asks` entry's own fields (agent,
 * questions, deadline) -- never a raw/un-masked field (A5), and never recomputing the "(recommended)" strip
 * (shared/times.mjs's askDefault owns that).
 */
export function notifyText(ask) {
  const star = ask?.agent || 'nexus';
  const qs = Array.isArray(ask?.questions) && ask.questions.length ? ask.questions : [{}];
  const first = qs[0] || {};
  const question = String(first.question || first.header || 'is waiting on a question.');
  const def = ask?.deadline != null ? askDefault(first) : null;
  const more = qs.length > 1 ? ` (+${qs.length - 1} more)` : '';
  const body = def ? `${question}${more} — default: ${def}` : `${question}${more}`;
  return { title: `${star} asks`, body };
}

/**
 * Up to two answers for the notification's action buttons (the design bullet): the first question's first two
 * option labels, without the "(recommended)" mark. Only honoured when the notification is shown through a
 * ServiceWorkerRegistration (see fireNotification below) -- this app registers no service worker today, so these
 * sit unused in the plain-Notification fallback; built and tested anyway so the contract is ready the day one
 * exists.
 */
export function notifyActions(ask) {
  const first = (Array.isArray(ask?.questions) ? ask.questions : [])[0];
  const labels = (first?.options || []).map((o) => plainLabel(typeof o === 'string' ? o : o?.label || '')).filter(Boolean);
  return labels.slice(0, 2).map((label) => ({ action: label, title: label }));
}

/**
 * When the deadline-warning notification should fire: a minute before the default is taken. null when the ask has
 * no deadline (no safe default -- nothing is ever taken by default, so nothing to warn about).
 */
export function warnAt(ask, warnMs = WARN_MS) {
  if (ask?.deadline == null) return null;
  const end = typeof ask.deadline === 'number' ? ask.deadline : Date.parse(ask.deadline);
  return Number.isFinite(end) ? end - warnMs : null;
}

/**
 * The cross-tab election for one ask (A4): every tab that notices a new notifiable ask announces { token, at } on
 * the shared channel and starts its own settle window at once; by the time that window closes every tab holds the
 * same set of announcements for that ask (this machine's tabs round-trip well inside SETTLE_MS), so the same
 * deterministic rule -- earliest `at`, ties broken by `token` -- picks the same single winner everywhere, with no
 * further coordination needed. Pure: `mine` and each of `others` are plain { token, at } records.
 */
export function isElectionWinner(mine, others = []) {
  const beats = (a, b) => (a.at !== b.at ? a.at - b.at : (a.token < b.token ? -1 : a.token > b.token ? 1 : 0));
  return (others || []).every((o) => beats(mine, o) <= 0);
}

/** The localStorage key one (ask id, phase) claim lives at -- namespaced under this module's own channel name. */
export function claimKey(id, phase) {
  return `${CHANNEL}:${id}:${phase}`;
}

/**
 * The pure half of the localStorage claim (A4's BroadcastChannel race + late-joiner gaps): given whatever is
 * already stored at a claim's key (`null` if nothing is), decide what a tab trying to claim it for `token` at
 * `now` should write. Absent, or held by `token` already (idempotent -- re-claiming your own claim always
 * succeeds), or older than `ttlMs` (abandoned): claim it, returning the record to write. Held by a live rival
 * inside the TTL: refuse, returning null -- the caller must not write and must not go on to fire.
 */
export function claim(stored, token, now, ttlMs = CLAIM_TTL_MS) {
  const held = stored && typeof stored.token === 'string' && typeof stored.at === 'number';
  if (held && stored.token !== token && now - stored.at < ttlMs) return null;
  return { token, at: now };
}

function makeChannel() {
  if (typeof BroadcastChannel !== 'function') return null;
  try {
    const bc = new BroadcastChannel(CHANNEL);
    bc.unref?.();
    return {
      post: (m) => { try { bc.postMessage(m); } catch { /* closed */ } },
      listen: (fn) => { bc.onmessage = (e) => fn(e.data); },
      close: () => bc.close(),
    };
  } catch {
    return null;
  }
}

/** This tab's view of localStorage for the claim, or null where it is blocked (a private window, a preview) or
 * absent (a test) -- the BroadcastChannel election alone still guards firing when this is null. */
function makeStore() {
  try {
    if (typeof localStorage === 'undefined') return null;
    return {
      read: (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } },
      write: (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* blocked: BroadcastChannel still guards */ } },
    };
  } catch {
    return null;
  }
}

/** Attempt the claim for (ask id, phase): true when this tab now holds it (or storage is unavailable, in which
 * case the BroadcastChannel election alone decides), false when a live rival already does. */
function tryClaim(store, id, phase, token, now, ttlMs = CLAIM_TTL_MS) {
  if (!store) return true;
  const key = claimKey(id, phase);
  const next = claim(store.read(key), token, now, ttlMs);
  if (!next) return false;
  store.write(key, next);
  return true;
}

/** Whether the claim for (ask id, phase) is still this tab's own token -- re-read right before firing, after the
 * settle window, so a later write (another tab's genuinely-simultaneous claim) is the one honoured. */
function stillMine(store, id, phase, token) {
  if (!store) return true;
  return store.read(claimKey(id, phase))?.token === token;
}

/**
 * Shows the notification (A1) and reports back what it showed, so the caller can later close exactly that (A2):
 * `{ tag, notification }`, `notification` null for the service-worker path (that path holds no object this tab
 * can call .close() on -- closing it later means looking it up again by `tag`, see useAskNotify below). null
 * (not a record) when nothing was shown at all -- no registration and no Notification API either.
 */
async function fireNotification(ask, navigate) {
  const text = notifyText(ask);
  const tag = `nexus-ask-${ask.id}`;
  try {
    const reg = typeof navigator !== 'undefined' && navigator.serviceWorker ? await navigator.serviceWorker.getRegistration() : null;
    if (reg && typeof reg.showNotification === 'function') {
      await reg.showNotification(text.title, { body: text.body, tag, actions: notifyActions(ask) });
      return { tag, notification: null };
    }
  } catch { /* no usable registration: fall through to a plain notification */ }
  if (typeof Notification === 'undefined') return null;
  const n = new Notification(text.title, { body: text.body, tag });
  n.onclick = () => {
    window.focus?.();
    if (ask.session) navigate(PATHS.cockpit(ask.session));
    n.close();
  };
  return { tag, notification: n };
}

/**
 * The hook every route's shell runs alongside useTabSignal (src/App.jsx's Shell()), fed the live asks and the
 * current Settings notifyLevel. Elects and fires a notification for each newly-notifiable ask while this tab is
 * hidden and permission is already granted, schedules the deadline-minus-a-minute follow-up, and clears that
 * follow-up when its ask leaves `asks` (answered or closed) before it fires. Also closes, in this tab, whatever
 * notification this tab itself fired for an ask that later leaves `asks` for good (A2) -- the only tab that
 * can, since it alone holds the plain-Notification instance (or, for the service-worker path, is the one whose
 * shown notification shares the ask's tag).
 */
export function useAskNotify(asks, notifyLevel) {
  const navigate = useNavigate();
  const seen = useRef(new Set()); // ask ids this tab has already started an election for -- never twice
  const warnTimers = useRef(new Map()); // askId -> timeout id, for the deadline-minus-a-minute follow-up
  const fired = useRef(new Map()); // askId -> { tag, notification } for whatever this tab actually showed (A2)
  const pending = useRef(new Map()); // electionKey -> { token, at, others: [] } while a settle window is open
  const channelRef = useRef(null);
  const storeRef = useRef(null);
  const levelRef = useRef(notifyLevel); // read fresh inside an already-scheduled warn timeout, not its stale closure
  levelRef.current = notifyLevel;

  useEffect(() => {
    const channel = makeChannel();
    channelRef.current = channel;
    storeRef.current = makeStore();
    channel?.listen((m) => {
      if (!m || typeof m.key !== 'string') return;
      pending.current.get(m.key)?.others.push({ token: m.token, at: m.at });
    });
    return () => channel?.close();
  }, []);

  useEffect(() => {
    const freshCanFire = () => canFire({ hidden: typeof document !== 'undefined' ? document.hidden : false, permission: typeof Notification !== 'undefined' ? Notification.permission : undefined });

    const startElection = (ask, phase) => {
      if (!freshCanFire()) return;
      const key = `${ask.id}:${phase}`;
      const mine = { token: `${Date.now()}-${Math.random().toString(36).slice(2)}`, at: Date.now() };
      // The localStorage claim first (A4): a rival tab that already holds this (ask, phase) claim inside the TTL
      // means this tab has already lost, synchronously and without waiting on BroadcastChannel delivery at all.
      if (!tryClaim(storeRef.current, ask.id, phase, mine.token, mine.at)) return;
      pending.current.set(key, { ...mine, others: [] });
      channelRef.current?.post({ key, token: mine.token, at: mine.at });
      setTimeout(() => {
        const slot = pending.current.get(key);
        pending.current.delete(key);
        if (!slot || !isElectionWinner(mine, slot.others)) return;
        // Re-read the claim: a genuinely-simultaneous rival's claim may have landed after mine and now holds the
        // key -- only the tab whose token survives the settle window actually fires.
        if (!stillMine(storeRef.current, ask.id, phase, mine.token)) return;
        // canFire again, with fresh reads: the tab may have come back to the foreground during the settle window.
        if (!freshCanFire()) return;
        fireNotification(ask, navigate).then((shown) => { if (shown) fired.current.set(ask.id, shown); });
      }, SETTLE_MS);
    };

    // A2's other half: close whatever this tab fired for an ask that has since left `asks` for good (answered or
    // closed, anywhere). The plain-Notification path holds the instance already; the service-worker path (and a
    // notification entry with no instance) has to look it back up by tag -- best-effort, since the API can be
    // missing or its promise can reject (permission revoked mid-flight, no registration any more) and none of
    // that should ever throw out of an effect.
    const closeFired = ({ tag, notification }) => {
      if (notification) {
        try { notification.close(); } catch { /* already closed */ }
        return;
      }
      try {
        const sw = typeof navigator !== 'undefined' ? navigator.serviceWorker : null;
        sw?.getRegistration()
          .then((reg) => reg?.getNotifications?.({ tag }))
          .then((list) => { for (const n of list || []) { try { n.close(); } catch { /* already closed */ } } })
          .catch(() => { /* no usable registration: nothing to close */ });
      } catch { /* no usable serviceWorker API at all */ }
    };

    const ids = (asks || []).map((a) => a.id);
    for (const ask of newlyNotifiable([...seen.current], asks, notifyLevel)) {
      seen.current.add(ask.id);
      startElection(ask, 'first');
    }
    for (const ask of asks || []) {
      if (warnTimers.current.has(ask.id)) continue;
      const at = warnAt(ask);
      if (at == null) continue;
      if (!notifyLevelAllows(notifyLevel, ask)) continue; // same gate the first-phase notification respects
      const delay = at - Date.now();
      if (delay <= 0) continue;
      const t = setTimeout(() => {
        warnTimers.current.delete(ask.id);
        // Re-checked against the *current* notifyLevel, not the one in force when this timer was scheduled:
        // Settings may have changed in the meantime (levelRef is kept fresh every render, above).
        if (!notifyLevelAllows(levelRef.current, ask)) return;
        startElection(ask, 'warn');
      }, delay);
      warnTimers.current.set(ask.id, t);
    }
    // An ask no longer open (answered or closed before its warning fired) loses that pending timer.
    for (const [id, t] of [...warnTimers.current]) {
      if (!ids.includes(id)) { clearTimeout(t); warnTimers.current.delete(id); }
    }
    // An ask no longer open at all (answered or closed, anywhere -- A2) has whatever this tab fired for it closed.
    for (const id of goneIds([...fired.current.keys()], asks)) {
      const entry = fired.current.get(id);
      fired.current.delete(id);
      if (entry) closeFired(entry);
    }
  }, [asks, notifyLevel]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => { for (const t of warnTimers.current.values()) clearTimeout(t); }, []);
}
