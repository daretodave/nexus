// Make (GET /api/idea, POST /api/idea, /api/idea/more, /back, /share): one idea in, a thing you can use out.
//
// What the box does depends on the folder (kindOf):
//   new     nothing here yet: a session writes spec.md, then the thing itself, in this folder. The server saves each
//           finished turn as a version (a commit) and serves the page on an origin of its own (createPreview).
//   plan    nexus is adopted: a session of its own on `/plot asap <idea> and do`, so it is planned, built and gated.
//   change  code, but no nexus: a session in its own worktree builds it on a branch. Nothing reaches main.
//   blocked home, a drive's root, a folder inside another repo: it says which, and starts nothing.
//
// The idea session may write files here (acceptEdits) and asks before it runs a command, unless the person picked
// another mode in Settings. What is kept is `.nexus/idea.json` (gitignored): the words, and each version's commit.
// Share puts the thing online as a page on the person's own GitHub, public, only on a press that says so. What goes up
// is one commit of the files as they are, signed with GitHub's private address: never the history, the idea's words or
// the person's email. Later versions stay here until they press again.
// Everything the screen shows about progress is read from the folder: spec.md's own ticks, the files, the commits.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { gitRun, nameFree, noreplyOf, slugOf } from './repo-start.mjs';
import { run as shRun, json } from './sh.mjs';

export const MAX_IDEA = 4000;
export const MARKER = path.join('.nexus', 'idea.json');
const PAGES = ['index.html', 'public/index.html', 'dist/index.html', 'build/index.html', 'docs/index.html'];
const SKIP = new Set(['node_modules', 'plan']);
/** Files a person may have before there is a project: they do not make the folder an existing one. */
const NOT_A_PROJECT = /^(?:\..*|readme(?:\..*)?|licen[cs]e(?:\..*)?|spec\.md|desktop\.ini|thumbs\.db)$/i;

const clean = (t) => String(t ?? '').replace(/\r\n?/g, '\n').trim();
const oneLine = (t) => clean(t).replace(/\s+/g, ' ');

/** What the box does in this folder. info: repo.mjs repoInfo. -> { kind, why? } */
export function kindOf(repo, info = {}) {
  if (info.place === 'nested') return { kind: 'blocked', why: `This folder is inside the repo at ${info.top}. Open nexus there, or in a folder of its own.` };
  if (info.place === 'refused') return { kind: 'blocked', why: 'Ideas need a folder of their own, and this is your home folder, a system folder or the top of a drive.' };
  if (info.adopted) return { kind: 'plan' };
  if (readMarker(repo)) return { kind: 'new' };
  let names = [];
  try { names = fs.readdirSync(repo); } catch { /* unreadable: treated as empty, and the first write says why */ }
  if (names.every((n) => NOT_A_PROJECT.test(n))) return { kind: 'new' };
  return info.lastCommit ? { kind: 'change' } : { kind: 'blocked', why: 'There are files here that git has not saved yet. Set this repo up first, so nothing of yours can be lost.' };
}

const SMALL = new Set('a an the my our your i we to for of and or that this with in on at is it can want wants where which who make build create page app site website'.split(' '));
/** A new folder under `dir` named after the idea's own words (tide-clock-kitchen), made now; never one that exists. */
export function ideaFolder(dir, text) {
  const words = oneLine(text).toLowerCase().normalize('NFKD').replace(/[^a-z0-9 -]+/g, '').split(/[ -]+/).filter((w) => w && !SMALL.has(w));
  const base = words.slice(0, 3).join('-').slice(0, 40) || 'my-idea';
  for (let n = 1; ; n += 1) {
    const at = path.join(dir, n === 1 ? base : `${base}-${n}`);
    try { fs.mkdirSync(at); return at; } catch (e) { if (e.code !== 'EEXIST') throw e; }
  }
}

export function readMarker(repo) {
  try {
    const m = JSON.parse(fs.readFileSync(path.join(repo, MARKER), 'utf8'));
    return m && typeof m.text === 'string' ? { versions: [], ...m } : null;
  } catch { return null; }
}

function writeMarker(repo, m) {
  const file = path.join(repo, MARKER);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(`${file}.tmp`, `${JSON.stringify(m, null, 2)}\n`);
  fs.renameSync(`${file}.tmp`, file);
}

