// Comprehensive test suite for desktop/ hub:
// 1. Runs all 197 tests of app/Tests.gs directly over sqliteStore_ (proving 1:1 behavioral parity).
// 2. Tests sqliteStore_ WAL, rowid ASC ordering, transactions, seeding, and resetUserData + VACUUM.
// 3. Tests local SVG QR generation and virtual NIC filtering.
// 4. Tests dual-port security isolation (403 on student port for teacher RPCs, X-Admin-Token on admin port),
//    /api/ping diagnostics, and WebSocket change broadcasts.
// 5. Tests UTF-8 BOM CSV export + formula injection guard and Google OAuth (drive.file + PKCE) Sheets backup.
'use strict';

const assert = require('node:assert');
const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');

const { createSqliteStore, TABS } = require('./sqlite-store');
const { createEngine } = require('./engine');
const { HUB_I18N } = require('./hub-i18n');
const { defaultDataDir } = require('./main');
const { defaultOutputName } = require('./build-exe');
const { renderQrSvg, encodeQrMatrix } = require('./qr');
const { listCandidateIps, parseFirewallState, firewallChecklistKeys } = require('./network');
const {
  GOOGLE_DRIVE_FILE_SCOPE,
  formatLocalTimestamp,
  formatLocalDirStamp,
  buildCsvBundle,
  writeCsvBundleToDir,
  createGoogleBackupClient
} = require('./export');
const { startHub } = require('./server');
const { renderStudentHtml, renderTeacherHubHtml } = require('./ui');
const { buildPractice } = require('../tools/build-practice');

const EXPECTED_15_LANGS = [
  'ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'fr', 'de',
  'pt-BR', 'ru', 'vi', 'id', 'it', 'pl', 'tr'
];

const ROOT = path.join(__dirname, '..');

function makeSqliteTestAdapter(props) {
  const s = createSqliteStore(':memory:', null, {
    autoSeed: false,
    skipTeacherKeyInit: true,
    initialProps: props || {}
  });
  const data = {};
  for (const tabName of Object.keys(TABS)) {
    const wrapRow = (rowObj, idx) => new Proxy(rowObj, {
      set(target, propKey, value) {
        target[propKey] = value;
        if (TABS[tabName].includes(String(propKey))) {
          let seen = 0;
          s.update(tabName, {}, () => (seen++ === idx ? { [propKey]: value } : undefined));
        }
        return true;
      }
    });
    data[tabName] = new Proxy([], {
      get(_, prop) {
        if (prop === 'push') {
          return function (...items) {
            for (const item of items) s.append(tabName, item);
            return items.length;
          };
        }
        const list = s.rows(tabName).map((r, i) => wrapRow(r, i));
        const val = list[prop];
        return typeof val === 'function' ? val.bind(list) : val;
      }
    });
  }
  return Object.assign(s, { data });
}

function runAppTestsOnSqlite() {
  const dir = path.join(ROOT, 'app');
  const openStores = [];
  const ctx = vm.createContext({
    Math, Date, JSON, Object, Array, String, Number, Boolean, RegExp, Error,
    // Replace memStore_ with an in-memory sqliteStore_ instance per call!
    memStore_: function (props) {
      const s = makeSqliteTestAdapter(props);
      openStores.push(s);
      return s;
    }
  });
  for (const file of ['Logic.gs', 'Api.gs', 'Seed.gs', 'Tests.gs']) {
    vm.runInContext(fs.readFileSync(path.join(dir, file), 'utf8'), ctx, { filename: 'app/' + file });
  }
  const i18n = fs.readFileSync(path.join(dir, 'i18n.js.html'), 'utf8').replace(/^\s*<script>|<\/script>\s*$/g, '');
  vm.runInContext(i18n, ctx, { filename: 'app/i18n.js.html' });

  const result = vm.runInContext('runTests_()', ctx);
  for (const s of openStores) s.close();

  assert.strictEqual(result.failed.length, 0, 'app/Tests.gs failures on sqliteStore_: ' + result.failed.join(', '));
  assert.ok(result.passed >= 197, 'Expected >= 197 passed tests on sqliteStore_, got ' + result.passed);
  return result;
}

