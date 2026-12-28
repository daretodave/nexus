// The cockpit's Changes view (spec 96.1): a read-only look at a hosted session's diff,
// committed and uncommitted, with the transcript's own syntax colours (ui/code.jsx's
// DiffView -- no second diff renderer here). Not an editor: no edits, no staging, no
// merge, no approval gate -- read-only, full stop. Polls GET /api/sessions/:id/diff every
// 4s (useSessionDiff), the same convention Cockpit.jsx already uses for its own ledger
// read, so an uncommitted edit shows up within one poll (A2). Shape mirrors FeedModal's
// own overlay (ui/change-feed.jsx): a portal, role="dialog", a focus trap, Esc and an
// outside click close it.
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { DiffView } from '../../ui/code.jsx';
import { Icon } from '../../ui/icons.jsx';
import { useSessionDiff } from '../../data/index.js';
import { foldedSummary, groupChanges } from './changes.js';
import '../../styles/changes.css';

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** The one collapsed group for tests, lockfiles and generated files -- closed by default, with a count. */
function FoldedGroup({ files }) {
  if (!files.length) return null;
  return (
    <details className="chg-folded">
      <summary>{foldedSummary(files)}</summary>
      {files.map((f) => <DiffView key={f.path} file={f.path} before={f.before} after={f.after} />)}
    </details>
  );
}

export default function ChangesView({ sessionId, onClose }) {
  const ref = useRef(null);
  const res = useSessionDiff(sessionId);

  useEffect(() => {
    const box = ref.current;
    box?.querySelector('.chg-close')?.focus();
    const key = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose(); return; }
      if (e.key !== 'Tab' || !box) return;
      const f = [...box.querySelectorAll(FOCUSABLE)];
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || !box.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (document.activeElement === last || !box.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [onClose]);

  const files = res.status === 'ready' ? res.data?.files || [] : [];
  const { sections, folded } = groupChanges(files);
  const body = res.status === 'loading' ? <p className="chg-empty">Reading the diff…</p>
    : res.status === 'missing' ? <p className="chg-empty">Not available yet.</p>
      : res.status === 'error' ? <p className="chg-empty">Could not read the diff: {res.error}</p>
        : !files.length ? <p className="chg-empty">Nothing changed yet in this session's worktree.</p>
          : (
            <>
              {sections.map((s) => (
                <section key={s.folder || '(root)'} className="chg-folder" aria-label={s.label}>
                  <h3 className="chg-folder-h">{s.label}</h3>
                  {s.files.map((f) => <DiffView key={f.path} file={f.path} before={f.before} after={f.after} />)}
                </section>
              ))}
              <FoldedGroup files={folded} />
            </>
          );

  return createPortal(
    <div className="chg-scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={ref} className="chg-modal" role="dialog" aria-modal="true" aria-labelledby="chg-title">
        <div className="chg-head">
          <div>
            <h2 id="chg-title" className="chg-title">Changes</h2>
            <p className="chg-sub">Every file changed in this session's worktree, committed or not. Read-only: no edits, no staging, no merge.</p>
          </div>
          <button type="button" className="btn btn-s btn-icon chg-close" onClick={onClose} aria-label="Close Changes"><Icon name="x" size={14} /></button>
        </div>
        <div className="chg-body">{body}</div>
      </div>
    </div>,
    document.body,
  );
}
