// Routing for every screen, and the shell context every frame reads
// (the inbox badge, owner mode, the repo name). Screens live in screens/.
import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ShellContext, Err, ScreenLoading } from './ui/index.js';
import { api, subscribeHealth, useAppState, useEvents, useFeed, useInbox, useNeeds, useReloadOn } from './data/index.js';
import StaleBar from './ui/StaleBar.jsx';
import ErrorBoundary from './ui/ErrorBoundary.jsx';
import { newerFeed } from './ui/change-feed.js';
import { fromInbox } from './screens/headsdown-inbox/inboxModel.js';
import { openQuestions } from '../shared/needs.mjs';
import { useTabSignal } from './ui/tab-signal.js';
import { useAskNotify } from './ui/ask-notify.js';
import { PATHS } from './routes.js';
import { awayDue, markSeen, readLastSeen } from './screens/away/model.js';
// Every screen is its own chunk, fetched when its route first renders, so
// the first paint loads the shell and one screen, not all ten. Once the
// first screen is up, the rest are fetched in the background, so moving
// between screens never waits on the network.
const SCREENS = {
  Fleet: () => import('./screens/Fleet.jsx'),
  Cockpit: () => import('./screens/Cockpit.jsx'),
  Onboarding: () => import('./screens/Onboarding.jsx'),
  HeadsDown: () => import('./screens/HeadsDown.jsx'),
  Inbox: () => import('./screens/Inbox.jsx'),
  Grill: () => import('./screens/Grill.jsx'),
  Board: () => import('./screens/Board.jsx'),
  Away: () => import('./screens/Away.jsx'),
  CloudLoop: () => import('./screens/CloudLoop.jsx'),
  Settings: () => import('./screens/Settings.jsx'),
  Recover: () => import('./screens/Recover.jsx'),
  GitPanel: () => import('./screens/GitPanel.jsx'),
  Vault: () => import('./screens/Vault.jsx'),
  Design: () => import('./screens/Design.jsx'),
  Make: () => import('./screens/Make.jsx'),
};
// A screen whose code has arrived renders straight away; until then it is lazy and its route shows ScreenLoading.
// (lazy alone suspends on every first render, even for code already here, which would flash the loading frame.)
function screen(load) {
  let mod = null;
  const fetch = () => load().then((m) => { mod = m; return m; });
  const Lazy = lazy(fetch);
  // Chosen once per mount: switching from Lazy to the module later would remount the screen and lose its state.
  const Screen = (props) => {
    const [Comp] = useState(() => (mod ? mod.default : Lazy));
    return <Comp {...props} />;
  };
  Screen.preload = fetch;
  return Screen;
}
const Fleet = screen(SCREENS.Fleet);
const Cockpit = screen(SCREENS.Cockpit);
const Onboarding = screen(SCREENS.Onboarding);
const HeadsDown = screen(SCREENS.HeadsDown);
const Inbox = screen(SCREENS.Inbox);
const Grill = screen(SCREENS.Grill);
const Board = screen(SCREENS.Board);
const Away = screen(SCREENS.Away);
const CloudLoop = screen(SCREENS.CloudLoop);
const Settings = screen(SCREENS.Settings);
const Recover = screen(SCREENS.Recover);
const GitPanel = screen(SCREENS.GitPanel);
const Vault = screen(SCREENS.Vault);
const Design = screen(SCREENS.Design);
const Make = screen(SCREENS.Make);
const ALL = [Fleet, Cockpit, Onboarding, HeadsDown, Inbox, Grill, Board, Away, CloudLoop, Settings, Recover, GitPanel, Vault, Design, Make];

// A screen's code that is gone from the server (nexus was updated while this tab was open): reload once to get the
// current version. The flag stops a loop when the reload does not help; it clears once a page has stayed up.
if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (e) => {
    let tried = false;
    try { tried = sessionStorage.getItem('nexus-reloaded') === '1'; sessionStorage.setItem('nexus-reloaded', '1'); } catch { tried = true; }
    if (tried) return; // the error boundary's card takes it from here
    e.preventDefault?.();
    window.location.reload();
  });
  const clear = setTimeout(() => { try { sessionStorage.removeItem('nexus-reloaded'); } catch { /* none */ } }, 15000);
  clear.unref?.();
}

function usePrefetchScreens() {
  useEffect(() => {
    const go = () => { for (const s of ALL) s.preload().catch(() => {}); };
    const t = setTimeout(go, 1500);
    return () => clearTimeout(t);
  }, []);
}

/**
 * Until the person finishes onboarding once, opening the app lands there.
 * Only the first arrival per page load: the rail's Fleet item still works.
 */
let sentToOnboarding = false;
// While you were away (spec 95.4, closes A5): once per page load, an already-onboarded install sitting at the
// fleet root with a stale enough "last seen" mark lands on /away instead -- but only once onboarding/make has
// had its own say (that redirect always wins), and from the rail at any other time.
let awayAutoOpened = false;
function Home({ app }) {
  const loc = useLocation();
  const [first] = useState(() => !sentToOnboarding);
  const [firstAway] = useState(() => !awayAutoOpened);
  // An empty folder opens on the one question that matters, and a folder that holds an idea opens on it.
  const make = app.data?.make;
  const onboarded = !!app.data?.prefs?.onboarded;
  const to = make?.made || (!onboarded && make?.kind === 'new') ? PATHS.make : onboarded ? null : PATHS.onboarding();
  const go = first && app.status === 'ready' && to && loc.pathname === PATHS.fleet;
  // Home() "settles" once per page load: ready, onboarded, sitting at the fleet root, and onboarding/make didn't
  // already claim this arrival. That is also the moment the "last seen" mark advances, win or lose the redirect.
  const settled = !go && firstAway && app.status === 'ready' && onboarded && loc.pathname === PATHS.fleet;
  const awayGo = settled && awayDue(readLastSeen());
  useEffect(() => { if (app.status === 'ready') sentToOnboarding = true; }, [app.status]);
  useEffect(() => { if (settled) { awayAutoOpened = true; markSeen(); } }, [settled]);
  if (go) return <Navigate to={to} replace />;
  if (awayGo) return <Navigate to={PATHS.away} replace />;
  return <Fleet />;
}

