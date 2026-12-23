// The walk (spec 56 A2): demo scenarios, each screen opened in headless Chrome at two viewports, with what the
// page says and does written down. It observes and never asserts: findings land in walk.json, the run exits 0.
//
// An element carrying `data-walk-ok="<reason>"` declares its own cut intended: the one-name/one-text checks
// (unnamed, no-alt, clipped, vanished, ellipsis) never flag it, and the walk prints every declared exception with
// its reason at the end (92.4, A5) so the suppression list cannot grow unseen.
//
//   npm run walk -- [--scenarios fleet-to-tug,stack,grill-me|all] [--routes /,/inbox,...|all]
//                   [--viewports desktop,mobile] [--reduced-motion] [--out <dir>] [--settle 1200]
//                   [--chrome <path>] [--json]
//
// Each screen gets a fresh browser context. The walk waits for load, document.fonts.ready and a settle time,
// then records the final path, console errors, page errors, failed requests and 5xx, any 4xx on an endpoint the
// scenario stages (an endpoint the demo does not stage answers 404 by design, and is allow-listed), horizontal
// overflow, controls and content cut off where no scroll reaches them, text cut by a CSS ellipsis or line-clamp
// with no way to read the rest, buttons and links with no name, images with no alt, a named landmark drawn at one
// viewport and missing (absent or hidden) at another of the same screen, and one PNG.
//
// It writes <out>/walk.json and the PNGs (default out: .scratch/walk/<iso>/ at the repo root, gitignored).
// Exit 0 with findings in the JSON; 1 when the UI is not built or the demo fails; 2 on a bad flag or no Chrome.
// Never a CI gate itself, and never a screenshot diff: the loop reads the findings and decides. walk-ci.mjs (92.5)
// is the narrow, gating sibling: one scenario, every route, red on any finding, wired into cli-ci.yml.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PKG = path.resolve(HERE, '..');
const ROOT = path.resolve(PKG, '..', '..');

/** The screens a walk opens by default: every route App.jsx draws, the onboarding at its first step. */
export const ROUTES = Object.freeze(['/', '/inbox', '/inbox/grill', '/board', '/cloud', '/settings', '/recover', '/git', '/vault', '/design', '/heads-down', '/onboarding/welcome', '/make']);
export const VIEWPORTS = Object.freeze({ desktop: { width: 1280, height: 800 }, mobile: { width: 390, height: 844 } });
export const DEFAULT_SCENARIOS = Object.freeze(['fleet-to-tug', 'stack', 'grill-me']);
const CAP = 20; // at most this many lines of one kind per screen
const LINE = 300; // characters kept of one line

const USAGE = `  npm run walk -- [--scenarios fleet-to-tug,stack,grill-me|all] [--routes /,/inbox,...|all]
                  [--viewports desktop,mobile] [--reduced-motion] [--out <dir>] [--settle 1200]
                  [--chrome <path>] [--json]`;

const VALUED = new Set(['--scenarios', '--routes', '--viewports', '--out', '--settle', '--chrome']);

/** A folder name for this run: the ISO time, safe on every file system. */
export const stamp = (d = new Date()) => d.toISOString().replace(/[:.]/g, '-');

const list = (v) => String(v).split(',').map((s) => s.trim()).filter(Boolean);

