// Checks what cannot run here: the public function list, syntax of every .gs and screen file (app/*.js.html), screen files
// being included in index.html and calling no server-only name, and menuOpenTeacher returning nothing.
const fs = require('fs');
const os = require('os');
const path = require('path');
const {spawnSync} = require('child_process');

const PUBLIC = ['doGet', 'onOpen', 'menuSetup', 'menuOpenTeacher', 'menuShowGuide', 'createSession', 'setStage', 'joinGroup',
  'getState', 'addQuestion', 'saveGroupWork', 'getPracticeSet', 'savePracticeResult'];

const dir = path.join(__dirname, '..', 'app');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.gs')).sort();
const fails = [];

const found = [];
files.forEach(f => {
  const src = fs.readFileSync(path.join(dir, f), 'utf8');
  for (const m of src.matchAll(/^function\s+([\w$]+)\s*\(/gm)) if (!m[1].endsWith('_')) found.push(m[1]);
});
const extra = found.filter(n => !PUBLIC.includes(n));
const missing = PUBLIC.filter(n => !found.includes(n));
const twice = found.filter((n, i) => found.indexOf(n) !== i);
if (extra.length) fails.push('extra public: ' + extra.join(', '));
if (missing.length) fails.push('missing public: ' + missing.join(', '));
if (twice.length) fails.push('defined twice: ' + twice.join(', '));

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'qw-check-'));
files.forEach(f => {
  const js = path.join(tmp, f.replace(/\.gs$/, '.js'));
  fs.copyFileSync(path.join(dir, f), js);
  const r = spawnSync(process.execPath, ['--check', js], {encoding: 'utf8'});
  if (r.status !== 0) fails.push('syntax ' + f + ':\n' + r.stderr);
});
fs.rmSync(tmp, {recursive: true, force: true});

// A student can call menuOpenTeacher through google.script.run, so it must never hand back a value (the key).
const code = path.join(dir, 'Code.gs');
const body = fs.existsSync(code) ? (fs.readFileSync(code, 'utf8').match(/^function menuOpenTeacher\([\s\S]*?^}/m) || [''])[0] : '';
if (body.split('\n').some(line => /\breturn\s*[^;\s]/.test(line))) fails.push('menuOpenTeacher returns a value');

// Every screen file (app/*.js.html), so a new one is checked without being listed here.
const index = fs.existsSync(path.join(dir, 'index.html')) ? fs.readFileSync(path.join(dir, 'index.html'), 'utf8') : '';
const tmpJs = fs.mkdtempSync(path.join(os.tmpdir(), 'qw-screen-'));
fs.readdirSync(dir).filter(f => f.endsWith('.js.html')).sort().forEach(f => {
  const src = fs.readFileSync(path.join(dir, f), 'utf8');
  // The preview puts api*_ and the other _ helpers in the page, so a screen calling one works there and breaks on Google.
  const calls = src.match(/\b\w+_\(/g);
  if (calls) fails.push(f + ' calls server-only names: ' + [...new Set(calls)].join(' '));
  if (!index.includes("include_('" + f.replace(/\.html$/, '') + "')")) fails.push(f + ' is not included in index.html');
  const js = path.join(tmpJs, f.replace(/\.html$/, ''));
  fs.writeFileSync(js, src.replace(/^\s*<script>|<\/script>\s*$/g, ''));
  const r = spawnSync(process.execPath, ['--check', js], {encoding: 'utf8'});
  if (r.status !== 0) fails.push('syntax ' + f + ':\n' + r.stderr);
});
fs.rmSync(tmpJs, {recursive: true, force: true});

// Calls go one way: screen files use app.js.html, never the reverse (a screen registers into stageParts instead).
// i18n.js.html is data (I18N) and may be read by all.
const appJs = path.join(dir, 'app.js.html');
if (fs.existsSync(appJs)) {
  const code = fs.readFileSync(appJs, 'utf8').replace(/\/\/[^\n]*/g, '');
  fs.readdirSync(dir).filter(f => f.endsWith('.js.html') && f !== 'app.js.html' && f !== 'i18n.js.html').forEach(f => {
    const names = [...fs.readFileSync(path.join(dir, f), 'utf8').matchAll(/^(?:function|var)\s+([\w$]+)/gm)].map(m => m[1]);
    const used = names.filter(n => new RegExp('\\b' + n.replace(/\$/g, '\\$') + '\\b').test(code));
    if (used.length) fails.push('app.js.html uses names from ' + f + ': ' + used.join(' '));
  });
}

fails.forEach(f => console.log('FAIL ' + f));
console.log('public ' + found.length + '/' + PUBLIC.length + ', check-public ' + (fails.length ? 'failed' : 'ok'));
process.exitCode = fails.length ? 1 : 0;
