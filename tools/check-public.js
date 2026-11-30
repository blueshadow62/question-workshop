// Checks the Google layer that cannot run here: the public function list, syntax of every .gs, and menuOpenTeacher returning nothing.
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

// The preview puts api*_ and the other _ helpers in the page, so a screen calling one works there and breaks on Google.
['app.js.html', 'i18n.js.html'].forEach(f => {
  const file = path.join(dir, f);
  const calls = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').match(/\b\w+_\(/g) : null;
  if (calls) fails.push(f + ' calls server-only names: ' + [...new Set(calls)].join(' '));
});

fails.forEach(f => console.log('FAIL ' + f));
console.log('public ' + found.length + '/' + PUBLIC.length + ', check-public ' + (fails.length ? 'failed' : 'ok'));
process.exitCode = fails.length ? 1 : 0;
