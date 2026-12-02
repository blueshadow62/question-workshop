// Runs every app/*.gs (Code.gs and Store.gs too) over small fake Google services and checks the Google layer:
// the copy ownership rules for SHEET_ID and TEACHER_KEY, the second way to the sheet, property reads per call, the lock.
// The fakes copy only what the platform is believed to do (a leading ' dropped on read); deployment checks the rest.
// Also: every text written to the sheet carries the protecting ', writers never trust the read cache, and error answers
// carry only an error name.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const dir = path.join(__dirname, '..', 'app');
let passed = 0;
const failed = [];
function check(name, cond, detail) {
  if (cond) passed++;
  else failed.push(name + (detail === undefined ? '' : '  ' + JSON.stringify(detail)));
}

// written: every row as the code handed it to the sheet, before the sheet drops the leading '.
function fakeBook(id) {
  const sheets = {};
  const written = [];
  const unquote = v => (typeof v === 'string' && v[0] === "'" ? v.slice(1) : v);
  // A range is a rectangle: a cell past the end of a shorter row reads as ''. A sheet has a column count (26 when
  // inserted): a range past it throws, as on the platform; appendRow widens the sheet (assumed platform behavior).
  // calls counts the calls that write.
  const sheet = (maxCols = 26) => {
    const rows = [];
    let max = maxCols;
    const width = () => rows.reduce((n, r) => Math.max(n, r.length), 0);
    const cells = (r, c, nr, nc) => rows.slice(r - 1, r - 1 + nr).map(row => Array.from({length: nc}, (_, j) => (row[c - 1 + j] === undefined ? '' : row[c - 1 + j])));
    const s = {
      rows,
      calls: 0,
      reads: 0,
      getLastRow: () => rows.length,
      getLastColumn: () => width(),
      getMaxColumns: () => max,
      insertColumnsAfter: (after, n) => {
        s.calls++;
        rows.forEach(r => { if (r.length > after) r.splice(after, 0, ...Array(n).fill('')); });
        max += n;
      },
      appendRow: r => { s.calls++; max = Math.max(max, r.length); written.push(r.slice()); rows.push(r.map(unquote)); },
      getDataRange: () => ({getValues: () => (s.reads++, rows.length ? cells(1, 1, rows.length, width()) : [['']])}),
      getRange: (r, c = 1, nr = 1, nc = 1) => {
        if (c - 1 + nc > max) throw new Error('The coordinates of the range are outside the dimensions of the sheet.');
        return {
          getValues: () => cells(r, c, nr, nc),
          setValues: vals => vals.forEach((v, i) => {
            s.calls++;
            written.push(v.slice());
            const row = rows[r - 1 + i] || (rows[r - 1 + i] = []);
            v.forEach((x, j) => { row[c - 1 + j] = unquote(x); });
          })
        };
      }
    };
    return s;
  };
  // narrowSheet: a tab with fewer columns than a new one (a teacher deleted the empty ones); tests only.
  return {getId: () => id, getSheetByName: n => sheets[n] || null, insertSheet: n => (sheets[n] = sheet()),
    narrowSheet: (n, cols) => (sheets[n] = sheet(cols)), toast() {}, written};
}

