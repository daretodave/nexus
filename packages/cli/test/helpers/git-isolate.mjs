// Preloaded by the test script (`--import`) before any test file runs. A CI/dev image's real `~/.gitconfig` can
// set `safe.bareRepository = explicit`, which refuses any git command whose cwd IS a bare repo (fixtures here use
// a temp bare dir as a fixture origin directly) unless `--git-dir` is explicit. An empty, isolated global config
// — no system file either — drops that setting along with any other local identity, the same fix
// repo-start.test.mjs already applies for itself.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const GLOBAL = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'nexus-git-global-')), 'gitconfig');
fs.writeFileSync(GLOBAL, '');
process.env.GIT_CONFIG_GLOBAL = GLOBAL;
process.env.GIT_CONFIG_NOSYSTEM = '1';
