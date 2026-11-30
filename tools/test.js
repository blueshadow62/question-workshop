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

const result = vm.runInContext('runTests_()', ctx);
result.failed.forEach(name => console.log('FAIL ' + name));
console.log('passed ' + result.passed + ', failed ' + result.failed.length);
const check = require('child_process').spawnSync(process.execPath, [path.join(__dirname, 'check-public.js')], {stdio: 'inherit'});
process.exitCode = result.failed.length || check.status !== 0 ? 1 : 0;