function testSqliteSpecifics() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'qw-sqlite-'));
  const dbPath = path.join(tmpDir, 'test.sqlite');
  const seed = {
    ko: [['A', '질문1?', 'open', '', '', '메모']],
    en: [['A', 'Why?', 'open', '', '', 'note']]
  };
  const store = createSqliteStore(dbPath, seed);
  try {
    assert.strictEqual(store.rows('Practice_ko').length, 1);
    assert.strictEqual(store.rows('Practice_en').length, 1);
    assert.ok(store.prop('TEACHER_KEY').length >= 32);

    // Verify rowid ASC ordering across appends and updates
    store.append('Questions', { code: 'KWMR', group: '고래', no: 1, text: '첫 질문?', kind: '', fromNo: '', priority: false, at: 100 });
    store.append('Questions', { code: 'KWMR', group: '고래', no: 2, text: '둘째 질문?', kind: '', fromNo: '', priority: true, at: 200 });
    const qs = store.rows('Questions', 'KWMR');
    assert.strictEqual(qs.length, 2);
    assert.strictEqual(qs[0].text, '첫 질문?');
    assert.strictEqual(qs[0].priority, false);
    assert.strictEqual(qs[1].priority, true);

    // Transaction rollback check via patch throwing mid-update
    assert.throws(() => {
      store.update('Questions', { code: 'KWMR' }, row => {
        if (row.no === 1) return { kind: 'open' };
        throw new Error('forced rollback');
      });
    });
    assert.strictEqual(store.rows('Questions', 'KWMR')[0].kind, '', 'Transaction must roll back cleanly');

    // Reset + VACUUM keeps Practice seed intact and rotates teacher key
    const oldKey = store.prop('TEACHER_KEY');
    const resetRes = store.resetUserData();
    assert.strictEqual(store.rows('Questions').length, 0);
    assert.strictEqual(store.rows('Practice_ko').length, 1);
    assert.notStrictEqual(resetRes.teacherKey, oldKey);
  } finally {
    store.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function testQrAndNetwork() {
  const shortUrl = 'http://192.168.0.12:41730';
  const longUrl = 'http://192.168.123.45:41730/?view=practice&lang=ko&session=KWMR';
  const m1 = encodeQrMatrix(shortUrl);
  const m2 = encodeQrMatrix(longUrl);
  assert.ok(m1.version >= 2 && m1.size === m1.version * 4 + 17);
  assert.ok(m2.version >= 4 && m2.size === m2.version * 4 + 17);
  // Top-left finder pattern outer 7x7 dark border check
  for (let i = 0; i < 7; i++) {
    assert.strictEqual(m1.modules[0][i], 1);
    assert.strictEqual(m1.modules[6][i], 1);
    assert.strictEqual(m1.modules[i][0], 1);
    assert.strictEqual(m1.modules[i][6], 1);
  }
  const svg = renderQrSvg(shortUrl, { label: '테스트 QR' });
  assert.ok(svg.startsWith('<svg ') && svg.includes('shape-rendering="crispEdges"') && svg.includes('</svg>'));

  // Virtual NIC filtering check
  const nicInfo = listCandidateIps({
    'Loopback Pseudo-Interface 1': [{ family: 'IPv4', address: '127.0.0.1', internal: true }],
    'vEthernet (WSL)': [{ family: 'IPv4', address: '172.25.16.1', internal: false }],
    'DockerNAT': [{ family: 'IPv4', address: '10.0.75.1', internal: false }],
    'Wi-Fi': [{ family: 'IPv4', address: '192.168.10.24', internal: false }],
    'LinkLocal': [{ family: 'IPv4', address: '169.254.1.9', internal: false }]
  });
  assert.strictEqual(nicInfo.recommended, '192.168.10.24');
  assert.strictEqual(nicInfo.candidates.length, 1);
  assert.strictEqual(nicInfo.filtered.length, 3);
}

function testCsvExport() {
  const store = createSqliteStore(':memory:', null, { autoSeed: false });
  try {
    const sampleMs = new Date(2026, 11, 30, 14, 5, 9).getTime();
    store.append('Questions', {
      code: 'KWMR', group: '고래', no: 1, text: '=SUM(A1:A2), "quoted"', kind: 'open', fromNo: '', priority: true, at: sampleMs
    });
    const bundle = buildCsvBundle(store);
    assert.ok(bundle['Questions.csv'].startsWith('\uFEFFcode,group,no,text,kind,fromNo,priority,at\r\n'));
    assert.ok(bundle['Questions.csv'].includes(`"'=SUM(A1:A2), ""quoted"""`), 'Formula guard and CSV escaping failed');
    // Fix #8: epoch ms timestamps exported as Excel-friendly local YYYY-MM-DD HH:MM:SS
    assert.strictEqual(formatLocalTimestamp(sampleMs), '2026-12-30 14:05:09');
    assert.strictEqual(formatLocalDirStamp(new Date(2026, 11, 30, 9, 5, 7)), '2026-12-30_09-05-07');
    assert.ok(bundle['Questions.csv'].includes('2026-12-30 14:05:09'), 'Questions.csv must contain formatted local timestamp');
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'qw-csv-'));
    try {
      const written = writeCsvBundleToDir(store, tmpDir);
      assert.strictEqual(written.files.length, 4);
      for (const fp of written.files) assert.ok(fs.existsSync(fp));
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  } finally {
    store.close();
  }
}

