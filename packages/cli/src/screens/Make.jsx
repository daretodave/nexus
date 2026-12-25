// Make: one idea in, a thing you can use out (server/idea.mjs). Two faces of one page: the question, with one box and
// one button; then the thing itself, growing in a frame of its own while its promises light up beside it. Every
// finished turn is a version, and any version is one press away.
import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Err, Icon, Ob, Orb, ToastHost, cx, useShell } from '../ui/index.js';
import { PermissionCard } from '../ui/permission-card.jsx';
import { server, useEvents, useResource } from '../data/index.js';
import { PATHS } from '../routes.js';
import { ago } from './fleet/util.js';
import IdeaBox from './make/IdeaBox.jsx';
import { SPARKS, doingOf, doneLine, headOf, saidOf, stageOf } from './make/model.js';
import { markOnboarded } from './onboarding/frame.jsx';
import { setTitleSuffix } from '../ui/tab-signal.js';
import '../styles/make.css';
import '../styles/permission-card.css';

const ASK = {
  new: { h: 'What do you want to make?', sub: 'Say it the way you would to a friend. You will have something to try in a few minutes.', ph: 'A page where my running club can see this week’s routes', note: 'Claude writes files in this folder on your own Claude Code plan, and asks before it runs anything. Nothing is put online.' },
  plan: { h: 'What should it do next?', sub: 'One press puts it at the front of the plan and starts building it.', ph: 'Let people export the season as a PDF', note: 'A session of its own plans it, builds it and runs this repo’s checks before it lands.' },
  change: { h: 'What should this do next?', sub: 'It is built on a branch of its own, beside your work.', ph: 'Add a dark theme that follows the system', note: 'Your files and your main branch stay as they are until you merge it.' },
};

function Top({ children }) {
  return (
    <>
      <span className="wordmark"><span className="mark" />nexus</span>
      <span className="tb-spacer" style={{ flex: 1 }} />
      {children}
    </>
  );
}

function Ask({ kind, why, initial, onStarted }) {
  const a = ASK[kind] || ASK.new;
  const leave = kind === 'new' || kind === 'blocked'
    ? <Link className="btn btn-ghost btn-s" to={PATHS.onboarding()}>I have a project already<Icon name="chevronRight" size={14} /></Link>
    : <Link className="btn btn-ghost btn-s" to={PATHS.fleet}><Icon name="fleet" size={14} />Fleet</Link>;
  return (
    <Ob top={<Top>{leave}</Top>} mainClass="make-ask">
      <Orb state="thinking" size="xl" main />
      <h1 className="t-display-l">{a.h}</h1>
      {kind === 'blocked' ? (
        <Err title="Not in this folder" body={why} actions={<Link className="btn btn-s" to={PATHS.onboarding()}>Set this folder up</Link>} />
      ) : (
        <>
          <p className="t-body-l ob-lede">{a.sub}</p>
          <IdeaBox initial={initial} placeholder={a.ph} onStarted={onStarted} autoFocus>
            {(fill) => (kind === 'new' ? (
              <div className="make-sparks" role="group" aria-label="Or start from one of these">
                {SPARKS.map((s) => <button key={s.t} type="button" className="make-spark" onClick={() => fill(s.idea)}>{s.t}</button>)}
              </div>
            ) : null)}
          </IdeaBox>
          <p className="make-note"><Icon name="lockOne" size={14} />{a.note}</p>
        </>
      )}
    </Ob>
  );
}

/**
 * The thing itself, in a frame on an origin of its own. A new state of its files loads behind the one on screen and
 * takes its place once it has drawn, so it grows without a flash; files that land together arrive as one.
 */
