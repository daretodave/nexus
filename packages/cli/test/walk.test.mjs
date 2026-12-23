// The walk (spec 56 A2): the finding rules, the allow-list of endpoints a demo does not stage, the arguments and the
// refusal to start without a build. No browser here: the rules are plain functions, and the allow-list is checked
// against a running demo over plain HTTP.
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ROUTES, VIEWPORTS, DEFAULT_SCENARIOS, parseArgs, stagedRoutes, stagedFor, isStaged, classifyResponse, isRealFailure,
  keepConsole, consoleLine, redact, shortUrl, overflowOf, nameOf, unnamedOf, noAltOf, pngName, screenUrl, finalPath,
  clippedOf, findingCount, totalFindings, stamp, walk, seenFrom, vanishedOf, ellipsisOf, declaredOf,
} from '../scripts/walk.mjs';
import { startDemo } from '../server/demo.mjs';
import { scenarioNames } from '../server/demo/scenarios.mjs';
import { manualClock } from '../server/demo/clock.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PKG = path.resolve(HERE, '..');
const NO_DIST = path.join(PKG, 'test', 'fixtures', 'no-dist');
const NAMES = scenarioNames();
const TOKEN = 'tok-EN_123';

function get(port, pathname, token) {
  return new Promise((resolve, reject) => {
    const r = http.request({ host: '127.0.0.1', port, method: 'GET', path: `${pathname}${pathname.includes('?') ? '&' : '?'}t=${encodeURIComponent(token)}`, headers: { host: `127.0.0.1:${port}` } }, (res) => {
      let data = '';
      res.on('data', (d) => { data += d; });
      res.on('end', () => resolve({ status: res.statusCode, data }));
    });
    r.on('error', reject);
    r.end();
  });
}

test('the defaults: three scenarios, thirteen routes, two viewports, out under .scratch/walk/<iso>', () => {
  const a = parseArgs([], { names: NAMES, now: new Date('2026-10-25T09:08:07.006Z') });
  assert.deepEqual(a.scenarios, ['fleet-to-tug', 'stack', 'grill-me']);
  assert.deepEqual(a.scenarios, [...DEFAULT_SCENARIOS]);
  assert.equal(a.routes.length, 13);
  assert.deepEqual(a.routes, [...ROUTES]);
  assert.deepEqual(a.viewports, ['desktop', 'mobile']);
  assert.deepEqual(VIEWPORTS.desktop, { width: 1280, height: 800 });
  assert.deepEqual(VIEWPORTS.mobile, { width: 390, height: 844 });
  assert.equal(a.reducedMotion, false);
  assert.equal(a.json, false);
  assert.ok(a.out.endsWith(path.join('.scratch', 'walk', '2026-10-25T09-08-07-006Z')), a.out);
  assert.equal(stamp(new Date('2026-01-02T03:04:05.678Z')), '2026-01-02T03-04-05-678Z');
  for (const s of DEFAULT_SCENARIOS) assert.ok(NAMES.includes(s), `${s} is a demo scenario`);
});

test('the flags: all, lists, --json, --reduced-motion; a bad value is a sentence', () => {
  const a = parseArgs(['--scenarios', 'all', '--routes=inbox,/board', '--viewports', 'mobile', '--reduced-motion', '--json', '--settle', '0'], { names: NAMES });
  assert.deepEqual(a.scenarios, NAMES);
  assert.deepEqual(a.routes, ['/inbox', '/board']);
  assert.deepEqual(a.viewports, ['mobile']);
  assert.equal(a.reducedMotion, true);
  assert.equal(a.json, true);
  assert.equal(a.settle, 0);
  assert.deepEqual(parseArgs(['--routes', 'all'], { names: NAMES }).routes, [...ROUTES]);
  assert.deepEqual(parseArgs(['--routes', '/vault?panel=stack'], { names: NAMES }).routes, ['/vault?panel=stack']);
  assert.throws(() => parseArgs(['--scenarios', 'nope'], { names: NAMES }), /no demo scenario "nope"/);
  assert.throws(() => parseArgs(['--viewports', 'tablet'], { names: NAMES }), /--viewports takes desktop, mobile/);
  assert.throws(() => parseArgs(['--routes', 'C:/Program Files/Git/inbox'], { names: NAMES }), /a route is a path on the page/);
  assert.throws(() => parseArgs(['--settle', '-1'], { names: NAMES }), /--settle takes/);
  assert.throws(() => parseArgs(['--frobnicate', '1'], { names: NAMES }), /unknown flag --frobnicate/);
  assert.throws(() => parseArgs(['--out'], { names: NAMES }), /--out needs a value/);
  assert.throws(() => parseArgs(['inbox'], { names: NAMES }), /every option is a flag/);
});

