// The tab's live signal for open questions everywhere (plan/94, A3 and the counting half of A2): a count prefix on
// document.title and a badge on the favicon, both unconditional on the browser's Notification permission — only the
// later act of firing an actual desktop notification (94.3) needs that permission, and nothing here calls it.
//
// The title has two owners that never fight over the same string: a screen may claim its own suffix (its own
// words, e.g. Make.jsx's "Making ..." while it builds); the count prefix in front of it belongs to this module
// alone, and is repainted whenever either side changes. src/App.jsx's Shell() drives the count on every route, from
// shared/needs.mjs's openQuestions(shell.needs); it is the only thing that ever calls setOpenCount.
//
// Permission to notify is asked once, the first time a real question opens (0 -> >0), never on page load, never
// during onboarding, never a second time: Notification.permission stops being 'default' for good once the browser
// has an answer, which is probably enough on its own, but a small localStorage flag backs that up in case a browser
// ever resets it across a reload.
import { useEffect, useRef } from 'react';

const ASKED_KEY = 'nexus-notify-asked';
const BASE_HREF = '/favicon.svg';

let suffix = typeof document !== 'undefined' ? document.title : 'nexus';
let liveCount = 0;

/** count>0 -> "(N) text", else text as given: the one rule both title owners share. */
export function titleWithCount(count, text) {
  return count > 0 ? `(${count}) ${text}` : text;
}

function paintTitle() {
  if (typeof document !== 'undefined') document.title = titleWithCount(liveCount, suffix);
}

/** The title right now, composed from the live count and the current suffix — for a screen that wants to check its own work. */
export function currentTitle() {
  return titleWithCount(liveCount, suffix);
}

/**
 * A screen's own words for the title (e.g. "Making <idea>"); the count prefix still applies in front of it.
 * Returns a restorer, so an unmounting screen can hand the suffix back to what it was before.
 */
export function setTitleSuffix(text) {
  const before = suffix;
  suffix = text;
  paintTitle();
  return () => { suffix = before; paintTitle(); };
}

/** The count everywhere right now (shared/needs.mjs's openQuestions). Called once per render, from every route. */
export function setOpenCount(count) {
  liveCount = count;
  paintTitle();
}

/** 1-2 digits, else "9+": what the favicon badge shows. null when there is nothing to show. */
export function badgeLabel(count) {
  if (!count || count < 1) return null;
  return count > 9 ? '9+' : String(count);
}

/**
 * Whether to request Notification permission right now: a real question has just opened (prevCount 0 -> count > 0),
 * the browser has not yet decided ('default'), and this page has not already asked (the localStorage backstop).
 * Pure, so it is tested without a browser.
 */
export function shouldAskPermission(count, prevCount, { permission, asked } = {}) {
  return count > 0 && prevCount === 0 && permission === 'default' && !asked;
}

function askedBefore() {
  try { return localStorage.getItem(ASKED_KEY) === '1'; } catch { return false; }
}

function rememberAsked() {
  try { localStorage.setItem(ASKED_KEY, '1'); } catch { /* storage blocked: the browser's own memory still holds */ }
}

let faviconImg = null;
let canvas = null;

// Always reads the live count fresh (module state, set by setOpenCount before this ever runs), never a count closed
// over at call time: the base icon's Image loads once and repaints asynchronously, by which point a call-time count
// would be stale.
function paintFaviconNow() {
  const link = document.querySelector('link[rel="icon"]');
  if (!link) return;
  const label = badgeLabel(liveCount);
  if (!label) { link.href = BASE_HREF; return; }
  canvas ||= document.createElement('canvas');
  canvas.width = 24;
  canvas.height = 24;
  const ctx = canvas.getContext && canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, 24, 24);
  if (faviconImg && faviconImg.complete && faviconImg.naturalWidth) ctx.drawImage(faviconImg, 0, 0, 24, 24);
  else { ctx.fillStyle = '#080A1B'; ctx.fillRect(0, 0, 24, 24); } // the SVG never loaded (or hasn't yet): a plain dark square still carries the badge
  ctx.beginPath();
  ctx.arc(18, 17, 6.5, 0, Math.PI * 2);
  ctx.fillStyle = '#E2574C';
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 18, 17.5);
  try { link.href = canvas.toDataURL('image/png'); } catch { /* a tainted canvas: leave the last good href in place */ }
}

function drawFavicon() {
  if (typeof document === 'undefined') return;
  if (!faviconImg) {
    faviconImg = new Image();
    faviconImg.onload = paintFaviconNow;
    faviconImg.onerror = paintFaviconNow;
    faviconImg.src = BASE_HREF;
  }
  paintFaviconNow();
}

/**
 * The one hook every open route runs (src/App.jsx's Shell()), with the live open-question count
 * (shared/needs.mjs's openQuestions(shell.needs)). Keeps the title prefix and the favicon badge in step with it,
 * unconditionally (A3), and requests Notification permission at most once, on the 0 -> >0 edge.
 */
export function useTabSignal(count) {
  const prev = useRef(0);
  useEffect(() => {
    setOpenCount(count);
    drawFavicon();
    if (typeof Notification !== 'undefined') {
      if (shouldAskPermission(count, prev.current, { permission: Notification.permission, asked: askedBefore() })) {
        rememberAsked();
        Notification.requestPermission();
      }
    }
    prev.current = count;
  }, [count]); // eslint-disable-line react-hooks/exhaustive-deps
}
