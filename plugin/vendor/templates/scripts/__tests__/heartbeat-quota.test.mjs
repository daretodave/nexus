// heartbeat.yml's cadence alarm under a weekly quota lockout: while a `Loop paused: weekly quota` issue is open the
// loop skips the model on purpose, so no flatline issue is filed; with none open, a stale loop still alarms - unless
// an acknowledged-tradeoff lock (spec 83, the same since/until/max_age shape the realized-cadence step already
// carries) is live and unexpired for THAT workflow: nexus's own copy arms one for march (since 2026-11-21, max_age
// 180d), the template ships inert. The step's own shell runs here (nexus's copy and the template's) against a
// stubbed gh on PATH, from this repo's own root (so a live lock's `node .../cadence.mjs lock ...` call resolves the
// real script). Needs a posix bash; skipped where there is none (or where `bash` is not one that can run this
// checkout's paths).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';
import { runScripts } from '../workflow-lint.mjs';
import { lockActive } from '../cloud/cadence.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const FILES = ['.github/workflows/heartbeat.yml', 'templates/.github/workflows/heartbeat.yml'];
const toBash = (p) => p.replace(/\\/g, '/');

/** The step's own LOCK_SINCE/LOCK_UNTIL/LOCK_MAX_AGE shell literals for march (spec 83), read straight from its script. */
function marchLockOf(script) {
  const get = (name) => new RegExp(`${name}="([^"]*)"`).exec(script)?.[1] ?? '';
  return { since: get('LOCK_SINCE'), until: get('LOCK_UNTIL'), maxAge: get('LOCK_MAX_AGE') };
}

const uname = spawnSync('bash', ['-c', 'uname -s'], { encoding: 'utf8' });
const bashOk = uname.status === 0 && (process.platform !== 'win32' || /MINGW|MSYS|CYGWIN/.test(uname.stdout));

/** The cadence step's script, dedented. */
function cadenceScript(rel) {
  const s = runScripts(fs.readFileSync(path.join(ROOT, rel), 'utf8')).find((t) => t.includes('check_cadence march'));
  assert.ok(s, `${rel}: no cadence step`);
  const lines = s.split('\n');
  const pad = Math.min(...lines.filter((l) => l.trim()).map((l) => /^ */.exec(l)[0].length));
  return lines.map((l) => l.slice(pad)).join('\n');
}

const STUB = `#!/usr/bin/env bash
all="$*"
case "$1 $2" in
  "workflow list") printf 'march\\tactive\\nnight\\tactive\\nheartbeat\\tactive\\n' ;;
  "run list") echo "2026-01-01T00:00:00Z" ;;
  "issue list")
    # PAUSED names the open pause-titled issue, if any: label (labelled), bot (unlabelled, the workflow token's),
    # outsider (unlabelled, anyone's). A title search finds the outsider's unless it filters on the bot author.
    if [[ "$all" == *"--label loop:paused-quota"* ]]; then
      if [ "$PAUSED" = label ]; then echo 1; else echo 0; fi
    elif [[ "$all" == *"Loop paused: weekly quota"* ]]; then
      case "$PAUSED" in
        label|bot) echo 1 ;;
        outsider) if [[ "$all" == *"app/github-actions"* ]]; then echo 0; else echo 1; fi ;;
        *) echo 0 ;;
      esac
    else echo 0; fi ;;
  "issue create") echo "$all" >> "$GH_LOG" ;;
esac
`;