/** spec.md as the screen draws it: its name, its line, and the lists under its three headings. */
export function readSpec(text) {
  const out = { title: '', line: '', does: [], assumed: [], later: [] };
  let list = null;
  for (const raw of clean(text).split('\n')) {
    const l = raw.trim();
    const h1 = /^#\s+(.+)/.exec(l);
    if (h1 && !out.title) { out.title = h1[1].trim(); continue; }
    const h2 = /^##+\s+(.+)/.exec(l);
    if (h2) { list = /what it does/i.test(h2[1]) ? out.does : /assumed/i.test(h2[1]) ? out.assumed : /not yet|later/i.test(h2[1]) ? out.later : null; continue; }
    if (!out.line && !list && out.title && l) { out.line = l.replace(/^>\s*/, ''); continue; }
    const item = /^[-*]\s+(?:\[([ xX])\]\s+)?(.+)/.exec(l);
    if (item && list) list.push(list === out.does ? { t: item[2].trim(), done: /x/i.test(item[1] || '') } : item[2].trim());
  }
  return out;
}

const RULES = `Work only in this folder. The person is watching a live preview of index.html that reloads as files land.

- Do not ask questions. Decide, and list what you decided under "I assumed" so they can change it.
- Plain HTML, CSS and JavaScript, no build step, no packages, nothing loaded from the internet: it must open from the
  file and work offline. Split files when it helps.
- Use your file tools, not shell commands: a command stops everything until the person approves it.
- Do not run git. nexus saves a version each time you finish.
- Make it feel finished and made for this one idea: real words, a considered look, good on a phone, usable with a
  keyboard, kind when it is empty. What the person enters is still there after a reload.
- Never pass off made-up facts, prices, reviews or people as real. Examples say they are examples.
- If the idea needs what a page cannot do (a server, an account, a device), build the part that can be used now and say
  plainly under "Not yet" what is missing.
- Tick a line under "What it does" ([x]) only once it works in the page.
- End with at most two short sentences to the person: what they can do with it now. No file names, no jargon, no
  account of how you built it.`;

/** The first turn of a new idea. */
export function firstPrompt(text) {
  return `Make this idea real, starting now, for someone who may not write code:

<idea>
${clean(text)}
</idea>

First write spec.md, short and in their words, in exactly this shape:

# <a good name for it>
> <one sentence: what it is and who it is for>

## What it does
- [ ] <three to five things a person can do with it>

## I assumed
- <each choice you made that they did not state>

## Not yet
- <what you left out on purpose>

If spec.md already exists it is theirs: keep their words and fit it to that shape. Then make it: the
stylesheet first, then index.html, so the first thing they see already looks right; then build it up until every line
under "What it does" works.

${RULES}`;
}

/** A later wish about the same thing. */
export function morePrompt(text) {
  return `They have used it, and want this next:

<wish>
${clean(text)}
</wish>

Read spec.md and the files first if you do not have them in mind. Change what they asked for and keep the rest as it is.
Update spec.md to match (a new line under "What it does", ticked once it works).

${RULES}`;
}

/** An idea for a project that has code and no nexus. */
export function changePrompt(text) {
  return `Build this in the project in this folder:

<idea>
${clean(text)}
</idea>

You are in a worktree on a branch of your own. Read how the project works and follow its conventions. Build the smallest
complete version, with tests where the project has them, and run its checks. Commit to this branch in small commits. Do
not push, and do not touch main. End by saying what changed, how to try it, and what you assumed.`;
}

/** Whether a relative path may be shown in the preview: never a dot file or folder, never a package's code. */
export function mayServe(rel) {
  return rel.split(/[\\/]+/).every((p) => p && !p.startsWith('.') && p !== 'node_modules');
}

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif',
  '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain; charset=utf-8',
};

/**
 * Put first in every page the preview serves: what breaks in it is told to the Make screen around it (and to nobody
 * else: with no nexus page around it, it does nothing). Never written to the person's files, never put online.
 */
const REPORT = `<script>(()=>{if(window.parent===window)return;const say=(m)=>window.parent.postMessage({nexus:'broke',text:String(m).slice(0,400)},'*');addEventListener('error',(e)=>say(e.message?e.message+(e.filename?' ('+e.filename.split('/').pop().split('?')[0]+':'+e.lineno+')':''):'could not load '+((e.target&&(e.target.src||e.target.href))||'a file')),true);addEventListener('unhandledrejection',(e)=>say((e.reason&&e.reason.message)||e.reason));})()</script>`;