test('the staged routes are read from the source: case literals, route === literals and route patterns', () => {
  const src = `
    switch (route) {
      case 'GET /api/plan': return 1;
      case 'POST /api/send': {
      case 'init':
    }
    if (route === 'POST /api/pickup-all') {}
    const one = /^GET \\/api\\/sessions\\/([\\w.%-]+)$/.exec(route);
    const m = /^POST \\/api\\/repo\\/(init|push)$/.exec(route);
    const notARoute = /^\\d+$/.test(x);
  `;
  const s = stagedRoutes(src);
  assert.deepEqual([...s.exact].sort(), ['GET /api/plan', 'POST /api/pickup-all', 'POST /api/send']);
  assert.equal(s.patterns.length, 2);
  assert.ok(isStaged(s, 'GET', '/api/plan'));
  assert.ok(isStaged(s, 'get', '/api/sessions/vega'));
  assert.ok(isStaged(s, 'POST', '/api/repo/push'));
  assert.ok(!isStaged(s, 'POST', '/api/repo/delete'));
  assert.ok(!isStaged(s, 'POST', '/api/plan'), 'the method counts');
  assert.ok(!isStaged(s, 'GET', '/api/sessions/vega/extra'), 'patterns are anchored');
  assert.ok(isStaged(s, 'GET', '/api/hello'), 'the tokenless hello is always served');
});

test('the allow-list follows the real demo: unstaged endpoints answer "not staged", staged ones never do', async () => {
  for (const [scenario, hasStage] of [['fleet-to-tug', false], ['plain-folder', true]]) {
    const staged = stagedFor({ hasStage });
    assert.ok(staged.exact.size > 30, `the demo stages its routes (${staged.exact.size})`);
    assert.equal(isStaged(staged, 'GET', '/api/actions'), hasStage, `${scenario}: /api/actions is the stage's`);
    assert.equal(isStaged(staged, 'GET', '/api/repo/start'), hasStage);
    assert.ok(isStaged(staged, 'GET', '/api/sessions/vega'));
    assert.ok(isStaged(staged, 'POST', '/api/sessions/vega/pause'));
    assert.ok(isStaged(staged, 'POST', '/api/secrets/GH_TOKEN/push'));
    const app = await startDemo({ scenario, clock: manualClock(), dist: NO_DIST, token: TOKEN, hub: { flushMs: 5, pingMs: 60000 } });
    try {
      // Every staged GET with no path parameter answers something other than "not staged" (the stream excepted).
      for (const route of staged.exact) {
        const [method, pathname] = route.split(' ');
        if (method !== 'GET' || pathname === '/api/events') continue;
        const r = await get(app.port, pathname, TOKEN);
        assert.ok(!/not staged in this demo/.test(r.data), `${scenario}: ${route} is staged but answered ${r.status} ${r.data}`);
      }
      // Endpoints the page calls that the demo does not stage: 404 "not staged", and allowed by the rule.
      // /api/cloud joined /api/actions and /api/runs here (91.3): a scenario with a repo-start stage now answers
      // it too (repo-start.mjs's own GET /api/cloud case), place-gated the same way those two already are.
      const unstaged = ['/api/git', '/api/design', '/api/recover', ...(hasStage ? [] : ['/api/actions', '/api/runs', '/api/cloud'])];
      for (const pathname of unstaged) {
        const r = await get(app.port, pathname, TOKEN);
        assert.equal(r.status, 404, `${scenario}: ${pathname}`);
        assert.match(r.data, /not staged in this demo/);
        assert.equal(isStaged(staged, 'GET', pathname), false, `${scenario}: ${pathname} reads as not served`);
        assert.equal(classifyResponse({ method: 'GET', url: `http://127.0.0.1:${app.port}${pathname}`, status: 404 }, staged, TOKEN).kind, 'allowed');
      }
    } finally {
      await app.close();
    }
  }
});