// One copy of the sheet: its own script ID, properties, cache and services. cache: false makes a cache that keeps nothing.
// Row entries are not kept (as if each poll came after the 5-second expiry), so every call reaches the sheet, unless
// keepRows is set; w.plant(key, value) puts an entry in the cache as a reader would have.
function world(opts) {
  const w = Object.assign({scriptId: 'S1', props: {}, active: null, books: {}, cache: true, keepRows: false, lockOk: true}, opts);
  w.count = {props: 0, scriptId: 0, cacheGet: 0, cachePut: 0, getLock: 0, lock: 0, unlock: 0, flush: 0};
  w.logs = [];
  w.warns = [];
  // A fake clock: w.slowLock and w.slowFlush move it on by that many ms when a lock is asked for or the sheet is flushed.
  // opts.clock stops real time, so only those moves count.
  w.skew = 0;
  class FakeDate extends Date { static now() { return (w.clock === undefined ? Date.now() : w.clock) + w.skew; } }
  const store = new Map();
  const propsApi = {
    getProperty: k => { w.count.props++; return w.props[k] === undefined ? null : w.props[k]; },
    getProperties: () => { w.count.props++; return Object.assign({}, w.props); },
    setProperty: (k, v) => { w.props[k] = String(v); },
    deleteProperty: k => { delete w.props[k]; }
  };
  w.ctx = vm.createContext({
    console: {error: m => w.logs.push(String(m).split('\n')[0]), warn: m => w.warns.push(String(m)), log() {}},
    Date: FakeDate,
    ScriptApp: {getScriptId: () => { w.count.scriptId++; return w.scriptId; }, getService: () => ({getUrl: () => 'https://example.test/exec'})},
    SpreadsheetApp: {
      getActive: () => w.active,
      // The message names the ID, as a platform error may, so a leak of the message shows in an answer.
      openById: id => { if (!w.books[id] || w.noOpenById) throw new Error('cannot open ' + id); return w.books[id]; },
      flush() { w.count.flush++; w.skew += w.slowFlush || 0; },
      // w.paste is what the teacher puts in the address prompt; w.cancel presses Cancel.
      getUi: () => { if (w.noUi) throw new Error('Cannot call SpreadsheetApp.getUi() from this context.'); return ({showModalDialog: h => { w.dialog = h.html; }, ButtonSet: {OK_CANCEL: 'OK_CANCEL'}, Button: {OK: 'OK'},
        prompt: () => ({getSelectedButton: () => (w.cancel ? 'CANCEL' : 'OK'), getResponseText: () => w.paste || ''})}); }
    },
    HtmlService: {
      createHtmlOutput: h => ({html: h, setWidth() { return this; }, setHeight() { return this; }}),
      createTemplateFromFile: () => (w.page = {evaluate: () => ({setTitle() { return this; }, addMetaTag() { return this; }})})
    },
    CacheService: {getScriptCache: () => ({
      get: k => { w.count.cacheGet++; return w.cache && store.has(k) ? store.get(k) : null; },
      put: (k, v) => { w.count.cachePut++; if (w.cache && (w.keepRows || k.indexOf('rows:') !== 0)) store.set(k, v); },
      removeAll: ks => ks.forEach(k => store.delete(k))
    })},
    PropertiesService: {getScriptProperties: () => propsApi},
    LockService: {getScriptLock: () => {
      w.count.getLock++;
      return {tryLock: () => { w.skew += w.slowLock || 0; if (!w.lockOk) return false; w.count.lock++; return true; }, releaseLock: () => { w.count.unlock++; }};
    }},
    Utilities: {getUuid: () => Math.random().toString(16).slice(2, 10) + '-' + Math.random().toString(16).slice(2, 10) + '-0000-0000-' + Math.random().toString(16).slice(2, 14)}
  });
  fs.readdirSync(dir).filter(f => f.endsWith('.gs')).sort()
    .forEach(f => vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), w.ctx, {filename: f}));
  // Calls a public function with plain JSON values, as google.script.run would.
  w.call = (name, ...args) => {
    w.ctx.__args = JSON.parse(JSON.stringify(args));
    const r = vm.runInContext(name + '.apply(null, __args)', w.ctx);
    return r === undefined ? r : JSON.parse(JSON.stringify(r));
  };
  // Setup from the sheet menu, where getActive() gives the sheet; the web app then sees the sheet as opts.webActive says.
  w.setup = () => { const before = w.active; w.active = w.book; w.call('menuSetup'); w.active = before; };
  w.plant = (k, v) => store.set(k, v);
  w.cached = k => store.has(k);
  w.book = w.books.B1 = fakeBook('B1');
  w.reset = () => Object.keys(w.count).forEach(k => { w.count[k] = 0; });
  return w;
}

// A class run through the public functions: create, join, produce, add a question, read both states.
function runClass(w, key) {
  const made = w.call('createSession', key, {focus: '바다의 쓰레기'});
  const join = w.call('joinGroup', made.code, '1-2');
  const stage = w.call('setStage', key, 2, null);
  const add = w.call('addQuestion', made.code, '1-2', '왜 줄지 않을까?', '');
  const group = w.call('getState', made.code, '1-2', '');
  const teacher = w.call('getState', '', '', key);
  return {made, join, stage, add, group, teacher};
}

// 1. A new copy: Setup makes the key, the sheet ID and the owner; the key works and a wrong key does not.
const a = world();
a.active = a.book;
a.call('menuSetup');
const keyA = a.props.TEACHER_KEY;
check('new copy: setup saves key, sheet and owner', /^[0-9a-f]{32}$/.test(keyA) && a.props.SHEET_ID === 'B1' && a.props.SHEET_OWNER === 'S1', a.props);
check('new copy: key creates a class', /^[A-Z]{4}$/.test((a.call('createSession', keyA, {focus: 'f'}) || {}).code || ''));
check('new copy: wrong key refused', a.call('createSession', 'x'.repeat(32), {focus: 'f'}).error === 'err.badKey');

// 2. Setup again in the same copy keeps the key.
a.call('menuSetup');
check('setup again: key kept', a.props.TEACHER_KEY === keyA);

// 2b. The teacher link uses the web app address the teacher pasted: ScriptApp.getService().getUrl() gave an address of no
// deployment (404) on Google, 2026-12-01.
const EXEC = 'https://script.google.com/macros/s/AKfy_cb-1/exec';
a.dialog = '';
a.call('menuOpenTeacher');
check('teacher link: no address yet gives no link', !a.dialog.includes('href') && !a.props.WEB_URL, a.dialog);
a.paste = 'javascript:alert(1)//script.google.com/macros/s/x/exec';
a.call('menuOpenTeacher');
check('teacher link: an address that is not a web app is refused', !a.dialog.includes('href') && !a.props.WEB_URL, a.dialog);
a.paste = '  ' + EXEC + '?view=practice ';
a.call('menuOpenTeacher');
check('teacher link: the pasted address is saved and used', a.props.WEB_URL === EXEC && a.dialog.includes('href="' + EXEC + '?view=teacher&amp;key=' + keyA + '"') && !a.dialog.includes('example.test'), a.dialog);
a.paste = ''; a.dialog = '';
a.call('menuOpenTeacher');
check('teacher link: an empty answer keeps the saved address', a.dialog.includes('href="' + EXEC + '?view=teacher'), a.dialog);
a.cancel = true; a.dialog = ''; a.paste = EXEC.replace('cb-1', 'cb-2');
a.call('menuOpenTeacher');
check('teacher link: Cancel shows and saves nothing', a.dialog === '' && a.props.WEB_URL === EXEC, [a.dialog, a.props.WEB_URL]);
a.cancel = false;
['https://script.google.com/a/macros/school.example/s/AKfy/exec', 'https://script.google.com/a/school.example/macros/s/AKfy/exec'].forEach(u => {
  a.paste = u;
  a.call('menuOpenTeacher');
  check('teacher link: a school domain address is accepted', a.props.WEB_URL === u, a.props.WEB_URL);
});
a.paste = 'https://script.google.com/macros/s/AKfy/dev'; a.dialog = '';
a.call('menuOpenTeacher');
check('teacher link: the /dev address is refused', !a.dialog.includes('href') && a.props.WEB_URL !== a.paste, a.dialog);
a.paste = '';

