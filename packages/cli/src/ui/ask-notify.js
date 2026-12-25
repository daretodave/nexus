// Desktop notifications for a waiting question (plan/94, A1 + A4 + A5): fires when a question matches Settings'
// choice (src/screens/cloud-settings/notify-level.jsx's notifyLevel) while this tab is hidden, a second one a
// minute before its deadline, and only one notification across several open tabs for the same question (a
// BroadcastChannel election -- src/data/health.js's makeChannel is the template this follows).
//
// The body is built only from fields an `asks` entry carries as received over the live channel (questions, agent,
// deadline, at): every SSE frame is already run through server/secrets.mjs's createMask().deep() before it leaves
// the server (server/hub.mjs), so live.asks is already masked by the time it gets here (A5) -- this module never
// reaches past those fields for anything else.
//
// Pure logic lives here, tested in test/ask-notify.test.mjs without a browser. The effectful half -- Notification,
// BroadcastChannel, document.hidden -- is useAskNotify below, exercised by hand like tab-signal.js's useTabSignal
// (its own header comment makes the same split).
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { askDefault, plainLabel } from '../../shared/times.mjs';
import { PATHS } from '../routes.js';

export const CHANNEL = 'nexus-ask-notify';
const WARN_MS = 60000; // the second notification fires this long before the deadline
const SETTLE_MS = 200; // the election's window: long enough for a sibling tab's claim to round-trip on one machine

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

async function fireNotification(ask, navigate) {
  const text = notifyText(ask);
  const tag = `nexus-ask-${ask.id}`;
  try {
    const reg = typeof navigator !== 'undefined' && navigator.serviceWorker ? await navigator.serviceWorker.getRegistration() : null;
    if (reg && typeof reg.showNotification === 'function') {
      await reg.showNotification(text.title, { body: text.body, tag, actions: notifyActions(ask) });
      return;
    }
  } catch { /* no usable registration: fall through to a plain notification */ }
  if (typeof Notification === 'undefined') return;
  const n = new Notification(text.title, { body: text.body, tag });
  n.onclick = () => {
    window.focus?.();
    if (ask.session) navigate(PATHS.cockpit(ask.session));
    n.close();
  };
}

/**
 * The hook every route's shell runs alongside useTabSignal (src/App.jsx's Shell()), fed the live asks and the
 * current Settings notifyLevel. Elects and fires a notification for each newly-notifiable ask while this tab is
 * hidden and permission is already granted, schedules the deadline-minus-a-minute follow-up, and clears that
 * follow-up when its ask leaves `asks` (answered or closed) before it fires.
 */
export function useAskNotify(asks, notifyLevel) {
  const navigate = useNavigate();
  const seen = useRef(new Set()); // ask ids this tab has already started an election for -- never twice
  const warnTimers = useRef(new Map()); // askId -> timeout id, for the deadline-minus-a-minute follow-up
  const pending = useRef(new Map()); // electionKey -> { token, at, others: [] } while a settle window is open
  const channelRef = useRef(null);

  useEffect(() => {
    const channel = makeChannel();
    channelRef.current = channel;
    channel?.listen((m) => {
      if (!m || typeof m.key !== 'string') return;
      pending.current.get(m.key)?.others.push({ token: m.token, at: m.at });
    });
    return () => channel?.close();
  }, []);

  useEffect(() => {
    const startElection = (ask, phase) => {
      if (!canFire({ hidden: typeof document !== 'undefined' ? document.hidden : false, permission: typeof Notification !== 'undefined' ? Notification.permission : undefined })) return;
      const key = `${ask.id}:${phase}`;
      const mine = { token: `${Date.now()}-${Math.random().toString(36).slice(2)}`, at: Date.now() };
      pending.current.set(key, { ...mine, others: [] });
      channelRef.current?.post({ key, token: mine.token, at: mine.at });
      setTimeout(() => {
        const slot = pending.current.get(key);
        pending.current.delete(key);
        if (slot && isElectionWinner(mine, slot.others)) fireNotification(ask, navigate);
      }, SETTLE_MS);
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
      const delay = at - Date.now();
      if (delay <= 0) continue;
      const t = setTimeout(() => { warnTimers.current.delete(ask.id); startElection(ask, 'warn'); }, delay);
      warnTimers.current.set(ask.id, t);
    }
    // An ask no longer open (answered or closed before its warning fired) loses that pending timer.
    for (const [id, t] of [...warnTimers.current]) {
      if (!ids.includes(id)) { clearTimeout(t); warnTimers.current.delete(id); }
    }
  }, [asks, notifyLevel]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => { for (const t of warnTimers.current.values()) clearTimeout(t); }, []);
}