function runCadence(rel, paused, hours = '') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'heartbeat-'));
  fs.writeFileSync(path.join(dir, 'gh'), STUB, { mode: 0o755 });
  const script = path.join(dir, 'step.sh');
  fs.writeFileSync(script, cadenceScript(rel));
  const log = path.join(dir, 'gh.log');
  // cd into this repo's own root: a live lock's `node .../cadence.mjs lock ...` call names a real path relative to
  // it (nexus's own copy: templates/scripts/cloud/cadence.mjs, which exists here; the template ships inert, so it
  // never actually calls scripts/cloud/cadence.mjs, which exists only in a built adopter checkout).
  const r = spawnSync('bash', ['-c', `export PATH="$(cd "${toBash(dir)}" && pwd):$PATH"; cd "${toBash(ROOT)}" && bash "${toBash(script)}"`], {
    encoding: 'utf8',
    env: { ...process.env, PAUSED: String(paused), GH_LOG: toBash(log), CADENCE_HOURS: hours },
  });
  assert.equal(r.status, 0, r.stderr);
  return { out: r.stdout, created: fs.existsSync(log) ? fs.readFileSync(log, 'utf8') : '' };
}

describe('heartbeat under a quota pause', { skip: !bashOk && 'no posix bash here' }, () => {
  for (const rel of FILES) {
    for (const kind of ['label', 'bot']) {
      it(`${rel}: files no flatline while the pause issue is open (${kind})`, () => {
        const r = runCadence(rel, kind);
        assert.equal(r.created, '');
        assert.match(r.out, /march: loop paused on the weekly quota/);
      });
    }

    it(`${rel}: still files the flatline when no pause issue is open (unless march's own lock is live)`, () => {
      const r = runCadence(rel, 'none');
      const locked = lockActive({ ...marchLockOf(cadenceScript(rel)), now: Date.now() });
      if (locked) {
        assert.doesNotMatch(r.created, /march has flatlined/);
        assert.match(r.out, /march: an acknowledged-tradeoff lock is active .* flatline alarm suppressed/);
      } else {
        assert.match(r.created, /Heartbeat: march has flatlined/);
      }
      // night never carries a lock (spec 83, A3): accepting march's throttling never silences a genuine night flatline.
      assert.match(r.created, /Heartbeat: night has flatlined/);
    });

    it(`${rel}: an outsider's unlabelled pause-titled issue does not silence the flatline (unless march's own lock is live)`, () => {
      const r = runCadence(rel, 'outsider');
      const locked = lockActive({ ...marchLockOf(cadenceScript(rel)), now: Date.now() });
      if (locked) assert.doesNotMatch(r.created, /march has flatlined/);
      else assert.match(r.created, /Heartbeat: march has flatlined/);
      assert.match(r.created, /Heartbeat: night has flatlined/);
    });
  }

  it("the template ships its march lock inert; nexus's own copy carries a live one (spec 83)", () => {
    const own = marchLockOf(cadenceScript('.github/workflows/heartbeat.yml'));
    const tpl = marchLockOf(cadenceScript('templates/.github/workflows/heartbeat.yml'));
    assert.deepEqual(tpl, { since: '', until: '', maxAge: '' });
    assert.equal(own.since, '2026-11-21');
    assert.equal(own.maxAge, '180d');
  });
});

// The march threshold follows the Cadence step's heartbeat_hours (spec 55.5): a preset's hours replace the literal,
// and the off preset (none) has no schedule to watch.
describe('heartbeat reads the cadence', { skip: !bashOk && 'no posix bash here' }, () => {
  for (const rel of FILES) {
    it(`${rel}: none (the off preset) skips march's flatline; night is still watched`, () => {
      const r = runCadence(rel, 'none', 'none');
      assert.match(r.out, /march: NEXUS_CADENCE off/);
      assert.doesNotMatch(r.created, /march has flatlined/);
      assert.match(r.created, /night has flatlined/);
    });

    it(`${rel}: the cadence's hours replace the literal`, () => {
      const r = runCadence(rel, 'none', '999999999');
      assert.match(r.out, /alarm at 999999999h/);
      assert.doesNotMatch(r.created, /march has flatlined/);
    });

    it(`${rel}: no cadence output leaves the literal`, () => {
      // Each copy carries its own literal (the kit's steady 14, a repo on eager 10).
      const literal = cadenceScript(rel).match(/march_hours=(\d+)/)[1];
      assert.match(runCadence(rel, 'none').out, new RegExp(`march: last successful tick \\d+h ago \\(alarm at ${literal}h\\)`));
    });
  }
});