// 3. A copy of a used copy: same properties, new script ID.
const b = world({scriptId: 'S2', props: Object.assign({}, a.props)});
check('inherited: old key refused before setup', b.call('getState', '', '', keyA).error === 'err.badKey');
b.call('doGet', {parameter: {view: 'teacher', key: keyA}});
check('inherited: doGet drops the teacher view', b.page.boot.view === '' && b.page.boot.key === '', b.page.boot);
b.call('menuOpenTeacher');
check('inherited: menu shows no link with the old key', !String(b.dialog).includes(keyA), b.dialog);
b.books.B1 = b.book; // the old sheet ID would open if it were used
b.logs = [];
const viaOld = b.call('getState', 'ABCD', 'x', '');
check('inherited: second way refuses the copied sheet ID', viaOld.error === 'err.server' && /Setup/.test(b.logs.join()), [viaOld, b.logs]);
b.book = b.books.B2 = fakeBook('B2');
b.active = b.book;
b.call('menuSetup');
b.active = null;
check('inherited: setup makes a new key and owns its sheet', b.props.TEACHER_KEY !== keyA && b.props.SHEET_ID === 'B2' && b.props.SHEET_OWNER === 'S2');
check('inherited: setup drops the copied web app address', b.props.WEB_URL === undefined, b.props.WEB_URL);
check('inherited: old key refused after setup', b.call('getState', '', '', keyA).error === 'err.badKey');
check('inherited: new key works after setup', !b.call('getState', '', '', b.props.TEACHER_KEY).error);

// 4. No SHEET_OWNER (set up before the owner check): the key is refused.
const c = world({props: {TEACHER_KEY: keyA, SHEET_ID: 'B1'}});
check('no owner: key refused', c.call('getState', '', '', keyA).error === 'err.badKey');

// 5. Setup called where getActive() gives no sheet (a student through the web app) changes no property.
const d = world({props: {TEACHER_KEY: keyA, SHEET_ID: 'B1', SHEET_OWNER: 'S9'}});
const propsBefore = JSON.stringify(d.props);
try { d.call('menuSetup'); } catch (e) {}
check('setup without a sheet changes nothing', JSON.stringify(d.props) === propsBefore, d.props);

// 6. The second way (getActive() gives null, openById works) runs a class; no answer holds the ID, owner or key.
const e = world();
e.setup();
const keyE = e.props.TEACHER_KEY;
const run = runClass(e, keyE);
check('second way: a class runs end to end', run.made.code && run.join.name === '1-2' && run.stage.stage === 2 && run.add.no === 1 &&
  run.group.questions.length === 1 && run.teacher.total === 1, run);
const answers = JSON.stringify(run);
check('second way: no ID, owner or key in any answer', !answers.includes('B1') && !answers.includes('S1') && !answers.includes(keyE));
const viaFirst = world();
viaFirst.setup();
viaFirst.active = viaFirst.book;
const runFirst = runClass(viaFirst, viaFirst.props.TEACHER_KEY);
check('first way: a class runs end to end', runFirst.add.no === 1 && runFirst.teacher.total === 1, runFirst);

// 7. Property reads: group polls on the second way read the properties at most once in 10 calls (the sheet ID is cached);
// with a cache that keeps nothing, once per call.
const code = run.made.code;
e.reset();
for (let i = 0; i < 10; i++) e.call('getState', code, '1-2', '');
check('second way: 10 group polls read properties at most once', e.count.props <= 1, e.count);
const f = world({cache: false});
f.setup();
const codeF = f.call('createSession', f.props.TEACHER_KEY, {focus: 'f'}).code;
f.call('joinGroup', codeF, 'g');
f.reset();
for (let i = 0; i < 10; i++) f.call('getState', codeF, 'g', '');
check('second way, no cache: one property read per group poll', f.count.props === 10, f.count);
f.reset();
f.call('getState', '', '', f.props.TEACHER_KEY);
check('second way, no cache: one property read per teacher poll', f.count.props === 1, f.count);
viaFirst.reset();
viaFirst.call('getState', runFirst.made.code, '1-2', '');
check('first way: a group poll reads no property', viaFirst.count.props === 0 && viaFirst.count.scriptId === 0, viaFirst.count);
// Setup again drops the cached sheet ID, so a sheet ID changed by Setup is used at once.
e.setup();
e.reset();
e.call('getState', code, '1-2', '');
check('setup clears the cached sheet ID', e.count.props === 1, e.count);

