#!/usr/bin/env node
// Builds a self-contained Session Timeline page for one Claude Code transcript and opens it.
// Usage: node timeline.mjs [session-id | path/to/session.jsonl] [--session id] [--out file.html] [--no-open]
// A positional argument wins; then --session (the plugin passes the current session's id);
// then the most recently written transcript of the current directory's project.
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync, mkdirSync } from 'node:fs';
import { join, dirname, basename, resolve } from 'node:path';
import { homedir, tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const args = process.argv.slice(2);
const flag = (name) => { const i = args.indexOf(name); if (i < 0) return false; args.splice(i, 1); return true; };
const option = (name) => { const i = args.indexOf(name); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const noOpen = flag('--no-open');
const out = option('--out');
const current = option('--session');
const target = args.join(' ').trim();

const projectsDir = join(process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude'), 'projects');
const fail = (msg) => { console.error(`session-timeline: ${msg}`); process.exit(1); };
const jsonlIn = (dir) => {
  try { return readdirSync(dir).filter((f) => f.endsWith('.jsonl')).map((f) => join(dir, f)); } catch { return []; }
};
const newest = (files) => files.map((f) => [f, statSync(f).mtimeMs]).sort((a, b) => b[1] - a[1])[0]?.[0];

function byId(id) {
  let dirs = [];
  try { dirs = readdirSync(projectsDir); } catch { return null; }
  for (const d of dirs) { const f = join(projectsDir, d, `${id}.jsonl`); if (existsSync(f)) return f; }
  return null;
}

function findTranscript() {
  if (target) {
    if (existsSync(target) && statSync(target).isFile()) return resolve(target);
    const id = target.replace(/\.jsonl$/, '');
    if (!/^[\w-]+$/.test(id)) fail(`no such file: ${target}`);
    return byId(id) || fail(`no transcript named ${id}.jsonl under ${projectsDir}`);
  }
  if (current && /^[\w-]+$/.test(current)) {
    const f = byId(current);
    if (f) return f;
    console.log(`Session ${current} has no transcript on disk yet (it is written after the first exchange).`);
    console.log('Showing the newest transcript of this project instead.');
  }
  // Claude Code names a project's folder after its path, with every other character turned into "-".
  const dir = join(projectsDir, process.cwd().replace(/[^a-zA-Z0-9]/g, '-'));
  const f = newest(jsonlIn(dir));
  if (!f) fail(`no transcripts in ${dir}. Pass a session id or a path to a .jsonl file.`);
  return f;
}

const transcript = findTranscript();
const page = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'index.html'), 'utf8');
const name = basename(transcript);
// Escape "<" so nothing in the transcript can close the script element it is embedded in.
const payload = JSON.stringify({ name, text: readFileSync(transcript, 'utf8') }).replace(/</g, '\\u003c');
// Right after <body>, so the data exists before the page's own script runs.
const open = page.indexOf('<body');
const at = open < 0 ? -1 : page.indexOf('>', open) + 1;
if (at <= 0) fail('index.html has no <body>');
// Plain slicing, not String.replace: a transcript can contain "$'" and other replacement patterns.
const html = page.slice(0, at) + `\n<script type="application/json" id="preload">${payload}</script>` + page.slice(at);

const file = out ? resolve(out) : join(tmpdir(), 'session-timeline', name.replace(/\.jsonl$/, '.html'));
mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
writeFileSync(file, html, { mode: 0o600 });
console.log(`Transcript: ${transcript}`);
console.log(`Timeline:   ${file}`);

if (!noOpen) {
  const [cmd, cmdArgs] = process.platform === 'darwin' ? ['open', [file]]
    : process.platform === 'win32' ? ['cmd', ['/c', 'start', '', file]]
    : ['xdg-open', [file]];
  const child = spawn(cmd, cmdArgs, { stdio: 'ignore', detached: true });
  child.on('error', () => console.log('Could not open a browser; open the file above yourself.'));
  child.unref();
}