/** The command line, checked. `names` is the demo's scenario names. Throws a sentence on anything it cannot use. */
export function parseArgs(argv, { names = [], now = new Date() } = {}) {
  const a = {
    scenarios: [...DEFAULT_SCENARIOS], routes: [...ROUTES], viewports: Object.keys(VIEWPORTS), reducedMotion: false,
    out: path.join(ROOT, '.scratch', 'walk', stamp(now)), settle: 1200, chrome: null, json: false, help: false,
  };
  const args = [...argv];
  while (args.length) {
    let t = args.shift();
    if (t === '--help' || t === '-h') { a.help = true; continue; }
    if (t === '--json') { a.json = true; continue; }
    if (t === '--reduced-motion') { a.reducedMotion = true; continue; }
    if (!t.startsWith('--')) throw new Error(`unexpected "${t}": every option is a flag`);
    let v;
    const eq = t.indexOf('=');
    if (eq > 0) { v = t.slice(eq + 1); t = t.slice(0, eq); } else v = args.shift();
    if (!VALUED.has(t)) throw new Error(`unknown flag ${t}`);
    if (v === undefined || v === '') throw new Error(`${t} needs a value`);
    switch (t) {
      case '--scenarios': {
        const s = v === 'all' ? [...names] : list(v);
        const bad = s.filter((n) => !names.includes(n));
        if (bad.length) throw new Error(`no demo scenario ${bad.map((n) => `"${n}"`).join(', ')} (try: ${names.join(', ')})`);
        if (!s.length) throw new Error('--scenarios names at least one scenario');
        a.scenarios = [...new Set(s)];
        break;
      }
      case '--routes': {
        // A route without its leading slash is taken as meant (some shells rewrite a bare /path into a file path).
        const r = v === 'all' ? [...ROUTES] : list(v).map((x) => (x.startsWith('/') ? x : `/${x}`));
        const bad = r.filter((x) => !/^\/[\w/?=&.-]*$/.test(x));
        if (bad.length) throw new Error(`a route is a path on the page, like /inbox or /vault?panel=stack, not ${bad.map((x) => `"${x}"`).join(', ')}`);
        if (!r.length) throw new Error('--routes names at least one route');
        a.routes = [...new Set(r)];
        break;
      }
      case '--viewports': {
        const vp = list(v);
        const bad = vp.filter((x) => !VIEWPORTS[x]);
        if (bad.length || !vp.length) throw new Error(`--viewports takes ${Object.keys(VIEWPORTS).join(', ')}, not "${v}"`);
        a.viewports = [...new Set(vp)];
        break;
      }
      case '--out': a.out = path.resolve(v); break;
      case '--settle': {
        const n = Number(v);
        if (!Number.isInteger(n) || n < 0 || n > 30000) throw new Error(`--settle takes a whole number of ms from 0 to 30000, not "${v}"`);
        a.settle = n;
        break;
      }
      case '--chrome': a.chrome = v; break;
      default: throw new Error(`unknown flag ${t}`);
    }
  }
  return a;
}

// ---- The allow-list: the endpoints a scenario stages, read from the demo's own source ----

/**
 * The routes a demo source answers: every `case 'METHOD /api/...'` and `route === 'METHOD /api/...'` literal, and
 * every route pattern (`/^METHOD \/api\/...$/`). Read from the source so the allow-list follows the demo by itself.
 * -> { exact: Set<'METHOD /api/path'>, patterns: RegExp[] }
 */
export function stagedRoutes(...sources) {
  const exact = new Set();
  const patterns = [];
  for (const src of sources) {
    for (const m of src.matchAll(/(?:case\s+|route\s*===\s*)'((?:GET|POST|PUT|PATCH|DELETE) \/api\/[^']*)'/g)) exact.add(m[1]);
    for (const m of src.matchAll(/\/\^((?:GET|POST|PUT|PATCH|DELETE|\((?:\?:)?[A-Z|]+\)) \\\/api\\\/[^\n]*?)\$\/(?=\.(?:exec|test)\b)/g)) {
      try { patterns.push(new RegExp(`^${m[1]}$`)); } catch { /* a pattern the walk cannot read is left out, never guessed */ }
    }
  }
  return { exact, patterns };
}

/** Whether `METHOD /api/path` is a route the staged set answers. */
export function isStaged(staged, method, pathname) {
  const route = `${String(method).toUpperCase()} ${pathname}`;
  if (pathname === '/api/hello' && route === 'GET /api/hello') return true;
  return staged.exact.has(route) || staged.patterns.some((p) => p.test(route));
}

/**
 * The allow-list for one scenario: the demo's own routes, plus the repo-start stage's when the scenario has one
 * (a scenario with no stage does not answer those, so they read as not served there). Reads the source files.
 */
export function stagedFor({ hasStage }) {
  const demo = fs.readFileSync(path.join(PKG, 'server', 'demo.mjs'), 'utf8');
  const stage = hasStage ? fs.readFileSync(path.join(PKG, 'server', 'demo', 'repo-start.mjs'), 'utf8') : '';
  return stagedRoutes(demo, stage);
}

