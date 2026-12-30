// SQLite-backed store implementing the exact contract of app/Store.gs and app/MemStore.gs.
// Uses Node.js built-in node:sqlite (DatabaseSync), WAL mode, rowid ASC ordering, and BEGIN IMMEDIATE transactions.
'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const TABS = {
  Sessions: [
    'code', 'createdAt', 'status', 'focus', 'imageUrl', 'produceSec',
    'priorityPrompt', 'pickCount', 'stage', 'stageStartedAt', 'nextSteps',
    'label', 'round', 'parts'
  ],
  Groups: [
    'code', 'name', 'joinedAt', 'hardRule', 'hardRuleWhy',
    'closedPros', 'closedCons', 'openPros', 'openCons', 'priorityWhy', 'reflection'
  ],
  Questions: ['code', 'group', 'no', 'text', 'kind', 'fromNo', 'priority', 'at'],
  Practice_ko: ['game', 'prompt', 'answer', 'sample1', 'sample2', 'note'],
  Practice_en: ['game', 'prompt', 'answer', 'sample1', 'sample2', 'note'],
  PracticeResults: ['at', 'nickname', 'lang', 'game', 'score', 'total', 'bestStreak']
};

const USER_TABS = ['Sessions', 'Groups', 'Questions', 'PracticeResults'];

