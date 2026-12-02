// Preview-only stand-in for google.script.run. Runs the same api*_ functions over memStore_, kept in localStorage
// under 'qw-mock' so several tabs (teacher and groups) share one class. The teacher key is 'dev'.
// URL: demo=N wipes storage and builds the sample class KWMR at stage N; as=group opens as its first group (g=N: group N);
// as=teacher opens the teacher view. round=1-3 and parts=sort,weigh (a comma list, may be empty; round 3 only) shape KWMR.
// demo=list adds a second live class and an ended one and opens the teacher view; demo=ended builds KWMR as ended (at stage
// 7; demo=ended5: ended at stage 5).
// click=id1,id2 presses those elements in turn once they are drawn.
(function () {
  var KEY = 'qw-mock';
  var COLS = ['game', 'prompt', 'answer', 'sample1', 'sample2', 'note'];
  var memo = null; // used when localStorage is blocked

  function fresh() {
    var s = memStore_({TEACHER_KEY: 'dev'});
    ['ko', 'en'].forEach(function (lang) {
      SEED_[lang].forEach(function (r) {
        var row = {};
        COLS.forEach(function (c, i) { row[c] = r[i]; });
        s.append('Practice_' + lang, row);
      });
    });
    return s;
  }
  function load() {
    var saved = memo;
    try { saved = JSON.parse(localStorage.getItem(KEY)) || memo; } catch (e) {}
    if (!saved) return fresh();
    var s = memStore_({TEACHER_KEY: 'dev'});
    Object.assign(s.data, saved);
    return s;
  }
  function save(s) {
    memo = s.data;
    try { localStorage.setItem(KEY, JSON.stringify(s.data)); } catch (e) {}
  }

  var API = {
    createSession: function (s, a) { return apiCreateSession_(s, a[0], a[1], Date.now(), Math.random); },
    setStage: function (s, a) { return apiSetStage_(s, a[0], a[1], a[2], Date.now()); },
    joinGroup: function (s, a) { return apiJoinGroup_(s, a[0], a[1], Date.now()); },
    getState: function (s, a) { return apiGetState_(s, a[0], a[1], a[2], Date.now()); },
    addQuestion: function (s, a) { return apiAddQuestion_(s, a[0], a[1], a[2], a[3], Date.now()); },
    saveGroupWork: function (s, a) { return apiSaveGroupWork_(s, a[0], a[1], a[2]); },
    getPracticeSet: function (s, a) { return apiGetPracticeSet_(s, a[0], a[1], Math.random); },
    savePracticeResult: function (s, a) { return apiSavePracticeResult_(s, a[0], Date.now()); }
  };

  // Same chain shape as google.script.run; values pass through JSON like the real bridge.
  var saves = 0, failSaves = parseInt(new URLSearchParams(location.search).get('failsave'), 10) || 0;
  // For tools/smoke.js: holdpoll=1: every read after the first never answers, as a stuck call would, so a check sees what
  // a write alone draws. rival=text: the next question sent lands just after another device's question with this text,
  // sent at the same moment (both answers say the same number). retext=N:text: once the click= steps are done, question
  // N reads with this text. drop=1,2: from the second read on, the groups with these join numbers are gone (rows deleted in
  // the sheet). late=1: the next question or group save is saved, but its answer is lost on the way back (a call that
  // timed out). then=id:text: once the click= steps are done, types this text into that box. lag=a,b: the answer of the 1st,
  // 2nd... read comes back that many ms after the server made it (a slow way back); the clock is then read every 100 ms,
  // and data-clock-steps on <html> lists each different step it made ('-1' when it only counted down one by one).
  var mockArgs = new URLSearchParams(location.search);
  var holdPoll = mockArgs.has('holdpoll'), rival = mockArgs.get('rival');
  var retext = /^(\d+):(.+)$/.exec(mockArgs.get('retext') || '');
  var drop = mockArgs.get('drop'), late = mockArgs.has('late');
  var reads = 0, lags = (mockArgs.get('lag') || '').split(',');
  if (mockArgs.has('lag')) {
    var lastSec = null, steps = [];
    setInterval(function () {
      var clock = document.getElementById('clock');
      if (!clock) return;
      var sec = clock.textContent.split(':').reduce(function (m, s) { return m * 60 + Number(s); }, 0);
      if (lastSec !== null && sec !== lastSec && steps.indexOf(sec - lastSec) < 0) steps.push(sec - lastSec);
      lastSec = sec;
      document.documentElement.dataset.clockSteps = steps.join(',');
    }, 100);
  }
  function runner(ok, fail) {
    var r = {
      withSuccessHandler: function (f) { return runner(f, fail); },
      withFailureHandler: function (f) { return runner(ok, f); }
    };
    Object.keys(API).forEach(function (name) {
      r[name] = function () {
        var args = JSON.parse(JSON.stringify([].slice.call(arguments)));
        // failsave=N: the first N group saves fail after 300 ms, as a lost connection would (tools/smoke.js).
        var lost = name === 'saveGroupWork' && failSaves-- > 0;
        var lateNow = late && (name === 'addQuestion' || name === 'saveGroupWork');
        if (lateNow) late = false;
        setTimeout(function () {
          var out;
          var later = name === 'getState' && reads++ > 0;
          var back = name === 'getState' ? Number(lags[reads - 1]) || 0 : 0;
          if (later && holdPoll) return;
          try {
            if (lost) throw new Error('lost');
            var s = load();
            if (later && retext && !fill && !clicks.length) {
              s.data.Questions.forEach(function (row) { if (Number(row.no) === Number(retext[1])) row.text = retext[2]; });
            }
            if (later && drop) {
              var gone = drop.split(',').map(Number);
              s.data.Groups = s.data.Groups.filter(function (row, i) { return gone.indexOf(i + 1) < 0; });
              drop = null; // the rows are gone from the saved store now; numbers would shift on the next read
            }
            var res = API[name](s, args);
            if (name === 'addQuestion' && rival && res && res.no) {
              var qs = s.data.Questions;
              qs.splice(qs.length - 1, 0, Object.assign({}, qs[qs.length - 1], {text: rival}));
              rival = null;
            }
            out = res === undefined ? null : JSON.parse(JSON.stringify(res));
            save(s);
          } catch (err) {
            if (fail) fail(err);
            return;
          }
          if (lateNow) return fail && fail(new Error('late'));
          // The saves the server took, for checks that the screen alone cannot show.
          if (name === 'saveGroupWork' && out && out.ok) document.documentElement.dataset.saves = ++saves;
          if (back) return setTimeout(function () { if (ok) ok(out); }, back);
          if (ok) ok(out);
        }, lost ? 300 : 50);
      };
    });
    return r;
  }
  // google.script.history.replace, as the teacher view calls it to clear the key from the address. The preview keeps its
  // address (a reload must still work) and counts the calls on <html> for tools/smoke.js.
  var history = {replace: function () {
    var n = Number(document.documentElement.getAttribute('data-history-replace') || 0) + 1;
    document.documentElement.setAttribute('data-history-replace', n);
  }};
  window.google = {script: {run: runner(null, null), history: history}};

  // Sample class. Texts are written for this tool; the first group's first question checks that student text stays text.
  var SAMPLE = {
    ko: {
      labels: ['5학년 2반', '5학년 3반', '6학년 1반'],
      focus: '플라스틱은 사라지지 않는다',
      groups: ['고래', '번개', '두부', '은하수', '감자', '소나기', '=1+1'],
      first: '<img src=x onerror=alert(1)> 이 글자가 화면에 그대로 보입니까?',
      pool: [['플라스틱은 왜 썩지 않나요?', 'open'], ['바다에 있는 플라스틱은 누가 치우나요?', 'open'], ['플라스틱을 먹는 미생물이 있나요?', 'closed'],
        ['재활용하면 전부 다시 쓰이나요?', 'closed'], ['100년 전에 버린 플라스틱은 지금 어디에 있을까요?', 'open'], ['플라스틱 병은 몇 년 동안 남아 있나요?', 'closed'],
        ['플라스틱이 없던 때에는 무엇을 썼을까요?', 'open'], ['저절로 분해되는 플라스틱을 만들 수 있나요?', 'closed']],
      statement: '플라스틱은 바다에서 작게 부서진다.',
      toOpen: '미생물은 플라스틱을 어떻게 먹나요?', toClosed: '플라스틱은 100년 안에 썩나요?',
      notes: {hardRuleWhy: '궁금한 질문이 나오면 바로 대답하고 싶어집니다.', closedPros: '답을 빨리 찾을 수 있습니다.', closedCons: '이야기가 더 이어지지 않습니다.',
        openPros: '여러 생각이 나옵니다.', openCons: '답을 찾는 데 오래 걸립니다.', priorityWhy: '실험이나 조사로 알아볼 수 있는 질문을 골랐습니다.'},
      prompt: '조사해 보고 싶은 질문 3개를 고르십시오.', next: '고른 질문 하나로 작은 조사 계획을 세웁니다.',
      reflection: '질문을 바꿔 써 보니 우리가 정말 알고 싶은 것이 더 또렷해졌습니다.'
    },
    en: {
      labels: ['Class 5-2', 'Class 5-3', 'Class 6-1'],
      focus: 'Plastic does not go away.',
      groups: ['Whales', 'Thunder', 'Tofu', 'Milky Way', 'Potatoes', 'Rain', '=1+1'],
      first: '<img src=x onerror=alert(1)> Does this text show exactly as typed?',
      pool: [['Why does plastic not rot?', 'open'], ['Who cleans up the plastic in the sea?', 'open'], ['Are there tiny living things that eat plastic?', 'closed'],
        ['Does all recycled plastic get used again?', 'closed'], ['Where is the plastic from 100 years ago now?', 'open'], ['How many years does a plastic bottle last?', 'closed'],
        ['What did people use before plastic?', 'open'], ['Can we make plastic that breaks down by itself?', 'closed']],
      statement: 'Plastic breaks into tiny bits in the sea.',
      toOpen: 'How do tiny living things eat plastic?', toClosed: 'Does plastic rot within 100 years?',
      notes: {hardRuleWhy: 'When a question comes up, we want to answer it at once.', closedPros: 'We can find the answer fast.', closedCons: 'The talk stops there.',
        openPros: 'We get many ideas.', openCons: 'The answers take a long time to find.', priorityWhy: 'We chose questions that we can test or look up.'},
      prompt: 'Choose 3 questions that you want to look into.', next: 'Use one of your questions to plan a small investigation.',
      reflection: 'When we rewrote a question, we saw more clearly what we really wanted to know.'
    }
  };

  // Work of every stage before N is done; stage N is just starting (stage 2 has 2:41 left of 5:00).
  // In stages 1, 3, 4, 5 and 7 some groups are done and some are not, so the teacher board shows both.
  // Stages 3 and 4 by g % 3: 0 midway (the first group, so its stage 3 shows pressed and unpressed buttons), 1 done, 2 not started.
  // shape: {status, round, parts} of KWMR. Returns the store; the caller saves it.
  function demo(n, lang, shape) {
    var d = SAMPLE[lang];
    var now = Date.now();
    var s = fresh();
    s.append('Sessions', {code: 'KWMR', createdAt: now - 900000, status: shape.status, focus: d.focus, imageUrl: '', produceSec: 300,
      priorityPrompt: d.prompt, pickCount: 3, stage: n, stageStartedAt: n === 2 ? now - 139000 : now, nextSteps: n >= 6 ? d.next : '',
      label: d.labels[0], round: shape.round, parts: shape.parts});
    // The last group's name '=1+1' checks that a sheet never reads a group name as a formula.
    [6, 4, 7, 3, 5, 4, 2].forEach(function (count, g) {
      var name = d.groups[g];
      var ruled = n >= 2 || (n === 1 && g % 2 === 1);
      // The first group is done in stage 5, so the board shows its injection probe among the priority questions.
      var picked = n >= 6 || (n === 5 && g % 2 === 0);
      var mode = g % 3;
      var row = {code: 'KWMR', name: name, joinedAt: now - 600000 + g * 1000, hardRule: ruled ? [2, 1, 2, 4, 1, 2, 3][g] : '',
        hardRuleWhy: ruled ? d.notes.hardRuleWhy : ''};
      ['closedPros', 'closedCons', 'openPros', 'openCons'].forEach(function (k) { row[k] = n >= 5 ? d.notes[k] : ''; });
      // In stage 5 the third group has chosen its questions but not sent the reason.
      row.priorityWhy = picked && !(n === 5 && g === 2) ? d.notes.priorityWhy : '';
      row.reflection = n === 7 && g % 2 === 1 ? d.reflection : '';
      s.append('Groups', row);
      if (n < 2) return;
      var qs = (g === 0 ? [[d.first, 'closed']] : []).concat(d.pool).slice(0, count);
      // The second group wrote a statement, so its 'all written as questions' badge stays off.
      if (g === 1) qs[count - 1] = [d.statement, 'closed'];
      var texts = qs.map(function (q) { return q[0]; });
      // Rewrites made in stage 4: a closed question into an open one and the other way, linked to the original's number.
      if (n >= 5 || (n === 4 && mode !== 2)) {
        var rewrites = [[d.toOpen, 'open', d.pool[2][0]], [d.toClosed, 'closed', d.pool[0][0]]];
        (n === 4 && mode === 0 ? rewrites.slice(0, 1) : rewrites).forEach(function (r) {
          var from = texts.indexOf(r[2]) + 1;
          if (from) qs.push([r[0], r[1], from]);
        });
      }
      // The first group's question 6 is marked both (a question the group could not place), from stage 3 on.
      if (g === 0 && qs[5]) qs[5] = [qs[5][0], 'both'];
      qs.forEach(function (q, i) {
        s.append('Questions', {code: 'KWMR', group: name, no: i + 1, text: q[0], kind: n >= 4 || (n === 3 && (mode === 1 || (mode === 0 && i % 2 === 1))) ? q[1] : '', fromNo: q[2] || '',
          priority: picked && i < 3, at: now - 300000 + i * 1000});
      });
    });
    return s;
  }

  var q = new URLSearchParams(location.search);
  var lang = q.get('lang') === 'en' ? 'en' : 'ko';
  if (q.has('demo')) {
    try { localStorage.clear(); } catch (e) {}
    var round = Math.max(1, Math.min(3, parseInt(q.get('round'), 10) || 1));
    var asked = (q.get('parts') || '').split(',');
    var parts = round === 3 && q.has('parts') ? PARTS_.filter(function (p) { return asked.indexOf(p) >= 0; }) : PARTS_;
    var kind = q.get('demo');
    var ended = /^ended([0-7]?)$/.exec(kind);
    var s = demo(kind === 'list' ? 2 : ended ? Number(ended[1] || 7) : Math.max(0, Math.min(7, parseInt(kind, 10) || 0)), lang,
      {status: ended ? 'ended' : 'live', round: round, parts: parts.join(',')});
    if (kind === 'list') {
      // Two more classes of the same copy: another live one further on, and one that ended yesterday.
      var base = s.data.Sessions[0];
      s.append('Sessions', Object.assign({}, base, {code: 'BHNT', createdAt: base.createdAt - 3600000, stage: 5, label: SAMPLE[lang].labels[1],
        round: 2, parts: PARTS_.join(',')}));
      s.append('Sessions', Object.assign({}, base, {code: 'GPXD', createdAt: base.createdAt - 86400000, status: 'ended', stage: 7,
        label: SAMPLE[lang].labels[2], round: 1, parts: PARTS_.join(',')}));
      BOOT.view = 'teacher';
      BOOT.key = 'dev';
    }
    save(s);
  }
  // Same key and shape that app.js.html saves after a join.
  if (q.get('as') === 'group') {
    var g = Math.max(1, Math.min(SAMPLE[lang].groups.length, parseInt(q.get('g'), 10) || 1)); // g=N opens as group N
    try { localStorage.setItem('qw-join', JSON.stringify({code: 'KWMR', name: SAMPLE[lang].groups[g - 1], at: 0})); } catch (e) {}
  }
  if (q.get('as') === 'teacher') {
    BOOT.view = 'teacher';
    BOOT.key = 'dev';
  }
  // click=a,b presses the elements with these ids in turn, each once it is drawn, so tools/smoke.js can reach a screen
  // that only a press opens (a record board, the form with round 3, the numbers per group). Gives up after about 6 s.
  // fill=id:text first types the text into that box, so a click can send it. key=1: a Tab keydown comes just before the first
  // click (the presses are then a keyboard user's). pointer=1: 2.5 s in, a pointerdown on the page (a mouse or a touch).
  var clicks = (q.get('click') || '').split(',').filter(Boolean);
  var fill = /^([\w-]+):(.+)$/.exec(q.get('fill') || '');
  var then = /^([\w-]+):(.+)$/.exec(q.get('then') || '');
  var tries = 0, keyFirst = q.has('key');
  if (clicks.length || fill) (function next() {
    var target = document.getElementById(fill ? fill[1] : clicks.length ? clicks[0] : then[1]);
    if (target && fill) { target.value = fill[2]; fill = null; }
    else if (target && clicks.length) {
      if (keyFirst) target.dispatchEvent(new KeyboardEvent('keydown', {key: 'Tab', bubbles: true}));
      keyFirst = false;
      target.click();
      clicks.shift();
    }
    else if (target) { target.value = then[2]; then = null; }
    if ((fill || clicks.length || then) && ++tries < 60) setTimeout(next, 100);
  })();
  // peek=id: 3.6 s in, that box's value goes to data-peek on <html>, for a check that a redraw left the box alone.
  // peekfocus=1: also then, the id and outline style of the element with focus go to data-focus.
  if (q.get('peek')) setTimeout(function () {
    var box = document.getElementById(q.get('peek'));
    document.documentElement.dataset.peek = box ? box.value : '(no box)';
  }, 3600);
  if (q.has('pointer')) setTimeout(function () { document.body.dispatchEvent(new PointerEvent('pointerdown', {bubbles: true})); }, 2500);
  if (q.has('peekfocus')) setTimeout(function () {
    var a = document.activeElement;
    document.documentElement.dataset.focus = a.id + ' ' + getComputedStyle(a).outlineStyle;
  }, 3600);
  // keyrepeat=id:key: 1.5 s in, a repeated keydown of that key (a key held down) goes to that element; data-repeat on <html>
  // says whether the page cancelled it, for a check that a held key presses a button only once.
  var keyRepeat = /^([\w-]+):(.+)$/.exec(q.get('keyrepeat') || '');
  if (keyRepeat) setTimeout(function () {
    var to = document.getElementById(keyRepeat[1]);
    var e = new KeyboardEvent('keydown', {key: keyRepeat[2], repeat: true, bubbles: true, cancelable: true});
    document.documentElement.dataset.repeat = to ? String(!to.dispatchEvent(e)) : '(no element)';
  }, 1500);
  // #practice opens the practice menu, #practice-A to #practice-D a round of that game. The address after # never reaches
  // the page on Google, so only the preview has these routes; there the home button is the way in.
  var route = /^#practice(?:-([A-D]))?$/.exec(location.hash || '');
  if (route) {
    BOOT.view = 'practice';
    BOOT.game = route[1] || '';
  }
})();
