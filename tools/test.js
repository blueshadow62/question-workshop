// Runs the pure layer (app/*.gs except the Google-bound files) in one context and calls runTests_().
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const dir = path.join(__dirname, '..', 'app');
const ctx = vm.createContext({});
fs.readdirSync(dir)
  .filter(f => f.endsWith('.gs') && f !== 'Code.gs' && f !== 'Store.gs')
  .sort()
  .forEach(f => vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, {filename: f}));
// The string table is browser code inside <script>; its body defines I18N for the i18n checks in runTests_().
const i18n = fs.readFileSync(path.join(dir, 'i18n.js.html'), 'utf8').replace(/^\s*<script>|<\/script>\s*$/g, '');
vm.runInContext(i18n, ctx, {filename: 'i18n.js.html'});

const result = vm.runInContext('runTests_()', ctx);
result.failed.forEach(name => console.log('FAIL ' + name));
console.log('passed ' + result.passed + ', failed ' + result.failed.length);
const run = file => require('child_process').spawnSync(process.execPath, [path.join(__dirname, file)], {stdio: 'inherit'}).status;
const check = run('check-public.js');
const google = run('test-google.js');
const installer = run('test-install.js');
process.exitCode = result.failed.length || check !== 0 || google !== 0 || installer !== 0 ? 1 : 0;
