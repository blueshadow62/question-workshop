// Zero-dependency Node.js v26 SEA builder for Windows (x64) and macOS (arm64/x64).
// Bundles desktop/*.js into a single CJS script, embeds app/* as SEA assets, runs `node --build-sea`,
// and applies ad-hoc `codesign --force --sign -` on macOS.
'use strict';

const { spawnSync } = require('node:child_process');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { APP_ASSET_NAMES } = require('./assets');

const ROOT = path.join(__dirname, '..');
const DESKTOP_DIR = __dirname;
const DIST_DIR = path.join(DESKTOP_DIR, 'dist');

const BUNDLE_MODULES = [
  'assets.js',
  'hub-i18n.js',
  'sqlite-store.js',
  'engine.js',
  'ws.js',
  'qr.js',
  'network.js',
  'export.js',
  'ui.js',
  'server.js',
  'main.js'
];

function createSingleCjsBundle() {
  const entries = BUNDLE_MODULES.map(file => {
    const src = fs.readFileSync(path.join(DESKTOP_DIR, file), 'utf8');
    const id = './' + file.replace(/\.js$/, '');
    return `  ${JSON.stringify(id)}: function (exports, require, module, __filename, __dirname) {\n${src}\n  }`;
  });

  return `// Auto-generated single-file CommonJS bundle for Node.js v26 SEA
'use strict';
(function () {
  var __nativeRequire = require;
  var __modules = {
${entries.join(',\n')}
  };
  var __cache = {};
  function __localRequire(id) {
    var norm = String(id).replace(/\\.js$/, '');
    if (Object.prototype.hasOwnProperty.call(__modules, norm)) {
      if (__cache[norm]) return __cache[norm].exports;
      var mod = { exports: {} };
      __cache[norm] = mod;
      __modules[norm](mod.exports, __localRequire, mod, norm + '.js', process.cwd());
      return mod.exports;
    }
    return __nativeRequire(id);
  }
  var mainMod = __localRequire('./main');
  if (mainMod && typeof mainMod.run === 'function') {
    mainMod.run().catch(function (err) {
      console.error('[Question Workshop Hub] fatal:', err && err.message ? err.message : err);
      process.exit(1);
    });
  }
})();
`;
}

function sha256File(filePath) {
  const hash = crypto.createHash('sha256');
  hash.update(fs.readFileSync(filePath));
  return hash.digest('hex');
}

function defaultOutputName(platform, arch) {
  if (platform === 'win32') return 'question-workshop-hub.exe';
  if (platform === 'darwin') return `question-workshop-hub-macos-${arch}`;
  return `question-workshop-hub-${platform}-${arch}`;
}

function parseCliOut(argv) {
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--out' && argv[i + 1]) return path.resolve(argv[i + 1]);
  }
  return '';
}

function buildExe(opts) {
  const options = opts || {};
  fs.mkdirSync(DIST_DIR, { recursive: true });
  const bundlePath = path.join(DIST_DIR, 'hub-bundle.cjs');
  const seaConfigPath = path.join(DIST_DIR, 'sea-config.json');
  const exePath = options.outPath || path.join(DIST_DIR, defaultOutputName(process.platform, process.arch));
  fs.mkdirSync(path.dirname(exePath), { recursive: true });

  fs.writeFileSync(bundlePath, createSingleCjsBundle(), 'utf8');

  const assets = {};
  for (const name of APP_ASSET_NAMES) {
    const abs = path.join(ROOT, 'app', name);
    if (!fs.existsSync(abs)) throw new Error('Missing app asset: ' + abs);
    assets['app/' + name] = abs;
  }

  const seaConfig = {
    main: bundlePath,
    mainFormat: 'commonjs',
    output: exePath,
    disableExperimentalSEAWarning: true,
    useSnapshot: false,
    useCodeCache: false,
    assets
  };
  fs.writeFileSync(seaConfigPath, JSON.stringify(seaConfig, null, 2), 'utf8');

  if (fs.existsSync(exePath)) fs.rmSync(exePath, { force: true });

  const proc = spawnSync(process.execPath, ['--build-sea=' + seaConfigPath], {
    cwd: ROOT,
    encoding: 'utf8'
  });

  if (proc.status !== 0 || !fs.existsSync(exePath)) {
    throw new Error(
      'node --build-sea failed (exit ' + proc.status + '):\n' +
      (proc.stdout || '') + '\n' + (proc.stderr || '')
    );
  }

  let signed = false;
  if (process.platform === 'darwin') {
    fs.chmodSync(exePath, 0o755);
    const sign = spawnSync('codesign', ['--force', '--sign', '-', exePath], { encoding: 'utf8' });
    if (sign.status !== 0) {
      throw new Error('macOS ad-hoc codesign failed:\n' + (sign.stdout || '') + '\n' + (sign.stderr || ''));
    }
    signed = true;
  } else if (process.platform !== 'win32') {
    fs.chmodSync(exePath, 0o755);
  }

  const stat = fs.statSync(exePath);
  const digest = sha256File(exePath);
  return {
    exePath,
    platform: process.platform,
    arch: process.arch,
    bytes: stat.size,
    sha256: digest,
    adHocSigned: signed,
    nodeVersion: process.version
  };
}

if (require.main === module) {
  const outPath = parseCliOut(process.argv.slice(2));
  const res = buildExe({ outPath });
  console.log(JSON.stringify(res, null, 2));
}

module.exports = { buildExe, defaultOutputName };