// ---- The finding rules (pure) ----

/** A line with the launch token taken out and cut to length, so walk.json never carries the token. */
export function redact(text, token) {
  let s = String(text ?? '');
  if (token) s = s.split(token).join('<token>').split(encodeURIComponent(token)).join('<token>');
  s = s.replace(/https?:\/\/(?:127\.0\.0\.1|localhost):\d+/g, '');
  return s.length > LINE ? `${s.slice(0, LINE - 1)}…` : s;
}

/** A URL as walk.json shows it: the path and query, the token out. */
export function shortUrl(u, token) {
  try { const x = new URL(u); return redact(`${x.pathname}${x.search}`, token); } catch { return redact(u, token); }
}

/**
 * What one response says, by the rules: null when nothing is wrong. 5xx is always a finding; a 4xx is one unless it
 * is on an /api/ endpoint the scenario does not stage (the demo answers those 404 by design: "not served").
 * -> null | { kind: '5xx' | '4xx', line } | { kind: 'allowed', line }
 */
export function classifyResponse({ method, url, status }, staged, token) {
  if (!(status >= 400)) return null;
  let pathname = '';
  try { const u = new URL(url); pathname = u.pathname; } catch { pathname = String(url); }
  const line = `${status} ${method} ${shortUrl(url, token)}`;
  if (status >= 500) return { kind: '5xx', line };
  if (status === 404 && pathname.startsWith('/api/') && !isStaged(staged, method, pathname)) return { kind: 'allowed', line };
  return { kind: '4xx', line };
}

/** Whether a failed request is a finding: a request the page itself dropped (a navigation, a closed stream) is not. */
export function isRealFailure({ failure }) {
  return !/ERR_ABORTED|NS_BINDING_ABORTED/i.test(String(failure || ''));
}

/**
 * Whether a console error is kept. Chrome logs "Failed to load resource" for every 4xx; that line is dropped when
 * its URL is one the allow-list covers (the response rule already decided it) and kept otherwise.
 */
export function keepConsole({ type, text, url }, allowedUrls) {
  if (type !== 'error') return false;
  if (/^Failed to load resource\b/.test(String(text)) && url && allowedUrls.has(url)) return false;
  return true;
}

/** A kept console line as walk.json shows it: a resource that failed to load names its URL (Chrome's line does not). */
export function consoleLine({ text, url }, token) {
  const t = String(text ?? '');
  return redact(/^Failed to load resource\b/.test(t) && url ? `${t} (${shortUrl(url, token)})` : t, token);
}

