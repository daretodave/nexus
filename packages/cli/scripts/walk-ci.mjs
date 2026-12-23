// walk-ci (92.5, A4): the short walk cli-ci runs on every pull request touching packages/cli — one scenario, every
// route, both viewports — so a PR that introduces a finding the walk already knows how to see (console/page
// errors, failed requests, horizontal overflow, unnamed controls, missing alt, clipped content (A1), vanished
// landmarks (A2), ellipsis with no escape (A3)) fails red instead of merging quiet. The full walk (every scenario)
// stays the loop's own tool; this is the narrow slice fast enough to run on every PR.
//
//   npm run walk:ci
//
// Needs a build (see walk.mjs's own header) and a real Chrome. Mirrors walk.mjs's main(): a stop before anything
// starts (not built, the demo failed, no Chrome) propagates walk()'s own exit code (1 or 2) unchanged, never
// swallowed. Exits 1 with the offending screens named on stderr when the short walk finds anything; prints one
// clean line and exits 0 otherwise.
import { walk, parseArgs, totalFindings, findingCount } from './walk.mjs';

// 'stack' (Vault setup), not DEFAULT_SCENARIOS[0] ('fleet-to-tug'): that one's beat script closes a chunk a few
// script-seconds in, and walk()'s viewport-then-route loop order means desktop's /board capture and mobile's
// /board capture of the SAME route land many wall-clock seconds apart, so the closing chunk's board section can
// be present at one and gone at the other — a false A2 finding from the demo's own clock, not a page defect.
const SCENARIO = 'stack';

/** One screen's findings as short lines, in the same order findingCount() counts them. */
function linesOf(s) {
  const lines = [...s.console, ...s.pageErrors, ...s.failed];
  if (s.overflowPx > 0) lines.push(`${s.overflowPx}px horizontal overflow`);
  for (const x of s.unnamed) lines.push(`unnamed ${x}`);
  for (const x of s.noAlt) lines.push(`no alt ${x}`);
  for (const x of s.clipped || []) lines.push(`clipped ${x}`);
  for (const x of s.vanished || []) lines.push(`vanished ${x}`);
  for (const x of s.ellipsis || []) lines.push(`ellipsis ${x}`);
  return lines;
}

async function main() {
  const { scenarioNames } = await import('../server/demo/scenarios.mjs');
  const a = parseArgs(['--scenarios', SCENARIO, '--routes', 'all'], { names: scenarioNames() });
  let r;
  try {
    r = await walk(a);
  } catch (e) {
    console.error(`  walk stopped: ${e.message}`);
    process.exit(e.exit || 1);
  }
  const total = totalFindings(r);
  if (total === 0) {
    console.log(`  clean: ${r.screens.length} screens (${a.scenarios[0]}, every route, ${a.viewports.join('+')}) in ${(r.ms / 1000).toFixed(1)}s, 0 findings`);
    return;
  }
  console.error(`  the short walk found ${total} finding${total === 1 ? '' : 's'}:`);
  for (const s of r.screens) {
    const n = findingCount(s);
    if (!n) continue;
    const lines = linesOf(s);
    console.error(`  ${s.scenario} ${s.viewport} ${s.route}: ${n} finding${n === 1 ? '' : 's'} — ${lines.slice(0, 3).join('; ')}${lines.length > 3 ? '; …' : ''}`);
  }
  process.exit(1);
}

await main();
