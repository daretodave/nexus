// While you were away (spec 95, A1 + A3 + A4): the core page. GET /api/away (server/away.mjs) leads with
// plan/DIGEST.md's headline while it is fresh; dead or missing, this screen names the last digest's date instead
// (or says there has never been one) — it still loads either way. At the top, at most three things that need you
// (95.2, A4, away/NeedsYouPanel.jsx: the same collect() Inbox.jsx uses, so the count can never drift from
// Oversight's own). Then what shipped since a window the owner moves (kept per machine, src/screens/away/model.js),
// grouped by spec, in the feed's own plain sentences where one matched, each with its commit — an empty window
// says nothing shipped, and why. Then what comes next (Design, no A-ID), the chunk /next would build.
//
// No failed/stalled section, no auto-open after a long absence, no rail entry yet — those are 95.3-95.4.
// No model call here, no score, no streak.
import { useState } from 'react';
import {
  Icon, ViewFrame, ViewHead, ViewTitle, InboxBtn, Empty, useShell,
} from '../ui/index.js';
import { useAway, useInbox, useOversight, usePlan } from '../data/index.js';
import { ago } from './fleet/util.js';
import { collect } from './headsdown-inbox/inboxModel.js';
import {
  defaultSince, fromInputValue, nextUp, readSince, toInputValue, writeSince,
} from './away/model.js';
import { NeedsYouPanel } from './away/NeedsYouPanel.jsx';
import '../styles/away.css';

/** The headline card: the fresh digest's own words, its date when it is dead, or an honest "never one yet". */
function Headline({ headline }) {
  if (!headline) return null;
  if (headline.fresh && headline.text) {
    return (
      <div className="awy-headline">
        <Icon name="moonNight" size={18} style={{ color: 'var(--accent)', flex: 'none' }} />
        <p>{headline.text}</p>
      </div>
    );
  }
  const why = headline.ever
    ? `The last digest was written ${headline.date}. It is too old to lead with.`
    : 'No digest has ever run on this repo.';
  return (
    <div className="awy-headline is-dead">
      <Icon name="clock" size={18} style={{ color: 'var(--text-3)', flex: 'none' }} />
      <p>{why}</p>
    </div>
  );
}

function SpecGroup({ group }) {
  const n = group.entries.length;
  return (
    <section className="awy-spec" aria-label={`Spec ${group.spec}`}>
      <div className="awy-spec-h">
        <span className="chunk-id">{group.spec}</span>
        <span className="awy-spec-n">{n} {n === 1 ? 'chunk' : 'chunks'} shipped</span>
      </div>
      <ul className="awy-rows">
        {group.entries.map((e) => (
          <li key={e.id} className="awy-row">
            <span className="chunk-id awy-row-id">{e.id}</span>
            <span className="awy-row-line">{e.line}</span>
            <span className="awy-row-meta">
              <span className="awy-date">{e.date}</span>
              {e.commits ? <code className="awy-commit">{e.commits}</code> : null}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Away() {
  const [since, setSince] = useState(() => readSince() || defaultSince());
  const away = useAway(since);
  const data = away.status === 'ready' ? away.data : null;
  const loading = away.status === 'loading' && !data;

  // Needs you (95.2, A4): the exact same collect() Inbox.jsx calls, so this panel can never hold a different
  // count than Oversight — a local answer settled only in that screen's own session never reaches here.
  const shell = useShell();
  const inbox = useInbox();
  const oversight = useOversight(15000);
  const { items: needsRaw } = collect({ inbox, live: shell.live || {}, oversight, now: Date.now() });
  const needsItems = needsRaw.filter((x) => !x.settled);

  // What comes next (Design, no A-ID): the chunk /next would build, from order.mjs under GET /api/plan.
  const plan = usePlan();
  const next = nextUp(plan.status === 'ready' ? plan.data : null);

  const move = (value) => {
    const iso = fromInputValue(value);
    if (!iso) return;
    setSince(iso);
    writeSince(iso);
  };

  return (
    <ViewFrame current="away" title="While you were away" sub={data?.headline?.fresh ? data.headline.text : undefined} label="While you were away" actions={<InboxBtn />}>
      <ViewHead>
        <ViewTitle title={<h1 className="t-title-l">While you were away</h1>} sub="What shipped since you last looked, grouped by spec." />
        <div className="view-acts awy-since">
          <label className="awy-since-label t-caps c-2" htmlFor="awy-since">Since</label>
          <input id="awy-since" className="awy-since-input" type="datetime-local" value={toInputValue(since)} onChange={(e) => move(e.target.value)} />
          <span className="t-body-s c-2">{ago(since)}</span>
        </div>
      </ViewHead>
      {loading ? null : (
        <>
          <NeedsYouPanel items={needsItems} />
          <Headline headline={data?.headline} />
          {data?.empty
            ? <Empty sky="quiet" title="Nothing shipped" body={data.emptyReason} />
            : <div className="awy-groups">{(data?.shipped || []).map((g) => <SpecGroup key={g.spec} group={g} />)}</div>}
          {next ? (
            <p className="awy-next">
              Next up: <span className="chunk-id">{next.id}</span> {next.title}
            </p>
          ) : null}
        </>
      )}
    </ViewFrame>
  );
}
