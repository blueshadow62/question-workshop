// Assembles preview/index.html from app/index.html for a browser without Google: the include_ scriptlets are inlined,
// BOOT comes from the address (view, key, lang), and the api*_ layer runs in the page behind tools/mock.js.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const script = (f, body) => {
  if (/<\/script/i.test(body)) throw new Error(f + ' contains </script and cannot be inlined');
  return '<script>// ' + f + '\n' + body + '\n</script>';
};

// Mirrors doGet: lang is ko, en or empty; the teacher view needs the key ('dev' in the mock).
const boot = `var BOOT = (function () {
  var q = new URLSearchParams(location.search);
  var cut = function (k) { return String(q.get(k) || '').slice(0, 64); };
  var b = {view: cut('view'), key: cut('key'), lang: cut('lang')};
  if (b.lang !== 'ko' && b.lang !== 'en') b.lang = '';
  if (!(b.view === 'teacher' && b.key === 'dev')) {
    if (b.view === 'teacher') b.view = '';
    b.key = '';
  }
  return b;
})();`;

let html = read('app/index.html');
const bootTag = /<script>var BOOT = <\?!=[^?]*\?>;<\/script>/;
if (!bootTag.test(html)) throw new Error('app/index.html: BOOT scriptlet not found');
html = html.replace(bootTag, () => [script('BOOT from the address', boot)]
  .concat(['app/Logic.gs', 'app/Api.gs', 'app/MemStore.gs', 'app/Seed.gs', 'tools/mock.js'].map(f => script(f, read(f)))).join('\n'));
html = html.replace(/<\?!= include_\('([\w.]+)'\) \?>/g, (m, name) => read('app/' + name + '.html'));
if (html.includes('<?')) throw new Error('app/index.html: a scriptlet is left after the build');

// Preview only: viewport like doGet adds, and script errors written on <html> where tools/smoke.js looks for them.
html = html.replace('<head>', '<head>\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>질문 공방 미리보기</title>\n' +
  '<script>window.addEventListener("error", function (e) { document.documentElement.setAttribute("data-error", e.message); });\n' +
  'window.addEventListener("unhandledrejection", function (e) { document.documentElement.setAttribute("data-error", String(e.reason && e.reason.message || e.reason)); });\n' +
  // A CSS display rule can beat the hidden attribute and show what the screen meant to hide.
  'setInterval(function () { var shown = [].filter.call(document.querySelectorAll("[hidden]"), function (e) { return getComputedStyle(e).display !== "none"; });\n' +
  '  if (shown.length) document.documentElement.setAttribute("data-hidden-shown", shown.map(function (e) { return e.id || e.className; }).join(" ")); }, 500);</script>');

fs.mkdirSync(path.join(root, 'preview'), {recursive: true});
fs.writeFileSync(path.join(root, 'preview', 'index.html'), html);
console.log('built preview/index.html (' + Math.round(html.length / 1024) + ' KB)');
