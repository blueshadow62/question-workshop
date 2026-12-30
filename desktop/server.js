// Dual-port classroom hub server:
// - Student server (0.0.0.0:<studentPort>): strict 6-RPC student whitelist, GET /api/ping, WS /ws.
// - Admin server (127.0.0.1:<adminPort>): 32-byte random X-Admin-Token, Host header guard,
//   teacher RPCs, QR SVG, network diagnostics, CSV & Google drive.file backup, VACUUM reset, shutdown.
'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { createEngine } = require('./engine');
const { writeCsvBundleToDir, formatLocalDirStamp, createGoogleBackupClient } = require('./export');
const { listCandidateIps, findOpenPort, checkPlatformFirewall, firewallChecklistKeys } = require('./network');
const { renderQrSvg } = require('./qr');
const { createSqliteStore } = require('./sqlite-store');
const { renderStudentHtml, renderTeacherHubHtml } = require('./ui');
const { attachWebSocket } = require('./ws');

const STUDENT_RPC_WHITELIST = new Set([
  'joinGroup',
  'getState',
  'addQuestion',
  'saveGroupWork',
  'getPracticeSet',
  'savePracticeResult'
]);

const ADMIN_RPC_WHITELIST = new Set([
  'createSession',
  'setStage',
  'getState'
]);

const MAX_BODY_BYTES = 64 * 1024;

function setSecurityHeaders(res, allowFrame) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  if (!allowFrame) res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Cache-Control', 'no-store');
}

function sendJson(res, status, obj) {
  setSecurityHeaders(res);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(obj));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', chunk => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('Body too large'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (_) {
        reject(Object.assign(new Error('Invalid JSON'), { status: 400 }));
      }
    });
    req.on('error', err => reject(err));
  });
}

function timingSafeEqualStr(a, b) {
  const ba = Buffer.from(String(a || ''), 'utf8');
  const bb = Buffer.from(String(b || ''), 'utf8');
  if (ba.length !== bb.length || ba.length === 0) return false;
  return crypto.timingSafeEqual(ba, bb);
}

