// Install page logic without the page: makes the sheet, the bound script and the web app in the teacher's account.
// Runs in the browser (install/index.html) and in Node (tools/test-install.js).

// OAuth client of the Google Cloud project (docs/설치_페이지_준비.md). It is public by design: a browser app has no secret.
var CLIENT_ID = '405905322615-0116g893hgq4kbdc8kdi6es2kd44piht.apps.googleusercontent.com';

var SCOPES = [
  'https://www.googleapis.com/auth/drive.file', // only the sheet this page makes
  'https://www.googleapis.com/auth/script.projects',
  'https://www.googleapis.com/auth/script.deployments'
];

// Pages cannot list a folder, so the files clasp pushes from app/ are named here; tools/test-install.js compares.
var APP_FILES = [
  'Api.gs', 'Code.gs', 'Logic.gs', 'MemStore.gs', 'Seed.gs', 'Store.gs', 'Tests.gs', 'appsscript.json',
  'app.js.html', 'i18n.js.html', 'index.html', 'practice.js.html', 'stages.js.html', 'style.css.html', 'teacher.js.html'
];

// The editor names files without the last extension: style.css.html is the HTML file 'style.css'.
function scriptFiles(files) {
  return files.map(function (f) {
    var m = /^(.+)\.(gs|html|json)$/.exec(f.name);
    if (!m) throw new Error('not a script file: ' + f.name);
    var type = {gs: 'SERVER_JS', html: 'HTML', json: 'JSON'}[m[2]];
    return {name: m[1], type: type, source: f.text};
  });
}

function webAppUrl(deployment) {
  var hit = (deployment.entryPoints || []).filter(function (e) { return e.entryPointType === 'WEB_APP'; })[0];
  return hit && hit.webApp && hit.webApp.url || '';
}

// The account switch at script.google.com/home/usersettings; no API can turn it on.
function needsApiSwitch(message) {
  return /home\/usersettings|has not enabled the Apps Script API/i.test(String(message || ''));
}

// api(method, url, body) returns the JSON answer or throws {status, message}. state keeps what is done, so a second run
// after an error goes on from the failed step and makes no second sheet. step(name) reports progress.
function install(api, state, step) {
  var SCRIPT = 'https://script.googleapis.com/v1/projects';
  var go = Promise.resolve();
  var at = function (name, done, work) {
    go = go.then(function () {
      if (done()) return;
      step(name);
      return work();
    });
  };
  at('sheet', function () { return state.sheetId; }, function () {
    return api('POST', 'https://www.googleapis.com/drive/v3/files?fields=id', {
      name: '질문 공방 / Question Workshop', mimeType: 'application/vnd.google-apps.spreadsheet'
    }).then(function (r) { state.sheetId = r.id; });
  });
  at('script', function () { return state.scriptId; }, function () {
    return api('POST', SCRIPT, {title: '질문 공방 / Question Workshop', parentId: state.sheetId})
      .then(function (r) { state.scriptId = r.scriptId; });
  });
  at('code', function () { return state.codeDone; }, function () {
    return api('PUT', SCRIPT + '/' + state.scriptId + '/content', {files: scriptFiles(state.files)})
      .then(function () { state.codeDone = true; });
  });
  at('version', function () { return state.version; }, function () {
    return api('POST', SCRIPT + '/' + state.scriptId + '/versions', {description: 'install page'})
      .then(function (r) { state.version = r.versionNumber; });
  });
  at('deploy', function () { return state.url; }, function () {
    // The web app settings (execute as me, anyone) come from appsscript.json, as with clasp deploy.
    return api('POST', SCRIPT + '/' + state.scriptId + '/deployments', {
      versionNumber: state.version, manifestFileName: 'appsscript', description: 'Question Workshop'
    }).then(function (r) {
      state.url = webAppUrl(r);
      if (!state.url) throw {status: 0, message: 'The deployment has no web app address.'};
    });
  });
  return go.then(function () { return state; });
}

if (typeof module !== 'undefined') {
  module.exports = {CLIENT_ID: CLIENT_ID, SCOPES: SCOPES, APP_FILES: APP_FILES, scriptFiles: scriptFiles,
    webAppUrl: webAppUrl, needsApiSwitch: needsApiSwitch, install: install};
}