test('the response rule: 5xx always, a 4xx unless it is a 404 on an endpoint the scenario does not stage', () => {
  const staged = stagedRoutes("case 'GET /api/plan': case 'GET /api/sessions': const one = /^GET \\/api\\/sessions\\/([\\w.%-]+)$/.exec(route);");
  const u = (p) => `http://127.0.0.1:5173${p}`;
  assert.equal(classifyResponse({ method: 'GET', url: u('/api/plan'), status: 200 }, staged, TOKEN), null);
  assert.equal(classifyResponse({ method: 'GET', url: u('/api/plan'), status: 304 }, staged, TOKEN), null);
  assert.deepEqual(classifyResponse({ method: 'GET', url: u('/api/cloud'), status: 404 }, staged, TOKEN), { kind: 'allowed', line: '404 GET /api/cloud' });
  assert.deepEqual(classifyResponse({ method: 'GET', url: u('/api/sessions/vega'), status: 404 }, staged, TOKEN), { kind: '4xx', line: '404 GET /api/sessions/vega' });
  assert.equal(classifyResponse({ method: 'GET', url: u('/api/plan'), status: 403 }, staged, TOKEN).kind, '4xx');
  assert.equal(classifyResponse({ method: 'GET', url: u('/api/cloud'), status: 403 }, staged, TOKEN).kind, '4xx', 'only a 404 is "not served"');
  assert.equal(classifyResponse({ method: 'GET', url: u('/favicon.ico'), status: 404 }, staged, TOKEN).kind, '4xx', 'a static file is not an endpoint');
  assert.deepEqual(classifyResponse({ method: 'POST', url: u(`/api/cloud?t=${TOKEN}`), status: 502 }, staged, TOKEN), { kind: '5xx', line: '502 POST /api/cloud?t=<token>' });
});

test('the token never reaches walk.json, and origins are dropped', () => {
  assert.equal(redact(`GET http://127.0.0.1:61234/api/events?t=${TOKEN} failed`, TOKEN), 'GET /api/events?t=<token> failed');
  assert.equal(redact(`x ${encodeURIComponent('a/b+c')} y`, 'a/b+c'), 'x <token> y');
  assert.equal(redact('x'.repeat(500)).length, 300);
  assert.equal(shortUrl(`http://localhost:9/s/vega?t=${TOKEN}`, TOKEN), '/s/vega?t=<token>');
  assert.equal(finalPath(`http://127.0.0.1:9/vault?panel=stack&t=${TOKEN}`), '/vault?panel=stack');
  assert.equal(finalPath(`http://127.0.0.1:9/?t=${TOKEN}`), '/');
  assert.equal(screenUrl('http://127.0.0.1:9', '/inbox', 'a b'), 'http://127.0.0.1:9/inbox?t=a%20b');
  assert.equal(screenUrl('http://127.0.0.1:9', '/vault?panel=stack', 'k'), 'http://127.0.0.1:9/vault?panel=stack&t=k');
});

