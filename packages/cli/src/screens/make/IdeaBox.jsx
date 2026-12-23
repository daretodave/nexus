// The box: one idea, one press. The Make screen draws it large; the Fleet draws it `slim` above the tiles. What it
// starts depends on the folder (server/idea.mjs): a new thing opens on the Make screen, a chunk or a change in a repo
// that exists opens its session's cockpit.
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon, cx } from '../../ui/index.js';
import { server } from '../../data/index.js';
import { PATHS } from '../../routes.js';
import { useApplePlatform } from './model.js';
import '../../styles/make.css';

export default function IdeaBox({ slim = false, initial = '', placeholder, cta = 'Make it', busyCta = 'Starting', label = 'Your idea', send = server.makeIdea, onStarted, onError, autoFocus = false, disabled = false, children }) {
  const [text, setText] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const box = useRef(null);
  const nav = useNavigate();
  const mac = useApplePlatform();
  // The box grows with the words, up to a point (the stylesheet's max-height), so an idea is never read through a slot.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [text]);

  const go = async () => {
    const idea = text.trim();
    if (busy || disabled) return;
    if (idea.length < 3) { setErr(slim ? 'Say it in a few words first.' : 'Say what you want to make, in a few words or many.'); box.current?.focus(); return; }
    setBusy(true);
    setErr('');
    try {
      const r = await send(idea);
      setText('');
      if (onStarted) onStarted(r);
      else nav(r?.kind === 'new' ? PATHS.make : r?.id ? PATHS.cockpit(r.id) : PATHS.fleet);
    } catch (e) {
      // The words stay in the box: a start that failed never costs the person their idea.
      setErr(e.message);
      onError?.(e.message);
    } finally { setBusy(false); }
  };

  return (
    <form className={cx('idea-box', slim && 'is-slim', busy && 'is-busy')} onSubmit={(e) => { e.preventDefault(); go(); }}>
      <div className="idea-field">
        <textarea
          ref={box} rows={slim ? 1 : 2} value={text} aria-label={label} placeholder={placeholder} autoFocus={autoFocus} disabled={busy || disabled} maxLength={4000}
          onChange={(e) => { setText(e.target.value); if (err) setErr(''); }}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); go(); } }}
        />
        <button className={cx('btn btn-primary', slim ? 'btn-s' : 'btn-l')} type="submit" disabled={busy || disabled} aria-busy={busy || undefined} title={mac ? 'Return' : 'Enter'}>
          {busy ? <><span className="spin" />{busyCta}</> : <>{cta}<Icon name="arrowRight" size={14} /></>}
        </button>
      </div>
      {err ? <p className="idea-err" role="alert">{err}</p> : null}
      {typeof children === 'function' ? children((t) => { setText(t); setErr(''); box.current?.focus(); }) : children}
    </form>
  );
}
