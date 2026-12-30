// Offline UTF-8 BOM CSV export (with local timestamps) and Google OAuth 2.0 (drive.file-only + PKCE) Sheets backup.
// Security invariant: OAuth access token lives in memory only by default, auto-expires on idle,
// returns structured errorCode values (no hardcoded UI locale strings), and never logs secrets or student text.
'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { TABS } = require('./sqlite-store');

const GOOGLE_DRIVE_FILE_SCOPE = 'https://www.googleapis.com/auth/drive.file';
const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const SHEETS_API_BASE = 'https://sheets.googleapis.com/v4/spreadsheets';

const CSV_TABS = ['Sessions', 'Groups', 'Questions', 'PracticeResults'];
const TIMESTAMP_COLS = new Set(['createdAt', 'stageStartedAt', 'joinedAt', 'at']);

function pad2(n) {
  return String(n).padStart(2, '0');
}

// Formats epoch milliseconds as local "YYYY-MM-DD HH:MM:SS" for Excel readability.
function formatLocalTimestamp(val) {
  if (val === null || val === undefined || val === '') return '';
  const num = typeof val === 'number' ? val : (/^\d{12,15}$/.test(String(val).trim()) ? Number(val) : NaN);
  if (!Number.isFinite(num) || num < 1e11) return val;
  const d = new Date(num);
  if (Number.isNaN(d.getTime())) return val;
  return (
    d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' +
    pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds())
  );
}

// Local-time directory timestamp: "YYYY-MM-DD_HH-MM-SS" (not UTC).
function formatLocalDirStamp(date) {
  const d = date instanceof Date ? date : new Date();
  return (
    d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + '_' +
    pad2(d.getHours()) + '-' + pad2(d.getMinutes()) + '-' + pad2(d.getSeconds())
  );
}

// Protects Excel/Sheets from interpreting exported text as a formula.
function guardFormula(val) {
  if (val === null || val === undefined) return '';
  if (typeof val === 'boolean') return val ? 'TRUE' : 'FALSE';
  if (typeof val === 'number') return String(val);
  const s = String(val);
  if (/^[=+\-@\t\r]/.test(s)) return "'" + s;
  return s;
}