test('console and request failures: errors kept, allow-listed loads and aborted requests dropped', () => {
  const allowed = new Set(['http://127.0.0.1:9/api/cloud']);
  const miss = 'Failed to load resource: the server responded with a status of 404 (Not Found)';
  assert.equal(keepConsole({ type: 'error', text: 'TypeError: x is undefined' }, allowed), true);
  assert.equal(keepConsole({ type: 'warning', text: 'careful' }, allowed), false);
  assert.equal(keepConsole({ type: 'error', text: miss, url: 'http://127.0.0.1:9/api/cloud' }, allowed), false);
  assert.equal(keepConsole({ type: 'error', text: miss, url: 'http://127.0.0.1:9/favicon.ico' }, allowed), true);
  assert.equal(consoleLine({ text: miss, url: 'http://127.0.0.1:9/favicon.ico' }, TOKEN), `${miss} (/favicon.ico)`);
  assert.equal(consoleLine({ text: `boom ${TOKEN}`, url: 'http://127.0.0.1:9/x.js' }, TOKEN), 'boom <token>');
  assert.equal(isRealFailure({ failure: 'net::ERR_ABORTED' }), false);
  assert.equal(isRealFailure({ failure: 'net::ERR_CONNECTION_REFUSED' }), true);
});

test('overflow, names and alt: the rules on the page facts', () => {
  assert.equal(overflowOf({ scrollWidth: 412, clientWidth: 390 }), 22);
  assert.equal(overflowOf({ scrollWidth: 390, clientWidth: 390 }), 0);
  assert.equal(overflowOf({ scrollWidth: 380, clientWidth: 390 }), 0);
  assert.equal(overflowOf({}), 0);

  assert.equal(nameOf({ ariaLabel: '  ', text: '\n Pause all \n' }), 'Pause all');
  assert.equal(nameOf({ labelledBy: 'Close panel' }), 'Close panel');
  assert.equal(nameOf({ title: 'Settings' }), 'Settings');
  assert.equal(nameOf({ imgAlt: 'Back' }), 'Back');
  assert.equal(nameOf({ svgTitle: 'Menu' }), 'Menu');
  assert.equal(nameOf({ text: '   ' }), '');
  const controls = [
    { what: 'button.icon', text: '' },
    { what: 'button.icon', text: '' },
    { what: 'a.rail-item[href="/board"]', text: 'Plan' },
    { what: 'button.ghost', hidden: true, text: '' },
    { what: 'a.wordmark', ariaLabel: 'nexus, the fleet' },
    { what: 'button.x', svgTitle: '' },
    // A declared exception (92.4, A5) suppresses an unnamed-control finding too.
    { what: 'button.icon2', text: '', exception: 'icon-only by design' },
  ];
  assert.deepEqual(unnamedOf(controls), ['button.icon', 'button.x']);
  assert.equal(unnamedOf(Array.from({ length: 40 }, (_, i) => ({ what: `button.b${i}` }))).length, 20);

  const images = [
    { what: 'img.a', src: `http://127.0.0.1:9/a.png?t=${TOKEN}`, alt: null },
    { what: 'img.b', src: '/b.png', alt: '' },
    { what: 'img.c', src: '/c.png', alt: 'A chart' },
    { what: 'img.d', src: '/d.png', alt: null, ariaHidden: true },
    { what: 'img.e', src: '/e.png', alt: null, role: 'presentation' },
    { what: 'img.f', src: '/f.png', alt: null, hidden: true },
    { what: 'img.g', src: '', alt: null },
    // A declared exception (92.4, A5) suppresses a no-alt finding too.
    { what: 'img.h', src: '/h.png', alt: null, exception: 'decorative sprite, alt pending redesign' },
  ];
  assert.deepEqual(noAltOf(images, TOKEN), ['/a.png?t=<token>', 'img.g']);
});

