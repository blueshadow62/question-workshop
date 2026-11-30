// Opens preview/index.html in headless Edge and checks each screen's data-screen and texts. --shot also saves pictures.
const fs = require('fs');
const os = require('os');
const path = require('path');
const {spawnSync} = require('child_process');
const {pathToFileURL} = require('url');

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const preview = path.join(__dirname, '..', 'preview');
const page = path.join(preview, 'index.html');

// [query, expected data-screen, texts the page must contain...]
const CHECKS = [
  ['?lang=ko', 'home', '수업에 참여하기', 'The Right Question Institute', '이 도구는 RQI가 만들거나 보증한 것이 아닙니다.'],
  ['?lang=en', 'home', 'Join a class', 'This tool is not made or endorsed by RQI.'],
  // No demo class exists, so resuming as its group lands on the join form with the error.
  ['?as=group&lang=ko', 'join', '실명을 쓰지 마십시오', '그 참여 코드로 열린 수업이 없습니다.'],
  ['?demo=0&as=group&lang=ko', 'stage-0', '플라스틱은 사라지지 않는다', '기다리기'],
  // The demo opens with 2:41 of 5:00 left: the bar measures against produceSec, so it starts near half, not full.
  ['?demo=2&as=group&lang=en', 'stage-2', 'Plastic does not go away.', 'Produce questions', 'aria-valuemax="300"', 'aria-valuenow="15'],
  ['?demo=7&as=group&lang=ko', 'stage-7', '돌아보기'],
];

function edge(args) {
  // A fresh profile per run, so localStorage from one check does not reach the next.
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'qw-edge-'));
  const r = spawnSync(EDGE, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    '--allow-file-access-from-files', '--no-first-run', '--user-data-dir=' + profile].concat(args), {encoding: 'utf8', timeout: 60000});
  try { fs.rmSync(profile, {recursive: true, force: true}); } catch (e) {}
  return r;
}

const decode = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');

if (!fs.existsSync(page)) {
  console.log('FAIL preview/index.html is missing: run node tools/build.js first');
  process.exit(1);
}

const fails = [];
CHECKS.forEach(([query, screen, ...texts]) => {
  const url = pathToFileURL(page).href + query;
  const dom = edge(['--dump-dom', '--virtual-time-budget=4000', url]).stdout || '';
  const got = (dom.match(/<main id="app"[^>]*data-screen="([^"]*)"/) || [])[1];
  const bad = [];
  if (got !== screen) bad.push('screen ' + got + ' (want ' + screen + ')');
  // Only what is drawn counts: the page's scripts also hold every string table text.
  const main = (dom.match(/<main[\s\S]*?<\/main>/) || [''])[0];
  const text = decode(main);
  texts.filter(t => !text.includes(t)).forEach(t => bad.push('missing "' + t + '"'));
  const err = dom.match(/data-error="([^"]*)"/);
  if (err) bad.push('script error: ' + decode(err[1]));
  // Student text that turned into markup shows up as a real attribute.
  if (/onerror="/.test(dom)) bad.push('student text became HTML');
  if (/>\s*(null|undefined|NaN)\s*</.test(main)) bad.push('null, undefined or NaN printed on screen');
  if (bad.length) fails.push(query + ': ' + bad.join('; '));
  console.log((bad.length ? 'FAIL ' : 'ok   ') + query);
});

if (process.argv.includes('--shot')) {
  const dir = path.join(preview, 'shots');
  fs.rmSync(dir, {recursive: true, force: true});
  fs.readdirSync(preview).filter(f => /^wrap-.*\.html$/.test(f)).forEach(f => fs.rmSync(path.join(preview, f)));
  fs.mkdirSync(dir, {recursive: true});
  CHECKS.forEach(([query], i) => {
    const name = String(i + 1).padStart(2, '0') + '-' + query.replace(/[^\w=]+/g, '_').replace(/^_|_$/g, '');
    const wide = path.join(dir, name + '-wide.png');
    const narrow = path.join(dir, name + '-narrow.png');
    edge(['--screenshot=' + wide, '--window-size=1280,900', '--virtual-time-budget=4000', pathToFileURL(page).href + query]);
    // Edge will not make a window narrower than about 500px, so the 320px view is an iframe inside a wrapper page.
    const wrap = path.join(preview, 'wrap-' + name + '.html');
    fs.writeFileSync(wrap, '<!DOCTYPE html><body style="margin:0;background:#888"><iframe src="index.html' + query.replace(/&/g, '&amp;') +
      '" style="width:320px;height:1400px;border:0;background:#fff"></iframe></body>');
    edge(['--screenshot=' + narrow, '--window-size=560,1400', '--virtual-time-budget=4000', pathToFileURL(wrap).href]);
    fs.rmSync(wrap, {force: true});
    [wide, narrow].forEach(f => console.log((fs.existsSync(f) ? 'shot ' : 'FAIL no shot ') + path.relative(process.cwd(), f)));
    if (![wide, narrow].every(f => fs.existsSync(f))) fails.push('shot ' + name);
  });
}

console.log('smoke ' + CHECKS.length + ' pages, ' + (fails.length ? fails.length + ' failed' : 'ok'));
fails.forEach(f => console.log('  ' + f));
process.exitCode = fails.length ? 1 : 0;
