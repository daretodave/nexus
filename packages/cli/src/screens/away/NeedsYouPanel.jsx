// While you were away (spec 95.2, closes A4): at most three things that need you, each its own button into
// Oversight. "Never a different count" than Oversight holds by construction: Away.jsx feeds this component the
// very list headsdown-inbox/inboxModel.js's collect() builds (the same call Inbox.jsx makes), filtered the same
// way App.jsx's badge is (`.filter((x) => !x.settled)`) — this component only lays out whatever list it is given.
// Presentational only (items as a prop, no hooks of its own), so it renders straight from fake items in a test
// (test/away-needs.test.mjs), the same pattern as test/run-now-btn.test.mjs.
import { Link } from 'react-router-dom';
import { Icon } from '../../ui/index.js';
import { PATHS } from '../../routes.js';

const MAX = 3;

/** A question's text, one line and clipped (shared/needs.mjs's `clip`, imitated inline for this one spot). */
const clip = (t, n = 110) => {
  const s = String(t || '').replace(/\s*\n\s*/g, ' ').trim();
  return s.length > n ? `${s.slice(0, n - 1)}…` : s;
};

/** At most three open items that need you, each a link into Oversight; nothing when there are none (Design: this
 * panel is optional chrome, like the top bar's NeedsYou in ui/needs.jsx). */
export function NeedsYouPanel({ items = [] }) {
  if (!items.length) return null;
  const shown = items.slice(0, MAX);
  const rest = items.length - shown.length;
  return (
    <section className="awy-needs" aria-label="Needs you">
      <div className="awy-needs-h"><span className="t-caps c-2">Needs you</span></div>
      <div className="awy-needs-rows">
        {shown.map((it) => (
          <Link key={it.id} className="awy-needs-row" to={PATHS.inbox} title={it.q}>
            <Icon name="question" size={14} style={{ color: 'var(--st-blocked)', flex: 'none' }} />
            <span className="awy-needs-q">{clip(it.q)}</span>
          </Link>
        ))}
      </div>
      {rest > 0 ? <Link className="awy-needs-more" to={PATHS.inbox}>+{rest} more in Oversight</Link> : null}
    </section>
  );
}