// 8. Writers hold the lock and release it in finally; no lock means err.busy and no write.
const g = world();
g.setup();
const keyG = g.props.TEACHER_KEY;
g.reset();
const madeG = g.call('createSession', keyG, {focus: 'f'});
g.call('joinGroup', madeG.code, 'g');
g.call('setStage', keyG, 7, null);
check('lock: every write takes and releases the lock', g.count.lock === 3 && g.count.unlock === 3, g.count);
g.books.B1.getSheetByName = () => { throw new Error('broken sheet'); };
g.reset();
const broken = g.call('joinGroup', madeG.code, 'h');
check('lock: released after an error too', broken.error === 'err.server' && g.count.lock === 1 && g.count.unlock === 1, [broken, g.count]);
const h = world();
h.setup(); // Setup takes the lock too, so the lock is taken away after it
h.lockOk = false;
check('lock: busy when the lock is not free', h.call('createSession', h.props.TEACHER_KEY, {focus: 'f'}).error === 'err.busy');

// 9. Every non-empty text that reaches the sheet starts with ' (else '=1+1' is a formula and '1-2' a date): the seed rows of
// Setup, appendRow and the block that update() writes back. Header rows (the tab's column names) are the only exception.
const q = world();
q.setup();
const keyQ = q.props.TEACHER_KEY;
const madeQ = q.call('createSession', keyQ, {focus: '=1+1'});
q.call('joinGroup', madeQ.code, '1-2');
q.call('setStage', keyQ, 2, null);
q.call('addQuestion', madeQ.code, '1-2', '=HYPERLINK("x")', '');
q.call('setStage', keyQ, 3, null);
q.call('saveGroupWork', madeQ.code, '1-2', {kinds: {1: 'open'}});
q.call('savePracticeResult', {nickname: '=x', lang: 'ko', game: 'A', score: 1, total: 2, bestStreak: 1});
const heads = Object.values(vm.runInContext('TABS_', q.ctx)).map(h => JSON.stringify(h));
const bare = [];
q.book.written.filter(row => !heads.includes(JSON.stringify(row))).forEach(row => row.forEach(v => {
  if (typeof v === 'string' && v !== '' && v[0] !== "'") bare.push(v);
}));
const seedRows = q.book.written.filter(row => row[0] === "'A").length;
check("sheet writes: every text starts with '", bare.length === 0 && seedRows > 0 && q.book.written.length > 100, bare.slice(0, 5));

// 10. Writers read the sheet, not the read cache: a stale row list planted in the cache (a poll read just before the last
// write) must not make two questions share a number.
const r = world({keepRows: true});
r.setup();
const keyR = r.props.TEACHER_KEY;
const madeR = r.call('createSession', keyR, {focus: 'f'});
r.call('joinGroup', madeR.code, 'g');
r.call('setStage', keyR, 2, null);
r.plant('rows:Questions:' + madeR.code, '[]');
const firstR = r.call('addQuestion', madeR.code, 'g', '하나?', '');
r.plant('rows:Questions:' + madeR.code, '[]');
const secondR = r.call('addQuestion', madeR.code, 'g', '둘?', '');
check('writes ignore a stale read cache: numbers 1 and 2', firstR.no === 1 && secondR.no === 2, [firstR, secondR]);

// 10b. A group's write checks the class and the group on the rows the polls cached (two tab reads less inside the lock,
// about 0.3 s each on Google, 2026-12-02); only the Questions tab is read. An error from cached rows is checked again
// on the sheet, so rows up to 5 seconds old never refuse a write.
const lw = world({keepRows: true});
lw.setup();
const keyLw = lw.props.TEACHER_KEY;
const codeLw = lw.call('createSession', keyLw, {focus: 'f'}).code;
lw.call('joinGroup', codeLw, 'g');
lw.call('setStage', keyLw, 2, null);
lw.call('getState', codeLw, 'g', ''); // a poll fills the cache
const tabLw = n => lw.book.getSheetByName(n);
const readsLw = () => ['Sessions', 'Groups', 'Questions'].map(n => tabLw(n).reads).join();
['Sessions', 'Groups', 'Questions'].forEach(n => { tabLw(n).reads = 0; });
const addLw = lw.call('addQuestion', codeLw, 'g', '하나?', '');
check('fast write: a question reads only the Questions tab', addLw.no === 1 && readsLw() === '0,0,1', [addLw, readsLw()]);
lw.call('setStage', keyLw, 3, null);
lw.call('getState', codeLw, 'g', '');
['Sessions', 'Groups', 'Questions'].forEach(n => { tabLw(n).reads = 0; });
const saveLw = lw.call('saveGroupWork', codeLw, 'g', {kinds: {1: 'open'}});
check('fast write: sorting reads only the Questions tab', saveLw.ok === true && readsLw() === '0,0,1', [saveLw, readsLw()]);
lw.plant('rows:Groups:' + codeLw, '[]'); // cached before the group joined
const lateLw = lw.call('saveGroupWork', codeLw, 'g', {kinds: {1: 'closed'}});
check('fast write: a group missing from old cached rows still saves', lateLw.ok === true, lateLw);
const staleStage = JSON.stringify(lw.call('getState', '', '', keyLw) && lw.book.getSheetByName('Sessions').rows.length ? [Object.assign({}, JSON.parse(JSON.stringify(lw.ctx.sheetStore_(true).rows('Sessions', codeLw)[0])), {stage: 2})] : []);
lw.plant('rows:Sessions:' + codeLw, staleStage); // cached before the teacher moved to stage 3
const stageLw = lw.call('saveGroupWork', codeLw, 'g', {kinds: {1: 'both'}});
check('fast write: an old cached stage does not refuse a write', stageLw.ok === true, stageLw);
check('fast write: a real error is still an error', lw.call('saveGroupWork', codeLw, 'nobody', {kinds: {1: 'open'}}).error === 'err.noGroup' &&
  lw.call('addQuestion', codeLw, 'g', '둘?', '').error === 'err.wrongStage');