function csvField(val) {
  const s = guardFormula(val);
  if (/[",\r\n]/.test(s)) {
    return '"' + s.replace(/"/g, '""') + '"';
  }
  return s;
}

function rowsToCsv(headers, rows) {
  const lines = [headers.map(csvField).join(',')];
  for (const row of rows || []) {
    lines.push(headers.map(h => {
      const raw = row[h];
      const v = TIMESTAMP_COLS.has(h) ? formatLocalTimestamp(raw) : raw;
      return csvField(v);
    }).join(','));
  }
  return '\uFEFF' + lines.join('\r\n') + '\r\n';
}

function buildCsvBundle(store) {
  const files = {};
  for (const tabName of CSV_TABS) {
    files[tabName + '.csv'] = rowsToCsv(TABS[tabName], store.rows(tabName));
  }
  return files;
}

function writeCsvBundleToDir(store, targetDir) {
  fs.mkdirSync(targetDir, { recursive: true });
  const bundle = buildCsvBundle(store);
  const written = [];
  for (const [name, content] of Object.entries(bundle)) {
    const filePath = path.join(targetDir, name);
    fs.writeFileSync(filePath, content, 'utf8');
    written.push(filePath);
  }
  return { dir: targetDir, files: written };
}

function base64Url(buf) {
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function createPkcePair() {
  const verifier = base64Url(crypto.randomBytes(32));
  const challenge = base64Url(crypto.createHash('sha256').update(verifier).digest());
  return { verifier, challenge, method: 'S256' };
}

function toSheetValues(headers, rows) {
  const out = [headers.slice()];
  for (const row of rows || []) {
    out.push(headers.map(h => {
      const v = row[h];
      if (v === undefined || v === null) return '';
      if (typeof v === 'boolean' || typeof v === 'number') return v;
      return String(v);
    }));
  }
  return out;
}

function makeCodedError(errorCode, detail) {
  const err = new Error(detail || errorCode);
  err.code = errorCode;
  err.errorCode = errorCode;
  return err;
}

function createGoogleBackupClient(opts) {
  const options = opts || {};
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const openBrowser = options.openBrowser || null;
  const idleMs = Number(options.idleMs || 30 * 60 * 1000);
  const authBaseUrl = options.authBaseUrl || GOOGLE_AUTH_URL;
  const tokenUrl = options.tokenUrl || GOOGLE_TOKEN_URL;
  const sheetsApiBase = options.sheetsApiBase || SHEETS_API_BASE;

  let clientId = String(options.clientId || process.env.QW_GOOGLE_CLIENT_ID || '').trim();
  let clientSecret = String(options.clientSecret || process.env.QW_GOOGLE_CLIENT_SECRET || '').trim();

  // Memory-only OAuth state (never persisted to disk by default).
  let accessToken = '';
  let expiresAt = 0;
  let lastUsedAt = 0;
  let activeCallbackServer = null;

  function clearToken() {
    accessToken = '';
    expiresAt = 0;
    lastUsedAt = 0;
  }

  function hasValidToken(nowMs) {
    const now = nowMs || Date.now();
    if (!accessToken) return false;
    if (now >= expiresAt) {
      clearToken();
      return false;
    }
    if (lastUsedAt && now - lastUsedAt > idleMs) {
      clearToken();
      return false;
    }
    return true;
  }

  function status(nowMs) {
    const connected = hasValidToken(nowMs);
    return {
      configured: Boolean(clientId),
      scope: GOOGLE_DRIVE_FILE_SCOPE,
      connected,
      tokenStorage: 'memory-only',
      expiresInSec: connected ? Math.max(0, Math.floor((expiresAt - (nowMs || Date.now())) / 1000)) : 0
    };
  }

  function closeCallbackServer() {
    if (activeCallbackServer) {
      try { activeCallbackServer.close(); } catch (_) {}
      activeCallbackServer = null;
    }
  }

  function authorizeInteractive(timeoutMs) {
    if (!clientId) {
      return Promise.reject(makeCodedError('GOOGLE_CLIENT_ID_MISSING', 'QW_GOOGLE_CLIENT_ID is not configured'));
    }
    closeCallbackServer();

    const pkce = createPkcePair();
    const state = base64Url(crypto.randomBytes(16));

    return new Promise((resolve, reject) => {
      let settled = false;
      const finish = (err, val) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        closeCallbackServer();
        if (err) reject(err);
        else resolve(val);
      };

      const srv = http.createServer((req, res) => {
        const parsed = new URL(req.url || '/', 'http://127.0.0.1');
        if (parsed.pathname !== '/oauth/callback') {
          res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Not found');
          return;
        }
        const errParam = parsed.searchParams.get('error');
        const gotState = parsed.searchParams.get('state');
        const code = parsed.searchParams.get('code');
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        if (errParam || !code || gotState !== state) {
          res.end('<!doctype html><meta charset="utf-8"><title>Question Workshop</title><h1>Sign-in cancelled</h1><p>You can close this tab and return to Question Workshop Hub.</p>');
          finish(makeCodedError('GOOGLE_OAUTH_CANCELLED', errParam || 'Invalid OAuth callback state or code'));
          return;
        }
        res.end('<!doctype html><meta charset="utf-8"><title>Question Workshop</title><h1>Connected</h1><p>You can close this tab and return to Question Workshop Hub.</p>');
        finish(null, { code, redirectUri, verifier: pkce.verifier });
      });
      activeCallbackServer = srv;

      let redirectUri = '';
      const timer = setTimeout(() => {
        finish(makeCodedError('GOOGLE_OAUTH_TIMEOUT', 'OAuth login timed out'));
      }, Number(timeoutMs || 180000));
      timer.unref();

      srv.listen(0, '127.0.0.1', () => {
        const addr = srv.address();
        redirectUri = `http://127.0.0.1:${addr.port}/oauth/callback`;
        const params = new URLSearchParams({
          client_id: clientId,
          redirect_uri: redirectUri,
          response_type: 'code',
          scope: GOOGLE_DRIVE_FILE_SCOPE,
          code_challenge: pkce.challenge,
          code_challenge_method: pkce.method,
          state,
          prompt: 'consent'
        });
        const authUrl = `${authBaseUrl}?${params.toString()}`;
        if (typeof openBrowser === 'function') {
          try {
            openBrowser(authUrl);
          } catch (err) {
            finish(makeCodedError('GOOGLE_OAUTH_CANCELLED', err && err.message));
          }
        }
      });
      srv.on('error', err => finish(makeCodedError('GOOGLE_OAUTH_CANCELLED', err && err.message)));
    }).then(async ({ code, redirectUri, verifier }) => {
      const form = new URLSearchParams({
        client_id: clientId,
        code,
        code_verifier: verifier,
        grant_type: 'authorization_code',
        redirect_uri: redirectUri
      });
      if (clientSecret) form.set('client_secret', clientSecret);
      const res = await fetchImpl(tokenUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: form.toString()
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.access_token) {
        throw makeCodedError('GOOGLE_TOKEN_EXCHANGE_FAILED', json.error_description || json.error || 'Token exchange failed');
      }
      const grantedScopes = String(json.scope || GOOGLE_DRIVE_FILE_SCOPE).split(/\s+/);
      if (!grantedScopes.includes(GOOGLE_DRIVE_FILE_SCOPE)) {
        throw makeCodedError('GOOGLE_SCOPE_MISSING', 'Required drive.file scope was not granted');
      }
      const now = Date.now();
      accessToken = json.access_token;
      expiresAt = now + Math.max(60, Number(json.expires_in || 3600) - 30) * 1000;
      lastUsedAt = now;
      return { connected: true };
    });
  }

  async function sheetsApi(method, url, body) {
    if (!hasValidToken()) throw makeCodedError('GOOGLE_OAUTH_CANCELLED', 'Not authenticated with Google');
    lastUsedAt = Date.now();
    const res = await fetchImpl(url, {
      method,
      headers: {
        Authorization: 'Bearer ' + accessToken,
        'Content-Type': 'application/json'
      },
      body: body ? JSON.stringify(body) : undefined
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = (json.error && json.error.message) || res.statusText || 'Sheets API error';
      const err = makeCodedError('GOOGLE_SHEETS_API_ERROR', msg);
      err.status = res.status;
      throw err;
    }
    return json;
  }

  async function backupToSheets(store, optsBackup) {
    const o = optsBackup || {};
    const oneShot = o.oneShot !== false;
    if (!hasValidToken()) {
      await authorizeInteractive(o.timeoutMs);
    }

    try {
      let spreadsheetId = o.createNew ? '' : (store.prop('BACKUP_SHEET_ID') || '');
      const tabNames = Object.keys(TABS);
      if (!spreadsheetId) {
        const stamp = formatLocalDirStamp(new Date()).slice(0, 10);
        const created = await sheetsApi('POST', sheetsApiBase, {
          properties: { title: `Question Workshop Backup (${stamp})` },
          sheets: tabNames.map(title => ({ properties: { title } }))
        });
        spreadsheetId = created.spreadsheetId;
        if (!spreadsheetId) throw makeCodedError('GOOGLE_SHEETS_API_ERROR', 'Missing spreadsheetId');
        store.setProp('BACKUP_SHEET_ID', spreadsheetId);
      }

      await sheetsApi('POST', `${sheetsApiBase}/${encodeURIComponent(spreadsheetId)}/values:batchClear`, {
        ranges: tabNames.map(name => `${name}!A:Z`)
      });

      const data = tabNames.map(name => ({
        range: `${name}!A1`,
        majorDimension: 'ROWS',
        values: toSheetValues(TABS[name], store.rows(name))
      }));

      await sheetsApi('POST', `${sheetsApiBase}/${encodeURIComponent(spreadsheetId)}/values:batchUpdate`, {
        valueInputOption: 'RAW',
        data
      });

      const counts = {};
      for (const name of tabNames) counts[name] = store.rows(name).length;
      return {
        spreadsheetId,
        url: `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`,
        counts,
        tokenCleared: oneShot
      };
    } finally {
      if (oneShot) clearToken();
    }
  }

  return {
    scope: GOOGLE_DRIVE_FILE_SCOPE,
    status,
    authorizeInteractive,
    backupToSheets,
    logout() {
      clearToken();
      closeCallbackServer();
    },
    setClientConfig(id, secret) {
      clientId = String(id || '').trim();
      clientSecret = String(secret || '').trim();
    },
    _setTestToken(token, ttlSec) {
      accessToken = token;
      const now = Date.now();
      expiresAt = now + Number(ttlSec || 300) * 1000;
      lastUsedAt = now;
    }
  };
}

module.exports = {
  GOOGLE_DRIVE_FILE_SCOPE,
  CSV_TABS,
  TIMESTAMP_COLS,
  formatLocalTimestamp,
  formatLocalDirStamp,
  guardFormula,
  rowsToCsv,
  buildCsvBundle,
  writeCsvBundleToDir,
  createPkcePair,
  toSheetValues,
  createGoogleBackupClient
};
