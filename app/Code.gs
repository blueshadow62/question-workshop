// Entry points. Every function here without a trailing _ can be called by anyone through google.script.run.

function doGet(e) {
  var p = (e && e.parameter) || {};
  var cut = function (v) { return String(v === undefined || v === null ? '' : v).slice(0, 64); };
  var boot = {view: cut(p.view), key: cut(p.key), lang: cut(p.lang)};
  if (boot.lang !== 'ko' && boot.lang !== 'en') boot.lang = '';
  if (!(boot.view === 'teacher' && teacherOk_(sheetStore_(), boot.key))) {
    if (boot.view === 'teacher') boot.view = '';
    boot.key = '';
  }
  var page = HtmlService.createTemplateFromFile('index');
  page.boot = boot;
  // No setXFrameOptionsMode call: the default mode keeps other sites from embedding the page.
  return page.evaluate()
    .setTitle('질문 공방 · Question Workshop')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function include_(name) {
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}

// The menu name carries both languages (design 5.5: both languages weigh the same); the guides use this exact name.
var MENU_ = '질문 공방 / Question Workshop';

function onOpen() {
  SpreadsheetApp.getUi().createMenu(MENU_)
    .addItem('처음 설정 / Setup', 'menuSetup')
    .addItem('교사 화면 열기 / Open teacher view', 'menuOpenTeacher')
    .addItem('설치 안내 / Setup guide', 'menuShowGuide')
    .addToUi();
}

// Safe to run again and safe if a student calls it: it only adds what is missing.
function menuSetup() {
  // First: only the sheet menu has a UI. The web app does get the sheet from getActive() (seen on Google, 2026-12-02),
  // so without this a student could run Setup through google.script.run.
  SpreadsheetApp.getUi();
  var book = SpreadsheetApp.getActive();
  // Outside the sheet (a student through the web app) there may be no sheet: then nothing is changed.
  if (!book) throw new Error('Setup runs from the sheet menu.');
  // The web app's writers add header columns too (Store.gs append), so Setup holds the same lock: no column is added twice.
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    try {
      book.toast('다른 작업이 끝나지 않았습니다. 잠시 뒤 다시 누르십시오. / Another task is still running. Try again in a moment.', MENU_);
    } catch (err) {}
    return;
  }
  try {
    setUp_(book);
  } finally {
    lock.releaseLock();
  }
}

function setUp_(book) {
  var props = PropertiesService.getScriptProperties();
  var here = ScriptApp.getScriptId();
  // A key that Setup did not make in this script project was copied from another copy: its owner could open this one.
  var inherited = props.getProperty('SHEET_OWNER') !== here;
  // Written every time, so Setup in a copy points the web app at that copy (Store.gs findBook). Never sent to a screen.
  props.setProperty('SHEET_ID', book.getId());
  Object.keys(TABS_).forEach(function (name) {
    var sheet = book.getSheetByName(name) || book.insertSheet(name);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(TABS_[name]);
    } else {
      // A tab from an older version gets the newer columns at the end. The store finds columns by header name, so a column
      // the teacher added stays where it is.
      addMissingColumns_(sheet, name, sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0]);
    }
    var seed = SEED_[name.replace('Practice_', '')];
    if (name.indexOf('Practice_') === 0 && sheet.getLastRow() === 1) {
      sheet.getRange(2, 1, seed.length, seed[0].length).setValues(seed.map(function (row) { return row.map(safeCell_); }));
    }
  });
  // The seed rows bypass the store, so their cache entries are cleared here, after the writes are flushed.
  SpreadsheetApp.flush();
  try { CacheService.getScriptCache().removeAll(['rows:Practice_ko', 'rows:Practice_en']); } catch (err) {}
  // The key changes only when it is missing or inherited, so Setup run again keeps this copy's teacher link.
  if (inherited || !props.getProperty('TEACHER_KEY')) {
    props.setProperty('TEACHER_KEY', (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '').slice(0, 32));
  }
  // A copied address would send this copy's teacher to the web app of the copy it came from.
  if (inherited) props.deleteProperty('WEB_URL');
  props.setProperty('SHEET_OWNER', here);
  // The web app may hold an older sheet ID in its cache (Store.gs findBook).
  try { CacheService.getScriptCache().removeAll([bookCacheKey_(here)]); } catch (err) {}
  try {
    book.toast('설정을 마쳤습니다. / Setup is done.', MENU_);
  } catch (err) {}
}