// 10c. On Google the web app does get the sheet from getActive() (seen 2026-12-02), so Setup must refuse a student by
// asking for the sheet's UI first, which only the sheet menu has.
const su = world();
su.setup();
const propsSu = JSON.stringify(su.props);
su.props.TEACHER_KEY = '';
su.active = su.book; su.noUi = true;
let errSu = '';
try { su.call('menuSetup'); } catch (e) { errSu = String(e.message); }
check('setup from the web app is refused before anything changes', /getUi/.test(errSu) && su.props.TEACHER_KEY === '', [errSu, su.props]);

// 11. Error answers are only {error: name}: no sheet ID, owner (script ID) or key, even when the cause names the ID.
const x = world({scriptId: 'SCRIPT-X9'});
x.setup();
const keyX = x.props.TEACHER_KEY;
const codeX = x.call('createSession', keyX, {focus: 'f'}).code;
x.call('joinGroup', codeX, 'g');
const wrong = 'w'.repeat(32);
const badKeyAnswers = [x.call('createSession', wrong, {focus: 'f'}), x.call('setStage', wrong, 1, null), x.call('getState', '', '', wrong)];
x.noOpenById = true;
const serverAnswers = [x.call('getState', codeX, 'g', ''), x.call('joinGroup', codeX, 'h'), x.call('createSession', keyX, {focus: 'f'})];
const leaks = a => ['B1', 'SCRIPT-X9', keyX].filter(s => JSON.stringify(a).includes(s));
check('error answers: err.badKey is only its name', badKeyAnswers.every(a => JSON.stringify(a) === '{"error":"err.badKey"}' && !leaks(a).length), badKeyAnswers);
check('error answers: err.server is only its name, though the cause names the ID', serverAnswers.every(a => JSON.stringify(a) === '{"error":"err.server"}' && !leaks(a).length) &&
  /cannot open B1/.test(x.logs.join()), [serverAnswers, x.logs]);

// 12. Setup in a copy made before label, round and parts: the three columns go at the end of the header, the old row
// keeps its values, a class still runs, and Setup again adds nothing.
const OLD_HEAD = ['code', 'createdAt', 'status', 'focus', 'imageUrl', 'produceSec', 'priorityPrompt', 'pickCount', 'stage', 'stageStartedAt', 'nextSteps'];
const OLD_ROW = ['BCDF', 5, 'live', '고래', '', 300, 'p', 3, 2, 0, ''];
const m = world();
const mSessions = m.book.insertSheet('Sessions');
mSessions.appendRow(OLD_HEAD);
mSessions.appendRow(OLD_ROW);
m.setup();
const mHead = () => mSessions.getRange(1, 1, 1, mSessions.getLastColumn()).getValues()[0];
check('migration: three columns added at the end', JSON.stringify(mHead()) === JSON.stringify(OLD_HEAD.concat(['label', 'round', 'parts'])), mHead());
check('migration: the old row keeps its values', JSON.stringify(mSessions.rows[1].slice(0, 11)) === JSON.stringify(OLD_ROW), mSessions.rows[1]);
m.setup();
check('migration: setup again adds no column', mHead().length === 14 && mSessions.getLastColumn() === 14, mHead());
const keyM = m.props.TEACHER_KEY;
const madeM = m.call('createSession', keyM, {focus: 'f', label: '6-1', round: 3, parts: ['weigh']});
const joinM = m.call('joinGroup', madeM.code, 'g');
const oldJoin = m.call('joinGroup', 'BCDF', 'h');
const groupM = m.call('getState', madeM.code, 'g', '');
const oldGroupM = m.call('getState', 'BCDF', 'h', '');
const teacherM = m.call('getState', madeM.code, '', keyM);
check('migration: a class runs after it', joinM.name === 'g' && groupM.round === 3 && groupM.parts.join() === 'weigh' && teacherM.label === '6-1', [madeM, joinM, groupM, teacherM]);
check('migration: the old row reads as round 1 with every part', oldJoin.name === 'h' && oldGroupM.round === 1 && oldGroupM.parts.join() === 'sort,weigh,convert' &&
  oldGroupM.focus === '고래', oldGroupM);