function Stage({ url, rev, title, busy }) {
  const [shown, setShown] = useState(null);
  const [next, setNext] = useState(null);
  useEffect(() => {
    if (!rev || rev === shown || rev === next) return undefined;
    const t = setTimeout(() => setNext(rev), shown ? 900 : 0);
    return () => clearTimeout(t);
  }, [rev, shown, next]);
  const layers = [...new Set([shown, next].filter(Boolean))];
  return (
    <div className="make-view">
      {layers.map((r) => (
        <iframe
          key={r} src={`${url}?v=${encodeURIComponent(r)}`} title={`${title}, live`} className={r === shown ? 'is-shown' : undefined}
          aria-hidden={r === shown ? undefined : 'true'} tabIndex={r === shown ? 0 : -1}
          sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-downloads allow-pointer-lock" allow="autoplay; fullscreen"
          onLoad={() => { if (r === next) { setShown(r); setNext(null); } }}
        />
      ))}
      {busy ? <span className="make-sweep" aria-hidden="true" /> : null}
    </div>
  );
}

function Dreaming({ text, title, head, doing }) {
  return (
    <div className="make-dream">
      <Orb state="thinking" size="xl" main />
      {title ? <h2 className="t-display-m" key={title}>{title}</h2> : <p className="make-words">{text}</p>}
      <span className="cap">{doing || head}</span>
    </div>
  );
}

function Versions({ list, busy, onBack }) {
  const now = Date.now();
  if (list.length < 2) return null;
  const last = list[list.length - 1];
  return (
    <details className="make-more">
      <summary>Versions<span className="n">{list.length}</span></summary>
      <ol className="make-versions" reversed>
        {[...list].reverse().map((v) => (
          <li key={v.n}>
            <span className="n">{v.n}</span>
            <span className="w"><b>{v.back ? `Back to version ${v.back}` : v.words}</b><span>{ago(v.at, now)}</span></span>
            {v === last ? <span className="cap">now</span> : <button className="btn btn-s btn-ghost" type="button" disabled={busy} onClick={() => onBack(v.n)}>Go back to this</button>}
          </li>
        ))}
      </ol>
    </details>
  );
}

