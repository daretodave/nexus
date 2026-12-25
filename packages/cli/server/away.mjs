// While you were away (spec 95, A1 + A3): the core page's data, built from what is on disk and on GitHub — the
// archive and the change feed, never a model call. GET /api/away (server.mjs) reads plan/ARCHIVE.md and
// plan/DIGEST.md and hands both to buildAway() below, which stays pure (no fs) so it is tested on strings.
//
//   headline   plan/DIGEST.md's `## Headline` prose leads when the digest's own `# Digest — <date>` heading is
//              fresh (FRESH_HOURS); dead or missing, the page still loads and names the last digest's date instead
//              (headline.date), or says there has never been one (headline.ever === false). "Fresh" has no number
//              pinned by skills/digest.md, so this picks 48h: the night shift runs about once a day
//              (.github/workflows/night.yml), and skills/digest.md §3 step 5 already treats plan/AUDIT.md's own
//              "Last pass" as stale past 48h, so one missed night does not itself call the briefing dead.
//   shipped    plan/ARCHIVE.md's own lines since the window the owner picked (`since`, the client's own
//              last-visit mark — this module only takes the timestamp and does not store it), grouped by spec (a
//              chunk id's `.N` suffix stripped) newest spec first, each entry's sentence overlaid with the change
//              feed's own plain-sentence line when a feed event's commit matches (best-effort only: the feed is
//              local, bounded and often does not cover a multi-day window at all — ARCHIVE.md is the durable
//              source, never the feed alone).
//   empty      no entries in the window: says so, and why — the fresh headline's own words when there is one,
//              otherwise a plain "no digest explains why".
//
// What this does not do (Design, "What it will not do"): no model call, no score, no streak.

export const DEFAULT_WINDOW_MS = 24 * 60 * 60 * 1000; // first visit, nothing persisted yet: the last day
export const FRESH_HOURS = 48;

const ARCHIVE_LINE = /^- (\d{4}-\d{2}-\d{2}) · /;
const DIGEST_HEADING = /^#\s*Digest\s*[—-]\s*(\d{4}-\d{2}-\d{2})\s*$/m;
const HEADLINE_HEADING = /^##\s*Headline\s*$/m;
const NEXT_HEADING = /^##\s/m;

/** `plan/ARCHIVE.md` lines -> [{ date, id, specId, sentence, commits }]. Unmatched lines (the `# Archive` title,
 * blanks, phase-era prose) are skipped, never thrown on. */
export function parseArchive(text = '') {
  const out = [];
  for (const line of String(text || '').split(/\r?\n/)) {
    if (!ARCHIVE_LINE.test(line)) continue;
    const parts = line.slice(2).split(' · ');
    if (parts.length < 3) continue;
    const date = parts[0];
    const id = parts[1];
    const commits = parts[parts.length - 1].trim();
    const sentence = parts.slice(2, -1).join(' · ').trim();
    // A chunk id like 95.1 belongs to spec 95; a bare id (94, a "spec complete" line) is its own spec.
    const specId = String(id).split('.')[0];
    out.push({ date, id, specId, sentence, commits });
  }
  return out;
}

/** The UTC calendar day a timestamp falls on, `YYYY-MM-DD` (ARCHIVE.md dates carry day granularity only). */
export const dayOf = (ms) => new Date(ms).toISOString().slice(0, 10);

/** Archive entries on or after `sinceMs`'s calendar day. */
export function entriesSince(entries, sinceMs) {
  const day = dayOf(sinceMs);
  return entries.filter((e) => e.date >= day);
}

/** Entries grouped by spec, most-recently-shipped spec first, newest entry first within each group. */
export function groupBySpec(entries) {
  const order = [];
  const bySpec = new Map();
  for (const e of entries) {
    if (!bySpec.has(e.specId)) { bySpec.set(e.specId, []); order.push(e.specId); }
    bySpec.get(e.specId).push(e);
  }
  const groups = order.map((specId) => {
    const list = bySpec.get(specId).slice().reverse();
    return { spec: specId, entries: list, latest: list[0].date };
  });
  groups.sort((a, b) => (a.latest < b.latest ? 1 : a.latest > b.latest ? -1 : 0));
  return groups.map(({ latest, ...g }) => g);
}

