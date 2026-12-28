// Pieces the Cloud loop and Settings screens share: the topbar frame both
// boards draw (wordmark, title, the loop dot), the loop-status line, and the cause banner (91.3, A4) -- moved
// here from CloudLoop.jsx (95.3) so the While-you-were-away screen can reuse it without a static import of the
// whole Cloud loop screen into its own lazy-loaded bundle (src/App.jsx code-splits every route). CloudLoop.jsx
// re-exports CauseBanner from here so its own existing test keeps importing it unchanged.
import { AppFrame, Topbar, Wordmark, TbSep, TbTitle, TbSpacer, LoopStatus, Icon } from '../../ui/index.js';
import { hhmm, dayWord } from './loop.js';
import '../../styles/cloud-cause.css';

/** The topbar's cloud loop dot: "next 03:30" live (or "live" until the next tick is known), "paused" hollow.
 * A missing sign-in secret reads the same as paused — a run cannot start without it either way. */
export function LoopDot({ loop }) {
  if (!loop.wf || loop.paused == null) return null;
  if (loop.secret?.ok === false) return <LoopStatus paused>sign-in needed</LoopStatus>;
  if (loop.paused) return <LoopStatus paused>paused</LoopStatus>;
  return <LoopStatus>{loop.next ? `next ${hhmm(loop.next)}` : 'live'}</LoopStatus>;
}

/** A view frame whose main scrolls (the Settings board's main carries overflow: auto). */
export function Frame({ current, title, sub, label, end, children }) {
  const topbar = (
    <Topbar>
      <Wordmark />
      <TbSep />
      <TbTitle title={title} sub={sub} />
      <TbSpacer />
      {end}
    </Topbar>
  );
  return (
    <AppFrame topbar={topbar} current={current}>
      <main className="view" aria-label={label || title} style={{ overflow: 'auto' }}>{children}</main>
    </AppFrame>
  );
}

/** "a, b and c". */
export function andList(xs) {
  if (xs.length <= 1) return xs.join('');
  return `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`;
}

/** The cause banner (91.3, A4): above the run list, only while a `loop:cause` issue is open -- the loop's own
 * close-on-success (cause.mjs recover()) means an open one is a true enough proxy for "the last run failed". Leads
 * with the cause's own sentence, since when, then the one action; the issue link is a nice-to-have, not required.
 * Shared by CloudLoop.jsx (the loop board) and Away.jsx (95.3's Failed/stalled section), so both screens draw the
 * same wording from spec 91's cause table (templates/scripts/cloud/cause.mjs) and can never drift apart. */
export function CauseBanner({ cause, now }) {
  if (!cause) return null;
  return (
    <div className="cl-cause" role="alert">
      <span className="cl-cause-ic"><Icon name="warn" size={16} /></span>
      <div className="cl-cause-body">
        <div className="t-title-s">{cause.sentence || `Cloud loop blocked: ${cause.name}`}</div>
        <div className="t-body-s c-2">
          <span className="run-when">{hhmm(cause.since)}<span className="d">{dayWord(cause.since, now)}</span></span>
          {cause.action ? <><b> Action: </b>{cause.action}</> : null}
        </div>
        {cause.quote ? <p className="err-detail">&quot;{cause.quote}&quot;</p> : null}
      </div>
      {cause.url ? <a className="btn btn-ghost btn-s" href={cause.url} target="_blank" rel="noreferrer">{cause.number ? `Issue #${cause.number}` : 'Issue'}<Icon name="external" size={14} /></a> : null}
    </div>
  );
}