// 13. A column the teacher added in the middle of the header: writes go under their own header names.
const n = world();
const nHead = ['code', 'createdAt', 'status', 'memo'].concat(OLD_HEAD.slice(3), ['label', 'round', 'parts']);
const nSessions = n.book.insertSheet('Sessions');
nSessions.appendRow(nHead);
n.setup();
check('teacher column: setup keeps the header as it is', JSON.stringify(mHeadOf(nSessions)) === JSON.stringify(nHead), mHeadOf(nSessions));
const keyN = n.props.TEACHER_KEY;
const codeN = n.call('createSession', keyN, {focus: 'f', label: '6-1', round: 3, parts: ['sort', 'weigh']}).code;
n.call('setStage', keyN, 2, {code: codeN});
const cell = h => nSessions.rows[1][nHead.indexOf(h)];
check('teacher column: append and update write under the right headers', cell('code') === codeN && cell('memo') === '' && cell('status') === 'live' &&
  cell('label') === '6-1' && cell('round') === 3 && cell('parts') === 'sort,weigh' && cell('stage') === 2 && cell('focus') === 'f', nSessions.rows[1]);
function mHeadOf(sh) { return sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]; }

// 14. The read cache across sessions: ending one session reaches its groups and the teacher list at once; a new session
// shows in the list at once.
const k = world({keepRows: true});
k.setup();
const keyK = k.props.TEACHER_KEY;
const ka = k.call('createSession', keyK, {focus: 'a'}).code;
const kb = k.call('createSession', keyK, {focus: 'b'}).code;
k.call('joinGroup', kb, 'g');
const kbBefore = k.call('getState', kb, 'g', '');
const listBefore = k.call('getState', '', '', keyK);
k.call('setStage', keyK, null, {code: kb, status: 'ended'});
const kbAfter = k.call('getState', kb, 'g', '');
const listAfter = k.call('getState', '', '', keyK);
check('cache: ending a session reaches its group and the teacher at once', kbBefore.stage === 0 && listBefore.code === '' && kbAfter.error === 'err.ended' &&
  listAfter.code === ka && listAfter.sessions.filter(s => s.code === kb)[0].status === 'ended', [kbAfter, listAfter]);
const kc = k.call('createSession', keyK, {focus: 'c'}).code;
// Sessions made in the same millisecond tie on createdAt, so the check is that it is listed, not where.
check('cache: a new session is in the list at once', (k.call('getState', '', '', keyK).sessions || []).some(s => s.code === kc));
check('teacher poll by code carries no list; without a code it does', !('sessions' in k.call('getState', ka, '', keyK)) &&
  Array.isArray(k.call('getState', '', '', keyK).sessions));

// 15. Setup on a Sessions tab with only 11 columns: the sheet is widened first, then the three columns are added.
const p = world();
const pSessions = p.book.narrowSheet('Sessions', 11);
pSessions.appendRow(OLD_HEAD);
pSessions.appendRow(OLD_ROW);
let pError = '';
try { p.setup(); } catch (err) { pError = err.message; }
check('narrow sheet: setup adds the three columns', !pError && JSON.stringify(mHeadOf(pSessions)) === JSON.stringify(OLD_HEAD.concat(['label', 'round', 'parts'])) &&
  JSON.stringify(pSessions.rows[1].slice(0, 11)) === JSON.stringify(OLD_ROW) && pSessions.getMaxColumns() >= 14, [pError, mHeadOf(pSessions)]);

// 16. New code in a copy whose Setup was not run again: the first write to Sessions adds the missing documented columns,
// so label, round and parts are not dropped. Writes to other tabs leave the Sessions header alone; a full header is not
// written again.
const u = world();
u.setup();
const keyU = u.props.TEACHER_KEY;
const uSessions = u.book.narrowSheet('Sessions', 11); // as an old copy left it
uSessions.appendRow(OLD_HEAD);
uSessions.appendRow(OLD_ROW);
const uGroups = u.book.getSheetByName('Groups');
const uQuestions = u.book.getSheetByName('Questions');
const writesBefore = [uGroups.calls, uQuestions.calls];
u.call('joinGroup', 'BCDF', 'g');
u.call('addQuestion', 'BCDF', 'g', '왜?', '');
check('append: writes to other tabs leave the Sessions header alone', JSON.stringify(mHeadOf(uSessions)) === JSON.stringify(OLD_HEAD), mHeadOf(uSessions));
check('append: a full header is not written again', uGroups.calls === writesBefore[0] + 1 && uQuestions.calls === writesBefore[1] + 1, [writesBefore, uGroups.calls, uQuestions.calls]);
const codeU = u.call('createSession', keyU, {focus: 'f', label: '6-1', round: 3, parts: ['weigh']}).code;
check('append: missing documented columns are added at the end', JSON.stringify(mHeadOf(uSessions)) === JSON.stringify(OLD_HEAD.concat(['label', 'round', 'parts'])) &&
  JSON.stringify(uSessions.rows[1].slice(0, 11)) === JSON.stringify(OLD_ROW), mHeadOf(uSessions));
const teacherU = u.call('getState', codeU, '', keyU);
check('append: the new session reads back as round 3 with weigh', teacherU.round === 3 && teacherU.parts.join() === 'weigh' && teacherU.label === '6-1', teacherU);
const callsU = uSessions.calls;
u.call('createSession', keyU, {focus: 'g'});
check('append: once the header is full, a row is one write', uSessions.calls === callsU + 1, uSessions.calls - callsU);