function isLocalhostHeader(hostHeader) {
  const h = String(hostHeader || '').toLowerCase();
  return /^(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/.test(h);
}

function createRateLimiter(maxPerMin) {
  const buckets = new Map();
  const limit = Number(maxPerMin || 240);
  return function allow(ip) {
    const key = String(ip || 'unknown');
    const now = Date.now();
    let b = buckets.get(key);
    if (!b || now - b.start > 60000) {
      b = { start: now, count: 0 };
      buckets.set(key, b);
    }
    b.count++;
    return b.count <= limit;
  };
}

async function startHub(opts) {
  const options = opts || {};
  const dataDir = options.dataDir || path.join(
    process.env.LOCALAPPDATA || os.tmpdir(),
    'QuestionWorkshop'
  );
  const dbPath = options.dbPath || path.join(dataDir, 'workshop.sqlite');
  const store = createSqliteStore(dbPath, null, { autoSeed: false });
  const engine = createEngine(store);

  const adminToken = crypto.randomBytes(32).toString('hex');
  const studentBindHost = options.studentHost || '0.0.0.0';
  const studentPortPref = options.studentPort !== undefined ? Number(options.studentPort) : 41730;
  const adminPortPref = options.adminPort !== undefined ? Number(options.adminPort) : 41830;

  const studentPortToUse = studentPortPref === 0 ? 0 : await findOpenPort(studentBindHost, studentPortPref, 50);
  const adminPortToUse = adminPortPref === 0 ? 0 : await findOpenPort('127.0.0.1', adminPortPref, 50);

  const googleBackup = createGoogleBackupClient({
    clientId: options.googleClientId,
    clientSecret: options.googleClientSecret,
    openBrowser: options.openBrowser,
    fetchImpl: options.fetchImpl,
    idleMs: options.idleMs
  });

  const pingState = { count: 0, lastAt: 0 };
  const allowStudentRate = createRateLimiter(options.rateLimitPerMin || 300);
  let rev = 1;
  let firewallCache = null;
  let stopping = false;

  // Placeholder references assigned after servers are created
  let studentWs = null;
  let adminWs = null;

  function notifyChange(code) {
    rev++;
    if (studentWs) studentWs.broadcastChange(code || '*', rev);
    if (adminWs) adminWs.broadcastChange(code || '*', rev);
  }

  // ---- Student Server (0.0.0.0:<studentPort>) ----
  const studentServer = http.createServer(async (req, res) => {
    if (!allowStudentRate(req.socket && req.socket.remoteAddress)) {
      return sendJson(res, 429, { error: 'err.busy' });
    }
    let parsed;
    try {
      parsed = new URL(req.url || '/', 'http://127.0.0.1');
    } catch (_) {
      return sendJson(res, 400, { error: 'err.badInput' });
    }

    if (req.method === 'GET' && parsed.pathname === '/api/ping') {
      pingState.count++;
      pingState.lastAt = Date.now();
      return sendJson(res, 200, { ok: true, count: pingState.count, at: pingState.lastAt });
    }

    if (req.method === 'GET' && (parsed.pathname === '/' || parsed.pathname === '/index.html')) {
      setSecurityHeaders(res);
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(renderStudentHtml(parsed.searchParams.get('lang')));
      return;
    }

    if (req.method === 'POST' && parsed.pathname === '/api/rpc') {
      let body;
      try {
        body = await readJsonBody(req);
      } catch (err) {
        return sendJson(res, err.status || 400, { error: 'err.badInput' });
      }
      const fn = String(body.fn || '');
      const args = Array.isArray(body.args) ? body.args : [];
      if (!STUDENT_RPC_WHITELIST.has(fn)) {
        return sendJson(res, 403, { error: 'err.forbidden' });
      }
      // Enforce student-only getState: group name MUST be non-empty and teacher key is stripped.
      if (fn === 'getState') {
        const groupName = String(args[1] === undefined || args[1] === null ? '' : args[1]).trim();
        if (!groupName) {
          return sendJson(res, 403, { error: 'err.forbidden' });
        }
        const out = engine.getState(args[0], groupName, '');
        return sendJson(res, 200, out);
      }
      if (fn === 'joinGroup') {
        const out = engine.joinGroup(args[0], args[1]);
        if (out && !out.error) notifyChange(args[0]);
        return sendJson(res, 200, out);
      }
      if (fn === 'addQuestion') {
        const out = engine.addQuestion(args[0], args[1], args[2], args[3]);
        if (out && !out.error) notifyChange(args[0]);
        return sendJson(res, 200, out);
      }
      if (fn === 'saveGroupWork') {
        const out = engine.saveGroupWork(args[0], args[1], args[2]);
        if (out && !out.error) notifyChange(args[0]);
        return sendJson(res, 200, out);
      }
      if (fn === 'getPracticeSet') {
        return sendJson(res, 200, engine.getPracticeSet(args[0], args[1]));
      }
      if (fn === 'savePracticeResult') {
        return sendJson(res, 200, engine.savePracticeResult(args[0]));
      }
      return sendJson(res, 403, { error: 'err.forbidden' });
    }

    // Explicitly block any admin route attempt on the student port.
    if (parsed.pathname.startsWith('/api/admin') || parsed.pathname === '/teacher') {
      return sendJson(res, 403, { error: 'err.forbidden' });
    }

    sendJson(res, 404, { error: 'err.notFound' });
  });

  // ---- Admin Server (127.0.0.1:<adminPort> ONLY) ----
  const adminServer = http.createServer(async (req, res) => {
    if (!isLocalhostHeader(req.headers.host)) {
      return sendJson(res, 403, { error: 'err.forbidden' });
    }
    let parsed;
    try {
      parsed = new URL(req.url || '/', 'http://127.0.0.1');
    } catch (_) {
      return sendJson(res, 400, { error: 'err.badInput' });
    }

    if (req.method === 'GET' && (parsed.pathname === '/' || parsed.pathname === '/teacher')) {
      setSecurityHeaders(res);
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(renderTeacherHubHtml({ teacherKey: engine.getTeacherKey(), adminToken }));
      return;
    }

    // Every /api/admin/* endpoint requires X-Admin-Token (or ?token= for <img> SVG QR).
    const suppliedToken = req.headers['x-admin-token'] ||
      (req.method === 'GET' && parsed.pathname === '/api/admin/qr.svg' ? parsed.searchParams.get('token') : '');
    if (!timingSafeEqualStr(suppliedToken, adminToken)) {
      return sendJson(res, 403, { error: 'err.forbidden' });
    }

    if (req.method === 'GET' && parsed.pathname === '/api/admin/qr.svg') {
      const targetUrl = String(parsed.searchParams.get('url') || '').slice(0, 200);
      if (!targetUrl) return sendJson(res, 400, { error: 'err.badInput' });
      try {
        const svg = renderQrSvg(targetUrl, { label: '학생 접속 QR 코드' });
        setSecurityHeaders(res);
        res.writeHead(200, { 'Content-Type': 'image/svg+xml; charset=utf-8' });
        res.end(svg);
      } catch (err) {
        sendJson(res, 400, { error: 'err.badInput', message: err.message });
      }
      return;
    }

    if (req.method === 'GET' && parsed.pathname === '/api/admin/diagnostics') {
      if (!firewallCache) firewallCache = await checkPlatformFirewall();
      const sPort = studentServer.address().port;
      return sendJson(res, 200, {
        studentPort: sPort,
        adminPort: adminServer.address().port,
        network: listCandidateIps(),
        firewall: firewallCache,
        checklistKeys: firewallChecklistKeys(firewallCache.platform),
        ping: { count: pingState.count, lastAt: pingState.lastAt },
        wsClients: { student: studentWs.clientCount(), admin: adminWs.clientCount() },
        google: googleBackup.status()
      });
    }

    if (req.method === 'POST' && parsed.pathname === '/api/admin/rpc') {
      let body;
      try {
        body = await readJsonBody(req);
      } catch (err) {
        return sendJson(res, err.status || 400, { error: 'err.badInput' });
      }
      const fn = String(body.fn || '');
      const args = Array.isArray(body.args) ? body.args : [];
      if (!ADMIN_RPC_WHITELIST.has(fn)) {
        return sendJson(res, 403, { error: 'err.forbidden' });
      }
      if (fn === 'createSession') {
        const out = engine.createSession(args[0], args[1]);
        if (out && !out.error) notifyChange(out.code);
        return sendJson(res, 200, out);
      }
      if (fn === 'setStage') {
        const out = engine.setStage(args[0], args[1], args[2]);
        if (out && !out.error) notifyChange(out.code);
        return sendJson(res, 200, out);
      }
      if (fn === 'getState') {
        return sendJson(res, 200, engine.getState(args[0], args[1], args[2]));
      }
      return sendJson(res, 403, { error: 'err.forbidden' });
    }

    if (req.method === 'POST' && parsed.pathname === '/api/admin/export/csv') {
      let body = {};
      try { body = await readJsonBody(req); } catch (_) {}
      const stamp = formatLocalDirStamp(new Date());
      const baseDir = body.dir && typeof body.dir === 'string'
        ? body.dir
        : path.join(dataDir, 'exports', 'csv_' + stamp);
      try {
        const result = writeCsvBundleToDir(store, baseDir);
        return sendJson(res, 200, { ok: true, dir: result.dir, files: result.files });
      } catch (err) {
        return sendJson(res, 500, { error: 'err.server', errorCode: 'CSV_EXPORT_FAILED', detail: err.message });
      }
    }

    if (req.method === 'POST' && parsed.pathname === '/api/admin/export/sheets') {
      let body = {};
      try { body = await readJsonBody(req); } catch (_) {}
      try {
        const result = await googleBackup.backupToSheets(store, {
          oneShot: body.oneShot !== false,
          createNew: Boolean(body.createNew)
        });
        return sendJson(res, 200, Object.assign({ ok: true }, result));
      } catch (err) {
        const errorCode = err.errorCode || err.code || 'GOOGLE_SHEETS_API_ERROR';
        const status = errorCode === 'GOOGLE_CLIENT_ID_MISSING' ? 400 : 502;
        return sendJson(res, status, { error: errorCode, errorCode, detail: err.message });
      }
    }

    if (req.method === 'POST' && parsed.pathname === '/api/admin/auth/logout') {
      googleBackup.logout();
      return sendJson(res, 200, { ok: true, google: googleBackup.status() });
    }

    if (req.method === 'POST' && parsed.pathname === '/api/admin/data/reset') {
      const resReset = store.resetUserData();
      const exportsDir = path.resolve(dataDir, 'exports');
      const resolvedDataDir = path.resolve(dataDir);
      let exportsCleared = false;
      if (exportsDir.startsWith(resolvedDataDir + path.sep) && fs.existsSync(exportsDir)) {
        fs.rmSync(exportsDir, { recursive: true, force: true });
        exportsCleared = true;
      }
      notifyChange('*');
      return sendJson(res, 200, { ok: true, rotated: Boolean(resReset.teacherKey), exportsCleared });
    }

    if (req.method === 'POST' && parsed.pathname === '/api/admin/shutdown') {
      sendJson(res, 200, { ok: true });
      setTimeout(() => {
        stop().then(() => {
          if (typeof options.onShutdown === 'function') options.onShutdown();
        });
      }, 50);
      return;
    }

    sendJson(res, 404, { error: 'err.notFound' });
  });

  studentWs = attachWebSocket(studentServer, { path: '/ws' });
  adminWs = attachWebSocket(adminServer, {
    path: '/ws',
    authorize: (req, parsed) => isLocalhostHeader(req.headers.host) && timingSafeEqualStr(parsed.searchParams.get('token'), adminToken)
  });

  await new Promise((resolve, reject) => {
    studentServer.once('error', reject);
    studentServer.listen(studentPortToUse, studentBindHost, resolve);
  });
  await new Promise((resolve, reject) => {
    adminServer.once('error', reject);
    adminServer.listen(adminPortToUse, '127.0.0.1', resolve);
  });

  const actualStudentPort = studentServer.address().port;
  const actualAdminPort = adminServer.address().port;

  // Periodic idle check so any held OAuth token expires cleanly even without admin HTTP traffic.
  const idleGuard = setInterval(() => {
    googleBackup.status();
  }, 60000);
  idleGuard.unref();

  async function stop() {
    if (stopping) return;
    stopping = true;
    clearInterval(idleGuard);
    googleBackup.logout();
    studentWs.closeAll();
    adminWs.closeAll();
    await Promise.all([
      new Promise(r => studentServer.close(() => r())),
      new Promise(r => adminServer.close(() => r()))
    ]);
    store.close();
  }

  return {
    studentPort: actualStudentPort,
    adminPort: actualAdminPort,
    adminUrl: `http://127.0.0.1:${actualAdminPort}/`,
    dataDir,
    dbPath,
    store,
    engine,
    googleBackup,
    // Expose token only in-process for tests; never written to logs.
    getAdminToken: () => adminToken,
    stop
  };
}

module.exports = {
  STUDENT_RPC_WHITELIST,
  ADMIN_RPC_WHITELIST,
  startHub
};