/** Whether a page's own stylesheets are there yet: a draft is shown once it looks like something. */
export function isDressed(repo, page) {
  let html;
  try { html = fs.readFileSync(path.join(repo, page), 'utf8'); } catch { return false; }
  for (const [tag] of html.matchAll(/<link\b[^>]*>/gi)) {
    if (!/rel\s*=\s*["']?stylesheet/i.test(tag)) continue;
    const href = /href\s*=\s*["']?([^"'\s>]+)/i.exec(tag)?.[1] || '';
    if (/^(?:[a-z]+:|\/\/|#)/i.test(href)) continue;
    if (href && !fs.existsSync(path.join(repo, path.posix.dirname(page), href.split(/[?#]/)[0]))) return false;
  }
  return true;
}

/**
 * The made thing on a port of its own: another origin than nexus, so its scripts reach neither nexus's page nor its
 * token. GET only, loopback only, files of this folder only (no dot files, no links out of it), nothing cached.
 */
export async function createPreview({ root, base = '', framedBy = [] }) {
  const top = fs.realpathSync(path.join(root, base));
  let hosts = new Set();
  const server = http.createServer((req, res) => {
    const end = (code, text) => { res.writeHead(code, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' }); res.end(text); };
    if (!hosts.has(req.headers.host || '')) return end(403, 'bad host');
    if (req.method !== 'GET' && req.method !== 'HEAD') return end(405, 'read only');
    let rel;
    try { rel = decodeURIComponent(String(req.url).split(/[?#]/)[0]).replace(/^\/+/, ''); } catch { return end(400, 'bad path'); }
    if (!rel || rel.endsWith('/')) rel += 'index.html';
    if (rel.includes('\0') || !mayServe(rel)) return end(404, 'not here');
    let file;
    try {
      file = fs.realpathSync(path.join(top, rel));
      if (!file.startsWith(top + path.sep) || !mayServe(path.relative(top, file)) || !fs.statSync(file).isFile()) return end(404, 'not here');
    } catch { return end(404, 'not here'); }
    res.writeHead(200, {
      'content-type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer',
      'content-security-policy': `frame-ancestors ${framedBy.length ? framedBy.join(' ') : "'none'"}`,
    });
    if (req.method === 'HEAD') return res.end();
    if (/\.html?$/i.test(file)) {
      let html = '';
      try { html = fs.readFileSync(file, 'utf8'); } catch { /* going: an empty page, and the next look has it */ }
      const head = /<head\b[^>]*>/i.exec(html);
      const cut = head ? head.index + head[0].length : 0;
      return res.end(cut ? html.slice(0, cut) + REPORT + html.slice(cut) : html);
    }
    fs.createReadStream(file).on('error', () => res.destroy()).pipe(res);
    return undefined;
  });
  await new Promise((ok, no) => { server.once('error', no); server.listen(0, '127.0.0.1', ok); });
  const { port } = server.address();
  hosts = new Set([`127.0.0.1:${port}`, `localhost:${port}`]);
  return { url: `http://127.0.0.1:${port}/`, close: () => new Promise((ok) => { server.closeAllConnections?.(); server.close(() => ok()); }) };
}

/** How many files the project has, and `rev`: a string that moves when any of them changes. */
function look(repo) {
  let n = 0;
  let newest = 0;
  let size = 0;
  const walk = (dir, depth) => {
    let list = [];
    try { list = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of list) {
      if (n >= 500 || e.name.startsWith('.') || SKIP.has(e.name)) continue;
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { if (depth < 6) walk(p, depth + 1); continue; }
      if (!e.isFile() || (!depth && NOT_A_PROJECT.test(e.name))) continue;
      try { const s = fs.statSync(p); n += 1; size += s.size; newest = Math.max(newest, s.mtimeMs); } catch { /* going */ }
    }
  };
  walk(repo, 0);
  return { files: n, rev: n ? `${n}-${size}-${Math.round(newest)}` : '' };
}

/**
 * @param {object} o
 * @param {string} o.repo
 * @param {() => Promise<object>} o.info            repo.mjs repoInfo, read fresh
 * @param {(body: object) => Promise<object>} o.initRepo   repo-start's init for this folder
 * @param {(o: { resume: string|null }) => Promise<object>} o.open   a hosted session in this folder for the idea
 * @param {(b: object) => Promise<object>} o.startSession            a listed session in its own worktree
 * @param {() => Promise<object>} o.probe           repo-start's probe: who is signed in to GitHub
 * @param {() => string[]} o.origins                nexus's own origins: the only pages that may frame the preview
 */
export function createIdea({ repo, info, initRepo, open, startSession, origins = () => [], probe = async () => ({}), run = shRun, git = gitRun, now = () => Date.now(), everyMs = 700, changed = () => {} }) {
  let session = null;
  let preview = null; // { base, url, close }
  let opening = null;
  let watch = null;
  let saving = null;
  let starting = false;
  let wish = '';
  let sharing = false;
  let looked = 0;
  let seen = false; // the preview has been shown once: a later half-written file never takes it away

  const fail = (status, error) => ({ status, error });

  /** A person with no git name still gets versions: those commits, and only those, are signed by nexus. */
  const signer = async () => {
    const [n, e] = [await git(repo, ['config', 'user.name']), await git(repo, ['config', 'user.email'])];
    return n.ok && n.out.trim() && e.ok && e.out.trim() ? [] : ['-c', 'user.name=nexus', '-c', 'user.email=nexus@localhost'];
  };

  /** Save what the last turn left as a version. Nothing changed saves nothing. */
  async function save(words, extra = {}) {
    const m = readMarker(repo);
    if (!m) return null;
    const st = await git(repo, ['status', '--porcelain']);
    if (!st.ok || !st.out.trim()) return null;
    // A turn that stopped before it wrote anything (signed out, out of usage) is not a version.
    if (!m.versions.length && !look(repo).files) return null;
    const add = await git(repo, ['add', '-A'], { timeout: 60000 });
    if (!add.ok) return null;
    const n = m.versions.length + 1;
    const c = await git(repo, [...await signer(), 'commit', '-q', '-m', `version ${n}: ${oneLine(words).slice(0, 60)}`], { timeout: 60000 });
    if (!c.ok) return null;
    const sha = (await git(repo, ['rev-parse', 'HEAD'])).out.trim();
    writeMarker(repo, { ...m, claude: session?.claude || m.claude || null, versions: [...m.versions, { n, sha, at: new Date(now()).toISOString(), words: oneLine(words).slice(0, 200), ...extra }] });
    changed();
    return n;
  }

  /** While the session works, look for the end of its turn; then save the version. */
  function follow() {
    if (watch) return;
    watch = setInterval(() => {
      if (!session || session.busy || saving) return;
      clearInterval(watch);
      watch = null;
      saving = save(wish).catch(() => null).finally(() => { saving = null; });
    }, everyMs);
    watch.unref?.();
  }

  async function tell(prompt, words) {
    if (!session) session = await open({ resume: readMarker(repo)?.claude || null });
    wish = words;
    await session.send(prompt);
    follow();
    changed();
  }

  const wordsOf = (b) => {
    const text = clean(b?.text);
    if (oneLine(text).length < 3) return { error: 'Say what you want to make, in a few words or many.' };
    if (text.length > MAX_IDEA) return { error: `That is ${text.length} characters. Keep it under ${MAX_IDEA}: the rest can come as changes.` };
    return { text };
  };

  async function start(b) {
    const w = wordsOf(b);
    if (w.error) return fail(400, w.error);
    if (starting) return fail(409, 'It is already starting.');
    starting = true;
    try {
      const at = await info();
      const k = kindOf(repo, at);
      if (k.kind === 'blocked') return fail(409, k.why);
      if (k.kind === 'plan') return { ...await startSession({ prompt: `/plot asap ${oneLine(w.text)} and do` }), kind: 'plan' };
      if (k.kind === 'change') return { ...await startSession({ prompt: changePrompt(w.text) }), kind: 'change' };
      if (readMarker(repo)) return fail(409, 'This folder already holds an idea. Change that one, or start this one in a new folder.');
      if (!at.isGit) {
        const r = await initRepo({ identity: 'gh' });
        if (r.status !== 200) return r;
      }
      writeMarker(repo, { text: w.text, at: new Date(now()).toISOString(), versions: [] });
      try { await tell(firstPrompt(w.text), w.text); } catch (e) {
        fs.rmSync(path.join(repo, MARKER), { force: true });
        throw e;
      }
      return { status: 200, kind: 'new', session: session.id };
    } finally { starting = false; }
  }

  /** The idea this folder holds, until the project adopts nexus and its own plan takes over. */
  async function held() {
    const at = await info();
    return at.adopted ? null : readMarker(repo);
  }

  async function more(b) {
    const w = wordsOf(b);
    if (w.error) return fail(400, w.error);
    if (saving) await saving;
    const m = await held();
    if (!m) return fail(409, 'There is nothing here to change yet.');
    // A first turn that never wrote anything (signed out, stopped) starts over from the idea, with this beside it.
    const first = !m.versions.length && !look(repo).files;
    const words = session?.busy ? `${wish}; ${w.text}` : w.text;
    await tell(first ? firstPrompt(w.text === m.text ? m.text : `${m.text}\n\n${w.text}`) : morePrompt(w.text), words);
    return { status: 200, session: session.id };
  }

  /** Go back to a version: its files, saved as a new version, so going back can be undone too. */
  async function back(b) {
    const m = await held();
    const v = m && m.versions.find((x) => x.n === Number(b?.n));
    if (!v) return fail(404, 'No such version.');
    if (session?.busy || saving) return fail(409, 'It is still working. Go back once it has finished.');
    await save('edits made by hand');
    const r = await git(repo, ['read-tree', '-u', '--reset', v.sha]);
    if (!r.ok) return fail(502, `git could not go back: ${oneLine(r.err).slice(0, 200)}`);
    const n = await save(`back to version ${v.n}`, { back: v.n });
    changed();
    return { status: 200, n: n || v.n };
  }

  const PUSH = { timeout: 120000, env: { GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'never' } };
  const pagesOf = (page) => (path.posix.dirname(page) === '.' ? '/' : path.posix.dirname(page) === 'docs' ? '/docs' : null);

  /** Put it online, or bring the page that is online up to the newest version. confirm: the person said yes to public. */
  async function share(b) {
    if (b?.confirm !== true) return fail(400, 'confirm: true is required: this makes a public page.');
    const m = await held();
    if (!m?.versions.length) return fail(409, 'There is nothing finished to put online yet.');
    if (session?.busy || saving) return fail(409, 'It is still working. Put it online once it has finished.');
    if (sharing) return fail(409, 'It is already going online.');
    const page = PAGES.find((p) => fs.existsSync(path.join(repo, p)));
    const from = page && pagesOf(page);
    if (!from) return fail(409, 'Only a plain page can go online from here for now.');
    sharing = true;
    try {
      const { gh } = await probe();
      if (!gh?.installed) return fail(409, 'This needs gh, the GitHub command. Get it from cli.github.com, then try again.');
      if (!gh.signedIn || !gh.login) return fail(409, 'You are not signed in to GitHub here. Run gh auth login in a terminal, then try again.');
      const last = m.versions[m.versions.length - 1];
      let to = m.share || null;
      if (!to) {
        let title = '';
        try { title = readSpec(fs.readFileSync(path.join(repo, 'spec.md'), 'utf8')).title; } catch { /* the folder's name does */ }
        const base = slugOf(title || path.basename(repo)).toLowerCase().slice(0, 60) || 'my-idea';
        let name = '';
        for (let n = 1; n <= 20 && !name; n += 1) {
          const at = n === 1 ? base : `${base}-${n}`;
          const free = await nameFree(repo, run, gh.login, at);
          if (free == null) return fail(502, 'GitHub did not answer. Try again in a moment.');
          if (free) name = at;
        }
        if (!name) return fail(409, `You have many projects called ${base} on GitHub already. Rename this one, then try again.`);
        const made = await run('gh', ['repo', 'create', `${gh.login}/${name}`, '--public'], { cwd: repo, timeout: 60000 });
        if (!made.ok) return fail(502, `GitHub did not make the page's home: ${oneLine(made.stderr).slice(0, 200)}`);
        to = { owner: gh.login, name, sha: null, n: 0, url: null };
        writeMarker(repo, { ...readMarker(repo), share: to });
      }
      // GIT_AUTHOR_* / GIT_COMMITTER_* env (cloud mode sets these ambiently) outrank `-c user.name=`,
      // so the signed identity below must win by env too, not by config alone.
      const email = noreplyOf(gh);
      const sign = { GIT_AUTHOR_NAME: gh.login, GIT_AUTHOR_EMAIL: email, GIT_COMMITTER_NAME: gh.login, GIT_COMMITTER_EMAIL: email };
      const one = await git(repo, ['commit-tree', `${last.sha}^{tree}`, ...(to.sha ? ['-p', to.sha] : []), '-m', `version ${last.n}`], { env: sign });
      const sha = one.out.trim();
      if (!one.ok || !sha) return fail(502, 'git could not pack the files.');
      const up = await git(repo, ['-c', 'credential.helper=', '-c', 'credential.helper=!gh auth git-credential', 'push', '-q', `https://github.com/${to.owner}/${to.name}.git`, `${sha}:refs/heads/main`], PUSH);
      if (!up.ok) return fail(502, `The files did not reach GitHub: ${oneLine(up.err).slice(0, 200)}`);
      if (!to.url) {
        const at = `repos/${to.owner}/${to.name}/pages`;
        const on = await run('gh', ['api', at, '--method', 'POST', '--input', '-'], { cwd: repo, timeout: 30000, input: JSON.stringify({ source: { branch: 'main', path: from } }) });
        const got = on.ok ? json(on.stdout) : json((await run('gh', ['api', at], { cwd: repo, timeout: 30000 })).stdout);
        if (!got?.html_url) return fail(502, `The files are on GitHub, and the page is not on yet: ${oneLine(on.stderr).slice(0, 200)}. Try again.`);
        to = { ...to, url: got.html_url };
      }
      writeMarker(repo, { ...readMarker(repo), share: { ...to, sha, n: last.n, live: false, at: new Date(now()).toISOString() } });
      changed();
      return { status: 200, url: to.url };
    } finally { sharing = false; }
  }

  /** While a page is going online, ask GitHub now and then whether this very commit is up. */
  function lookOnline(s) {
    if (!s?.url || s.live || now() - looked < 6000) return;
    looked = now();
    run('gh', ['api', `repos/${s.owner}/${s.name}/pages/builds/latest`], { cwd: repo, timeout: 15000 }).then((r) => {
      const b = r.ok ? json(r.stdout) : null;
      const m = readMarker(repo);
      if (b?.status === 'built' && b.commit === s.sha && m?.share?.sha === s.sha) { writeMarker(repo, { ...m, share: { ...m.share, live: true } }); changed(); }
    }).catch(() => null);
  }

  async function show(page) {
    const base = path.posix.dirname(page) === '.' ? '' : path.posix.dirname(page);
    if (opening) await opening;
    if (preview?.base === base) return preview.url;
    opening = (async () => {
      const old = preview;
      preview = { base, ...await createPreview({ root: repo, base, framedBy: origins() }) };
      await old?.close();
    })();
    try { await opening; } finally { opening = null; }
    return preview.url;
  }

  async function view() {
    const at = await info();
    const out = { status: 200, ...kindOf(repo, at), name: at.name || path.basename(repo), made: null };
    const m = at.adopted ? null : readMarker(repo);
    if (!m) return out;
    let spec = null;
    try { spec = readSpec(fs.readFileSync(path.join(repo, 'spec.md'), 'utf8')); } catch { /* not written yet */ }
    const busy = !!session?.busy || !!saving;
    const page = PAGES.find((p) => fs.existsSync(path.join(repo, p))) || null;
    seen = !!page && (seen || !busy || isDressed(repo, page));
    lookOnline(m.share);
    out.made = {
      text: m.text, at: m.at, busy, session: session?.id || null, spec, ...look(repo),
      preview: page && seen ? await show(page) : null,
      share: m.share?.url ? { url: m.share.url, live: !!m.share.live, n: m.share.n } : null,
      versions: m.versions.map(({ n, at: t, words, back: b }) => ({ n, at: t, words, ...(b ? { back: b } : {}) })),
    };
    return out;
  }

  return {
    view, start, more, back, share,
    /** For GET /api/state: what opening nexus here should lead to. */
    hint: (at) => ({ kind: kindOf(repo, at).kind, made: !at.adopted && !!readMarker(repo) }),
    async handle(method, pathname, read) {
      if (method === 'GET' && pathname === '/api/idea') return view();
      if (method !== 'POST') return null;
      if (pathname === '/api/idea') return start(await read());
      if (pathname === '/api/idea/more') return more(await read());
      if (pathname === '/api/idea/back') return back(await read());
      if (pathname === '/api/idea/share') return share(await read());
      return null;
    },
    async close() {
      clearInterval(watch);
      watch = null;
      if (saving) await saving;
      if (opening) await opening.catch(() => null);
      await preview?.close();
      preview = null;
    },
  };
}
