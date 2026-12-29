// The cockpit's and the Plan's Changes view (spec 96.1, 96.4): a read-only look at a diff, with the transcript's
// own syntax colours (ui/code.jsx's DiffView -- no second diff renderer here). Not an editor: no edits, no
// staging, no merge, no approval gate -- read-only, full stop. One rendering path, two sources: a hosted
// session's own worktree (`sessionId`, useSessionDiff, polled every 4s -- the same convention Cockpit.jsx already
// uses for its own ledger read, so an uncommitted edit shows up within one poll, A2) or a closed chunk's fixed
// archive range (`range`, useRangeDiff, no poll -- history never changes). A session is live, so it gets the
// comment affordance (spec 96.3, A3); a closed chunk has no session to send a comment to, so it never does (A4's
// own HOW is explicit: read-only, full stop). Shape mirrors FeedModal's own overlay (ui/change-feed.jsx): a
// portal, role="dialog", a focus trap, Esc and an outside click close it.
//
// A closed chunk's range also offers "Preview undo" (spec 97.4): on click, not on open, it asks the server the
// same migration and conflict guards `/undo` itself runs (server/undo.mjs previewUndo) and shows the verdict
// inline -- never a write, never the revert itself, which stays out of scope for this view entirely.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { DiffView } from '../../ui/code.jsx';
import { Icon } from '../../ui/icons.jsx';
import { server, useRangeDiff, useSessionDiff } from '../../data/index.js';
import { commentLine, commentTug, foldedSummary, groupChanges } from './changes.js';
import '../../styles/changes.css';

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** The one collapsed group for tests, lockfiles and generated files -- closed by default, with a count. */
function FoldedGroup({ files, diffProps }) {
  if (!files.length) return null;
  return (
    <details className="chg-folded">
      <summary>{foldedSummary(files)}</summary>
      {files.map((f) => <DiffView key={f.path} file={f.path} before={f.before} after={f.after} {...diffProps(f.path)} />)}
    </details>
  );
}

export default function ChangesView({ sessionId, range, chunkId, tugs, onClose }) {
  const ref = useRef(null);
  const live = !!sessionId;
  const liveRes = useSessionDiff(live ? sessionId : null);
  const rangeRes = useRangeDiff(live ? null : range);
  const res = live ? liveRes : rangeRes;
  // Comments sent in this view's lifetime (spec 96.3, A3): a line comment is an owner line, the same mechanism
  // the Tug oversight feature already uses; its delivery state (sent/seen/applied) is found again in `tugs`.
  // A closed chunk (no sessionId) never collects any: diffProps below hands DiffView no onComment at all for it.
  const [sent, setSent] = useState([]);
  // The Undo preview (spec 97.4): never fires on open -- only on the button click. `{ status: 'loading'|'ok'|'refused'|'error', ... }`.
  const [undo, setUndo] = useState(null);

  async function previewUndo() {
    setUndo({ status: 'loading' });
    try {
      const r = await server.undoPreview(chunkId);
      setUndo(r.ok ? { status: 'ok', data: r } : { status: 'refused', data: r });
    } catch (e) {
      setUndo({ status: 'error', error: e.message });
    }
  }

  function handleComment(file, line, quoted, text) {
    const composed = commentLine(file, line, quoted, text);
    setSent((s) => [...s, { file, line, composed }]);
    server.steer(sessionId, composed).catch(() => {}); // best-effort: its state (or absence) is what shows
  }

  const commentsFor = (path) => {
    const mine = sent.filter((s) => s.file === path);
    if (!mine.length) return undefined;
    const m = new Map();
    for (const s of mine) {
      const t = commentTug(tugs, s.composed);
      m.set(s.line, { text: s.composed, state: t?.state || 'sent' });
    }
    return m;
  };
  const diffProps = (path) => (live ? {
    onComment: (line, quoted, text) => handleComment(path, line, quoted, text),
    draftKeyPrefix: `chg:${sessionId}:${path}`,
    commentsByLine: commentsFor(path),
  } : {});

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
        : !files.length ? <p className="chg-empty">{live ? "Nothing changed yet in this session's worktree." : 'Nothing changed in this range.'}</p>
          : (
            <>
              {sections.map((s) => (
                <section key={s.folder || '(root)'} className="chg-folder" aria-label={s.label}>
                  <h3 className="chg-folder-h">{s.label}</h3>
                  {s.files.map((f) => <DiffView key={f.path} file={f.path} before={f.before} after={f.after} {...diffProps(f.path)} />)}
                </section>
              ))}
              <FoldedGroup files={folded} diffProps={diffProps} />
            </>
          );
  const sub = live
    ? "Every file changed in this session's worktree, committed or not. Read-only: no edits, no staging, no merge."
    : "Every file this chunk changed, read from its own commits. Read-only: no edits, no staging, no merge.";

  return createPortal(
    <div className="chg-scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={ref} className="chg-modal" role="dialog" aria-modal="true" aria-labelledby="chg-title">
        <div className="chg-head">
          <div>
            <h2 id="chg-title" className="chg-title">Changes</h2>
            <p className="chg-sub">{sub}</p>
            {!live && chunkId ? (
              <div className="chg-undo">
                <button type="button" className="btn btn-s btn-ghost" onClick={previewUndo} disabled={undo?.status === 'loading'} aria-busy={undo?.status === 'loading' || undefined}>
                  <Icon name="undo" size={14} />Preview undo
                </button>
                {undo?.status === 'loading' ? <p className="chg-undo-status">Checking…</p> : null}
                {undo?.status === 'ok' ? (
                  <p className="chg-undo-status">Safe to undo — would revert {undo.data.commits} {undo.data.commits === 1 ? 'commit' : 'commits'} across {undo.data.files.length} {undo.data.files.length === 1 ? 'file' : 'files'}.</p>
                ) : null}
                {undo?.status === 'refused' ? <p className="chg-undo-warn">{undo.data.reason}</p> : null}
                {undo?.status === 'error' ? <p className="chg-undo-warn">Could not check: {undo.error}</p> : null}
              </div>
            ) : null}
          </div>
          <button type="button" className="btn btn-s btn-icon chg-close" onClick={onClose} aria-label="Close Changes"><Icon name="x" size={14} /></button>
        </div>
        <div className="chg-body">{body}</div>
      </div>
    </div>,
    document.body,
  );
}
