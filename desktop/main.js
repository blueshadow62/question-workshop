// Entrypoint for Question Workshop Desktop Hub (Windows x64 + macOS arm64/x64, dev Node & compiled SEA).
'use strict';

const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { listCandidateIps } = require('./network');
const { startHub } = require('./server');

function defaultDataDir(platformOverride) {
  const plat = platformOverride || process.platform;
  if (plat === 'win32') {
    return path.join(process.env.LOCALAPPDATA || os.tmpdir(), 'QuestionWorkshop');
  }
  if (plat === 'darwin') {
    return path.join(os.homedir(), 'Library', 'Application Support', 'QuestionWorkshop');
  }
  return path.join(process.env.XDG_DATA_HOME || path.join(os.homedir(), '.local', 'share'), 'QuestionWorkshop');
}

function parseArgs(argv) {
  const out = {
    dataDir: process.env.QW_DATA_DIR || '',
    studentPort: process.env.QW_STUDENT_PORT !== undefined ? Number(process.env.QW_STUDENT_PORT) : 41730,
    adminPort: process.env.QW_ADMIN_PORT !== undefined ? Number(process.env.QW_ADMIN_PORT) : 41830,
    noBrowser: process.env.QW_NO_BROWSER === '1',
    tempMode: process.env.QW_TEMP_MODE === '1',
    googleClientId: process.env.QW_GOOGLE_CLIENT_ID || '',
    printReady: false
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--data-dir' && argv[i + 1]) out.dataDir = argv[++i];
    else if (a === '--student-port' && argv[i + 1]) out.studentPort = Number(argv[++i]);
    else if (a === '--admin-port' && argv[i + 1]) out.adminPort = Number(argv[++i]);
    else if (a === '--google-client-id' && argv[i + 1]) out.googleClientId = argv[++i];
    else if (a === '--no-browser') out.noBrowser = true;
    else if (a === '--temp-mode') out.tempMode = true;
    else if (a === '--print-ready') out.printReady = true;
  }
  return out;
}

function openUrlInBrowser(url, preferAppMode) {
  if (process.platform === 'win32') {
    if (preferAppMode) {
      const edgeCandidates = [
        path.join(process.env['PROGRAMFILES(X86)'] || 'C:\\Program Files (x86)', 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
        path.join(process.env.PROGRAMFILES || 'C:\\Program Files', 'Microsoft', 'Edge', 'Application', 'msedge.exe')
      ];
      const edge = edgeCandidates.find(p => fs.existsSync(p));
      if (edge) {
        const child = spawn(edge, ['--app=' + url], { detached: true, stdio: 'ignore' });
        child.unref();
        return;
      }
    }
    const child = spawn('cmd.exe', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' });
    child.unref();
    return;
  }
  if (process.platform === 'darwin') {
    const child = spawn('open', [url], { detached: true, stdio: 'ignore' });
    child.unref();
    return;
  }
  const child = spawn('xdg-open', [url], { detached: true, stdio: 'ignore' });
  child.unref();
}

async function run() {
  const args = parseArgs(process.argv.slice(2));
  let tempDir = '';
  let dataDir = args.dataDir || defaultDataDir();
  if (args.tempMode && !args.dataDir) {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'qw-hub-temp-'));
    dataDir = tempDir;
  }

  let hub = null;
  let exiting = false;
  async function shutdown(code) {
    if (exiting) return;
    exiting = true;
    try {
      if (hub) await hub.stop();
    } catch (_) {}
    if (args.tempMode && tempDir) {
      try { fs.rmSync(tempDir, { recursive: true, force: true }); } catch (_) {}
    }
    process.exit(code || 0);
  }

  hub = await startHub({
    dataDir,
    studentPort: args.studentPort,
    adminPort: args.adminPort,
    googleClientId: args.googleClientId,
    openBrowser: url => openUrlInBrowser(url, false),
    onShutdown: () => shutdown(0)
  });

  process.on('SIGINT', () => shutdown(0));
  process.on('SIGTERM', () => shutdown(0));

  const netInfo = listCandidateIps();
  const studentUrl = `http://${netInfo.recommended}:${hub.studentPort}`;
  if (args.printReady) {
    console.log(JSON.stringify({
      ready: true,
      platform: process.platform,
      arch: process.arch,
      adminUrl: hub.adminUrl,
      adminPort: hub.adminPort,
      studentPort: hub.studentPort,
      studentUrl,
      tempMode: args.tempMode
    }));
  } else {
    console.log('[Question Workshop Hub] 실행됨 (' + process.platform + '/' + process.arch + ')');
    console.log('  교사 관리 화면 (로컬 전용): ' + hub.adminUrl);
    console.log('  학생 접속 주소 (교내 LAN):  ' + studentUrl);
    console.log('  종료하려면 Ctrl+C 또는 교사 화면의 [허브 종료]를 누르십시오.');
  }

  if (!args.noBrowser) {
    openUrlInBrowser(hub.adminUrl, true);
  }
}

if (require.main === module) {
  run().catch(err => {
    console.error('[Question Workshop Hub] 시작 실패:', err && err.message ? err.message : err);
    process.exit(1);
  });
}

module.exports = { defaultDataDir, parseArgs, openUrlInBrowser, run };