function Shell() {
  const loc = useLocation();
  const app = useAppState();
  const live = useEvents();
  const inbox = useInbox();
  const polled = useNeeds();
  const feedPref = app.data?.prefs?.changeFeed !== false;
  const polledFeed = useFeed(60000, !feedPref);
  const loadFeed = useCallback(() => api('/api/feed?limit=200'), []);
  usePrefetchScreens();
  // A question asked or answered on the live channel moves the badge now, not at the next poll.
  useReloadOn(live.asks.length + live.permissions.length, inbox);
  // Reconnected (a newer launch handed this tab its token): read the app again.
  useEffect(() => subscribeHealth((s) => { if (s.status === 'ok' || s.status === 'updated') app.reload?.(); }), []); // eslint-disable-line react-hooks/exhaustive-deps
  // Who needs the owner: the live channel's word when it is the newer, else the last look.
  const seen = polled.status === 'ready' ? polled.data : null;
  const needs = (live.needs && (!seen || (live.needs.at || 0) >= (seen.at || 0)) ? live.needs : seen)?.items || [];
  // The tab's title and favicon carry this count on every route, even the launch-link error frame below (plan/94,
  // A3 + the counting half of A2): unconditional on whether Notification permission is granted or refused, and
  // independent of any screen's own title suffix — so this hook always runs, never behind the early return.
  useTabSignal(openQuestions(needs));
  // A desktop notification for a question that matches Settings' choice, while this tab is hidden (plan/94, A1 +
  // A4 + A5): off the same live asks the tab signal counts, so it never reads a field the hub did not already mask.
  useAskNotify(live.asks, app.data?.prefs?.notifyLevel ?? 'noDefault');
  if (app.status === 'error' && !app.data) {
    const restarted = /bad token/.test(String(app.error || ''));
    return (
      <div className="ob" style={{ justifyContent: 'center' }}>
        <main className="ob-main" style={{ maxWidth: 560 }}>
          <Err
            title="This page needs its launch link"
            body={restarted
              ? 'nexus restarted since this tab opened. Use the link it printed in the terminal: each launch prints one with its own token.'
              : 'Each launch of npx @usenexus/cli prints a link that carries its own token. Open that link, or relaunch and open the new one.'}
            detail={restarted ? undefined : app.error}
          />
        </main>
      </div>
    );
  }
  const info = app.data?.info || {};
  // The Oversight badge: the merged inbox once the server serves it (so it
  // matches the Inbox's "All N"), else today's live questions and permissions.
  const open = inbox.status === 'ready' && inbox.data
    ? fromInbox(inbox.data).filter((x) => !x.settled).length
    : live.asks.length + live.permissions.length;
  // The change feed: on unless Settings turned it off; the live channel's word when it is the newer, else the last look.
  const feed = newerFeed(live.feed, polledFeed.status === 'ready' ? polledFeed.data : null);
  const feedOn = feedPref && feed?.on !== false;
  const shell = { inbox: open, owner: !!info.owner, repo: info.name || '', app, live, needs, feed, feedOn, loadFeed };
  const where = loc.pathname;
  return (
    <ShellContext.Provider value={shell}>
      <StaleBar />
      <ErrorBoundary resetKey={where}>
      {/* A screen whose code is still on its way lands in its frame at once: rail lit, name up, rows to come. */}
      <Suspense fallback={<ScreenLoading />}>
      <Routes>
        <Route path="/" element={<Home app={app} />} />
        <Route path="/s/:id" element={<Cockpit />} />
        <Route path="/onboarding" element={<Navigate to={PATHS.onboarding()} replace />} />
        <Route path="/onboarding/:step" element={<Onboarding />} />
        <Route path="/heads-down" element={<HeadsDown />} />
        <Route path="/inbox" element={<Inbox />} />
        <Route path="/inbox/grill" element={<Grill />} />
        <Route path="/board" element={<Board />} />
        <Route path="/away" element={<Away />} />
        <Route path="/cloud" element={<CloudLoop />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/recover" element={<Recover />} />
        <Route path="/git" element={<GitPanel />} />
        <Route path="/vault" element={<Vault />} />
        <Route path="/design" element={<Design />} />
        <Route path="/make" element={<Make />} />
        <Route path="*" element={<Navigate to={PATHS.fleet} replace />} />
      </Routes>
      </Suspense>
      </ErrorBoundary>
    </ShellContext.Provider>
  );
}

export default function App() {
  return (
    // Not a transition: a click on the rail changes the screen now (its frame, while its code loads), rather than
    // keeping the old screen up until the new one is ready.
    <BrowserRouter useTransitions={false}>
      <Shell />
    </BrowserRouter>
  );
}