// 17. The public setStage with a wrong or missing key ends, reopens or moves nothing.
const v = world();
v.setup();
const keyV = v.props.TEACHER_KEY;
const va = v.call('createSession', keyV, {focus: 'a'}).code;
const vb = v.call('createSession', keyV, {focus: 'b'}).code;
v.call('setStage', keyV, null, {code: vb, status: 'ended'});
const vRows = () => JSON.stringify(v.book.getSheetByName('Sessions').rows);
const vBefore = vRows();
const vAnswers = ['w'.repeat(32), '', null, 5, {}].map(bad => [v.call('setStage', bad, null, {code: va, status: 'ended'}),
  v.call('setStage', bad, null, {code: vb, status: 'live'}), v.call('setStage', bad, 3, {code: vb, status: 'live'}), v.call('setStage', bad, 3, {code: va})]);
check('setStage: a wrong or missing key cannot end, reopen or move', [].concat(...vAnswers).every(a => a.error === 'err.badKey') && vRows() === vBefore, vAnswers);

// 18. Tabs emptied down to the header row: the documented header goes in from column 1 and a class runs.
const y = world();
y.setup();
const keyY = y.props.TEACHER_KEY;
['Sessions', 'Groups', 'Questions'].forEach(t => y.book.insertSheet(t)); // a new, empty tab under the same name
const codeY = (y.call('createSession', keyY, {focus: 'f', label: 'L'}) || {}).code;
const joinY = y.call('joinGroup', codeY, 'g');
y.call('setStage', keyY, 2, {code: codeY});
const addY = y.call('addQuestion', codeY, 'g', '왜?', '');
const groupY = y.call('getState', codeY, 'g', '');
const listY = y.call('getState', '', '', keyY);
const TABS = vm.runInContext('TABS_', y.ctx);
const yHeads = () => ['Sessions', 'Groups', 'Questions'].map(t => JSON.stringify(y.book.getSheetByName(t).rows[0]));
check('empty tabs: headers from column 1 in the documented order', JSON.stringify(yHeads()) === JSON.stringify(['Sessions', 'Groups', 'Questions'].map(t => JSON.stringify(TABS[t]))), yHeads());
check('empty tabs: a class runs and the list has only it', joinY.name === 'g' && addY.no === 1 && (groupY.questions || []).length === 1 && listY.code === codeY &&
  (listY.sessions || []).length === 1 && listY.sessions[0].code === codeY, [joinY, addY, groupY, listY]);

// 19. Setup holds the script lock; without it, Setup changes nothing and does not throw.
const sl = world();
sl.setup();
check('lock: setup takes and releases the lock', sl.count.lock === 1 && sl.count.unlock === 1, sl.count);
const z = world({lockOk: false});
let zError = '';
try { z.setup(); } catch (err) { zError = err.message; }
check('lock: setup without the lock changes nothing', !zError && JSON.stringify(z.props) === '{}' && z.book.getSheetByName('Sessions') === null, [zError, z.props]);

// 20. append adds only documented columns, never one named by a key of the written object.
vm.runInContext("sheetStore_(true).append('Groups', {code: 'XXXX', name: 'n', evil: '1'})", u.ctx);
const uHead = u.book.getSheetByName('Groups').rows[0];
check('append: no column from an object key', !uHead.includes('evil') && uHead.length === TABS.Groups.length, uHead);

// 21. addQuestion holds the script lock like every other write: on Google, appendRow calls at the same moment without it
// lost rows (2026-12-02, 19 of 36). It commits and drops the cached rows; without the lock it writes nothing.
const nl = world({keepRows: true});
nl.setup();
const keyNl = nl.props.TEACHER_KEY;
const codeNl = nl.call('createSession', keyNl, {focus: 'f'}).code;
nl.call('joinGroup', codeNl, 'g');
nl.call('setStage', keyNl, 2, null);
nl.call('getState', codeNl, 'g', ''); // a poll fills the cache
nl.reset();
const addNl = nl.call('addQuestion', codeNl, 'g', '하나?', '');
check('lock: addQuestion takes and releases the lock once', addNl.no === 1 && nl.count.getLock === 1 && nl.count.lock === 1 && nl.count.unlock === 1, [addNl, nl.count]);
check('lock: addQuestion flushes and drops the cached rows', nl.count.flush === 1 && nl.cached('rows:Sessions:' + codeNl) &&
  !nl.cached('rows:Questions:' + codeNl) && !nl.cached('rows:Questions'), nl.count);
const nlRows = nl.book.getSheetByName('Questions').rows.length;
nl.lockOk = false;
nl.reset();
const busyNl = nl.call('addQuestion', codeNl, 'g', '둘?', '');
nl.lockOk = true;
check('lock: addQuestion without the lock is busy and adds no row', busyNl.error === 'err.busy' && nl.count.flush === 0 &&
  nl.book.getSheetByName('Questions').rows.length === nlRows, [busyNl, nl.count]);