/** Horizontal overflow in CSS pixels: how far the page scrolls sideways past the viewport, never negative. */
export function overflowOf({ scrollWidth, clientWidth }) {
  const n = Math.round(Number(scrollWidth) - Number(clientWidth));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/**
 * A control's accessible name, as near as the walk needs it: aria-label, then aria-labelledby's text, the visible
 * text, title, the alt of an image inside, then an <svg><title>. Empty when it has none.
 */
export function nameOf(row) {
  for (const k of ['ariaLabel', 'labelledBy', 'text', 'title', 'imgAlt', 'svgTitle']) {
    const v = String(row?.[k] ?? '').replace(/\s+/g, ' ').trim();
    if (v) return v;
  }
  return '';
}

/** The buttons and links with no name, each by its short selector (`what`), at most CAP of them, no repeats. */
export function unnamedOf(rows) {
  const out = [];
  for (const r of rows || []) {
    if (r.hidden || r.exception || nameOf(r)) continue;
    if (!out.includes(r.what)) out.push(r.what);
    if (out.length >= CAP) break;
  }
  return out;
}

/** Images with no alt attribute at all (alt="" marks one decorative and is fine), unless hidden from assistive tech. */
export function noAltOf(rows, token) {
  const out = [];
  for (const r of rows || []) {
    if (r.hidden || r.exception || r.alt != null || r.ariaHidden || r.role === 'presentation' || r.role === 'none') continue;
    const line = r.src ? shortUrl(r.src, token) : r.what;
    if (!out.includes(line)) out.push(line);
    if (out.length >= CAP) break;
  }
  return out;
}

/** The PNG's file name for one screen: scenario, viewport and route, in letters, digits and dashes. */
export function pngName(scenario, viewport, route) {
  const slug = route === '/' ? 'fleet' : route.replace(/^\//, '').replace(/[^\w]+/g, '-').replace(/^-+|-+$/g, '') || 'fleet';
  return `${scenario}--${viewport}--${slug}.png`;
}

/** The page URL for a route with the launch token on it (the page reads `t` from any path). */
export function screenUrl(origin, route, token) {
  const [p, q] = route.split('?');
  return `${origin}${p}?${q ? `${q}&` : ''}t=${encodeURIComponent(token)}`;
}

/** The final path the screen landed on, as walk.json shows it: the token out, the route's own query kept. */
export function finalPath(u) {
  try {
    const x = new URL(u);
    x.searchParams.delete('t');
    const q = x.searchParams.toString();
    return `${x.pathname}${q ? `?${q}` : ''}`;
  } catch { return String(u); }
}

/**
 * The share of an element's own width still visible, given its rect and the chain of overflow-clipping ancestors
 * above it (innermost first). A hidden-overflow ancestor narrows the visible band to its own box; a sideways-
 * scrolling one (overflow-x auto/scroll, wide enough to matter, and actually scrollable) stops the walk instead,
 * since a person can scroll there. Pure and DOM-free, so the clipping rule itself can be unit-tested with plain
 * fixture data (a rect plus a list of `{ overflowX, clientWidth, scrollWidth, left, right }` ancestors) rather than
 * only inside a real browser.
 *
 * `domFacts()` below needs the identical math but cannot call this export: Playwright's `page.evaluate()` serialises
 * a function to its source text alone and runs it in the page's own JS realm, with no access to this module's scope.
 * Its nested `seenOf()` therefore mirrors this function inline on purpose; a change here must be mirrored there too.
 */
export function seenFrom(rect, ancestors, viewportWidth) {
  if (rect.width < 2 || rect.height < 2) return 1; // drawn for assistive tech only
  let [left, right] = [Math.max(rect.left, 0), Math.min(rect.right, viewportWidth)];
  for (const p of ancestors || []) {
    if ((p.overflowX === 'auto' || p.overflowX === 'scroll') && p.clientWidth > 80 && p.scrollWidth > p.clientWidth) return 1;
    if (p.overflowX !== 'visible') { left = Math.max(left, p.left); right = Math.min(right, p.right); }
  }
  return Math.max(0, right - left) / rect.width;
}

/**
 * The controls and content elements a person cannot reach: cut off by the screen's edge or by an ancestor that hides
 * its overflow, so no scroll brings them back. The page's own scroll width never shows this (the clipping ancestor
 * swallows it). `seen` is the share of the element's width left visible; under 0.6 is a finding. Generic over what
 * kind of row it is fed — a button, a link, or a grid/list/panel wider than its hidden-overflow parent.
 */
export function clippedOf(rows) {
  const out = [];
  for (const r of rows || []) {
    if (r.hidden || r.exception || !(r.seen < 0.6)) continue;
    const line = `${r.what} "${nameOf(r).slice(0, 40)}"`;
    if (!out.includes(line)) out.push(line);
    if (out.length >= CAP) break;
  }
  return out;
}

/**
 * A content landmark (a list/grid/table/region a person sees, from `content` facts) drawn at the sibling
 * viewport(s) of the same scenario+route but not here: visible `there` and either absent from `here` or present but
 * hidden there. Named by `nameOf(row) || row.what` (named landmarks match by accessible name; unnamed ones by their
 * stable tag/id/class signature), deduped, at most CAP. Run both directions (here=desktop/there=mobile and back) so
 * either direction of "drawn at one viewport, missing at another" (A2) is caught.
 */
export function vanishedOf(hereRows, thereRows) {
  const visibleHere = new Set();
  for (const r of hereRows || []) if (!r.hidden) visibleHere.add(nameOf(r) || r.what);
  const out = [];
  for (const r of thereRows || []) {
    if (r.hidden || r.exception) continue;
    const name = nameOf(r) || r.what;
    if (visibleHere.has(name)) continue;
    if (!out.includes(name)) out.push(name);
    if (out.length >= CAP) break;
  }
  return out;
}

/**
 * Text cut by a CSS ellipsis or line-clamp with no way to read the rest (A3). `textClipped` is a DOM-measured fact
 * set in domFacts() below (not here — deciding it needs getComputedStyle, scrollWidth/clientWidth and
 * scrollHeight/clientHeight, which this pure module cannot see without a page). A `title`, `aria-label` or
 * `aria-labelledby` that carries text is taken as the one-tap escape (A3): present and non-empty is read as "carries
 * the full text" — the walk does not re-derive the untruncated text to compare it against the attribute's value.
 * A declared exception (`data-walk-ok`, 92.4, A5) suppresses this the same way as every other check.
 */
export function ellipsisOf(rows) {
  const out = [];
  for (const r of rows || []) {
    if (r.hidden || r.exception || !r.textClipped) continue;
    if (r.title || r.ariaLabel || r.labelledBy) continue;
    const line = `${r.what} "${nameOf(r).slice(0, 40)}"`;
    if (!out.includes(line)) out.push(line);
    if (out.length >= CAP) break;
  }
  return out;
}

/**
 * Every element declaring its own cut intended (92.4, A5): `data-walk-ok="<reason>"` directly on the element a
 * check would otherwise flag. Named (`what`) and paired with its reason, deduped, at most CAP — the same convention
 * as every other finding list, so the declared-exception list is itself reviewable rather than growing unseen.
 */
export function declaredOf(rows) {
  const out = [];
  for (const r of rows || []) {
    if (!r.exception) continue;
    if (!out.some((d) => d.what === r.what && d.reason === r.exception)) out.push({ what: r.what, reason: r.exception });
    if (out.length >= CAP) break;
  }
  return out;
}

/** How many findings one screen holds (the human summary's count; walk.json keeps the lines). */
export function findingCount(s) {
  return s.console.length + s.pageErrors.length + s.failed.length + (s.overflowPx > 0 ? 1 : 0) + s.unnamed.length + s.noAlt.length + (s.clipped?.length || 0) + (s.vanished?.length || 0) + (s.ellipsis?.length || 0);
}

/** How many findings a whole walk holds: every screen's findingCount, summed. */
export function totalFindings(result) {
  return result.screens.reduce((n, s) => n + findingCount(s), 0);
}

// In the page: the raw facts the pure rules decide on. Serialised by playwright, so it uses the DOM alone.
function domFacts() {
  const hiddenOf = (el) => !!el.closest('[aria-hidden="true"],[hidden],[inert]') || !el.getClientRects().length;
  const what = (el) => {
    let s = el.tagName.toLowerCase();
    if (el.id) s += `#${el.id}`;
    const cls = [...el.classList].slice(0, 2);
    if (cls.length) s += `.${cls.join('.')}`;
    const href = el.getAttribute('href');
    if (href && el.tagName === 'A') s += `[href="${href.replace(/[?#].*$/, '')}"]`;
    return s;
  };
  const textOf = (ids) => (ids || '').split(/\s+/).filter(Boolean).map((id) => document.getElementById(id)?.textContent || '').join(' ');
  // The declared-exception reason (92.4, A5): the element's own `data-walk-ok` attribute, never an ancestor's — a
  // reason declared where the cut actually is, not inherited, so the printed list names exactly what it covers.
  const exceptionOf = (el) => el.getAttribute('data-walk-ok') || '';
  // The share of an element's width that can be seen: what is left after the window and each clipping ancestor. An
  // ancestor that scrolls sideways can bring it back, so the measure stops there. Generic over any element — a
  // control or a content container — which is what lets the same walk below check both. Mirrors the exported
  // `seenFrom()` (see its doc comment for why this copy has to stay inline rather than calling that export).
  const seenOf = (el) => {
    const b = el.getBoundingClientRect();
    if (b.width < 2 || b.height < 2) return 1; // drawn for assistive tech only
    let [left, right] = [Math.max(b.left, 0), Math.min(b.right, document.documentElement.clientWidth)];
    for (let p = el.parentElement; p; p = p.parentElement) {
      const ox = getComputedStyle(p).overflowX;
      if ((ox === 'auto' || ox === 'scroll') && p.clientWidth > 80 && p.scrollWidth > p.clientWidth) return 1;
      if (ox !== 'visible') { const c = p.getBoundingClientRect(); left = Math.max(left, c.left); right = Math.min(right, c.right); }
    }
    return Math.max(0, right - left) / b.width;
  };
  const controls = [...document.querySelectorAll('button, a[href], [role="button"], [role="link"]')].map((el) => ({
    what: what(el),
    hidden: hiddenOf(el),
    seen: seenOf(el),
    exception: exceptionOf(el),
    ariaLabel: el.getAttribute('aria-label') || '',
    labelledBy: textOf(el.getAttribute('aria-labelledby')),
    text: el.innerText || el.textContent || '',
    title: el.getAttribute('title') || '',
    imgAlt: [...el.querySelectorAll('img[alt]')].map((i) => i.getAttribute('alt')).join(' '),
    svgTitle: [...el.querySelectorAll('svg title')].map((t) => t.textContent).join(' '),
  }));
  // Content containers (A1): a grid/list/table/region can be clipped by a hidden-overflow ancestor with nothing
  // interactive inside it to catch it, as `controls` above would. Scoped to elements the app already marks as a
  // distinct content block (ARIA list/grid/table/region, or the plain list/table tags), not every div and span —
  // querying the whole tree would flood findings with nothing wrong.
  const content = [...document.querySelectorAll('[role="list"], [role="grid"], [role="table"], [role="region"], table, ul, ol')].map((el) => ({
    what: what(el),
    hidden: hiddenOf(el),
    seen: seenOf(el),
    exception: exceptionOf(el),
    ariaLabel: el.getAttribute('aria-label') || '',
  }));
  const images = [...document.querySelectorAll('img')].map((el) => ({
    what: what(el), hidden: hiddenOf(el), alt: el.getAttribute('alt'), src: el.currentSrc || el.getAttribute('src') || '',
    ariaHidden: el.getAttribute('aria-hidden') === 'true', role: el.getAttribute('role') || '', exception: exceptionOf(el),
  }));
  // Text cut by a CSS ellipsis or line-clamp (A3): any element whose own computed style requests truncation
  // (text-overflow: ellipsis with overflow not visible, or -webkit-line-clamp) and whose box actually cuts text
  // (scrollWidth/scrollHeight past its client box). Neither property inherits, so only the element actually styled
  // this way can ever match — an ancestor or descendant never duplicates the finding. Scoped to elements that have
  // some text at all, which is cheap to check before the computed-style lookup. `title`/`aria-label`/
  // `aria-labelledby` ride along as facts; ellipsisOf() (pure, in walk.mjs's module scope) decides whether one of
  // them is the one-tap escape (A3) — mirrors that function's doc comment on why this copy has to stay inline.
  const ellipsis = [...document.body.querySelectorAll('*')].filter((el) => el.textContent && el.textContent.trim()).map((el) => {
    const cs = getComputedStyle(el);
    const clamp = cs.webkitLineClamp && cs.webkitLineClamp !== 'none';
    const singleLine = cs.textOverflow === 'ellipsis' && cs.overflow !== 'visible';
    const textClipped = (!!clamp && el.scrollHeight > el.clientHeight + 1) || (!!singleLine && el.scrollWidth > el.clientWidth + 1);
    return {
      what: what(el), hidden: hiddenOf(el), textClipped, exception: exceptionOf(el),
      ariaLabel: el.getAttribute('aria-label') || '',
      labelledBy: textOf(el.getAttribute('aria-labelledby')),
      title: el.getAttribute('title') || '',
      text: el.innerText || el.textContent || '',
    };
  });
  const doc = document.documentElement;
  return { controls, content, images, ellipsis, scrollWidth: Math.max(doc.scrollWidth, document.body ? document.body.scrollWidth : 0), clientWidth: doc.clientWidth };
}

/** Open one screen in a fresh context and write down what it shows. */
async function walkScreen(browser, demo, { scenario, route, viewport, a, staged }) {
  const vp = VIEWPORTS[viewport];
  const context = await browser.newContext({
    viewport: vp, deviceScaleFactor: 1, colorScheme: 'dark',
    reducedMotion: a.reducedMotion ? 'reduce' : 'no-preference',
  });
  const token = demo.token;
  const consoleLines = [];
  const pageErrors = [];
  const failed = [];
  const allowedUrls = new Set();
  let open = true;
  try {
    const page = await context.newPage();
    page.on('response', (r) => {
      if (!open) return;
      const c = classifyResponse({ method: r.request().method(), url: r.url(), status: r.status() }, staged, token);
      if (!c) return;
      if (c.kind === 'allowed') allowedUrls.add(r.url());
      else failed.push(c.line);
    });
    page.on('requestfailed', (q) => {
      if (!open) return;
      const failure = q.failure()?.errorText || 'failed';
      if (isRealFailure({ failure })) failed.push(`failed ${q.method()} ${shortUrl(q.url(), token)} ${failure}`);
    });
    page.on('console', (m) => {
      if (!open) return;
      const c = { type: m.type(), text: m.text(), url: m.location()?.url };
      if (keepConsole(c, allowedUrls)) consoleLines.push(consoleLine(c, token));
    });
    page.on('pageerror', (e) => { if (open) pageErrors.push(redact(e && e.message ? e.message : e, token)); });

    await page.goto(screenUrl(new URL(demo.url).origin, route, token), { waitUntil: 'load', timeout: 30000 });
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await page.waitForTimeout(a.settle);
    const png = pngName(scenario, viewport, route);
    await page.screenshot({ path: path.join(a.out, png) });
    const facts = await page.evaluate(domFacts);
    const final = finalPath(page.url());
    open = false;
    const cap = (xs) => [...new Set(xs)].slice(0, CAP);
    return {
      scenario, route, viewport, path: final,
      console: cap(consoleLines), pageErrors: cap(pageErrors), failed: cap(failed),
      overflowPx: overflowOf(facts), unnamed: unnamedOf(facts.controls), noAlt: noAltOf(facts.images, token),
      // One call, one CAP: a screen busy with clipped content doesn't get a separate budget of findings for
      // controls and another for content, it shares the same 20-line cap and dedup.
      clipped: clippedOf([...facts.controls, ...facts.content]),
      // Text cut by an ellipsis or line-clamp with no one-tap escape (A3): its own CAP and dedup, same convention.
      ellipsis: ellipsisOf(facts.ellipsis), png,
      // Every declared exception this screen drew (92.4, A5), across every kind of row: walk()'s own post-pass
      // folds these into one run-wide, deduped list before the final print.
      declared: declaredOf([...facts.controls, ...facts.content, ...facts.images, ...facts.ellipsis]),
      // Scratch: this screen's raw content facts, kept only long enough for walk()'s post-pass to cross-reference
      // the sibling viewport of the same route (A2). Deleted before walk.json is written — never part of the schema.
      _content: facts.content,
    };
  } finally {
    open = false;
    await context.close().catch(() => {});
  }
}

/** The whole walk. Throws an Error with `.exit` (1 or 2) on what stops it; findings never throw. */
export async function walk(a, log = () => {}) {
  const dist = a.dist || path.join(PKG, 'dist');
  if (!fs.existsSync(path.join(dist, 'index.html'))) {
    throw Object.assign(new Error('the UI is not built: run npm run build in packages/cli first'), { exit: 1 });
  }
  let chromium;
  try { ({ chromium } = await import('playwright-core')); } catch { throw Object.assign(new Error('playwright-core is missing: run npm ci in packages/cli'), { exit: 1 }); }
  const { startDemo } = await import('../server/demo.mjs');
  const { createRepoStage } = await import('../server/demo/repo-start.mjs');
  const { realClock } = await import('../server/demo/clock.mjs');

  const t0 = Date.now();
  const started = new Date(t0).toISOString();
  let browser;
  try {
    browser = await chromium.launch({ headless: true, ...(a.chrome ? { executablePath: a.chrome } : { channel: 'chrome' }) });
  } catch (e) {
    throw Object.assign(new Error(`could not start Chrome (${String(e.message).split('\n')[0]}): install Google Chrome or pass --chrome <path to chrome>`), { exit: 2 });
  }
  const screens = [];
  try {
    fs.mkdirSync(a.out, { recursive: true });
    for (const scenario of a.scenarios) {
      const staged = stagedFor({ hasStage: !!createRepoStage(scenario, { clock: realClock() }) });
      let demo;
      try { demo = await startDemo({ scenario, dist }); } catch (e) { throw Object.assign(new Error(`the demo "${scenario}" did not start: ${e.message}`), { exit: 1 }); }
      const start = screens.length;
      try {
        for (const viewport of a.viewports) {
          for (const route of a.routes) {
            const s = await walkScreen(browser, demo, { scenario, route, viewport, a, staged });
            screens.push(s);
            log(s);
          }
        }
        // A2 post-pass: every viewport of this scenario is open now, so each route's screens can be cross-
        // referenced against their sibling viewport(s) of the SAME route before the scratch facts are dropped.
        const scenarioScreens = screens.slice(start);
        for (const s of scenarioScreens) {
          const there = scenarioScreens.filter((o) => o.route === s.route && o.viewport !== s.viewport).flatMap((o) => o._content || []);
          s.vanished = vanishedOf(s._content, there);
        }
        for (const s of scenarioScreens) delete s._content;
      } finally {
        await demo.close().catch(() => {});
      }
    }
    // The run-wide declared-exception list (92.4, A5): every screen's own list, deduped once more across screens
    // (the same markup draws on every scenario/viewport it appears in) so the printed list names each cut once.
    const exceptions = [];
    for (const d of screens.flatMap((s) => s.declared || [])) {
      if (!exceptions.some((e) => e.what === d.what && e.reason === d.reason)) exceptions.push(d);
      if (exceptions.length >= CAP) break;
    }
    const result = {
      started, ms: Date.now() - t0, chrome: browser.version(),
      scenarios: a.scenarios, routes: a.routes, viewports: a.viewports, reducedMotion: a.reducedMotion,
      screens, exceptions,
    };
    fs.writeFileSync(path.join(a.out, 'walk.json'), `${JSON.stringify(result, null, 2)}\n`);
    return result;
  } finally {
    await browser.close().catch(() => {});
  }
}

async function main() {
  const { scenarioNames } = await import('../server/demo/scenarios.mjs');
  let a;
  try { a = parseArgs(process.argv.slice(2), { names: scenarioNames() }); } catch (e) { console.error(`  ${e.message}\n\n${USAGE}`); process.exit(2); }
  if (a.help) { console.log(USAGE); return; }
  const say = a.json ? (s) => process.stderr.write(`${s}\n`) : (s) => console.log(s);
  const rel = (p) => path.relative(process.cwd(), p) || p;
  let r;
  try {
    r = await walk(a, (s) => {
      const n = findingCount(s);
      say(`  ${n ? String(n).padStart(3) : '  .'}  ${s.scenario.padEnd(14)} ${s.viewport.padEnd(8)}${s.route}${s.path !== s.route ? ` -> ${s.path}` : ''}`);
    });
  } catch (e) {
    console.error(`  walk stopped: ${e.message}`);
    process.exit(e.exit || 1);
  }
  const total = totalFindings(r);
  if (a.json) process.stdout.write(`${JSON.stringify(r, null, 2)}\n`);
  say(`  ${r.screens.length} screens in ${(r.ms / 1000).toFixed(1)} s (${r.chrome}); ${total} finding${total === 1 ? '' : 's'}; wrote ${rel(path.join(a.out, 'walk.json'))}`);
  // A5: every declared exception, printed with its reason, so the suppression list cannot grow unseen.
  for (const e of r.exceptions) say(`  exception  ${e.what} — ${e.reason}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) await main();