function quoteIdent(name) {
  return '"' + String(name).replace(/"/g, '""') + '"';
}

// Preserves JS primitive types (boolean, number, string) losslessly across SQLite TEXT storage.
function encodeCell(v) {
  if (v === undefined || v === null || v === '') return JSON.stringify('');
  return JSON.stringify(v);
}

function decodeCell(raw) {
  if (raw === null || raw === undefined) return '';
  if (typeof raw !== 'string') return raw;
  try {
    return JSON.parse(raw);
  } catch (_) {
    return raw;
  }
}

function makeTeacherKey() {
  return crypto.randomBytes(16).toString('hex');
}

function createSqliteStore(dbPath, seedData, opts) {
  const options = opts || {};
  const isMemory = dbPath === ':memory:';
  if (!isMemory) {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }
  const db = new DatabaseSync(dbPath);
  if (!isMemory) {
    db.exec('PRAGMA journal_mode = WAL;');
    db.exec('PRAGMA synchronous = NORMAL;');
  }
  db.exec('PRAGMA busy_timeout = 5000;');

  function runTx(fn) {
    db.exec('BEGIN IMMEDIATE');
    try {
      const result = fn();
      db.exec('COMMIT');
      return result;
    } catch (err) {
      try { db.exec('ROLLBACK'); } catch (_) {}
      throw err;
    }
  }

  runTx(() => {
    for (const [tabName, cols] of Object.entries(TABS)) {
      const colDefs = cols.map(c => `${quoteIdent(c)} TEXT NOT NULL DEFAULT '""'`).join(', ');
      db.exec(`CREATE TABLE IF NOT EXISTS ${quoteIdent(tabName)} (${colDefs});`);
      if (cols.includes('code')) {
        db.exec(`CREATE INDEX IF NOT EXISTS ${quoteIdent('idx_' + tabName + '_code')} ON ${quoteIdent(tabName)} (${quoteIdent('code')});`);
      }
    }
    db.exec('CREATE TABLE IF NOT EXISTS "Meta" ("key" TEXT PRIMARY KEY, "value" TEXT NOT NULL);');
  });

  if (options.initialProps && typeof options.initialProps === 'object') {
    runTx(() => {
      const stmt = db.prepare('INSERT OR REPLACE INTO "Meta" ("key", "value") VALUES (?, ?)');
      for (const [k, v] of Object.entries(options.initialProps)) {
        if (v !== undefined && v !== null) stmt.run(String(k), String(v));
      }
    });
  }

  const getPropStmt = db.prepare('SELECT "value" FROM "Meta" WHERE "key" = ?');
  const setPropStmt = db.prepare('INSERT OR REPLACE INTO "Meta" ("key", "value") VALUES (?, ?)');
  const delPropStmt = db.prepare('DELETE FROM "Meta" WHERE "key" = ?');

  if (!options.skipTeacherKeyInit && !getPropStmt.get('TEACHER_KEY')) {
    setPropStmt.run('TEACHER_KEY', makeTeacherKey());
  }

  if (options.autoSeed !== false && seedData) {
    seedPractice(seedData);
  }

  function assertTab(name) {
    if (!Object.prototype.hasOwnProperty.call(TABS, name)) {
      throw new Error('Unknown table: ' + name);
    }
    return TABS[name];
  }

  function seedPractice(seed) {
    if (!seed) return;
    runTx(() => {
      for (const lang of ['ko', 'en']) {
        const tabName = 'Practice_' + lang;
        const cols = TABS[tabName];
        const existing = db.prepare(`SELECT COUNT(*) AS cnt FROM ${quoteIdent(tabName)}`).get();
        if (existing && Number(existing.cnt) > 0) continue;
        const rows = seed[lang] || [];
        if (!rows.length) continue;
        const placeholders = cols.map(() => '?').join(', ');
        const colSql = cols.map(quoteIdent).join(', ');
        const insert = db.prepare(`INSERT INTO ${quoteIdent(tabName)} (${colSql}) VALUES (${placeholders})`);
        for (const r of rows) {
          insert.run(...cols.map((_, i) => encodeCell(r[i] === undefined ? '' : r[i])));
        }
      }
    });
  }

  function decodeRow(cols, rawRow) {
    const out = {};
    for (const c of cols) {
      out[c] = decodeCell(rawRow[c]);
    }
    return out;
  }

  function rows(name, code) {
    const cols = assertTab(name);
    const colSql = cols.map(quoteIdent).join(', ');
    if (code === undefined) {
      const list = db.prepare(`SELECT ${colSql} FROM ${quoteIdent(name)} ORDER BY rowid ASC`).all();
      return list.map(r => decodeRow(cols, r));
    }
    if (!cols.includes('code')) {
      return [];
    }
    // Filter by code in SQL when possible; also tolerate string/number match like MemStore.gs.
    const want = String(code);
    const list = db.prepare(
      `SELECT ${colSql} FROM ${quoteIdent(name)} WHERE ${quoteIdent('code')} = ? ORDER BY rowid ASC`
    ).all(encodeCell(want));
    if (list.length > 0) {
      return list.map(r => decodeRow(cols, r));
    }
    // Fallback if a numeric code was stored in a test.
    const all = db.prepare(`SELECT ${colSql} FROM ${quoteIdent(name)} ORDER BY rowid ASC`).all();
    return all.map(r => decodeRow(cols, r)).filter(r => String(r.code) === want);
  }

  function append(name, obj) {
    const cols = assertTab(name);
    const colSql = cols.map(quoteIdent).join(', ');
    const placeholders = cols.map(() => '?').join(', ');
    const values = cols.map(c => encodeCell(obj[c] === undefined ? '' : obj[c]));
    runTx(() => {
      db.prepare(`INSERT INTO ${quoteIdent(name)} (${colSql}) VALUES (${placeholders})`).run(...values);
    });
  }

  function update(name, match, patch) {
    const cols = assertTab(name);
    const colSql = cols.map(quoteIdent).join(', ');
    const matchKeys = Object.keys(match || {});
    return runTx(() => {
      const rawRows = db.prepare(`SELECT rowid AS _rowid_, ${colSql} FROM ${quoteIdent(name)} ORDER BY rowid ASC`).all();
      let changed = 0;
      for (const raw of rawRows) {
        const obj = decodeRow(cols, raw);
        const isMatch = matchKeys.every(k => String(obj[k]) === String(match[k]));
        if (!isMatch) continue;
        const p = typeof patch === 'function' ? patch(Object.assign({}, obj)) : patch;
        if (!p || typeof p !== 'object') continue;
        const setCols = Object.keys(p).filter(k => cols.includes(k));
        if (!setCols.length) continue;
        const setSql = setCols.map(c => `${quoteIdent(c)} = ?`).join(', ');
        const params = setCols.map(c => encodeCell(p[c]));
        params.push(raw._rowid_);
        db.prepare(`UPDATE ${quoteIdent(name)} SET ${setSql} WHERE rowid = ?`).run(...params);
        changed++;
      }
      return changed;
    });
  }

  function prop(name) {
    const row = getPropStmt.get(String(name));
    return row ? row.value : undefined;
  }

  function setProp(name, value) {
    if (value === undefined || value === null) {
      delPropStmt.run(String(name));
    } else {
      setPropStmt.run(String(name), String(value));
    }
  }

  function rotateTeacherKey() {
    const next = makeTeacherKey();
    setProp('TEACHER_KEY', next);
    return next;
  }

  function deleteSession(code) {
    const want = String(code || '').trim().toUpperCase();
    if (!want) return 0;
    const encoded = encodeCell(want);
    return runTx(() => {
      let count = 0;
      for (const tabName of ['Sessions', 'Groups', 'Questions']) {
        const res = db.prepare(`DELETE FROM ${quoteIdent(tabName)} WHERE ${quoteIdent('code')} = ?`).run(encoded);
        count += Number(res.changes || 0);
      }
      return count;
    });
  }

  function resetUserData() {
    runTx(() => {
      for (const tabName of USER_TABS) {
        db.exec(`DELETE FROM ${quoteIdent(tabName)};`);
      }
      delPropStmt.run('BACKUP_SHEET_ID');
    });
    const newKey = rotateTeacherKey();
    db.exec('VACUUM;');
    // Truncate the WAL file after VACUUM so erased student text cannot linger inside workshop.sqlite-wal.
    if (!isMemory) {
      db.exec('PRAGMA wal_checkpoint(TRUNCATE);');
    }
    return { teacherKey: newKey };
  }

  function exportAll() {
    const out = {};
    for (const tabName of Object.keys(TABS)) {
      out[tabName] = rows(tabName);
    }
    return out;
  }

  function close() {
    try {
      db.close();
    } catch (_) {}
  }

  return {
    TABS,
    dbPath,
    rows,
    append,
    update,
    prop,
    setProp,
    rotateTeacherKey,
    deleteSession,
    resetUserData,
    exportAll,
    seedPractice,
    close
  };
}

module.exports = {
  TABS,
  USER_TABS,
  createSqliteStore,
  makeTeacherKey
};