nl.reset();
nl.call('setStage', keyNl, 3, null);
nl.call('saveGroupWork', codeNl, 'g', {kinds: {1: 'open'}});
nl.call('joinGroup', codeNl, 'h');
nl.call('createSession', keyNl, {focus: 'f2'});
nl.call('savePracticeResult', {nickname: 'n', lang: 'ko', game: 'A', score: 1, total: 2, bestStreak: 1});
check('lock: every other write still takes and releases the lock', nl.count.getLock === 5 && nl.count.lock === 5 && nl.count.unlock === 5, nl.count);
// A copy updated without running Setup again: addQuestion adds the missing column and writes the row under it.
const mc = world();
mc.setup();
const keyMc = mc.props.TEACHER_KEY;
const codeMc = mc.call('createSession', keyMc, {focus: 'f'}).code;
mc.call('joinGroup', codeMc, 'g');
mc.call('setStage', keyMc, 2, null);
const mcQuestions = mc.book.insertSheet('Questions');
mcQuestions.appendRow(TABS.Questions.slice(0, 7)); // no 'at' column
mc.reset();
const addMc = mc.call('addQuestion', codeMc, 'g', '하나?', '');
check('lock: a Questions header missing a column gets it under the lock', addMc.no === 1 && mc.count.lock === 1 && mc.count.unlock === 1 &&
  mc.count.flush === 1 && JSON.stringify(mcQuestions.rows[0]) === JSON.stringify(TABS.Questions) && typeof mcQuestions.rows[1][7] === 'number',
  [addMc, mc.count, mcQuestions.rows]);

// 22. A public call over 10 seconds logs one line of where its time went; a call of 10 seconds or less logs nothing.
// The line holds no join code, group name, question, key or sheet ID.
const sw = world({scriptId: 'SCRIPT-W', clock: 1e12});
sw.setup();
const keySw = sw.props.TEACHER_KEY;
const codeSw = sw.call('createSession', keySw, {focus: 'f'}).code;
sw.call('joinGroup', codeSw, '느린모둠');
sw.call('setStage', keySw, 2, null);
sw.call('addQuestion', codeSw, '느린모둠', '빠른 질문?', '');
sw.call('getState', codeSw, '느린모둠', '');
check('slow log: a fast call logs nothing', sw.warns.length === 0, sw.warns);
sw.slowFlush = 11000;
const slowAdd = sw.call('addQuestion', codeSw, '느린모둠', '느린 질문?', '');
sw.slowFlush = 0;
const slowLine = sw.warns[0] || '';
check('slow log: one line for a call over 10 seconds, with the time by kind', slowAdd.no === 2 && sw.warns.length === 1 && /addQuestion/.test(slowLine) &&
  /"flushMs":1\d{4}/.test(slowLine) && ['"ms"', 'readMs', 'appendMs', 'setValuesMs', 'cacheGetMs', 'cachePutMs'].every(k => slowLine.includes(k)) &&
  /"lockMs":\d+/.test(slowLine), sw.warns);
sw.slowLock = 10001;
sw.call('setStage', keySw, 3, null);
sw.slowLock = 0;
check('slow log: a write that waited for the lock says how long', sw.warns.length === 2 && /setStage/.test(sw.warns[1]) && /"lockMs":1\d{4}/.test(sw.warns[1]), sw.warns);
sw.slowLock = 10000;
sw.call('setStage', keySw, 3, null);
sw.slowLock = 0;
check('slow log: 10 seconds is not slow', sw.warns.length === 2, sw.warns);
check('slow log: no code, group name, question, key or sheet ID in the line', sw.warns.every(l => ![codeSw, '느린모둠', '느린 질문', keySw, 'B1', 'SCRIPT-W'].some(s => l.includes(s))), sw.warns);

// 23. saveGroupWork_ picks rows by the read numbers, so the real update() must visit one class's rows in sheet order: two
// groups' rows interleaved and a resend (skipped at read) get only the values meant for them.
const ro = world();
ro.setup();
const keyRo = ro.props.TEACHER_KEY;
const codeRo = ro.call('createSession', keyRo, {focus: 'f'}).code;
ro.call('joinGroup', codeRo, 'g');
ro.call('joinGroup', codeRo, 'h');
ro.call('setStage', keyRo, 2, null);
ro.call('addQuestion', codeRo, 'g', '가?', '');
ro.call('addQuestion', codeRo, 'h', '나?', '');
ro.call('addQuestion', codeRo, 'g', '다?', '');
const roQuestions = ro.book.getSheetByName('Questions');
// A resend of g's first question that landed late; addQuestion itself would refuse to write it.
roQuestions.appendRow(TABS.Questions.map(h => ({code: codeRo, group: 'g', no: 3, text: '가?', kind: '', fromNo: '', priority: false, at: 1})[h]));
ro.call('addQuestion', codeRo, 'h', '라?', '');
ro.call('addQuestion', codeRo, 'g', '마?', '');
ro.call('setStage', keyRo, 3, null);
const saveRo = ro.call('saveGroupWork', codeRo, 'g', {kinds: {1: 'open', 2: 'closed', 3: 'both'}});
const roKinds = roQuestions.rows.slice(1).map(r => r[TABS.Questions.indexOf('group')] + r[TABS.Questions.indexOf('text')] + r[TABS.Questions.indexOf('kind')]);
check('update order: kinds reach the numbered rows of the group only, in sheet order', saveRo.ok === true &&
  roKinds.join() === 'g가?open,h나?,g다?closed,g가?,h라?,g마?both', [saveRo, roKinds]);

failed.forEach(n => console.log('FAIL ' + n));
console.log('google layer: passed ' + passed + ', failed ' + failed.length);
process.exitCode = failed.length ? 1 : 0;
