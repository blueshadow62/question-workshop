// Checks install/core.js: the file list matches app/, the editor file names, and that a run after an error goes on from the
// failed step (no second sheet).
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const core = require('../install/core.js');

const dir = path.join(__dirname, '..', 'app');
const pushed = fs.readdirSync(dir).filter(f => /\.(gs|html|json)$/.test(f)).sort();
assert.deepStrictEqual(core.APP_FILES.slice().sort(), pushed, 'install/core.js APP_FILES differs from app/');

const files = core.scriptFiles(core.APP_FILES.map(name => ({name, text: fs.readFileSync(path.join(dir, name), 'utf8')})));
const byName = Object.fromEntries(files.map(f => [f.name, f.type]));
assert.strictEqual(files.length, Object.keys(byName).length, 'two app files get the same editor name');
assert.strictEqual(byName.appsscript, 'JSON');
assert.strictEqual(byName.Code, 'SERVER_JS');
assert.strictEqual(byName['style.css'], 'HTML');
assert.strictEqual(byName.index, 'HTML');
assert.throws(() => core.scriptFiles([{name: 'README.md', text: ''}]));

assert.ok(core.needsApiSwitch('User has not enabled the Apps Script API. Enable it by visiting https://script.google.com/home/usersettings then retry.'));
assert.ok(!core.needsApiSwitch('Apps Script API has not been used in project 123 before or it is disabled.'));

const URL = 'https://script.google.com/macros/s/AKfy/exec';
assert.strictEqual(core.webAppUrl({entryPoints: [{entryPointType: 'EXECUTION_API'}, {entryPointType: 'WEB_APP', webApp: {url: URL}}]}), URL);
assert.strictEqual(core.webAppUrl({}), '');

// Fake Google: the first projects.create fails as when the account switch is off.
const calls = [];
let switchOff = true;
const api = (method, url, body) => {
  calls.push(method + ' ' + url.replace(/^https:\/\/[^/]+/, ''));
  if (url.includes('/drive/')) return Promise.resolve({id: 'SHEET'});
  if (url.endsWith('/v1/projects')) {
    if (switchOff) return Promise.reject({status: 403, message: 'User has not enabled the Apps Script API. Enable it by visiting https://script.google.com/home/usersettings then retry.'});
    assert.strictEqual(body.parentId, 'SHEET');
    return Promise.resolve({scriptId: 'S1'});
  }
  if (url.endsWith('/content')) { assert.strictEqual(body.files.length, core.APP_FILES.length); return Promise.resolve({}); }
  if (url.endsWith('/versions')) return Promise.resolve({versionNumber: 1});
  if (url.endsWith('/deployments')) {
    assert.deepStrictEqual([body.versionNumber, body.manifestFileName], [1, 'appsscript']);
    return Promise.resolve({entryPoints: [{entryPointType: 'WEB_APP', webApp: {url: URL}}]});
  }
  return Promise.reject({status: 404, message: 'unexpected ' + url});
};

const state = {files: core.APP_FILES.map(name => ({name, text: ''}))};
const steps = [];
core.install(api, state, s => steps.push(s))
  .then(() => assert.fail('the first run should stop at the script step'), e => assert.ok(core.needsApiSwitch(e.message)))
  .then(() => { switchOff = false; return core.install(api, state, s => steps.push(s)); })
  .then(done => {
    assert.strictEqual(done.url, URL);
    assert.strictEqual(calls.filter(c => c.includes('/drive/')).length, 1, 'the retry made a second sheet');
    assert.deepStrictEqual(steps, ['sheet', 'script', 'script', 'code', 'version', 'deploy']);
    console.log('install: ok');
  })
  .catch(e => { console.log('FAIL install: ' + (e.message || JSON.stringify(e))); process.exitCode = 1; });