/** `plan/DIGEST.md` -> { date: 'YYYY-MM-DD'|null, headline: string|null }. Missing or unreadable text reads as
 * both null — "there has never been one", not a crash. */
export function parseDigest(text) {
  if (!text) return { date: null, headline: null };
  const hm = DIGEST_HEADING.exec(text);
  const date = hm ? hm[1] : null;
  const sm = HEADLINE_HEADING.exec(text);
  if (!sm) return { date, headline: null };
  const rest = text.slice(sm.index + sm[0].length);
  const next = rest.search(NEXT_HEADING);
  const body = (next === -1 ? rest : rest.slice(0, next)).trim();
  return { date, headline: body ? body.replace(/\s*\n\s*/g, ' ') : null };
}

/** Is a digest dated `dateStr` still fresh (its headline leads), or dead (the page falls back to its date)? */
export function isFresh(dateStr, now = Date.now(), freshHours = FRESH_HOURS) {
  if (!dateStr) return false;
  const t = Date.parse(`${dateStr}T00:00:00Z`);
  if (!Number.isFinite(t)) return false;
  return now - t <= freshHours * 60 * 60 * 1000;
}

const prefixSame = (a, b) => {
  const n = Math.min(a.length, b.length);
  return n >= 6 && a.slice(0, n) === b.slice(0, n);
};

/** The change feed's own plain sentence for an archive entry, when one of its shas matches a feed event's commit
 * (best-effort: the feed rarely covers more than this GUI's own uptime) — null when nothing matches, so the
 * caller keeps the archive's own sentence. */
export function feedLineFor(entry, feedEvents = []) {
  const shas = String(entry?.commits || '').match(/[0-9a-f]{7,40}/g);
  if (!shas || !shas.length) return null;
  for (const ev of Array.isArray(feedEvents) ? feedEvents : []) {
    for (const c of ev.commits || []) {
      const oid = c.oid || c.sha || '';
      if (oid && shas.some((s) => prefixSame(s, oid))) return ev.line || null;
    }
  }
  return null;
}

/** Why an empty window reports nothing: the fresh digest's own account of the quiet day, else a plain admission
 * that no digest explains it (Design, "An empty night says nothing shipped, and why"). */
export function emptyReason(sinceMs, headline) {
  const since = dayOf(sinceMs);
  if (headline?.fresh && headline.text) return `Nothing shipped since ${since} — ${headline.text}`;
  return `Nothing shipped since ${since}. No fresh digest explains why.`;
}

/**
 * The page's whole payload, pure (no fs): `plan/ARCHIVE.md` and `plan/DIGEST.md`'s text in, the shape
 * src/screens/Away.jsx reads out.
 * @param {object} o
 * @param {string} [o.archiveText]
 * @param {string} [o.digestText]
 * @param {string} [o.since]        an ISO timestamp (the owner's own last visit); invalid/missing -> DEFAULT_WINDOW_MS ago
 * @param {number} [o.now]
 * @param {Array} [o.feedEvents]    server/feed.mjs's bus.list() view (phrasing overlay only, see feedLineFor)
 */
export function buildAway({ archiveText = '', digestText = '', since, now = Date.now(), feedEvents = [] } = {}) {
  const parsedSince = Date.parse(since || '');
  const sinceMs = Number.isFinite(parsedSince) ? parsedSince : now - DEFAULT_WINDOW_MS;
  const entries = entriesSince(parseArchive(archiveText), sinceMs).map((e) => ({ ...e, line: feedLineFor(e, feedEvents) || e.sentence }));
  const groups = groupBySpec(entries);
  const digest = parseDigest(digestText);
  const fresh = isFresh(digest.date, now);
  const headline = { text: fresh ? digest.headline : null, fresh, date: digest.date, ever: !!digest.date };
  const empty = groups.length === 0;
  return {
    since: new Date(sinceMs).toISOString(),
    headline,
    shipped: groups,
    empty,
    emptyReason: empty ? emptyReason(sinceMs, headline) : null,
  };
}