test('a control cut off where no scroll reaches it is a finding; one in full view, or hidden on purpose, is not', () => {
  const rows = [
    { what: 'button.btn', text: 'Save and resume chunk', seen: 1 },
    { what: 'button.btn', text: 'Add value', seen: 0.2 },
    { what: 'a.spec', text: '09 Roster import', seen: 0 },
    { what: 'a.menu', text: 'Hidden', seen: 0, hidden: true },
    // A declared exception (92.4, A5) suppresses a clipped finding too.
    { what: 'a.legend', text: 'Legend', seen: 0, exception: 'legend clipped under 480px by design' },
  ];
  assert.deepEqual(clippedOf(rows), ['button.btn "Add value"', 'a.spec "09 Roster import"']);
  const clean = { console: [], pageErrors: [], failed: [], overflowPx: 0, unnamed: [], noAlt: [] };
  assert.equal(findingCount({ ...clean, clipped: clippedOf(rows) }), 2);
});

test('vanishedOf (A2): a landmark drawn at one viewport and missing (absent or hidden) at its sibling is a finding that names it', () => {
  const desktop = [
    { what: 'ul.chunks', ariaLabel: 'Open chunks', hidden: false },
    { what: 'table.secrets', ariaLabel: '', hidden: false },
  ];
  // "Open chunks" is drawn at desktop and simply absent from the mobile screen's rows.
  const mobileAbsent = [{ what: 'table.secrets', ariaLabel: '', hidden: false }];
  assert.deepEqual(vanishedOf(mobileAbsent, desktop), ['Open chunks']);
  // Present at both viewports: not a finding, in either direction.
  assert.deepEqual(vanishedOf(desktop, mobileAbsent), []);
  assert.deepEqual(vanishedOf(desktop, desktop), []);
  // Present at mobile but hidden there counts the same as absent.
  const mobileHidden = [
    { what: 'ul.chunks', ariaLabel: 'Open chunks', hidden: true },
    { what: 'table.secrets', ariaLabel: '', hidden: false },
  ];
  assert.deepEqual(vanishedOf(mobileHidden, desktop), ['Open chunks']);
  // An unnamed landmark falls back to its tag/id/class signature (`what`) as its identity.
  const desktopUnnamed = [{ what: 'ul.panel#roster', ariaLabel: '', hidden: false }];
  assert.deepEqual(vanishedOf([], desktopUnnamed), ['ul.panel#roster']);
  // Dedup and CAP: vanishedOf follows the same convention as clippedOf/unnamedOf (at most 20, no repeats).
  const many = Array.from({ length: 40 }, (_, i) => ({ what: `ul.l${i}`, ariaLabel: '', hidden: false }));
  assert.equal(vanishedOf([], many).length, 20);
  assert.equal(vanishedOf([], [...many, ...many]).length, 20, 'no repeats, even when the same row appears twice');
  // One viewport selected: no sibling rows to compare against, never a crash, never a finding.
  assert.deepEqual(vanishedOf(desktop, []), []);
  // A declared exception (92.4, A5) on the element that vanishes suppresses the finding.
  const desktopDeclared = [{ what: 'ul.chunks', ariaLabel: 'Open chunks', hidden: false, exception: 'list hidden on mobile by design' }];
  assert.deepEqual(vanishedOf([], desktopDeclared), []);
});