async function testGoogleOauthAndSheetsMock() {
  // 1. Missing clientId yields structured errorCode (no hardcoded Korean)
  const unconfigured = createGoogleBackupClient({ clientId: '' });
  assert.strictEqual(unconfigured.status().configured, false);
  await assert.rejects(
    () => unconfigured.authorizeInteractive(1000),
    err => err.errorCode === 'GOOGLE_CLIENT_ID_MISSING' && !/[가-힣]/.test(err.message)
  );

  // 2. Full PKCE OAuth + drive.file-only + Sheets create + batchClear + batchUpdate + oneShot token disposal
  const apiCalls = [];
  let capturedAuthUrl = '';
  const mockFetch = async (url, init) => {
    apiCalls.push({ method: init.method, url, body: init.body });
    if (url === 'https://oauth2.googleapis.com/token') {
      const params = new URLSearchParams(init.body);
      assert.strictEqual(params.get('grant_type'), 'authorization_code');
      assert.ok(params.get('code_verifier') && params.get('code_verifier').length >= 40);
      return {
        ok: true,
        status: 200,
        json: async () => ({
          access_token: 'mock-token-123',
          expires_in: 3600,
          scope: GOOGLE_DRIVE_FILE_SCOPE
        })
      };
    }
    if (url === 'https://sheets.googleapis.com/v4/spreadsheets' && init.method === 'POST') {
      const body = JSON.parse(init.body);
      assert.strictEqual(body.sheets.length, Object.keys(TABS).length);
      return { ok: true, status: 200, json: async () => ({ spreadsheetId: 'SHEET_MOCK_1' }) };
    }
    if (url.includes('/values:batchClear')) {
      return { ok: true, status: 200, json: async () => ({}) };
    }
    if (url.includes('/values:batchUpdate')) {
      const body = JSON.parse(init.body);
      assert.strictEqual(body.valueInputOption, 'RAW');
      assert.strictEqual(body.data.length, Object.keys(TABS).length);
      return { ok: true, status: 200, json: async () => ({ totalUpdatedRows: 10 }) };
    }
    return { ok: false, status: 404, statusText: 'Not Found', json: async () => ({}) };
  };

  const client = createGoogleBackupClient({
    clientId: 'test-desktop-client-id',
    fetchImpl: mockFetch,
    openBrowser: authUrl => {
      capturedAuthUrl = authUrl;
      const u = new URL(authUrl);
      assert.strictEqual(u.searchParams.get('scope'), GOOGLE_DRIVE_FILE_SCOPE);
      assert.strictEqual(u.searchParams.get('code_challenge_method'), 'S256');
      const redirectUri = u.searchParams.get('redirect_uri');
      const state = u.searchParams.get('state');
      // Simulate Google redirecting back to our loopback callback server
      http.get(`${redirectUri}?code=MOCK_CODE_XYZ&state=${encodeURIComponent(state)}`, res => res.resume());
    }
  });

  const store = createSqliteStore(':memory:', null, { autoSeed: false });
  try {
    store.append('Sessions', {
      code: 'KWMR', createdAt: 1000, status: 'live', focus: '테스트 초점', imageUrl: '',
      produceSec: 300, priorityPrompt: '3개', pickCount: 3, stage: 0, stageStartedAt: 1000,
      nextSteps: '', label: '1반', round: 1, parts: 'sort,weigh,convert'
    });
    const res = await client.backupToSheets(store, { oneShot: true, timeoutMs: 5000 });
    assert.ok(capturedAuthUrl.includes('drive.file'));
    assert.strictEqual(res.spreadsheetId, 'SHEET_MOCK_1');
    assert.strictEqual(res.tokenCleared, true);
    assert.strictEqual(client.status().connected, false, 'One-shot backup must clear memory token immediately');
    assert.strictEqual(store.prop('BACKUP_SHEET_ID'), 'SHEET_MOCK_1');
    assert.strictEqual(apiCalls.length, 4);
  } finally {
    store.close();
    client.logout();
  }
}

