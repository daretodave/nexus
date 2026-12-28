// Pure grouping for the cockpit's Changes view (spec 96.1): files split into what shows
// first -- ordinary code, grouped by folder -- and what folds behind a count (tests,
// lockfiles, generated: diff.mjs's own `fold` label). Grouping by acceptance ID ("Files
// group by acceptance ID when the builder has said which file meets which") is a later
// refinement with no data source yet; this chunk's own HOW scopes it down to folder
// grouping only, so it is not built here.

/** The folder a path groups under: everything before its filename, "" for a root-level file. */
export function folderOf(filePath) {
  const i = String(filePath || '').lastIndexOf('/');
  return i < 0 ? '' : filePath.slice(0, i);
}

/**
 * `files` ({ path, status, before, after, fold }) split into folder-grouped sections for
 * ordinary code (fold is null), sorted by folder then path, and a `folded` list (tests,
 * lockfiles, generated) for the one collapsed group, sorted by path.
 */
export function groupChanges(files) {
  const list = Array.isArray(files) ? files : [];
  const shown = list.filter((f) => !f.fold);
  const folded = list.filter((f) => f.fold);
  const byFolder = new Map();
  for (const f of shown) {
    const folder = folderOf(f.path);
    if (!byFolder.has(folder)) byFolder.set(folder, []);
    byFolder.get(folder).push(f);
  }
  const sections = [...byFolder.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([folder, group]) => ({ folder, label: folder || '(root)', files: [...group].sort((a, b) => a.path.localeCompare(b.path)) }));
  return { sections, folded: [...folded].sort((a, b) => a.path.localeCompare(b.path)) };
}

const FOLD_WORDS = { test: 'tests', lockfile: 'lockfiles', generated: 'generated files' };

/** The folded group's summary word: "tests, lockfiles · 3" for whichever kinds are actually present. */
export function foldedSummary(folded) {
  const kinds = [...new Set((folded || []).map((f) => f.fold))].map((k) => FOLD_WORDS[k] || k);
  return `${kinds.join(', ') || 'folded'} · ${folded?.length || 0}`;
}
