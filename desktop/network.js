// Network discovery, virtual NIC filtering, port probing, and structured Windows/macOS firewall detection.
// Returns structured state codes ('on' | 'off' | 'unknown') without hardcoded UI language strings.
'use strict';

const { execFile } = require('node:child_process');
const net = require('node:net');
const os = require('node:os');

const VIRTUAL_NIC_RE = /(vethernet|wsl|hyper-v|docker|vmware|virtualbox|vbox|tailscale|zerotier|loopback|npcap|bluetooth|tap-|tun|utun|awdl|llw|bridge|hamachi|wireguard|nordlynx|proton|fortinet|cisco|anyconnect|pseudo)/i;

function isPrivateIpv4(ip) {
  if (/^10\./.test(ip)) return true;
  if (/^192\.168\./.test(ip)) return true;
  const m = /^172\.(\d+)\./.exec(ip);
  if (m) {
    const n = Number(m[1]);
    return n >= 16 && n <= 31;
  }
  return false;
}

function scoreNic(name, ip) {
  let score = 0;
  if (/^(wi-?fi|wlan|무선|이더넷|ethernet|en0|en1)/i.test(name)) score += 20;
  if (/^192\.168\./.test(ip)) score += 10;
  else if (/^10\./.test(ip)) score += 8;
  else if (isPrivateIpv4(ip)) score += 6;
  return score;
}

function listCandidateIps(ifacesOverride) {
  const ifaces = ifacesOverride || os.networkInterfaces();
  const candidates = [];
  const filtered = [];

  for (const [name, list] of Object.entries(ifaces || {})) {
    for (const info of list || []) {
      const fam = typeof info.family === 'string' ? info.family : String(info.family);
      if (fam !== 'IPv4' && fam !== '4') continue;
      if (info.internal || /^127\./.test(info.address)) continue;
      if (/^169\.254\./.test(info.address)) {
        filtered.push({ name, address: info.address, reason: 'link-local' });
        continue;
      }
      if (VIRTUAL_NIC_RE.test(name)) {
        filtered.push({ name, address: info.address, reason: 'virtual-adapter' });
        continue;
      }
      candidates.push({
        name,
        address: info.address,
        private: isPrivateIpv4(info.address),
        score: scoreNic(name, info.address)
      });
    }
  }

  candidates.sort((a, b) => b.score - a.score || a.address.localeCompare(b.address));
  return {
    recommended: candidates[0] ? candidates[0].address : '127.0.0.1',
    candidates,
    filtered
  };
}

function probePort(host, port) {
  return new Promise(resolve => {
    const srv = net.createServer();
    srv.unref();
    srv.once('error', () => resolve(false));
    srv.once('listening', () => {
      const addr = srv.address();
      const boundPort = addr && typeof addr === 'object' ? addr.port : port;
      srv.close(() => resolve(boundPort));
    });
    srv.listen(port, host);
  });
}

async function findOpenPort(host, preferredStart, count) {
  const start = Number(preferredStart || 0);
  if (start === 0) return 0;
  const maxTry = Number(count || 30);
  for (let i = 0; i < maxTry; i++) {
    const p = start + i;
    const ok = await probePort(host, p);
    if (ok) return ok;
  }
  return 0;
}

// Always evaluate negative phrases FIRST ("사용 안 함", "OFF", "Disabled", "State = 0")
// so Korean "사용 안 함" never falsely matches "사용".
function parseFirewallState(stdout, platformOverride) {
  const plat = platformOverride || process.platform;
  const text = String(stdout || '').trim();
  if (!text) return 'unknown';

  if (plat === 'win32') {
    // Prefer the dedicated State/상태 line when present so header text cannot interfere.
    const stateLines = text.split(/\r?\n/).filter(line => /^\s*(state|상태)\b/i.test(line));
    const target = stateLines.length ? stateLines.join('\n') : text;
    if (/사용\s*안\s*함|끄기|\bOFF\b|\bDISABLED?\b|비활성/i.test(target)) return 'off';
    if (/\bON\b|\bENABLED?\b|사용|켜기|활성/i.test(target)) return 'on';
    return 'unknown';
  }

  if (plat === 'darwin') {
    if (/\bdisabled\b|state\s*=\s*0|\bOFF\b|비활성|사용\s*안\s*함/i.test(text)) return 'off';
    if (/\benabled\b|state\s*=\s*[12]|\bON\b|활성/i.test(text)) return 'on';
    return 'unknown';
  }

  return 'unknown';
}

function checkPlatformFirewall(platformOverride) {
  const plat = platformOverride || process.platform;
  if (plat === 'win32') {
    return new Promise(resolve => {
      execFile('netsh', ['advfirewall', 'show', 'currentprofile', 'state'], { timeout: 2000 }, (err, stdout) => {
        if (err) {
          return resolve({ platform: 'win32', supported: true, state: 'unknown' });
        }
        resolve({
          platform: 'win32',
          supported: true,
          state: parseFirewallState(stdout, 'win32')
        });
      });
    });
  }
  if (plat === 'darwin') {
    return new Promise(resolve => {
      execFile('/usr/libexec/ApplicationFirewall/socketfilterfw', ['--getglobalstate'], { timeout: 2000 }, (err, stdout) => {
        if (err) {
          return resolve({ platform: 'darwin', supported: true, state: 'unknown' });
        }
        resolve({
          platform: 'darwin',
          supported: true,
          state: parseFirewallState(stdout, 'darwin')
        });
      });
    });
  }
  return Promise.resolve({
    platform: plat,
    supported: false,
    state: 'unknown'
  });
}

// Structured i18n key sequence for clients rendering platform-aware firewall checklists.
function firewallChecklistKeys(platformOverride) {
  const plat = platformOverride || process.platform;
  return [
    'hub.fwCheck1',
    plat === 'darwin' ? 'hub.fwCheck2Mac' : 'hub.fwCheck2Win',
    'hub.fwCheck3',
    'hub.fwCheck4'
  ];
}

module.exports = {
  VIRTUAL_NIC_RE,
  listCandidateIps,
  findOpenPort,
  parseFirewallState,
  checkWindowsFirewall: checkPlatformFirewall,
  checkPlatformFirewall,
  firewallChecklistKeys
};