function connectRawWs(port, wsPath) {
  return new Promise((resolve, reject) => {
    const key = crypto.randomBytes(16).toString('base64');
    const req = http.request({
      host: '127.0.0.1',
      port,
      path: wsPath,
      headers: {
        Connection: 'Upgrade',
        Upgrade: 'websocket',
        'Sec-WebSocket-Version': '13',
        'Sec-WebSocket-Key': key
      }
    });
    req.on('upgrade', (res, socket, head) => {
      const messages = [];
      let buf = Buffer.from(head || []);
      const parse = () => {
        while (buf.length >= 2) {
          const opcode = buf[0] & 0x0f;
          let len = buf[1] & 0x7f;
          let offset = 2;
          if (len === 126) { if (buf.length < 4) return; len = buf.readUInt16BE(2); offset = 4; }
          if (buf.length < offset + len) return;
          const payload = buf.subarray(offset, offset + len);
          buf = buf.subarray(offset + len);
          if (opcode === 0x01) {
            try { messages.push(JSON.parse(payload.toString('utf8'))); } catch (_) {}
          }
        }
      };
      parse();
      socket.on('data', chunk => { buf = Buffer.concat([buf, chunk]); parse(); });
      resolve({
        messages,
        waitForChanged(timeoutMs) {
          return new Promise((resWait, rejWait) => {
            const start = Date.now();
            const iv = setInterval(() => {
              const hit = messages.find(m => m.type === 'changed');
              if (hit) { clearInterval(iv); resWait(hit); }
              else if (Date.now() - start > (timeoutMs || 3000)) { clearInterval(iv); rejWait(new Error('WS timeout')); }
            }, 25);
          });
        },
        close() { socket.destroy(); }
      });
    });
    req.on('error', reject);
    req.end();
  });
}