test('ellipsisOf (A3): text cut by a CSS ellipsis/line-clamp with no way to read the rest is a finding, unless the full text is one tap away', () => {
  const rows = [
    // Clipped, nothing else names the full text: a finding.
    { what: 'div.title', text: 'A very long chunk title that the box cuts off with dots', textClipped: true },
    // Clipped, but a title attribute is the one-tap escape (A3): not a finding.
    { what: 'div.subtitle', text: 'Also cut off', textClipped: true, title: 'Also cut off, in full' },
    // Clipped, but aria-label carries the full text: not a finding.
    { what: 'span.label', text: 'Cut, too', textClipped: true, ariaLabel: 'Cut, too, in full' },
    // Clipped, but aria-labelledby (resolved) carries the full text: not a finding.
    { what: 'p.desc', text: 'Also cut', textClipped: true, labelledBy: 'Also cut, in full' },
    // Not clipped at all (box fits its text): never a finding, even with nothing else naming it.
    { what: 'div.fine', text: 'Fits fine', textClipped: false },
    // Hidden from assistive tech: skipped regardless of clipping.
    { what: 'div.hidden', text: 'Hidden and cut off', textClipped: true, hidden: true },
    // A declared exception (92.4, A5) suppresses an ellipsis finding too, with no escape attribute needed.
    { what: 'div.declared', text: 'Clipped on purpose', textClipped: true, exception: 'label clipped by design' },
  ];
  assert.deepEqual(ellipsisOf(rows), ['div.title "A very long chunk title that the box cut"']);
  // Dedup: the same element signature and text collapse to one line.
  const dup = [
    { what: 'div.title', text: 'Repeat', textClipped: true },
    { what: 'div.title', text: 'Repeat', textClipped: true },
  ];
  assert.deepEqual(ellipsisOf(dup), ['div.title "Repeat"']);
  // CAP at 20, same convention as clippedOf/unnamedOf/vanishedOf.
  const many = Array.from({ length: 40 }, (_, i) => ({ what: `div.d${i}`, text: `Clipped ${i}`, textClipped: true }));
  assert.equal(ellipsisOf(many).length, 20);
  const clean = { console: [], pageErrors: [], failed: [], overflowPx: 0, unnamed: [], noAlt: [] };
  assert.equal(findingCount({ ...clean, ellipsis: ellipsisOf(rows) }), 1);
});

test('declaredOf (A5): every element carrying data-walk-ok is named with its reason, deduped, at most CAP', () => {
  const rows = [
    { what: 'div.legend', exception: 'legend clipped under 480px by design' },
    { what: 'img.sprite', exception: 'decorative sprite, alt pending redesign' },
    // Same element and reason seen twice (e.g. two checks fed the same row): collapses to one line.
    { what: 'div.legend', exception: 'legend clipped under 480px by design' },
    // No declared exception: never listed.
    { what: 'button.plain' },
    { what: 'button.plain2', exception: '' },
  ];
  assert.deepEqual(declaredOf(rows), [
    { what: 'div.legend', reason: 'legend clipped under 480px by design' },
    { what: 'img.sprite', reason: 'decorative sprite, alt pending redesign' },
  ]);
  // Same `what`, a different reason: kept as its own line (a different cut needs its own reason on record).
  const twoReasons = [
    { what: 'div.legend', exception: 'clipped under 480px' },
    { what: 'div.legend', exception: 'clipped under 768px too, redesign pending' },
  ];
  assert.equal(declaredOf(twoReasons).length, 2);
  // CAP at 20, same convention as every other finding list.
  const many = Array.from({ length: 40 }, (_, i) => ({ what: `div.d${i}`, exception: `reason ${i}` }));
  assert.equal(declaredOf(many).length, 20);
});

