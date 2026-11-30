// Pure-layer tests. No Google services, so runTests_ also runs from the Apps Script editor.
var testResult_ = null;

function check_(name, cond) {
  if (cond) testResult_.passed++;
  else testResult_.failed.push(name);
}

function runTests_() {
  testResult_ = {passed: 0, failed: []};

  check_('code has 4 letters from the safe alphabet', /^[BCDFGHJKMNPQRSTVWXYZ]{4}$/.test(makeCode_(() => 0.5)));
  var codeLetters = {};
  for (var r = 0; r < 1; r += 0.01) makeCode_(function () { return r; }).split('').forEach(function (c) { codeLetters[c] = true; });
  check_('code letters: 20, no vowel A E U and no I L O', Object.keys(codeLetters).sort().join('') === 'BCDFGHJKMNPQRSTVWXYZ');
  check_('clean trims', cleanText_('  왜? ', 300).text === '왜?');
  check_('clean empty', cleanText_('   ', 300).error === 'err.empty');
  check_('clean 300 ok / 301 too long', !cleanText_('가'.repeat(300), 300).error && cleanText_('가'.repeat(301), 300).error === 'err.tooLong');
  check_('clean non-string', cleanText_(null, 300).error === 'err.badInput');
  check_('full-width question mark counts', endsAsQuestion_('왜 그럴까？ ') && endsAsQuestion_('Why?') && !endsAsQuestion_('그렇다.'));
  check_('same name ignores case and spaces', sameName_(' Whale', 'whale ') && !sameName_('고래', '번개'));
  check_('safe cell', safeCell_('=1+1') === "'=1+1" && safeCell_('@x') === "'@x" && safeCell_('왜?') === "'왜?" && safeCell_('1-2') === "'1-2" &&
    safeCell_("'x") === "''x" && safeCell_('') === '' && safeCell_(3) === 3 && safeCell_(true) === true);
  check_('remaining only in stage 2', remainingSec_({stage: 2, produceSec: 300, stageStartedAt: 1000}, 61000) === 240 && remainingSec_({stage: 2, produceSec: 300, stageStartedAt: 0}, 999000) === 0 && remainingSec_({stage: 3, produceSec: 300, stageStartedAt: 0}, 1000) === 0);
  check_('goal', classGoal_(6) === 60);
  check_('score', JSON.stringify(scoreAuto_([{answer: 'open'}, {answer: 'closed'}, {answer: '2'}, {answer: 'open'}], ['open', 'closed', 3, 'open'])) === JSON.stringify({score: 3, total: 4, bestStreak: 2}));
  check_('pick set filters game and caps n', pickSet_([{game: 'A'}, {game: 'A'}, {game: 'B'}, {game: 'A'}], 'A', 2, () => 0.3).length === 2 && pickSet_([{game: 'B'}], 'A', 10, () => 0.3).length === 0);
  check_('missing keys', missingKeys_({a: 1, b: 1}, {a: 1}).join() === 'b');

  // Sheet values may come back as strings ('3', 'TRUE', '').
  var idle = {hardRule: '', closedPros: '', closedCons: '', openPros: '', openCons: '', priorityWhy: '', reflection: ''};
  var done = {hardRule: '2', closedPros: 'p', closedCons: 'c', openPros: 'p', openCons: 'c', priorityWhy: 'why', reflection: 'r'};
  var oneQ = [{no: 1, text: '왜?', kind: '', fromNo: '', priority: false}];
  check_('stamps all false for an idle group', stamps_({stage: 1, pickCount: 3}, idle, []).join() === 'false,false,false,false,false,false,false');
  check_('stamp 1 needs hard rule 1-4', stamps_({stage: 1}, {hardRule: '4'}, [])[0] && !stamps_({stage: 1}, {hardRule: 5}, [])[0]);
  check_('stamp 2 false in stage 2, true in stage 3', !stamps_({stage: 2}, idle, oneQ)[1] && stamps_({stage: '3'}, idle, oneQ)[1]);
  check_('stamp 3 false when one kind is empty', !stamps_({stage: 3}, idle, [{no: 1, kind: 'closed', fromNo: ''}, {no: 2, kind: '', fromNo: ''}])[2] && stamps_({stage: 3}, idle, [{no: 1, kind: 'closed', fromNo: ''}, {no: 2, kind: 'open', fromNo: ''}])[2]);
  var closedOnly = [{no: 1, kind: 'closed', fromNo: ''}, {no: 2, kind: 'closed', fromNo: ''}];
  check_('stamp 4 closed-only needs just closed to open', stamps_({stage: 4}, done, closedOnly.concat([{no: 3, kind: 'open', fromNo: '1'}]))[3] && !stamps_({stage: 4}, done, closedOnly)[3]);
  check_('stamp 4 needs both directions when both kinds exist', !stamps_({stage: 4}, done, [{no: 1, kind: 'closed', fromNo: ''}, {no: 2, kind: 'open', fromNo: ''}, {no: 3, kind: 'open', fromNo: 1}])[3] && stamps_({stage: 4}, done, [{no: 1, kind: 'closed', fromNo: ''}, {no: 2, kind: 'open', fromNo: ''}, {no: 3, kind: 'open', fromNo: 1}, {no: 4, kind: 'closed', fromNo: '2'}])[3]);
  check_('stamp 4 needs all four notes', !stamps_({stage: 4}, {closedPros: 'p', closedCons: 'c', openPros: 'p', openCons: ' '}, closedOnly.concat([{no: 3, kind: 'open', fromNo: '1'}]))[3]);
  check_('stamp 4 false when no question is sorted', !stamps_({stage: 4}, done, [{no: 1, kind: '', fromNo: ''}])[3]);
  check_('stamp 4 true for one closed and its open rewrite', stamps_({stage: 4}, done, [{no: 1, kind: 'closed', fromNo: ''}, {no: 2, kind: 'open', fromNo: '1'}])[3]);
  var twoPicked = [{no: 1, priority: true}, {no: 2, priority: 'TRUE'}];
  check_('stamp 5 with 2 questions and pickCount 3 needs 2 picks', stamps_({stage: 5, pickCount: '3'}, done, twoPicked)[4] && !stamps_({stage: 5, pickCount: 3}, done, [{no: 1, priority: true}, {no: 2, priority: 'FALSE'}])[4]);
  check_('stamp 5 needs a reason', !stamps_({stage: 5, pickCount: 3}, idle, twoPicked)[4]);
  check_('stamp 6 and 7', stamps_({stage: 7}, done, [])[5] && !stamps_({stage: 6}, done, [])[5] && stamps_({stage: 7}, done, [])[6]);
  check_('all as questions false with a statement', !allAsQuestions_([{text: '왜?', fromNo: ''}, {text: '그렇다.', fromNo: ''}]) && allAsQuestions_([{text: '왜?', fromNo: ''}, {text: '그렇다.', fromNo: '1'}]) && !allAsQuestions_([]));

  // Api over the in-memory store: one class from start to end.
  var seed = 0;
  var rand = () => (seed = (seed + 0.37) % 1);
  var st = memStore_({TEACHER_KEY: 'k'});
  var S = st.data;
  check_('api: no stored key rejects every key', apiCreateSession_(memStore_({}), 'x', {focus: '고래'}, 0, rand).error === 'err.badKey');
  check_('api: wrong key cannot create', apiCreateSession_(st, 'x', {focus: '고래'}, 0, rand).error === 'err.badKey' && S.Sessions.length === 0);
  var first = apiCreateSession_(st, 'k', {focus: '고래', produceSec: 5, pickCount: 9}, 0, rand).code;
  check_('api: wrong key cannot set stage or read teacher state', apiSetStage_(st, 'x', 1, {}, 0).error === 'err.badKey' && apiGetState_(st, first, '', 'x', 0).error === 'err.badKey' && S.Sessions.length === 1 && S.Sessions[0].stage === 0);
  check_('api: create clamps time and picks', S.Sessions[0].produceSec === 30 && S.Sessions[0].pickCount === 5 && S.Sessions[0].status === 'live');
  check_('api: focus is required', apiCreateSession_(st, 'k', {focus: ' '}, 0, rand).error === 'err.empty' && S.Sessions.length === 1);
  var code = apiCreateSession_(st, 'k', {focus: '바다'}, 0, rand).code;
  check_('api: second session ends the first', code !== first && S.Sessions[0].status === 'ended' && S.Sessions[1].produceSec === 300 && S.Sessions[1].pickCount === 3 &&
    apiAddQuestion_(st, first, 'Whale', '왜?', '', 0).error === 'err.ended' && apiGetState_(st, first, 'Whale', '', 0).error === 'err.ended');
  check_('api: unknown code', apiJoinGroup_(st, 'NOPE', 'Whale', 0).error === 'err.noSession' && apiGetState_(st, 'NOPE', 'Whale', '', 0).error === 'err.noSession');
  check_('api: stage must be 0-7', apiSetStage_(st, 'k', 8, {}, 0).error === 'err.badInput' && apiSetStage_(st, 'k', 1.5, {}, 0).error === 'err.badInput' &&
    apiSetStage_(st, 'k', true, {}, 0).error === 'err.badInput');
  var ms = memStore_({TEACHER_KEY: 'k'});
  apiCreateSession_(ms, 'k', {focus: '고래', produceSec: true, pickCount: true}, 0, rand);
  check_('api: boolean time and picks fall back to defaults', ms.data.Sessions[0].produceSec === 300 && ms.data.Sessions[0].pickCount === 3);

  var ts = memStore_({TEACHER_KEY: 'k'});
  var tc = apiCreateSession_(ts, 'k', {focus: '고래', produceSec: 120}, 0, rand).code;
  apiJoinGroup_(ts, tc, 'Whale', 0);
  var bothSec = function () { return [apiGetState_(ts, tc, 'Whale', '', 0).produceSec, apiGetState_(ts, '', '', 'k', 0).produceSec]; };
  check_('api: group and teacher state carry produceSec', bothSec().every(function (v) { return v === 120; }));
  ts.data.Sessions[0].produceSec = '120'; // a sheet may hand it back as a string
  check_('api: produceSec from a string cell is a number', bothSec().every(function (v) { return v === 120; }));

  check_('api: join trims name and code case', apiJoinGroup_(st, ' ' + code.toLowerCase(), ' Whale ', 0).name === 'Whale');
  apiSetStage_(st, 'k', 1, {}, 0);
  check_('api: no questions in stage 1', apiAddQuestion_(st, code, 'Whale', '왜?', '', 0).error === 'err.wrongStage');
  check_('api: patch is all or nothing', apiSaveGroupWork_(st, code, 'Whale', {hardRule: 2, kinds: {1: 'open'}}).error === 'err.wrongStage' && S.Groups[0].hardRule === '');
  check_('api: a bad value saves nothing', apiSaveGroupWork_(st, code, 'Whale', {hardRule: 2, hardRuleWhy: ''}).error === 'err.empty' && S.Groups[0].hardRule === '');
  check_('api: boolean hard rule', apiSaveGroupWork_(st, code, 'Whale', {hardRule: true}).error === 'err.badInput' && S.Groups[0].hardRule === '');
  check_('api: hard rule 1-4', apiSaveGroupWork_(st, code, 'Whale', {hardRule: 5}).error === 'err.badInput' &&
    apiSaveGroupWork_(st, code, 'whale', {hardRule: '2', hardRuleWhy: ' 어렵다 '}).ok && S.Groups[0].hardRule === 2 && S.Groups[0].hardRuleWhy === '어렵다');
  apiSetStage_(st, 'k', 2, {}, 0);
  S.Sessions[1].stage = '2'; // a sheet may hand the stage back as a string
  var nos = ['왜 짤까?', '얼마나 깊을까?', '고래는 잘까?'].map(t => apiAddQuestion_(st, code, 'Whale', t, '', 0).no);
  check_('api: numbers 1, 2, 3', nos.join() === '1,2,3');
  check_('api: kinds wrong in stage 2', apiSaveGroupWork_(st, code, 'Whale', {kinds: {1: 'open'}}).error === 'err.wrongStage');
  check_('api: rejoin keeps the group', apiJoinGroup_(st, code, 'whale', 0).name === 'Whale' && S.Groups.length === 1 &&
    apiGetState_(st, code, 'whale', '', 0).questions.map(q => q.no).join() === '1,2,3');
  check_('api: group state timer and goal', apiGetState_(st, code, 'Whale', '', 60000).remainingSec === 240 && apiGetState_(st, code, 'Whale', '', 0).classGoal === 10);
  apiJoinGroup_(st, code, '번개', 0);
  check_('api: other group counts from 1', apiAddQuestion_(st, code, '번개', '왜?', '', 0).no === 1);
  for (var i = 3; i <= 12; i++) apiJoinGroup_(st, code, '모둠' + i, 0);
  check_('api: 13th group is full', st.rows('Groups', code).length === 12 && apiJoinGroup_(st, code, '모둠13', 0).error === 'err.full');
  check_('api: unknown group', apiAddQuestion_(st, code, '없는모둠', '왜?', '', 0).error === 'err.noGroup');

  apiSetStage_(st, 'k', 3, {}, 0);
  check_('api: kinds in stage 3', apiSaveGroupWork_(st, code, 'Whale', {kinds: {1: 'closed', 2: 'open', 3: 'closed'}}).ok);
  check_('api: kinds only for own questions', apiSaveGroupWork_(st, code, 'Whale', {kinds: {9: 'open'}}).error === 'err.badInput' && apiSaveGroupWork_(st, code, 'Whale', {kinds: {1: 'big'}}).error === 'err.badInput');
  apiSetStage_(st, 'k', 4, {}, 0);
  check_('api: rewrite needs an own number', apiAddQuestion_(st, code, 'Whale', '왜?', 99, 0).error === 'err.badInput' &&
    apiAddQuestion_(st, code, 'Whale', '왜?', true, 0).error === 'err.badInput' && apiAddQuestion_(st, code, 'Whale', '바다는 짤까?', '1', 0).no === 4);
  check_('api: no new questions in stage 4', apiAddQuestion_(st, code, 'Whale', '왜?', '', 0).error === 'err.wrongStage');
  var kindOf = function (group, no) { return apiGetState_(st, code, group, '', 0).questions.filter(q => q.no === no)[0].kind; };
  check_('api: a rewrite of a closed question is saved as open', kindOf('Whale', 4) === 'open');
  check_('api: a rewrite of an open question is saved as closed', apiAddQuestion_(st, code, 'Whale', '바다는 왜 짤까?', 2, 0).no === 5 && kindOf('Whale', 5) === 'closed');
  check_('api: a rewrite of an unsorted question has no kind', apiAddQuestion_(st, code, '번개', '번개는 어디로 갈까?', 1, 0).no === 2 && kindOf('번개', 2) === '');
  check_('api: stamp 3 stays true right after a rewrite', apiGetState_(st, code, 'Whale', '', 0).stamps[2] === true);
  apiSetStage_(st, 'k', 5, {}, 0);
  apiSaveGroupWork_(st, code, 'Whale', {priorityNos: [1, 3]});
  check_('api: priority is replaced', apiSaveGroupWork_(st, code, 'Whale', {priorityNos: [2], priorityWhy: '궁금하다'}).ok &&
    apiGetState_(st, code, 'Whale', '', 0).questions.filter(q => q.priority).map(q => q.no).join() === '2');
  check_('api: bad priority lists', apiSaveGroupWork_(st, code, 'Whale', {priorityNos: [1, 2, 3, 4]}).error === 'err.badInput' &&
    apiSaveGroupWork_(st, code, 'Whale', {priorityNos: [1, 1]}).error === 'err.badInput' &&
    apiSaveGroupWork_(st, code, 'Whale', {priorityNos: [true]}).error === 'err.badInput' && apiSaveGroupWork_(st, code, 'Whale', {}).error === 'err.badInput');
  var calls = 0;
  var counted = Object.assign({}, st, {update: function (t, m, p) { calls++; return st.update(t, m, p); }});
  var savePicks = function (nos) { calls = 0; apiSaveGroupWork_(counted, code, 'Whale', {priorityNos: nos}); return calls; };
  check_('api: priority writes only changed questions', savePicks([2]) === 0 && savePicks([3]) === 2 && savePicks([2]) === 2);
  apiSetStage_(st, 'k', 2, {}, 0);
  var back = apiGetState_(st, code, 'Whale', '', 0);
  check_('api: going back keeps work', back.questions.length === 5 && back.questions[0].kind === 'closed' && back.questions[1].priority && back.questions[3].fromNo === 1);
  check_('api: next steps saved in stage 6', apiSetStage_(st, 'k', '6', {nextSteps: ' 조사 '}, 0).stage === 6 && S.Sessions[1].nextSteps === '조사');
  var teacher = apiGetState_(st, '', '', 'k', 0);
  check_('api: teacher totals', teacher.code === code && teacher.total === teacher.groups.reduce((n, g) => n + g.count, 0) && teacher.total === 7 && teacher.goal === 120);
  check_('api: teacher tally and lists', teacher.tally.closed === 3 && teacher.tally.open === 2 && teacher.hardRuleCounts.join() === '0,1,0,0' &&
    teacher.groups[0].name === 'Whale' && teacher.groups[0].priority.join() === '얼마나 깊을까?' && teacher.groups[0].stamps.length === 7);
  check_('api: teacher without a live session', apiGetState_(memStore_({TEACHER_KEY: 'k'}), '', '', 'k', 0).code === '');

  // Per-group progress on the teacher board: sorted (stage 3) and rewritten (stage 4) counts.
  var gs = memStore_({TEACHER_KEY: 'k'});
  var gc = apiCreateSession_(gs, 'k', {focus: '바다'}, 0, rand).code;
  apiJoinGroup_(gs, gc, 'Whale', 0);
  apiJoinGroup_(gs, gc, 'Empty', 0);
  apiSetStage_(gs, 'k', 2, {}, 0);
  ['왜 짤까?', '얼마나 깊을까?', '누가 살까?'].forEach(function (q) { apiAddQuestion_(gs, gc, 'Whale', q, '', 0); });
  apiSetStage_(gs, 'k', 3, {}, 0);
  apiSaveGroupWork_(gs, gc, 'Whale', {kinds: {1: 'closed', 2: 'open'}});
  var progress = function () { return apiGetState_(gs, '', '', 'k', 0).groups.map(function (g) { return [g.sorted, g.rewritten]; }).join(';'); };
  check_('api: teacher sorted counts 2 of 3', progress() === '2,0;0,0');
  apiSetStage_(gs, 'k', 4, {}, 0);
  apiAddQuestion_(gs, gc, 'Whale', '누가 어디에 살까?', 3, 0); // a rewrite of the unsorted question has kind ''
  check_('api: teacher rewritten counts 1, an unsorted rewrite is not sorted', progress() === '2,1;0,0');
  gs.data.Questions[0].kind = ''; // a sheet hands an empty cell back as ''
  check_('api: teacher sorted skips an empty kind cell', progress() === '1,1;0,0');

  // A resend after a lost answer must not save the same question twice; only the group's last question counts.
  var rs = memStore_({TEACHER_KEY: 'k'});
  var rc = apiCreateSession_(rs, 'k', {focus: '바다'}, 0, rand).code;
  apiJoinGroup_(rs, rc, 'Whale', 0);
  apiJoinGroup_(rs, rc, '번개', 0);
  apiSetStage_(rs, 'k', 2, {}, 0);
  var addTo = function (group, text, from) { return apiAddQuestion_(rs, rc, group, text, from, 0).no; };
  addTo('Whale', '왜 짤까?', '');
  check_('api: a resend of the last question returns its number and adds no row', addTo('Whale', ' 왜 짤까? ', '') === 1 && rs.data.Questions.length === 1);
  check_('api: a different text or another group still adds', addTo('Whale', '얼마나 깊을까?', '') === 2 && addTo('번개', '얼마나 깊을까?', '') === 1 &&
    rs.data.Questions.length === 3);
  check_('api: an earlier question sent again is a new question', addTo('Whale', '왜 짤까?', '') === 3 && rs.data.Questions.length === 4);
  apiSetStage_(rs, 'k', 4, {}, 0);
  check_('api: a rewrite resend returns its number; the same text from another original adds', addTo('Whale', '바다는 왜 짤까?', 1) === 4 &&
    addTo('Whale', '바다는 왜 짤까?', '1') === 4 && addTo('Whale', '바다는 왜 짤까?', 2) === 5 && rs.data.Questions.length === 6);

  // Limits: 200 questions per group in a session.
  var ls = memStore_({TEACHER_KEY: 'k'});
  var lc = apiCreateSession_(ls, 'k', {focus: '바다'}, 0, rand).code;
  apiJoinGroup_(ls, lc, 'Whale', 0);
  apiJoinGroup_(ls, lc, '번개', 0);
  apiSetStage_(ls, 'k', 2, {}, 0);
  for (var qn = 1; qn <= 200; qn++) apiAddQuestion_(ls, lc, 'Whale', '질문 ' + qn + '?', '', 0);
  check_('api: the 201st question of a group is err.limit and adds no row', ls.data.Questions.length === 200 &&
    apiAddQuestion_(ls, lc, 'Whale', '하나 더?', '', 0).error === 'err.limit' && ls.data.Questions.length === 200);
  check_('api: at the limit a resend keeps its number and another group still adds', apiAddQuestion_(ls, lc, 'Whale', '질문 200?', '', 0).no === 200 &&
    apiAddQuestion_(ls, lc, '번개', '왜?', '', 0).no === 1);
  apiSetStage_(ls, 'k', 4, {}, 0);
  check_('api: a rewrite counts toward the limit', apiAddQuestion_(ls, lc, 'Whale', '바꾼 질문?', 1, 0).error === 'err.limit');

  var ps = memStore_({});
  for (var j = 0; j < 12; j++) ps.data.Practice_ko.push({game: 'A', prompt: 'p' + j, answer: 'open', sample1: '', sample2: '', note: ''});
  check_('api: practice set of 10', apiGetPracticeSet_(ps, 'ko', 'A', rand).length === 10 && apiGetPracticeSet_(ps, 'fr', 'A', rand).error === 'err.badInput');
  var result = {nickname: ' ', lang: 'ko', game: 'A', score: '3', total: 10, bestStreak: 2};
  check_('api: empty nickname is not saved', apiSavePracticeResult_(ps, result, 5).ok && ps.data.PracticeResults.length === 0);
  result.nickname = '고래';
  check_('api: nickname result is saved', apiSavePracticeResult_(ps, result, 5).ok && ps.data.PracticeResults.length === 1 && ps.data.PracticeResults[0].at === 5 && ps.data.PracticeResults[0].score === 3);
  result.score = 11;
  check_('api: score above total', apiSavePracticeResult_(ps, result, 5).error === 'err.badInput' && ps.data.PracticeResults.length === 1);
  result.score = 3;
  var full = memStore_({});
  for (var pr = 0; pr < 19999; pr++) full.data.PracticeResults.push({at: pr});
  check_('api: practice results stop at 20,000 rows and still answer ok', apiSavePracticeResult_(full, result, 5).ok && full.data.PracticeResults.length === 20000 &&
    apiSavePracticeResult_(full, result, 5).ok === true && full.data.PracticeResults.length === 20000);
  var extra = memStore_({});
  extra.data.Practice_ko.push({game: 'A', prompt: 'p', answer: 'open', sample1: '', sample2: '', note: 'n', teacherOnly: '비밀'});
  check_('api: a practice set sends only the six documented columns', Object.keys(apiGetPracticeSet_(extra, 'ko', 'A', rand)[0]).join() === 'game,prompt,answer,sample1,sample2,note');

  // Practice sets: rows fit their game, counts per game, and prompts short enough for a phone (80 ko / 120 en characters).
  var answerOk = {A: /^(closed|open)$/, B: /^[1-4]$/, C: /^$/, D: /^(closed|open)$/};
  ['ko', 'en'].forEach(function (lang) {
    var rows = SEED_[lang];
    var max = lang === 'ko' ? 80 : 120;
    var of = function (g) { return rows.filter(function (r) { return r[0] === g; }); };
    var count = function (g, answer) { return of(g).filter(function (r) { return r[2] === answer; }).length; };
    var p = 'seed ' + lang + ': ';
    check_(p + 'rows fit their game', rows.every(function (r) {
      return r.length === 6 && answerOk[r[0]] && answerOk[r[0]].test(r[2]) && filled_(r[1]) && String(r[1]).length <= max;
    }));
    check_(p + 'A 20, B 10, C 10, D 10', of('A').length === 20 && of('B').length === 10 && of('C').length === 10 && of('D').length === 10 && rows.length === 50);
    check_(p + 'A has 10 closed and 10 open', count('A', 'closed') === 10 && count('A', 'open') === 10);
    check_(p + 'B uses every rule at least twice', ['1', '2', '3', '4'].every(function (n) { return count('B', n) >= 2; }));
    check_(p + 'D targets 5 open and 5 closed', count('D', 'open') === 5 && count('D', 'closed') === 5);
    check_(p + 'A and D prompts are questions', of('A').concat(of('D')).every(function (r) { return endsAsQuestion_(r[1]); }));
    check_(p + 'C prompts are statements', of('C').every(function (r) { return !endsAsQuestion_(r[1]); }));
    check_(p + 'C and D samples are two different questions', of('C').concat(of('D')).every(function (r) {
      return endsAsQuestion_(r[3]) && endsAsQuestion_(r[4]) && r[3] !== r[4];
    }));
    check_(p + 'A and B explain every answer', of('A').concat(of('B')).every(function (r) { return filled_(r[5]); }));
    // One surface rule (a cue word means open) must not sort A by itself: at most 14 of 20 right.
    var cue = lang === 'ko' ? function (s) { return /어떤|어떻게|왜|까닭/.test(s); }
      : function (s) { return /\b(might|could|would|can|why)\b/i.test(s) || /^how\b(?!\s+many)/i.test(s); };
    check_(p + 'A is not sorted by cue words alone', of('A').filter(function (r) { return (cue(r[1]) ? 'open' : 'closed') === r[2]; }).length <= 14);
    check_(p + 'no prompt twice', rows.every(function (r, i) { return rows.map(function (x) { return x[1]; }).indexOf(r[1]) === i; }));
  });

  // I18N lives in an HTML file, so only the Node runner can see it; the editor skips these checks.
  if (typeof I18N !== 'undefined') {
    check_('i18n keys match', missingKeys_(I18N.ko, I18N.en).length === 0 && missingKeys_(I18N.en, I18N.ko).length === 0);
    var rules = {
      en: ['Ask as many questions as you can.', 'Do not stop to discuss, judge, or answer the questions.',
        'Write down every question exactly as it is stated.', 'Change any statement into a question.'],
      ko: ['할 수 있는 한 많은 질문을 합니다.', '질문에 대해 토론하거나, 평가하거나, 대답하려고 멈추지 않습니다.',
        '모든 질문을 말한 그대로 적습니다.', '서술문은 질문으로 바꿉니다.']
    };
    ['ko', 'en'].forEach(function (lang) {
      check_('i18n rules ' + lang, rules[lang].every(function (r, i) { return I18N[lang]['rule.' + (i + 1)] === r; }));
      check_('i18n source line ' + lang, I18N[lang]['source.line'] === 'Source: The Right Question Institute (RQI). The Question Formulation Technique (QFT) was created by RQI. Visit rightquestion.org for more information and free resources.');
    });
    check_('i18n source note', I18N.ko['source.note'] === '이 도구는 RQI가 만들거나 보증한 것이 아닙니다.' && I18N.en['source.note'] === 'This tool is not made or endorsed by RQI.');
    check_('i18n error texts', ['badKey', 'noSession', 'ended', 'wrongStage', 'empty', 'tooLong', 'full', 'noGroup', 'badInput', 'busy', 'server', 'network', 'limit']
      .every(function (e) { return filled_(I18N.ko['err.' + e]) && filled_(I18N.en['err.' + e]); }));
  }

  // Shows the result in the Apps Script editor log; Node has no Logger, so its output stays clean.
  if (typeof Logger !== 'undefined') Logger.log(JSON.stringify(testResult_));
  return testResult_;
}
