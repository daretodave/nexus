// While you were away (spec 95.3, closes A2): the Failed/stalled section. When every run in the window failed,
// this leads the whole page, above the headline, carrying the cause from GET /api/cloud's own loop:cause issue
// (CauseBanner, moved to cloud-settings/parts.jsx so both screens draw spec 91's cause table the same way,
// templates/scripts/cloud/cause.mjs). When only some runs in the window failed or stalled, the section still
// shows (so a reader can see which ticks did), just not first -- Away.jsx places it after the headline and the
// needs-you panel, before what shipped. Presentational only (runs/cause as props, no hooks of its own), same
// pattern as NeedsYouPanel.jsx, so it renders straight from fake rows in a test.
import { Icon } from '../../ui/index.js';
import { CauseBanner } from '../cloud-settings/parts.jsx';

/** One failed or stalled run, standing alone: when it ran, its title/detail, a link to its logs. */
function FailedRow({ run }) {
  return (
    <li className="awy-failed-row">
      <span className="run-when">{run.when}<span className="d">{run.day}</span></span>
      <div className="awy-failed-body">
        <div className="awy-failed-t">{run.t}</div>
        {run.d ? <div className="awy-failed-d">{run.d}</div> : null}
      </div>
      {run.url ? <a className="btn btn-ghost btn-s" href={run.url} target="_blank" rel="noreferrer">Logs<Icon name="external" size={14} /></a> : null}
    </li>
  );
}

/**
 * @param {object} o
 * @param {Array}   o.runs   failed/stalled runs in the window (away/model.js isFailedOrStalled), newest first
 * @param {object}  [o.cause] loop.cause (server/gh.mjs causeFrom), or null
 * @param {number}  [o.now]
 * @param {boolean} [o.lead]  A2: every run in the window failed -- this section leads the page with the cause
 */
export function FailedPanel({ runs = [], cause = null, now = Date.now(), lead = false }) {
  if (!runs.length) return null;
  return (
    <section className="awy-failed" aria-label="Failed or stalled">
      <div className="awy-failed-h"><span className="t-caps c-2">Failed or stalled</span></div>
      {lead ? <CauseBanner cause={cause} now={now} /> : null}
      <ul className="awy-failed-rows">
        {runs.map((r) => <FailedRow key={r.id} run={r} />)}
      </ul>
    </section>
  );
}
