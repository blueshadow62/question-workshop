// Builds practice/index.html for always-on static hosting (GitHub Pages) with all 15 languages
// so students can use "Practice on your own" even when the teacher's desktop hub is closed.
// Zero external dependencies; reuses app/Logic.gs, app/Seed.gs, app/i18n.js.html, app/style.css.html,
// app/app.js.html, and app/practice.js.html directly.
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

function inlineScript(label, body) {
  if (/<\/script/i.test(body)) throw new Error(label + ' contains </script and cannot be inlined');
  return '<script>// ' + label + '\n' + body + '\n</script>';
}

function buildPractice() {
  const boot = `var BOOT = (function () {
  var q = new URLSearchParams(location.search);
  var lang = String(q.get('lang') || '').trim();
  var game = String(q.get('game') || '').toUpperCase();
  return {
    view: 'practice',
    key: '',
    lang: lang,
    game: /^[A-D]$/.test(game) ? game : '',
    practiceStorage: 'local',
    standalonePractice: true
  };
})();`;

  // Lightweight local-only bridge: serves all 15 languages directly from SEED_ via Logic.gs pickSet_()
  // and stores optional practice results exclusively in the student's own browser localStorage.
  const localBridge = `(function () {
  var HISTORY_KEY = 'qw-practice-history';
  var COLS = ['game', 'prompt', 'answer', 'sample1', 'sample2', 'note'];
  var memHistory = [];
  function loadHistory() {
    try {
      var raw = localStorage.getItem(HISTORY_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return memHistory;
  }
  function saveHistory(list) {
    memHistory = list;
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(list)); } catch (e) {}
  }
  function seedRows(lang) {
    return (SEED_[lang] || []).map(function (r) {
      var obj = {};
      COLS.forEach(function (c, i) { obj[c] = r[i]; });
      return obj;
    });
  }
  var handlers = {
    getPracticeSet: function (lang, game) {
      if (!supportedLang_(lang) || ['A', 'B', 'C', 'D'].indexOf(game) < 0) return { error: 'err.badInput' };
      return pickSet_(seedRows(lang), game, 10, Math.random);
    },
    savePracticeResult: function (result) {
      if (!result || typeof result !== 'object') return { error: 'err.badInput' };
      var clean = cleanText_(result.nickname, 20);
      if (clean.error) return clean;
      if (!supportedLang_(result.lang)) return { error: 'err.badInput' };
      var list = loadHistory().slice(-49);
      list.push({
        at: Date.now(),
        nickname: clean.text,
        lang: result.lang,
        game: result.game,
        score: Number(result.score) || 0,
        total: Number(result.total) || 0,
        bestStreak: Number(result.bestStreak) || 0
      });
      saveHistory(list);
      return { ok: true, localOnly: true };
    }
  };
  function makeRunner(ok, fail) {
    var r = {
      withSuccessHandler: function (fn) { return makeRunner(fn, fail); },
      withFailureHandler: function (fn) { return makeRunner(ok, fn); }
    };
    Object.keys(handlers).forEach(function (name) {
      r[name] = function () {
        var args = [].slice.call(arguments);
        setTimeout(function () {
          try {
            var res = handlers[name].apply(null, args);
            if (ok) ok(JSON.parse(JSON.stringify(res)));
          } catch (err) {
            if (fail) fail(err);
          }
        }, 0);
      };
    });
    return r;
  }
  window.google = { script: { run: makeRunner(null, null) } };
})();`;

  let html = read('app/index.html');
  const bootTag = /<script>var BOOT = <\?!=[^?]*\?>;<\/script>/;
  if (!bootTag.test(html)) throw new Error('app/index.html: BOOT scriptlet not found');

  html = html.replace(bootTag, () => [
    inlineScript('Standalone practice BOOT', boot),
    inlineScript('app/Logic.gs', read('app/Logic.gs')),
    inlineScript('app/Seed.gs', read('app/Seed.gs')),
    inlineScript('Local-only practice bridge', localBridge)
  ].join('\n'));

  html = html.replace(/<\?!= include_\('([\w.]+)'\) \?>/g, (_, name) => {
    if (name === 'stages.js' || name === 'teacher.js') return '';
    return read('app/' + name + '.html');
  });
  if (html.includes('<?')) throw new Error('practice/index.html: unresolved scriptlet');

  html = html.replace(
    '<head>',
    '<head>\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    '<title>질문 공방 · Question Workshop (Practice)</title>'
  );

  html = html.replace(
    '<script>boot();</script>',
    '<script>goHome = function () { showPracticeMenu(); }; boot();</script>'
  );

  const outDir = path.join(root, 'practice');
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'index.html');
  fs.writeFileSync(outPath, html, 'utf8');
  return { outPath, bytes: Buffer.byteLength(html, 'utf8') };
}

if (require.main === module) {
  const res = buildPractice();
  console.log('built practice/index.html (' + res.bytes + ' bytes)');
}

module.exports = { buildPractice };
