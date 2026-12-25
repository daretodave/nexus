// Settings' "Notifications" (spec 94, A1 partial): the checkout's GUI pref (POST /api/prefs notifyLevel, 'noDefault'
// by default) for when a waiting question gets a desktop notification. "No safe default" reads the same
// recommended-option data the six-minute countdown already computes (askDefaults, shared/times.mjs): an ask with a
// question that has no options, so askDefaults returns null and no deadline is set. 94.3 is what actually fires a
// notification off this pref and the ask's deadline; this chunk only stores and shows the choice.
// Styles: styles/notify-level.css (the radios reuse permission-mode.css's .perm-list / .perm-opt / .perm-dot).
export const NOTIFY_CHOICES = [
  { value: 'all', label: 'Every question', sub: 'A notification each time a session starts waiting on you.' },
  { value: 'noDefault', label: 'Only with no safe default', sub: 'A notification only when a question has no recommended option to fall back on.' },
  { value: 'off', label: 'None', sub: 'No desktop notifications for a waiting question.' },
];

/** The level Settings shows as chosen: a level it does not list (or none saved) reads as the no-safe-default middle ground. */
export function shownNotifyLevel(level) {
  return NOTIFY_CHOICES.some((c) => c.value === level) ? level : 'noDefault';
}

export function NotifyLevels({ value, onChange, name = 'notify-level' }) {
  const v = shownNotifyLevel(value);
  return (
    <div className="notify-levels">
      <div className="perm-list" role="radiogroup" aria-label="Notify for a waiting question">
        {NOTIFY_CHOICES.map((c) => (
          <label key={c.value} className="check perm-opt">
            <input type="radio" name={name} value={c.value} checked={v === c.value} onChange={() => onChange?.(c.value)} />
            <span className="perm-dot" />
            <span className="check-text">
              <span className="check-title">{c.label}{c.value === 'noDefault' ? <> <span className="badge-def">default</span></> : null}</span>
              <span className="check-sub">{c.sub}</span>
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}