test('seenFrom (A1): a grid wider than its hidden-overflow parent is clipped; the same grid in a scrolling parent is not', () => {
  // A grid 600px wide, flush against the left edge of a 1280px viewport.
  const grid = { left: 0, right: 600, width: 600 };
  // Its immediate parent hides overflow and is only 300px of client width: the grid cannot be reached by any scroll.
  const hiddenParent = [{ overflowX: 'hidden', clientWidth: 300, scrollWidth: 600, left: 0, right: 300 }];
  const seenHidden = seenFrom(grid, hiddenParent, 1280);
  assert.ok(seenHidden < 0.6, `expected the clipped grid to be a finding, got seen=${seenHidden}`);
  // Same grid, same parent width, but the parent scrolls sideways: a person can reach the rest, so it is not cut.
  const scrollingParent = [{ overflowX: 'auto', clientWidth: 300, scrollWidth: 600, left: 0, right: 300 }];
  assert.equal(seenFrom(grid, scrollingParent, 1280), 1);
  // A parent that merely clips but is too narrow to count as a real scroll surface (<=80px) still clips.
  const narrowScrollish = [{ overflowX: 'scroll', clientWidth: 60, scrollWidth: 600, left: 0, right: 60 }];
  assert.ok(seenFrom(grid, narrowScrollish, 1280) < 0.6);
  // A grid fully inside a visible-overflow parent and the viewport is not clipped at all.
  assert.equal(seenFrom(grid, [{ overflowX: 'visible', clientWidth: 1280, scrollWidth: 1280, left: 0, right: 1280 }], 1280), 1);
  // Feeding content rows (not just controls) through clippedOf shows the same finding path is shared.
  const rows = [
    { what: 'div.pb-list', text: 'All chunks', seen: seenHidden },
    { what: 'ul.panel', text: '', seen: 1 },
  ];
  assert.deepEqual(clippedOf(rows), ['div.pb-list "All chunks"']);
});

test('one PNG per screen, named by scenario, viewport and route; findings counted per screen', () => {
  assert.equal(pngName('fleet-to-tug', 'desktop', '/'), 'fleet-to-tug--desktop--fleet.png');
  assert.equal(pngName('stack', 'mobile', '/inbox/grill'), 'stack--mobile--inbox-grill.png');
  assert.equal(pngName('stack', 'mobile', '/vault?panel=stack'), 'stack--mobile--vault-panel-stack.png');
  const names = new Set();
  for (const s of DEFAULT_SCENARIOS) for (const v of Object.keys(VIEWPORTS)) for (const r of ROUTES) names.add(pngName(s, v, r));
  assert.equal(names.size, 3 * 2 * 13, 'no two screens share a PNG');
  const clean = { console: [], pageErrors: [], failed: [], overflowPx: 0, unnamed: [], noAlt: [] };
  assert.equal(findingCount(clean), 0);
  assert.equal(findingCount({ ...clean, console: ['a'], failed: ['b', 'c'], overflowPx: 14, noAlt: ['d'] }), 5);
  // vanished (A2) adds to the same count, and its absence (one-viewport runs never set it) still reads as 0.
  assert.equal(findingCount({ ...clean, vanished: ['Open chunks'] }), 1);
  assert.equal(findingCount({ ...clean, console: ['a'], vanished: ['Open chunks', 'Secrets'] }), 3);
});

test('totalFindings: a whole walk sums every screen\'s findingCount; this is the fixture walk-ci.mjs must fail on', () => {
  const clean = { console: [], pageErrors: [], failed: [], overflowPx: 0, unnamed: [], noAlt: [] };
  // A clean, multi-screen result (every screen quiet) sums to 0: the "clean" path walk-ci.mjs takes.
  const cleanResult = { screens: [{ ...clean }, { ...clean }, { ...clean }] };
  assert.equal(totalFindings(cleanResult), 0);
  // One screen among several carries a finding an existing fixture already covers (an unnamed control, A4's own
  // check): the fixture page that must fail the short walk, in pure form — no browser needed to prove it red.
  const dirtyResult = {
    screens: [
      { ...clean },
      { ...clean, unnamed: unnamedOf([{ what: 'button.danger', text: '' }]) },
      { ...clean },
    ],
  };
  assert.equal(totalFindings(dirtyResult), 1);
  assert.notEqual(totalFindings(dirtyResult), 0, 'a screen with a finding must not read as clean');
});

test('with no dist/ the walk stops before anything starts and says to build', async () => {
  await assert.rejects(walk({ ...parseArgs([], { names: NAMES }), dist: NO_DIST }), (e) => {
    assert.match(e.message, /the UI is not built: run npm run build/);
    assert.equal(e.exit, 1);
    return true;
  });
});