/** Online: the press that makes it public says so first; after that, the link, and a press to bring it up to date. */
function Share({ made, onDone, toast }) {
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const s = made.share;
  const newest = made.versions[made.versions.length - 1]?.n || 0;
  const go = async () => {
    setBusy(true);
    try { await server.shareIdea(); setAsk(false); onDone(); } catch (e) { toast({ kind: 'error', title: 'It is not online yet', body: e.message }); } finally { setBusy(false); }
  };
  const copy = () => { navigator.clipboard?.writeText(s.url).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }, () => null); };
  if (s) {
    return (
      <div className="make-share">
        <span className="make-h2">{s.live ? 'Online. Send it to someone' : 'Going online, about a minute'}</span>
        <div className="make-link"><a href={s.url} target="_blank" rel="noopener noreferrer">{s.url.replace(/^https:\/\//, '').replace(/\/$/, '')}</a><button className="btn btn-s" type="button" onClick={copy}>{copied ? 'Copied' : 'Copy link'}</button></div>
        {newest > s.n ? <button className="btn btn-s" type="button" onClick={go} disabled={busy || made.busy} aria-busy={busy || undefined}>{busy ? 'Updating' : 'Update it online'}</button> : null}
      </div>
    );
  }
  if (!ask) return <button className="btn btn-l make-put" type="button" onClick={() => setAsk(true)}><Icon name="cloud" size={14} />Put it online</button>;
  return (
    <div className="make-share" role="group" aria-label="Put it online">
      <span className="make-h2">Anyone with the link can open it</span>
      <p>It becomes a public page on your GitHub, with its files. Your email and earlier versions are not part of it, and changes you make later stay here until you press again.</p>
      <div style={{ display: 'flex', gap: 8 }}>
        <button className="btn btn-primary btn-s" type="button" onClick={go} disabled={busy} aria-busy={busy || undefined}>{busy ? <><span className="spin" />Putting it online</> : 'Yes, make it public'}</button>
        <button className="btn btn-ghost btn-s" type="button" onClick={() => setAsk(false)} disabled={busy}>Not now</button>
      </div>
    </div>
  );
}

function List({ title, items }) {
  if (!items?.length) return null;
  return <details className="make-more"><summary>{title}<span className="n">{items.length}</span></summary><ul>{items.map((x) => <li key={x}>{x}</li>)}</ul></details>;
}

function Made({ made, reload }) {
  const live = useEvents(made.session || undefined, { off: !made.session });
  const [toasts, setToasts] = useState([]);
  const [wide, setWide] = useState('desk');
  const stage = stageOf(made);
  const doing = made.busy ? doingOf(live.transcript) : null;
  const said = saidOf(live.transcript);
  const title = made.spec?.title || 'Your idea';
  const line = doneLine(made.spec);
  const asks = live.permissions || [];

  // What breaks in the page is said by the page itself (idea.mjs REPORT), and only its own frame is listened to. It
  // clears when the files change: the next state speaks for itself.
  const [broke, setBroke] = useState(null);
  useEffect(() => setBroke(null), [made.rev]);
  useEffect(() => {
    if (!made.preview) return undefined;
    const from = new URL(made.preview).origin;
    const on = (e) => { if (e.origin === from && e.data?.nexus === 'broke') setBroke(String(e.data.text || 'something')); };
    window.addEventListener('message', on);
    return () => window.removeEventListener('message', on);
  }, [made.preview]);
  const fix = () => server.changeIdea(`Something breaks in the page: ${broke}. Find out why and fix it, and change nothing else.`).then(reload, (e) => toast({ kind: 'error', title: 'That did not reach it', body: e.message }));

  // The turn ending is the moment to look again, not the next poll; and the tab says so to someone who wandered off.
  const was = useRef(made.busy);
  useEffect(() => { reload(); }, [live.status?.state]); // eslint-disable-line react-hooks/exhaustive-deps
  const [fresh, setFresh] = useState(false);
  useEffect(() => {
    const before = was.current;
    was.current = made.busy;
    if (!before || made.busy || !made.preview) return undefined;
    setFresh(true);
    const t = setTimeout(() => setFresh(false), 2600);
    return () => clearTimeout(t);
  }, [made.busy, made.preview]);
  // This screen claims the title's own words only; the open-question count in front of them is a different, global
  // signal (src/App.jsx's Shell(), src/ui/tab-signal.js) that this effect never touches or fights with.
  useEffect(() => setTitleSuffix(asks.length ? `It needs you · ${title}` : made.busy ? `Making ${title}` : stage === 'ready' ? `Ready · ${title}` : title), [asks.length, made.busy, stage, title]);

  const toast = (t) => setToasts((l) => [...l, { id: `${Date.now()}-${l.length}`, ...t }]);
  const goBack = async (n) => {
    try { await server.backTo(n); reload(); toast({ kind: 'info', title: `Back to version ${n}`, body: 'The one you left is still in the list.' }); } catch (e) { toast({ kind: 'error', title: 'Couldn’t go back', body: e.message }); }
  };

  return (
    <div className={cx('make', `is-${stage}`, fresh && 'is-fresh')}>
      <aside className="make-side" aria-label="Your idea">
        <header className="make-top">
          <span className="wordmark"><span className="mark" />nexus</span>
          <span className="tb-spacer" style={{ flex: 1 }} />
          {made.session ? <Link className="btn btn-ghost btn-s" to={PATHS.cockpit(made.session)}>Look inside</Link> : null}
        </header>
        <div className="make-scroll">
          <p className="make-now" role="status"><Orb state={asks.length ? 'blocked' : made.busy ? 'thinking' : stage === 'ready' ? 'done' : 'idle'} size="s" />{asks.length ? 'It needs you' : headOf(made)}{doing && !asks.length ? <span>{doing}</span> : null}</p>
          <h1 className="t-display-s">{title}</h1>
          <p className="make-line">{made.spec?.line || made.text}</p>
          {asks.map((p) => <PermissionCard key={p.id} req={p} who="It" onAnswer={(ok, always) => server.answerPermission(p.id, ok, always).catch((e) => toast({ kind: 'error', title: 'That did not reach it', body: e.message }))} />)}
          {!made.busy && broke ? <div className="make-broke" role="alert"><span><b>Something in it broke.</b> {broke}</span><button className="btn btn-s btn-warn" type="button" onClick={fix}>Fix it</button></div> : null}
          {stage === 'ready' ? <Share made={made} onDone={reload} toast={toast} /> : null}
          {made.spec?.does?.length ? (
            <section aria-label="What it does">
              <div className="make-h"><span className="t-caps c-2">What it does</span><span className="cap">{line}</span></div>
              <ul className="make-does">
                {made.spec.does.map((d) => <li key={d.t} className={d.done ? 'is-done' : undefined}><span className="make-tick" role="img" aria-label={d.done ? 'built' : 'not yet'}>{d.done ? <Icon name="check" size={12} /> : null}</span>{d.t}</li>)}
              </ul>
            </section>
          ) : null}
          {!made.busy && said ? <p className={cx('make-said', said.error && 'is-error')}>{said.text}</p> : null}
          <List title="What I assumed" items={made.spec?.assumed} />
          <List title="Not yet" items={made.spec?.later} />
          <Versions list={made.versions} busy={made.busy} onBack={goBack} />
          {stage === 'ready' ? (
            <p className="make-grow">Want it to keep growing on its own? <Link to={PATHS.onboarding('detect')}>Turn it into a project</Link>: a plan, checks, and GitHub if you like.</p>
          ) : null}
        </div>
        <div className="make-dock">
          {stage === 'stuck' && !made.versions.length ? (
            <IdeaBox slim key="again" initial={made.text} label="Your idea" cta="Try again" send={server.changeIdea} onStarted={reload} />
          ) : (
            <IdeaBox slim key="more" label="What should change" placeholder={made.busy ? 'Add something while it works' : 'What should change?'} cta={made.busy ? 'Add' : 'Change it'} busyCta="Sending" send={server.changeIdea} onStarted={reload} />
          )}
        </div>
      </aside>
      <main className="make-stage" aria-label={`${title}, live`}>
        {made.preview ? (
          <div className={cx('make-frame', wide === 'phone' && 'is-phone')}>
            <div className="make-bar">
              <span className="make-dots" aria-hidden="true"><i /><i /><i /></span>
              <span className="make-name">{title}</span>
              <button className="btn btn-ghost btn-s make-size" type="button" aria-pressed={wide === 'phone'} onClick={() => setWide((w) => (w === 'phone' ? 'desk' : 'phone'))}>{wide === 'phone' ? 'Full width' : 'Phone size'}</button>
              <a className="btn btn-s" href={made.preview} target="_blank" rel="noopener noreferrer">Open it<Icon name="arrowRight" size={14} /></a>
            </div>
            <Stage url={made.preview} rev={made.rev} title={title} busy={made.busy} />
          </div>
        ) : made.busy ? <Dreaming text={made.text} title={made.spec?.title} head={headOf(made)} doing={doing} /> : (
          <Err title="Nothing to see yet" body={said?.text || 'It stopped before it made anything. Your words are kept: try again from the box.'} />
        )}
      </main>
      <ToastHost toasts={toasts.map((t) => ({ ...t, onDismiss: () => setToasts((l) => l.filter((x) => x.id !== t.id)) }))} />
    </div>
  );
}

export default function Make() {
  const { app } = useShell();
  const [params] = useSearchParams();
  const [fast, setFast] = useState(true);
  const r = useResource('/api/idea', { poll: fast ? 1200 : 5000 });
  const made = r.data?.made || null;
  useEffect(() => { setFast(!made || made.busy); }, [made?.busy, !!made]); // eslint-disable-line react-hooks/exhaustive-deps
  if (r.status === 'error' && !r.data) return <Ob top={<Top />} mainClass="make-ask"><Err title="Couldn’t read this folder" body={r.error} actions={<button className="btn btn-s" type="button" onClick={r.reload}>Try again</button>} /></Ob>;
  if (!r.data) return <Ob top={<Top />} mainClass="make-ask"><Orb state="thinking" size="xl" main /></Ob>;
  if (made) return <Made made={made} reload={r.reload} />;
  const started = r.data.kind === 'new' ? () => { markOnboarded().then(() => app?.reload?.()); r.reload(); } : undefined;
  return <Ask kind={r.data.kind} why={r.data.why} initial={params.get('idea') || ''} onStarted={started} />;
}