async function testDualPortHubAndWs() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'qw-hub-test-'));
  const hub = await startHub({ dataDir: tmpDir, studentPort: 0, adminPort: 0 });
  try {
    const sBase = `http://127.0.0.1:${hub.studentPort}`;
    const aBase = `http://127.0.0.1:${hub.adminPort}`;
    const adminToken = hub.getAdminToken();
    const teacherKey = hub.engine.getTeacherKey();

    // 1. Admin endpoint rejects missing token (403)
    const noTok = await fetch(`${aBase}/api/admin/diagnostics`);
    assert.strictEqual(noTok.status, 403);

    // 2. Student port blocks teacher RPC createSession (403) and teacher getState (403)
    const blockedCreate = await fetch(`${sBase}/api/rpc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fn: 'createSession', args: [teacherKey, { focus: 'x' }] })
    });
    assert.strictEqual(blockedCreate.status, 403);

    const blockedTeacherState = await fetch(`${sBase}/api/rpc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fn: 'getState', args: ['', '', teacherKey] })
    });
    assert.strictEqual(blockedTeacherState.status, 403);

    // 3. Ping updates diagnostics
    const pingRes = await (await fetch(`${sBase}/api/ping`)).json();
    assert.strictEqual(pingRes.ok, true);
    const diag = await (await fetch(`${aBase}/api/admin/diagnostics`, { headers: { 'X-Admin-Token': adminToken } })).json();
    assert.strictEqual(diag.ping.count, 1);

    // 4. QR SVG endpoint returns local SVG
    const qrRes = await fetch(`${aBase}/api/admin/qr.svg?url=${encodeURIComponent(sBase)}`, {
      headers: { 'X-Admin-Token': adminToken }
    });
    assert.strictEqual(qrRes.status, 200);
    const qrBody = await qrRes.text();
    assert.ok(qrBody.startsWith('<svg '));

    // 5. Teacher creates session -> student joins -> WS receives change when teacher advances stage
    const created = await (await fetch(`${aBase}/api/admin/rpc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Admin-Token': adminToken },
      body: JSON.stringify({ fn: 'createSession', args: [teacherKey, { focus: '횡단보도 신호는 40초다', label: '3-1' }] })
    })).json();
    assert.ok(/^[A-Z]{4}$/.test(created.code));

    const ws = await connectRawWs(hub.studentPort, `/ws?code=${created.code}`);
    try {
      const joined = await (await fetch(`${sBase}/api/rpc`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fn: 'joinGroup', args: [created.code, '고래'] })
      })).json();
      assert.strictEqual(joined.name, '고래');

      const changedMsg = await ws.waitForChanged(3000);
      assert.strictEqual(changedMsg.code, created.code);
    } finally {
      ws.close();
    }
  } finally {
    await hub.stop();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function testPracticeBuild() {
  const res = buildPractice();
  const html = fs.readFileSync(res.outPath, 'utf8');
  assert.ok(html.includes('SEED_') && html.includes('pickSet_') && html.includes('qw-practice-history'));
  assert.ok(html.includes('LANGS') && html.includes('zh-CN') && html.includes('pt-BR') && html.includes('tr'));
  assert.ok(!html.includes('<?'), 'Unresolved scriptlet in practice/index.html');
  assert.ok(!html.includes('https://accounts.google.com'), 'Static practice page must have zero external dependencies');
  return res;
}

function test15LanguagesAndSeedAndRtl() {
  // 1. Verify app/i18n.js.html has exact 15 munjigi locales and 100% key + placeholder parity
  const i18nSrc = fs.readFileSync(path.join(ROOT, 'app/i18n.js.html'), 'utf8').replace(/^\s*<script>|<\/script>\s*$/g, '');
  const i18nCtx = vm.createContext({});
  vm.runInContext(i18nSrc, i18nCtx, { filename: 'app/i18n.js.html' });

  assert.deepStrictEqual(Array.from(i18nCtx.LANGS, l => l.id), EXPECTED_15_LANGS, 'LANGS order/codes must match munjigi 15 locales');
  assert.deepStrictEqual(Array.from(Object.keys(i18nCtx.I18N)), EXPECTED_15_LANGS);

  const koKeys = Object.keys(i18nCtx.I18N.ko);
  const phSet = s => {
    const out = new Set();
    for (const m of String(s).matchAll(/\{(\w+)(?:\|[^}]*)?\}/g)) out.add(m[1]);
    return out;
  };
  for (const lang of EXPECTED_15_LANGS) {
    const tbl = i18nCtx.I18N[lang];
    const keys = Object.keys(tbl);
    const missing = koKeys.filter(k => !Object.prototype.hasOwnProperty.call(tbl, k));
    const extra = keys.filter(k => !Object.prototype.hasOwnProperty.call(i18nCtx.I18N.ko, k));
    assert.strictEqual(missing.length, 0, `${lang} missing UI keys: ${missing.join(',')}`);
    assert.strictEqual(extra.length, 0, `${lang} extra UI keys: ${extra.join(',')}`);
    for (const k of koKeys) {
      assert.ok(typeof tbl[k] === 'string' && tbl[k].trim().length > 0, `${lang}.${k} must be non-empty`);
      const allowed = new Set([...phSet(i18nCtx.I18N.ko[k]), ...phSet(i18nCtx.I18N.en[k])]);
      const required = new Set([...phSet(i18nCtx.I18N.ko[k])].filter(p => phSet(i18nCtx.I18N.en[k]).has(p)));
      const got = phSet(tbl[k]);
      for (const p of got) assert.ok(allowed.has(p), `${lang}.${k} unexpected placeholder {${p}}`);
      for (const p of required) assert.ok(got.has(p), `${lang}.${k} missing placeholder {${p}}`);
    }
  }

  // 2. Verify desktop/hub-i18n.js has exact 15 locales and 100% key parity
  assert.deepStrictEqual(Object.keys(HUB_I18N), EXPECTED_15_LANGS);
  const hubKoKeys = Object.keys(HUB_I18N.ko);
  for (const lang of EXPECTED_15_LANGS) {
    const tbl = HUB_I18N[lang];
    const missing = hubKoKeys.filter(k => !Object.prototype.hasOwnProperty.call(tbl, k));
    const extra = Object.keys(tbl).filter(k => !Object.prototype.hasOwnProperty.call(HUB_I18N.ko, k));
    assert.strictEqual(missing.length, 0, `HUB_I18N.${lang} missing: ${missing.join(',')}`);
    assert.strictEqual(extra.length, 0, `HUB_I18N.${lang} extra: ${extra.join(',')}`);
  }

  // 3. Verify 15 languages x 50 Seed items + getPracticeSet on sqliteStore_ without 15-tab bloat
  const store = createSqliteStore(':memory:', null, { autoSeed: false });
  try {
    const engine = createEngine(store);
    assert.deepStrictEqual(Object.keys(TABS), ['Sessions', 'Groups', 'Questions', 'Practice_ko', 'Practice_en', 'PracticeResults']);
    for (const lang of EXPECTED_15_LANGS) {
      assert.strictEqual(engine.seed[lang].length, 50, `SEED_.${lang} must have 50 items`);
      for (const game of ['A', 'B', 'C', 'D']) {
        const set = engine.getPracticeSet(lang, game);
        assert.ok(Array.isArray(set) && set.length === 10, `getPracticeSet(${lang}, ${game}) expected 10 items`);
      }
      const saved = engine.savePracticeResult({ nickname: 'test', lang, game: 'A', score: 8, total: 10, bestStreak: 4 });
      assert.strictEqual(saved.ok, true, `savePracticeResult failed for ${lang}`);
    }
    assert.strictEqual(engine.getPracticeSet('xx', 'A').error, 'err.badInput');
  } finally {
    store.close();
  }

  // 4. Verify RTL auto-toggle in app/app.js.html setLang() (for ar/he/fa/ur vs LTR locales)
  const docEl = { lang: '', dir: '', classList: { add() {}, remove() {} } };
  const dispatched = [];
  const domCtx = vm.createContext({
    I18N: Object.assign({ ar: i18nCtx.I18N.en }, i18nCtx.I18N),
    LANGS: i18nCtx.LANGS,
    BOOT: {},
    navigator: { language: 'ko-KR' },
    localStorage: { getItem: () => null, setItem: () => {} },
    location: { protocol: 'http:', host: '127.0.0.1' },
    CustomEvent: function (name, init) { this.type = name; this.detail = init && init.detail; },
    window: { dispatchEvent: ev => dispatched.push(ev) },
    document: {
      documentElement: docEl,
      hidden: false,
      getElementById: () => ({}),
      addEventListener: () => {}
    },
    setTimeout, clearTimeout, Promise, Date, Math, JSON, Object, Array, String, Number, Boolean, RegExp
  });
  const appJs = fs.readFileSync(path.join(ROOT, 'app/app.js.html'), 'utf8').replace(/^\s*<script>|<\/script>\s*$/g, '');
  vm.runInContext(appJs, domCtx, { filename: 'app/app.js.html' });

  domCtx.setLang('ar');
  assert.strictEqual(docEl.lang, 'ar');
  assert.strictEqual(docEl.dir, 'rtl', 'Arabic must set dir=rtl');
  domCtx.setLang('ja');
  assert.strictEqual(docEl.lang, 'ja');
  assert.strictEqual(docEl.dir, 'ltr', 'Japanese must set dir=ltr');
  assert.ok(dispatched.some(e => e.type === 'qw-lang-change' && e.detail.lang === 'ja'));

  // 5. Verify macOS platform helpers and Fix #2 firewall parser (Korean/English Windows & macOS)
  assert.ok(defaultDataDir('darwin').includes('Application Support'));
  assert.strictEqual(defaultOutputName('darwin', 'arm64'), 'question-workshop-hub-macos-arm64');
  assert.strictEqual(defaultOutputName('darwin', 'x64'), 'question-workshop-hub-macos-x64');
  assert.deepStrictEqual(firewallChecklistKeys('darwin'), ['hub.fwCheck1', 'hub.fwCheck2Mac', 'hub.fwCheck3', 'hub.fwCheck4']);
  assert.deepStrictEqual(firewallChecklistKeys('win32'), ['hub.fwCheck1', 'hub.fwCheck2Win', 'hub.fwCheck3', 'hub.fwCheck4']);

  assert.strictEqual(parseFirewallState('도메인 프로필 설정:\r\n상태                                  사용 안 함\r\n', 'win32'), 'off');
  assert.strictEqual(parseFirewallState('도메인 프로필 설정:\r\n상태                                  사용\r\n', 'win32'), 'on');
  assert.strictEqual(parseFirewallState('Domain Profile Settings:\r\nState                                 OFF\r\n', 'win32'), 'off');
  assert.strictEqual(parseFirewallState('Domain Profile Settings:\r\nState                                 ON\r\n', 'win32'), 'on');
  assert.strictEqual(parseFirewallState('Firewall is disabled. (State = 0)', 'darwin'), 'off');
  assert.strictEqual(parseFirewallState('Firewall is enabled. (State = 1)', 'darwin'), 'on');
  assert.strictEqual(parseFirewallState('', 'win32'), 'unknown');

  return { langs: EXPECTED_15_LANGS.length, uiKeys: koKeys.length, hubKeys: hubKoKeys.length };
}

async function testQaRegressions() {
  // Fix #1 & #5: Student HTML sets localHub=true and practiceStorage='hub'; boot() auto-fires GET /api/ping
  const studentHtml = renderStudentHtml('ko');
  assert.ok(studentHtml.includes('"localHub":true'), 'Student hub BOOT must include localHub:true');
  assert.ok(studentHtml.includes('"practiceStorage":"hub"'), 'Student hub BOOT must set practiceStorage:"hub"');

  const pingCalls = [];
  const i18nSrc = fs.readFileSync(path.join(ROOT, 'app/i18n.js.html'), 'utf8').replace(/^\s*<script>|<\/script>\s*$/g, '');
  const appJs = fs.readFileSync(path.join(ROOT, 'app/app.js.html'), 'utf8').replace(/^\s*<script>|<\/script>\s*$/g, '');
  const practiceJs = fs.readFileSync(path.join(ROOT, 'app/practice.js.html'), 'utf8').replace(/^\s*<script>|<\/script>\s*$/g, '');
  const makeDomNode = tag => ({
    tagName: String(tag || 'DIV').toUpperCase(),
    attributes: {},
    children: [],
    classList: { add() {}, remove() {}, toggle() {} },
    setAttribute(k, v) { this.attributes[k] = v; },
    appendChild(c) { this.children.push(c); return c; },
    replaceChildren(...items) { this.children = items; },
    addEventListener() {},
    querySelector: () => null,
    querySelectorAll: () => [],
    contains: () => false
  });
  const appNode = makeDomNode('MAIN');
  const bootCtx = vm.createContext({
    BOOT: { view: '', key: '', lang: 'ko', apiUrl: '/api/rpc', wsPath: '', localHub: true, practiceStorage: 'hub' },
    fetch: (url, opts) => { pingCalls.push({ url, opts }); return Promise.resolve({ ok: true, json: async () => ({ ok: true }) }); },
    navigator: { language: 'ko-KR' },
    localStorage: { getItem: () => null, setItem: () => {} },
    location: { protocol: 'http:', host: '127.0.0.1' },
    CustomEvent: function (name, init) { this.type = name; this.detail = init && init.detail; },
    window: { dispatchEvent() {}, scrollTo() {} },
    document: {
      documentElement: { lang: '', dir: '', classList: { add() {}, remove() {} } },
      hidden: false,
      getElementById: id => (id === 'app' ? appNode : null),
      createElement: tag => makeDomNode(tag),
      createElementNS: (_, tag) => makeDomNode(tag),
      createTextNode: txt => ({ textContent: txt }),
      addEventListener() {}
    },
    setTimeout: () => 0,
    clearTimeout: () => {},
    Promise, Date, Math, JSON, Object, Array, String, Number, Boolean, RegExp
  });
  vm.runInContext(i18nSrc, bootCtx);
  vm.runInContext(appJs, bootCtx);
  vm.runInContext(practiceJs, bootCtx);
  bootCtx.boot();
  assert.strictEqual(pingCalls.length, 1, 'Student hub boot() must call /api/ping once');
  assert.strictEqual(pingCalls[0].url, '/api/ping');
  assert.strictEqual(bootCtx.practiceStorageKey('practice.savedNote'), 'practice.savedNote.hub');

  // Fix #5 & #6: Standalone practice hides #p-home on menu and uses local storage copy
  bootCtx.BOOT.practiceStorage = 'local';
  bootCtx.BOOT.standalonePractice = true;
  assert.strictEqual(bootCtx.practiceStorageKey('practice.savedNote'), 'practice.savedNote.local');
  const flattenIds = node => {
    if (!node || typeof node !== 'object') return [];
    const ids = node.attributes && node.attributes.id ? [node.attributes.id] : [];
    for (const c of (node.children || [])) ids.push(...flattenIds(c));
    return ids;
  };
  const standaloneMenuIds = flattenIds(bootCtx.renderDrillMenu());
  assert.ok(!standaloneMenuIds.includes('p-home'), 'Standalone practice menu must hide #p-home');
  bootCtx.BOOT.standalonePractice = false;
  const normalMenuIds = flattenIds(bootCtx.renderDrillMenu());
  assert.ok(normalMenuIds.includes('p-home'), 'Normal practice menu must keep #p-home');

  // Fix #7: QR modal keyboard accessibility attributes & handlers
  const teacherHtml = renderTeacherHubHtml({ teacherKey: 'k'.repeat(32), adminToken: 'a'.repeat(64) });
  assert.ok(teacherHtml.includes('role="dialog" aria-modal="true" aria-labelledby="hub-qr-title"'));
  assert.ok(teacherHtml.includes("e.key === 'Escape'") && teacherHtml.includes('qrReturnFocus'));

  // Fix #3 & #4: Structured server responses (no Korean text) + full WAL checkpoint & exports/ deletion on reset
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'qw-reset-qa-'));
  const hub = await startHub({ dataDir: tmpDir, studentPort: 0, adminPort: 0 });
  try {
    const aBase = `http://127.0.0.1:${hub.adminPort}`;
    const sBase = `http://127.0.0.1:${hub.studentPort}`;
    const adminToken = hub.getAdminToken();
    const teacherKey = hub.engine.getTeacherKey();

    // Structured diagnostics (no Korean note/checklist strings)
    const diag = await (await fetch(`${aBase}/api/admin/diagnostics`, { headers: { 'X-Admin-Token': adminToken } })).json();
    assert.ok(['on', 'off', 'unknown'].includes(diag.firewall.state));
    assert.strictEqual(diag.firewall.note, undefined, 'Diagnostics firewall must not carry hardcoded localized note');
    assert.ok(Array.isArray(diag.checklistKeys) && diag.checklistKeys.length === 4);

    // Structured Google Sheets unconfigured error (no Korean)
    const sheetsErrRes = await fetch(`${aBase}/api/admin/export/sheets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Admin-Token': adminToken },
      body: '{}'
    });
    assert.strictEqual(sheetsErrRes.status, 400);
    const sheetsErr = await sheetsErrRes.json();
    assert.strictEqual(sheetsErr.errorCode, 'GOOGLE_CLIENT_ID_MISSING');
    assert.ok(!/[가-힣]/.test(JSON.stringify(sheetsErr)), 'Sheets error payload must not hardcode Korean');

    // Write secret student data + export CSV to default dataDir/exports/csv_<local>
    const created = await (await fetch(`${aBase}/api/admin/rpc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Admin-Token': adminToken },
      body: JSON.stringify({ fn: 'createSession', args: [teacherKey, { focus: '비밀초점TOKEN99' }] })
    })).json();
    await fetch(`${sBase}/api/rpc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fn: 'joinGroup', args: [created.code, '비밀모둠99'] })
    });
    await fetch(`${aBase}/api/admin/rpc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Admin-Token': adminToken },
      body: JSON.stringify({ fn: 'setStage', args: [teacherKey, 2, { code: created.code }] })
    });
    await fetch(`${sBase}/api/rpc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fn: 'addQuestion', args: [created.code, '비밀모둠99', '지워져야할질문SECRET777?', ''] })
    });
    const csvRes = await (await fetch(`${aBase}/api/admin/export/csv`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Admin-Token': adminToken },
      body: '{}'
    })).json();
    assert.strictEqual(csvRes.ok, true);
    assert.ok(fs.existsSync(path.join(tmpDir, 'exports')));

    // Trigger reset: must VACUUM + wal_checkpoint(TRUNCATE) + remove dataDir/exports
    const resetRes = await (await fetch(`${aBase}/api/admin/data/reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Admin-Token': adminToken },
      body: '{}'
    })).json();
    assert.strictEqual(resetRes.ok, true);
    assert.strictEqual(resetRes.exportsCleared, true);
    assert.strictEqual(fs.existsSync(path.join(tmpDir, 'exports')), false, 'exports/ directory must be deleted on reset');

    const walPath = hub.dbPath + '-wal';
    if (fs.existsSync(walPath)) {
      const walSize = fs.statSync(walPath).size;
      assert.strictEqual(walSize, 0, 'WAL file must be truncated to 0 bytes after reset, got ' + walSize);
    }
    const dbBytes = fs.readFileSync(hub.dbPath);
    assert.ok(!dbBytes.includes(Buffer.from('SECRET777', 'utf8')), 'Erased question must not remain in SQLite file');
  } finally {
    await hub.stop();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function main() {
  const appTests = runAppTestsOnSqlite();
  console.log(`sqlite app/Tests.gs: passed ${appTests.passed}, failed ${appTests.failed.length}`);

  const i18nStats = test15LanguagesAndSeedAndRtl();
  console.log(`15-language i18n (${i18nStats.uiKeys} app keys, ${i18nStats.hubKeys} hub keys), 15x50 Seed API, RTL toggle & firewall parser: ok`);

  testSqliteSpecifics();
  console.log('sqlite specifics (WAL, ordering, rollback, VACUUM): ok');

  testQrAndNetwork();
  console.log('qr svg & virtual NIC filter: ok');

  testCsvExport();
  console.log('csv export (UTF-8 BOM, formula guard, local timestamps): ok');

  await testGoogleOauthAndSheetsMock();
  console.log('google OAuth (drive.file + PKCE) & Sheets backup mock: ok');

  await testDualPortHubAndWs();
  console.log('dual-port security isolation, /api/ping, QR endpoint, WebSocket: ok');

  await testQaRegressions();
  console.log('QA regressions #1-#8 (auto-ping, firewall parser, 15-lang errors, WAL+exports reset, practice text/menu, QR a11y, local CSV time): ok');

  const practiceRes = testPracticeBuild();
  console.log(`static practice/index.html build (15 langs): ok (${practiceRes.bytes} bytes)`);
}

main().catch(err => {
  console.error('FAIL:', err);
  process.exit(1);
});
