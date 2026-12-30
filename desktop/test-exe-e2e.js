// End-to-end verification against the actual compiled Node.js v26 SEA binary
// (desktop/dist/question-workshop-hub.exe) using an isolated temporary data directory.
'use strict';

const assert = require('node:assert');
const { spawn } = require('node:child_process');
const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');

const { defaultOutputName } = require('./build-exe');

const EXE_PATH = process.env.QW_EXE_PATH
  ? path.resolve(process.env.QW_EXE_PATH)
  : path.join(__dirname, 'dist', defaultOutputName(process.platform, process.arch));

function connectWs(port, wsPath) {
  return new Promise((resolve, reject) => {
    const req = http.request({
      host: '127.0.0.1',
      port,
      path: wsPath,
      headers: {
        Connection: 'Upgrade',
        Upgrade: 'websocket',
        'Sec-WebSocket-Version': '13',
        'Sec-WebSocket-Key': crypto.randomBytes(16).toString('base64')
      }
    });
    req.on('upgrade', (res, socket, head) => {
      const msgs = [];
      let buf = Buffer.from(head || []);
      const drain = () => {
        while (buf.length >= 2) {
          const opcode = buf[0] & 0x0f;
          let len = buf[1] & 0x7f;
          let off = 2;
          if (len === 126) { if (buf.length < 4) return; len = buf.readUInt16BE(2); off = 4; }
          if (buf.length < off + len) return;
          const p = buf.subarray(off, off + len);
          buf = buf.subarray(off + len);
          if (opcode === 0x01) {
            try { msgs.push(JSON.parse(p.toString('utf8'))); } catch (_) {}
          }
        }
      };
      drain();
      socket.on('data', c => { buf = Buffer.concat([buf, c]); drain(); });
      resolve({
        msgs,
        waitFor(pred, ms) {
          return new Promise((ok, fail) => {
            const t0 = Date.now();
            const iv = setInterval(() => {
              const hit = msgs.find(pred);
              if (hit) { clearInterval(iv); ok(hit); }
              else if (Date.now() - t0 > (ms || 4000)) { clearInterval(iv); fail(new Error('WS wait timeout')); }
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

async function runE2E() {
  if (!fs.existsSync(EXE_PATH)) {
    throw new Error('Built executable not found at: ' + EXE_PATH);
  }
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'qw-exe-e2e-'));
  const child = spawn(EXE_PATH, [
    '--data-dir', tmpDir,
    '--student-port', '0',
    '--admin-port', '0',
    '--no-browser',
    '--print-ready'
  ], {
    stdio: ['ignore', 'pipe', 'pipe']
  });

  let stderrBuf = '';
  child.stderr.on('data', d => { stderrBuf += d.toString('utf8'); });

  const ready = await new Promise((resolve, reject) => {
    let stdoutBuf = '';
    const timer = setTimeout(() => reject(new Error('EXE startup timeout. stderr=' + stderrBuf)), 15000);
    child.stdout.on('data', chunk => {
      stdoutBuf += chunk.toString('utf8');
      for (const line of stdoutBuf.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('{')) continue;
        try {
          const parsed = JSON.parse(trimmed);
          if (parsed.ready) {
            clearTimeout(timer);
            resolve(parsed);
            return;
          }
        } catch (_) {}
      }
    });
    child.once('exit', code => {
      clearTimeout(timer);
      reject(new Error('EXE exited prematurely with code ' + code + '. stderr=' + stderrBuf));
    });
  });

  try {
    const sBase = `http://127.0.0.1:${ready.studentPort}`;
    const aBase = `http://127.0.0.1:${ready.adminPort}`;

    // 1. Verify student page & /api/ping
    const studentPage = await fetch(`${sBase}/`);
    assert.strictEqual(studentPage.status, 200);
    const ping = await (await fetch(`${sBase}/api/ping`)).json();
    assert.strictEqual(ping.ok, true);

    // 2. Verify student port blocks teacher RPC with 403
    const blocked = await fetch(`${sBase}/api/rpc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fn: 'createSession', args: ['any', { focus: 'blocked' }] })
    });
    assert.strictEqual(blocked.status, 403);

    // 3. Load teacher hub HTML on 127.0.0.1 to extract in-memory BOOT (same way browser does)
    const teacherHtml = await (await fetch(`${aBase}/`)).text();
    const bootMatch = /var BOOT = (\{[\s\S]*?\});/.exec(teacherHtml);
    assert.ok(bootMatch, 'Teacher hub HTML missing BOOT');
    const boot = JSON.parse(bootMatch[1]);
    const adminToken = boot.adminToken;
    const teacherKey = boot.key;
    assert.ok(adminToken && adminToken.length === 64);
    assert.ok(teacherKey && teacherKey.length >= 32);

    // 4. Create session
    const created = await (await fetch(`${aBase}/api/admin/rpc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Admin-Token': adminToken },
      body: JSON.stringify({ fn: 'createSession', args: [teacherKey, { focus: '학교 앞 횡단보도 신호는 40초다', label: 'E2E-1반' }] })
    })).json();
    assert.ok(/^[A-Z]{4}$/.test(created.code), 'Expected 4-letter join code');

    // 5. Student joins group + opens WS
    const joined = await (await fetch(`${sBase}/api/rpc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fn: 'joinGroup', args: [created.code, '돌고래'] })
    })).json();
    assert.strictEqual(joined.name, '돌고래');

    const ws = await connectWs(ready.studentPort, `/ws?code=${created.code}`);
    try {
      // 6. Teacher advances to stage 2 (Produce) -> WS receives change event
      const moved = await (await fetch(`${aBase}/api/admin/rpc`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Admin-Token': adminToken },
        body: JSON.stringify({ fn: 'setStage', args: [teacherKey, 2, { code: created.code }] })
      })).json();
      assert.strictEqual(moved.stage, 2);

      const wsEvt = await ws.waitFor(m => m.type === 'changed' && m.code === created.code, 3000);
      assert.strictEqual(wsEvt.type, 'changed');
    } finally {
      ws.close();
    }

    // 7. Student adds question -> both student and teacher state reflect it
    const added = await (await fetch(`${sBase}/api/rpc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fn: 'addQuestion', args: [created.code, '돌고래', '신호 시간을 누가 정할까?', ''] })
    })).json();
    assert.strictEqual(added.no, 1);

    const sState = await (await fetch(`${sBase}/api/rpc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fn: 'getState', args: [created.code, '돌고래', ''] })
    })).json();
    assert.strictEqual(sState.questions.length, 1);
    assert.strictEqual(sState.questions[0].text, '신호 시간을 누가 정할까?');

    const tState = await (await fetch(`${aBase}/api/admin/rpc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Admin-Token': adminToken },
      body: JSON.stringify({ fn: 'getState', args: [created.code, '', teacherKey] })
    })).json();
    assert.strictEqual(tState.total, 1);
    assert.strictEqual(tState.groups[0].name, '돌고래');

    // 8. Export CSV to isolated dir and verify UTF-8 BOM + question content
    const csvDir = path.join(tmpDir, 'csv-out');
    const csvRes = await (await fetch(`${aBase}/api/admin/export/csv`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Admin-Token': adminToken },
      body: JSON.stringify({ dir: csvDir })
    })).json();
    assert.strictEqual(csvRes.ok, true);
    const qCsv = fs.readFileSync(path.join(csvDir, 'Questions.csv'), 'utf8');
    assert.ok(qCsv.startsWith('\uFEFF'));
    assert.ok(qCsv.includes('신호 시간을 누가 정할까?'));

    // 9. Graceful shutdown via /api/admin/shutdown -> exit code 0
    const exitPromise = new Promise(resolve => child.once('exit', code => resolve(code)));
    const shutRes = await (await fetch(`${aBase}/api/admin/shutdown`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Admin-Token': adminToken },
      body: '{}'
    })).json();
    assert.strictEqual(shutRes.ok, true);

    const exitCode = await Promise.race([
      exitPromise,
      new Promise((_, rej) => setTimeout(() => rej(new Error('Shutdown timeout')), 5000))
    ]);
    assert.strictEqual(exitCode, 0, 'Expected clean exit code 0, got ' + exitCode);

    console.log(JSON.stringify({
      e2e: 'ok',
      studentPort: ready.studentPort,
      adminPort: ready.adminPort,
      sessionCode: created.code,
      exitCode
    }));
  } finally {
    if (!child.killed) {
      try { child.kill(); } catch (_) {}
    }
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

runE2E().catch(err => {
  console.error('E2E FAIL:', err);
  process.exit(1);
});