// The address the deploy dialog shows (a school domain adds "/a/macros/<domain>" or "/a/<domain>/macros").
var WEB_URL_ = /^https:\/\/script\.google\.com\/(macros|a\/macros\/[\w.-]+|a\/[\w.-]+\/macros)\/s\/[\w-]+\/exec$/;

// Returns nothing: a student may call it, and the link holds the teacher key.
function menuOpenTeacher() {
  // First, so that a call from the web app fails before the key is read.
  var ui = SpreadsheetApp.getUi();
  var store = sheetStore_();
  var key = store.prop('TEACHER_KEY');
  var say = function (html) {
    ui.showModalDialog(HtmlService.createHtmlOutput(html).setWidth(440).setHeight(180), '교사 화면 / Teacher view');
  };
  if (!key) {
    say('<p>메뉴에서 "처음 설정"을 먼저 실행하십시오.<br>Run Setup from the menu first.</p>');
    return;
  }
  // The teacher gives the address: ScriptApp.getService().getUrl() gave an address of no deployment (404), 2026-12-01.
  var saved = store.prop('WEB_URL');
  var answer = ui.prompt('교사 화면 / Teacher view',
    '배포할 때 받은 웹 앱 주소(/exec로 끝남)를 붙여 넣으십시오.\nPaste the web app address from the deploy window (it ends with /exec).' +
    (saved ? '\n\n비워 두면 저장된 주소를 씁니다. / Leave empty to use the saved address:\n' + saved : ''),
    ui.ButtonSet.OK_CANCEL);
  if (answer.getSelectedButton() !== ui.Button.OK) return;
  var typed = String(answer.getResponseText() || '').trim().split(/[?#]/)[0];
  var url = typed || saved;
  if (!url || !WEB_URL_.test(url)) {
    say('<p>웹 앱 주소가 아닙니다. https://script.google.com/ 으로 시작하고 /exec로 끝나는 주소를 붙여 넣으십시오.<br>' +
      'This is not a web app address. Paste the address that starts with https://script.google.com/ and ends with /exec.</p>');
    return;
  }
  if (typed) PropertiesService.getScriptProperties().setProperty('WEB_URL', url);
  say('<p><a href="' + url + '?view=teacher&amp;key=' + key + '" target="_blank" rel="noopener">교사 화면 열기 / Open teacher view</a></p>' +
    '<p>이 링크에는 교사 열쇠가 들어 있습니다. 학생에게 보내지 마십시오.<br>This link contains the teacher key. Do not give it to students.</p>');
}

// No guide address exists yet, and app/ holds no outside links, so the dialog names the guide files and the short steps.
// Returns nothing and swallows the error getUi() raises outside the sheet (a student can call this through google.script.run).
function menuShowGuide() {
  var html = '<ol>' +
    '<li>' + MENU_ + ' > 처음 설정 / Setup: 권한을 승인합니다. Approve the permissions.</li>' +
    '<li>확장 프로그램 > Apps Script > 배포 > 새 배포 > 웹 앱: 나로 실행, 모든 사용자.<br>Extensions > Apps Script > Deploy > New deployment > Web app: execute as me, anyone.</li>' +
    '<li>웹 앱 주소를 학생에게 알립니다. Give the web app address to students.</li>' +
    '<li>' + MENU_ + ' > 교사 화면 열기 / Open teacher view</li>' +
    '</ol><p>자세한 안내 / Full guide: docs/설치_안내_ko.md, docs/install_guide_en.md</p>';
  try {
    SpreadsheetApp.getUi().showModalDialog(HtmlService.createHtmlOutput(html).setWidth(460).setHeight(260), '설치 안내 / Setup guide');
  } catch (err) {}
}

// Logs an unexpected error and gives the client only an error name.
function guard_(fn) {
  try {
    return fn();
  } catch (err) {
    console.error(err && err.stack ? err.stack : err);
    return {error: 'err.server'};
  }
}

// Some calls stall for minutes inside a Google service (seen 2026-12-02: 201 to 356 seconds). A call slower than this logs
// one line, so the execution log shows where its time went.
var SLOW_MS_ = 10000;

// Date.now() differences only, no extra Google call. Never a join code, group name, text, key or sheet ID in the line.
// lockMs: only for a call that asks for the lock.
function logSlow_(name, startMs, store, lockMs, flushMs) {
  var ms = Date.now() - startMs;
  if (ms <= SLOW_MS_) return;
  var line = {call: name, ms: ms};
  if (lockMs !== undefined) line.lockMs = lockMs;
  line.flushMs = flushMs || 0;
  console.warn('slow call ' + JSON.stringify(Object.assign(line, store ? store.spent : {})));
}

// A read: the store reads the cache first.
function read_(name, fn) {
  var start = Date.now(), store = null;
  var r = guard_(function () {
    store = sheetStore_();
    return fn(store);
  });
  logSlow_(name, start, store);
  return r;
}

// Commits pending sheet writes, then drops the cache entries they made stale. Returns the ms the flush took.
function commit_(store) {
  var start = Date.now();
  SpreadsheetApp.flush();
  var ms = Date.now() - start;
  store.clearCache();
  return ms;
}

// Writes hold the script lock for the whole api call, since they read, then write: joinGroup, for one, must not let two
// devices add the same group. addQuestion does not (see there).
function locked_(name, fn) {
  var start = Date.now(), store = null, lockMs, flushMs;
  var r = guard_(function () {
    var lock = LockService.getScriptLock();
    // 12 groups can send at once and one write holds the lock for a second or more; the screens wait 30 seconds.
    var ok = lock.tryLock(20000);
    lockMs = Date.now() - start;
    if (!ok) return {error: 'err.busy'};
    store = sheetStore_(true);
    try {
      return fn(store);
    } finally {
      // Committed while the lock still keeps the next writer out (Lock reference).
      flushMs = commit_(store);
      lock.releaseLock();
    }
  });
  logSlow_(name, start, store, lockMs, flushMs);
  return r;
}

function createSession(key, params) {
  return locked_('createSession', function (store) { return apiCreateSession_(store, key, params, Date.now(), Math.random); });
}

function setStage(key, stage, extra) {
  return locked_('setStage', function (store) { return apiSetStage_(store, key, stage, extra, Date.now()); });
}

function joinGroup(code, name) {
  return locked_('joinGroup', function (store) { return apiJoinGroup_(store, code, name, Date.now()); });
}

function getState(code, name, key) {
  return read_('getState', function (store) { return apiGetState_(store, code, name, key, Date.now()); });
}

// The most frequent write runs without the script lock: a call stuck in a Google service while holding it made every
// group's writes fail with err.busy for up to 6 minutes. It only adds a row at the end, and the numbers are given when the
// rows are read (Logic.gs questionNos_), so two sends at once cannot spoil each other.
function addQuestion(code, name, text, fromNo) {
  var add = function (store) { return apiAddQuestion_(store, code, name, text, fromNo, Date.now()); };
  var start = Date.now(), store = null, flushMs, locked = false;
  var r = guard_(function () {
    store = sheetStore_(true);
    // append would add the missing columns, and two writers adding at once would add them twice: that call takes the lock.
    if (!store.hasColumns('Questions')) {
      locked = true;
      return locked_('addQuestion', add);
    }
    try {
      return add(store);
    } finally {
      flushMs = commit_(store);
    }
  });
  if (!locked) logSlow_('addQuestion', start, store, undefined, flushMs);
  return r;
}

function saveGroupWork(code, name, patch) {
  return locked_('saveGroupWork', function (store) { return apiSaveGroupWork_(store, code, name, patch); });
}

function getPracticeSet(lang, game) {
  return read_('getPracticeSet', function (store) { return apiGetPracticeSet_(store, lang, game, Math.random); });
}

function savePracticeResult(result) {
  return locked_('savePracticeResult', function (store) { return apiSavePracticeResult_(store, result, Date.now()); });
}
