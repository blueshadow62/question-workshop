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
  check_('round and parts read tolerantly', roundOf_({}) === 1 && roundOf_({round: ''}) === 1 && roundOf_({round: '3'}) === 3 && roundOf_({round: 9}) === 1 &&
    partsOf_({}).join() === 'sort,weigh,convert' && partsOf_({round: '', parts: ''}).join() === 'sort,weigh,convert' && partsOf_({round: 2, parts: 'weigh'}).join() === 'sort,weigh,convert' &&
    partsOf_({round: '3', parts: 'convert,sort'}).join() === 'sort,convert' && partsOf_({round: 3, parts: ''}).length === 0);
  check_('no class goal any more', typeof classGoal_ === 'undefined');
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
  // Round 3 switches activities off: a stage with none of its activities is passed by moving on.
  var unsorted = [{no: 1, kind: '', fromNo: ''}];
  var notes4 = {closedPros: 'p', closedCons: 'c', openPros: 'p', openCons: 'c'};
  var weighOnly = function (stage) { return {stage: stage, round: 3, parts: 'weigh'}; };
  check_('stamp 3 without sort: false in stage 3, true in stage 4', !stamps_(weighOnly(3), idle, unsorted)[2] && stamps_(weighOnly(4), idle, unsorted)[2]);
  check_('stamp 4 with weigh only needs just the four notes', stamps_(weighOnly(4), notes4, unsorted)[3] && !stamps_(weighOnly(4), idle, unsorted)[3]);
  check_('stamp 4 with no parts: true from stage 5', !stamps_({stage: 4, round: 3, parts: ''}, idle, unsorted)[3] && stamps_({stage: 5, round: 3, parts: ''}, idle, unsorted)[3]);
  var oneClosedRewritten = [{no: 1, kind: 'closed', fromNo: ''}, {no: 2, kind: 'open', fromNo: 1}];
  check_('stamp 4 with sort and convert needs no notes', stamps_({stage: 4, round: 3, parts: 'sort,convert'}, idle, oneClosedRewritten)[3] &&
    !stamps_({stage: 4, round: 3, parts: 'sort,convert'}, idle, oneClosedRewritten.slice(0, 1))[3]);
  check_('both counts as sorted', stamps_({stage: 3}, idle, [{no: 1, kind: 'both', fromNo: ''}, {no: 2, kind: 'open', fromNo: ''}])[2]);
  check_('only both questions: stamp 4 without a rewrite', stamps_({stage: 4}, done, [{no: 1, kind: 'both', fromNo: ''}])[3] && !stamps_({stage: 4}, idle, [{no: 1, kind: 'both', fromNo: ''}])[3]);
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
  check_('api: a second session leaves the first live', code !== first && S.Sessions[0].status === 'live' && S.Sessions[1].status === 'live' &&
    S.Sessions[1].produceSec === 300 && S.Sessions[1].pickCount === 3);
  check_('api: the teacher ends the first by its code', apiSetStage_(st, 'k', null, {code: first, status: 'ended'}, 0).status === 'ended' && S.Sessions[0].status === 'ended' &&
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
  check_('api: group state timer, no class goal', apiGetState_(st, code, 'Whale', '', 60000).remainingSec === 240 && !('classGoal' in apiGetState_(st, code, 'Whale', '', 0)));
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
  // No change writes nothing; any number of changed questions is one sheet write.
  check_('api: priority writes only changed questions, in one write', savePicks([2]) === 0 && savePicks([3]) === 1 && savePicks([2]) === 1);
  apiSetStage_(st, 'k', 2, {}, 0);
  var back = apiGetState_(st, code, 'Whale', '', 0);
  check_('api: going back keeps work', back.questions.length === 5 && back.questions[0].kind === 'closed' && back.questions[1].priority && back.questions[3].fromNo === 1);
  check_('api: next steps saved in stage 6', apiSetStage_(st, 'k', '6', {nextSteps: ' 조사 '}, 0).stage === 6 && S.Sessions[1].nextSteps === '조사');
  var teacher = apiGetState_(st, '', '', 'k', 0);
  check_('api: teacher totals', teacher.code === code && teacher.total === teacher.groups.reduce((n, g) => n + g.count, 0) && teacher.total === 7 && !('goal' in teacher));
  check_('api: teacher tally and lists', teacher.tally.closed === 3 && teacher.tally.open === 2 && teacher.hardRuleCounts.join() === '0,1,0,0' &&
    teacher.groups[0].name === 'Whale' && teacher.groups[0].priority.join() === '얼마나 깊을까?' && teacher.groups[0].stamps.length === 7);
  var none = apiGetState_(memStore_({TEACHER_KEY: 'k'}), '', '', 'k', 0);
  check_('api: teacher without a live session', none.code === '' && none.sessions.length === 0);
  check_('api: no live session and no code: setStage is badInput', apiSetStage_(memStore_({TEACHER_KEY: 'k'}), 'k', 1, {}, 0).error === 'err.badInput');

  // Many sessions in one copy: none ends another; teacher calls choose one by extra.code.
  // A key longer than one letter, so a wrong key can be a part of the right one.
  var nk = 'kw-7';
  var ns = memStore_({TEACHER_KEY: nk});
  var N = ns.data;
  var na = apiCreateSession_(ns, nk, {focus: '고래', label: ' 5학년 2반 '}, 1000, rand).code;
  var nb = apiCreateSession_(ns, nk, {focus: '바다', round: 3, parts: ['weigh', 'sort']}, 2000, rand).code;
  check_('multi: two sessions, both live, different codes', na !== nb && N.Sessions.length === 2 && N.Sessions.every(function (s) { return s.status === 'live'; }));
  check_('multi: label trimmed, round and parts written canonically', N.Sessions[0].label === '5학년 2반' && N.Sessions[0].round === 1 &&
    N.Sessions[0].parts === 'sort,weigh,convert' && N.Sessions[1].round === 3 && N.Sessions[1].parts === 'sort,weigh');
  apiJoinGroup_(ns, na, 'Whale', 0);
  apiJoinGroup_(ns, nb, 'Whale', 0);
  // Every teacher-only effect checks the key first, whatever extra holds (a student can send any JSON).
  // 'kw' starts the right key and 'kw-7x' starts with it: a check that compares only the start lets one of them in.
  var badKeys = ['x', '', null, 5, {}, undefined, 'kw', 'kw-7x', 'KW-7'];
  var before = JSON.stringify(N.Sessions);
  check_('multi: a wrong or missing key cannot end, reopen or move a session', badKeys.every(function (bad) {
    return apiSetStage_(ns, bad, null, {code: na, status: 'ended'}, 9).error === 'err.badKey' && apiSetStage_(ns, bad, 3, {code: na, status: 'live'}, 9).error === 'err.badKey' &&
      apiSetStage_(ns, bad, 3, {code: na}, 9).error === 'err.badKey';
  }) && JSON.stringify(N.Sessions) === before);
  check_('multi: a wrong key cannot create a labelled round-3 session or read the list', badKeys.every(function (bad) {
    return apiCreateSession_(ns, bad, {focus: 'f', label: 'L', round: 3, parts: ['sort']}, 9, rand).error === 'err.badKey' &&
      apiGetState_(ns, '', '', bad, 0).error === 'err.badKey';
  }) && N.Sessions.length === 2);
  var untouched = function () { return N.Sessions.every(function (s) { return s.stage === 0 && s.stageStartedAt !== 5000; }); };
  check_('multi: no code with two live sessions is badInput and moves nothing', apiSetStage_(ns, nk, 2, {}, 5000).error === 'err.badInput' &&
    apiSetStage_(ns, nk, 2, null, 5000).error === 'err.badInput' && untouched());
  check_('multi: a code moves only that session', apiSetStage_(ns, nk, 2, {code: ' ' + na.toLowerCase() + ' '}, 5000).stage === 2 && N.Sessions[0].stage === 2 &&
    N.Sessions[0].stageStartedAt === 5000 && N.Sessions[1].stage === 0 && N.Sessions[1].stageStartedAt === 2000);
  check_('multi: the first session takes questions', apiAddQuestion_(ns, na, 'Whale', '왜?', '', 5000).no === 1);
  check_('multi: unknown code is noSession', apiSetStage_(ns, nk, 1, {code: 'ZZZZ'}, 0).error === 'err.noSession');
  check_('multi: bad code, status or stage is badInput and changes nothing', apiSetStage_(ns, nk, 1, {code: 5}, 0).error === 'err.badInput' &&
    apiSetStage_(ns, nk, 1, {code: [na]}, 0).error === 'err.badInput' && apiSetStage_(ns, nk, null, {code: na, status: 'over'}, 0).error === 'err.badInput' &&
    apiSetStage_(ns, nk, null, {code: na, status: true}, 0).error === 'err.badInput' && apiSetStage_(ns, nk, null, {code: na}, 0).error === 'err.badInput' &&
    apiSetStage_(ns, nk, 3, {code: na, status: 'ended'}, 0).error === 'err.badInput' && N.Sessions[0].status === 'live' && N.Sessions[0].stage === 2);
  check_('multi: the same stage again restarts the produce timer', apiGetState_(ns, na, 'Whale', '', 65000).remainingSec === 240 &&
    apiSetStage_(ns, nk, 2, {code: na}, 65000).stage === 2 && N.Sessions[0].stageStartedAt === 65000 && apiGetState_(ns, na, 'Whale', '', 65000).remainingSec === 300);
  var listed = apiGetState_(ns, '', '', nk, 0);
  check_('multi: two live sessions: the teacher gets the list, newest first, and no state', listed.code === '' && listed.stage === undefined &&
    listed.sessions.length === 2 && listed.sessions[0].code === nb && listed.sessions[1].code === na);
  check_('multi: a list item counts groups and questions', JSON.stringify(listed.sessions[1]) ===
    JSON.stringify({code: na, label: '5학년 2반', round: 1, stage: 2, status: 'live', createdAt: 1000, groups: 1, questions: 1}) &&
    listed.sessions[0].round === 3 && listed.sessions[0].groups === 1 && listed.sessions[0].questions === 0);
  check_('multi: ending one session', apiSetStage_(ns, nk, null, {code: na, status: 'ended'}, 0).status === 'ended' && N.Sessions[0].status === 'ended' &&
    N.Sessions[0].stage === 2 && N.Sessions[1].status === 'live');
  check_('multi: an ended session refuses its groups', apiGetState_(ns, na, 'Whale', '', 0).error === 'err.ended' && apiAddQuestion_(ns, na, 'Whale', '또?', '', 0).error === 'err.ended' &&
    apiJoinGroup_(ns, na, 'New', 0).error === 'err.ended' && apiSaveGroupWork_(ns, na, 'Whale', {hardRule: 1}).error === 'err.ended');
  check_('multi: a stage for an ended session is err.ended', apiSetStage_(ns, nk, 3, {code: na}, 0).error === 'err.ended' && N.Sessions[0].stage === 2);
  check_('multi: ending an ended session again is no error', apiSetStage_(ns, nk, null, {code: na, status: 'ended'}, 0).status === 'ended');
  var endedBefore = JSON.stringify(N.Sessions);
  check_('multi: a wrong key cannot reopen or read an ended session', badKeys.every(function (bad) {
    return apiSetStage_(ns, bad, null, {code: na, status: 'live'}, 9).error === 'err.badKey' && apiSetStage_(ns, bad, 3, {code: na, status: 'live'}, 9).error === 'err.badKey' &&
      apiGetState_(ns, na, '', bad, 0).error === 'err.badKey';
  }) && JSON.stringify(N.Sessions) === endedBefore && N.Sessions[0].status === 'ended');
  var oneLive = apiGetState_(ns, '', '', nk, 0);
  check_('multi: one live session: the teacher gets it and the list', oneLive.code === nb && oneLive.sessions.length === 2 && oneLive.round === 3 &&
    oneLive.parts.join() === 'sort,weigh');
  var endedView = apiGetState_(ns, na.toLowerCase(), '', nk, 0);
  check_('multi: the teacher reads an ended session by code, without the list', endedView.code === na && endedView.status === 'ended' && endedView.total === 1 &&
    !('sessions' in endedView));
  // The board polls by code every 3 seconds, so that call reads only its own session's rows.
  var reads = [];
  var counting = Object.assign({}, ns, {rows: function (t, c) { reads.push(t + ':' + (c === undefined ? '*' : c)); return ns.rows(t, c); }});
  var byCode = apiGetState_(counting, nb, '', nk, 0);
  check_('multi: a teacher poll by code reads only that session', byCode.code === nb && !('sessions' in byCode) && reads.indexOf('Groups:' + nb) >= 0 &&
    reads.indexOf('Questions:' + nb) >= 0 && !reads.some(function (r) { return /:\*$/.test(r); }));
  check_('multi: reopen and move in one call', apiSetStage_(ns, nk, 3, {code: na, status: 'live'}, 7000).stage === 3 && N.Sessions[0].status === 'live' &&
    N.Sessions[0].stage === 3 && N.Sessions[0].stageStartedAt === 7000);
  check_('multi: after reopening, the same group name sees its questions', apiJoinGroup_(ns, na, 'whale', 0).name === 'Whale' &&
    apiGetState_(ns, na, 'Whale', '', 0).questions.map(function (q) { return q.text; }).join() === '왜?' && ns.rows('Groups', na).length === 1);
  check_('multi: next steps still go with a code', apiSetStage_(ns, nk, 6, {code: nb, nextSteps: ' 조사 '}, 0).stage === 6 && N.Sessions[1].nextSteps === '조사');

  // Two live classes, each with a group of the same name (most classes have a '1모둠'): nothing one writes reaches the other.
  var is = memStore_({TEACHER_KEY: 'k'});
  var ia = apiCreateSession_(is, 'k', {focus: '고래'}, 1000, rand).code;
  var ib = apiCreateSession_(is, 'k', {focus: '바다'}, 2000, rand).code;
  var G = '1모둠';
  apiJoinGroup_(is, ia, G, 0);
  apiJoinGroup_(is, ib, G, 0);
  var bothTo = function (n) { [ia, ib].forEach(function (c) { apiSetStage_(is, 'k', n, {code: c}, 0); }); };
  var saved = function (c, patch) { return apiSaveGroupWork_(is, c, G, patch).ok === true; };
  var stateOf = function (c) { return apiGetState_(is, c, G, '', 0); };
  var rowOf = function (c) { return is.rows('Groups', c)[0]; };
  var pickedOf = function (c) { return stateOf(c).questions.filter(function (q) { return q.priority; }).map(function (q) { return q.no; }).join(); };
  bothTo(1);
  check_('isolation: a rule stays in its class', saved(ia, {hardRule: 2, hardRuleWhy: 'A 까닭'}) && saved(ib, {hardRule: 3, hardRuleWhy: 'B 까닭'}) &&
    rowOf(ia).hardRule === 2 && rowOf(ia).hardRuleWhy === 'A 까닭' && stateOf(ib).group.hardRule === 3 && stateOf(ib).group.hardRuleWhy === 'B 까닭');
  bothTo(2);
  var aNos = ['A 첫째?', 'A 둘째?'].map(function (q) { return apiAddQuestion_(is, ia, G, q, '', 0).no; }).join();
  check_('isolation: the other class numbers its questions from 1', aNos === '1,2' && apiAddQuestion_(is, ib, G, 'B 첫째?', '', 0).no === 1 &&
    stateOf(ib).questions.map(function (q) { return q.text; }).join() === 'B 첫째?' && stateOf(ia).questions.length === 2);
  bothTo(3);
  check_('isolation: sorting stays in its class', saved(ia, {kinds: {1: 'closed', 2: 'open'}}) && saved(ib, {kinds: {1: 'open'}}) &&
    apiSaveGroupWork_(is, ib, G, {kinds: {2: 'open'}}).error === 'err.badInput' &&
    stateOf(ia).questions.map(function (q) { return q.kind; }).join() === 'closed,open' && stateOf(ib).questions.map(function (q) { return q.kind; }).join() === 'open');
  bothTo(4);
  check_('isolation: notes and rewrites stay in their class', saved(ia, {closedPros: 'A 좋다'}) && saved(ib, {closedPros: 'B 좋다'}) &&
    apiAddQuestion_(is, ia, G, 'A 바꿈?', 1, 0).no === 3 && apiAddQuestion_(is, ib, G, 'B 바꿈?', 1, 0).no === 2 &&
    rowOf(ia).closedPros === 'A 좋다' && stateOf(ib).group.closedPros === 'B 좋다' && stateOf(ia).questions[2].kind === 'open' &&
    stateOf(ib).questions.map(function (q) { return q.kind + q.fromNo; }).join() === 'open,closed1');
  bothTo(5);
  check_('isolation: picks stay in their class', saved(ia, {priorityNos: [2], priorityWhy: 'A 고름'}) && saved(ib, {priorityNos: [1], priorityWhy: 'B 고름'}) &&
    pickedOf(ia) === '2' && pickedOf(ib) === '1' && rowOf(ia).priorityWhy === 'A 고름' && stateOf(ib).group.priorityWhy === 'B 고름');
  bothTo(7);
  check_('isolation: a reflection stays in its class', saved(ia, {reflection: 'A 돌아봄'}) && saved(ib, {reflection: 'B 돌아봄'}) &&
    rowOf(ia).reflection === 'A 돌아봄' && stateOf(ib).group.reflection === 'B 돌아봄' && rowOf(ia).hardRule === 2 && rowOf(ib).hardRule === 3 &&
    is.rows('Questions', ia).length === 3 && is.rows('Questions', ib).length === 2 && is.rows('Groups').length === 2);
  // A student's device gets exactly these fields: a new one (the class name, the list of classes, few) must be added here on purpose.
  var gs7 = stateOf(ib);
  check_('group state: exactly these keys', Object.keys(gs7).sort().join() ===
    'allAsQuestions,code,focus,group,imageUrl,nextSteps,parts,pickCount,priorityPrompt,produceSec,questions,remainingSec,round,stage,stamps' &&
    Object.keys(gs7.group).sort().join() === 'closedCons,closedPros,hardRule,hardRuleWhy,name,openCons,openPros,priorityWhy,reflection' &&
    gs7.questions.every(function (q) { return Object.keys(q).sort().join() === 'fromNo,kind,no,priority,text'; }));
  apiSetStage_(is, 'k', null, {code: ia, status: 'ended'}, 0);
  var onlyB = apiGetState_(is, '', '', 'k', 0);
  check_('isolation: with the first class ended, the teacher way in shows only the other', onlyB.code === ib && onlyB.total === 2 && onlyB.groups.length === 1 &&
    onlyB.groups[0].count === 2 && onlyB.groups[0].priority.join() === 'B 첫째?' && onlyB.groups[0].reflection === 'B 돌아봄' &&
    onlyB.hardRuleCounts.join() === '0,0,1,0' && onlyB.tally.open === 1 && onlyB.tally.closed === 1);

  // A random source with a long period, so 30 codes can all differ.
  var lcg = 7;
  var longRand = function () { lcg = (lcg * 48271) % 2147483647; return lcg / 2147483647; };
  var lim = memStore_({TEACHER_KEY: 'k'});
  for (var li = 0; li < 30; li++) apiCreateSession_(lim, 'k', {focus: 'f'}, li, longRand);
  check_('multi: the 31st live session is err.limit', lim.data.Sessions.length === 30 && apiCreateSession_(lim, 'k', {focus: 'f'}, 99, longRand).error === 'err.limit' &&
    lim.data.Sessions.length === 30);
  var limFirst = lim.data.Sessions[0].code;
  apiSetStage_(lim, 'k', null, {code: limFirst, status: 'ended'}, 0);
  check_('multi: an ended session frees a place; reopening past 30 live is err.limit', !apiCreateSession_(lim, 'k', {focus: 'f'}, 100, longRand).error &&
    apiSetStage_(lim, 'k', null, {code: limFirst, status: 'live'}, 0).error === 'err.limit' && lim.data.Sessions[0].status === 'ended');
  var limList = apiGetState_(lim, '', '', 'k', 0).sessions;
  check_('multi: the list holds the 30 newest of any status', limList.length === 30 && limList[0].createdAt === 100 &&
    !limList.some(function (s) { return s.code === limFirst; }));
  var draws = [0, 0, 0, 0];
  var cs = memStore_({TEACHER_KEY: 'k'});
  cs.data.Sessions.push({code: 'BBBB', createdAt: 0, status: 'ended', stage: 7});
  check_('multi: a new code differs from an ended session code', apiCreateSession_(cs, 'k', {focus: 'f'}, 0, function () { return draws.length ? draws.shift() : 0.5; }).code === 'PPPP');

  // label, round and parts: strict input, canonical cells.
  var rp = memStore_({TEACHER_KEY: 'k'});
  var made = function (p) {
    var r = apiCreateSession_(rp, 'k', Object.assign({focus: 'f'}, p), 0, longRand);
    return r.error || rp.data.Sessions[rp.data.Sessions.length - 1];
  };
  check_('round 1 and 2 save every part whatever is sent', made({parts: ['sort']}).parts === 'sort,weigh,convert' && made({}).round === 1 &&
    made({round: 2, parts: 'junk'}).parts === 'sort,weigh,convert');
  check_('round 3 saves the chosen parts in fixed order', made({round: 3, parts: ['weigh']}).parts === 'weigh' && made({round: '3', parts: ['convert', 'sort']}).parts === 'sort,convert' &&
    made({round: 3, parts: []}).parts === '' && made({round: '3', parts: ['sort']}).round === 3);
  check_('round 3: convert needs sort', made({round: 3, parts: ['convert']}) === 'err.badInput' && made({round: 3, parts: ['weigh', 'convert']}) === 'err.badInput');
  check_('bad round or parts', made({round: 4}) === 'err.badInput' && made({round: 0}) === 'err.badInput' && made({round: true}) === 'err.badInput' &&
    made({round: 2.5}) === 'err.badInput' && made({round: 3}) === 'err.badInput' && made({round: 3, parts: 'sort'}) === 'err.badInput' &&
    made({round: 3, parts: ['sort', 'x']}) === 'err.badInput' && made({round: 3, parts: [1]}) === 'err.badInput' &&
    made({round: 3, parts: ['sort', 'sort', 'weigh', 'weigh']}) === 'err.badInput');
  check_('label: up to 30 characters of text', made({label: '가'.repeat(30)}).label.length === 30 && made({label: '가'.repeat(31)}) === 'err.tooLong' &&
    made({label: 5}) === 'err.badInput' && made({label: true}) === 'err.badInput' && made({}).label === '');

  // Rows made before this round have empty or missing label, round and parts.
  var old = memStore_({TEACHER_KEY: 'k'});
  var oldRow = {code: 'BCDF', createdAt: 5, status: 'live', focus: '고래', imageUrl: '', produceSec: 300, priorityPrompt: 'p', pickCount: 3, stage: 2, stageStartedAt: 0, nextSteps: ''};
  old.data.Sessions.push(Object.assign({label: '', round: '', parts: ''}, oldRow), Object.assign({}, oldRow, {code: 'GHJK', createdAt: 1, status: 'ended'}));
  apiJoinGroup_(old, 'BCDF', 'Whale', 0);
  var oldGroup = apiGetState_(old, 'BCDF', 'Whale', '', 0);
  var oldTeacher = apiGetState_(old, 'GHJK', '', 'k', 0);
  var oldList = apiGetState_(old, '', '', 'k', 0).sessions;
  check_('old rows read as round 1 with every part', oldGroup.round === 1 && oldGroup.parts.join() === 'sort,weigh,convert' && oldTeacher.round === 1 &&
    oldTeacher.parts.join() === 'sort,weigh,convert' && oldTeacher.label === '' && oldList[1].code === 'GHJK' && oldList[1].label === '' && oldList[1].round === 1);

  // The group screen sees the focus from stage 2 on; the teacher state always has it.
  var hs = memStore_({TEACHER_KEY: 'k'});
  var hc = apiCreateSession_(hs, 'k', {focus: '고래', imageUrl: 'https://x.test/a.png'}, 0, rand).code;
  apiJoinGroup_(hs, hc, 'Whale', 0);
  var seenAt = function (n) {
    apiSetStage_(hs, 'k', n, {}, 0);
    var g = apiGetState_(hs, hc, 'Whale', '', 0);
    return g.focus + '|' + g.imageUrl;
  };
  check_('group state hides the focus and picture before stage 2', seenAt(0) === '|' && seenAt(1) === '|' && seenAt(2) === '고래|https://x.test/a.png' &&
    seenAt(5) === '고래|https://x.test/a.png');
  apiSetStage_(hs, 'k', 0, {}, 0);
  check_('teacher state has the focus in stage 0', apiGetState_(hs, '', '', 'k', 0).focus === '고래');
  var gState = apiGetState_(hs, hc, 'Whale', '', 0);
  check_('group state has round and parts, no class goal or class total', gState.round === 1 && gState.parts.join() === 'sort,weigh,convert' &&
    !('classGoal' in gState) && !('classTotal' in gState));
  apiJoinGroup_(hs, hc, '번개', 0);
  apiSetStage_(hs, 'k', 2, {}, 3000);
  for (var fq = 1; fq <= 5; fq++) {
    if (fq < 5) apiAddQuestion_(hs, hc, 'Whale', '고래 ' + fq + '?', '', 0);
    apiAddQuestion_(hs, hc, '번개', '번개 ' + fq + '?', '', 0);
  }
  var hTeacher = apiGetState_(hs, '', '', 'k', 0);
  check_('teacher few: a group with 4 counts, a group with 5 does not', hTeacher.few === 1 && !('goal' in hTeacher));
  check_('teacher state: label, round, parts, status, stageStartedAt', hTeacher.label === '' && hTeacher.round === 1 && hTeacher.parts.join() === 'sort,weigh,convert' &&
    hTeacher.status === 'live' && hTeacher.stageStartedAt === 3000);
  apiJoinGroup_(hs, hc, 'Empty', 0);
  check_('teacher few: a group with no question counts', apiGetState_(hs, '', '', 'k', 0).few === 2);
  apiSetStage_(hs, 'k', 4, {}, 0);
  apiAddQuestion_(hs, hc, 'Whale', '고래는 어떻게 숨을 쉴까?', 1, 0);
  check_('teacher few: a rewrite counts as a question (4 + 1 is not few)', apiGetState_(hs, '', '', 'k', 0).few === 1);

  // Kinds: both, and activities a round-3 class switched off.
  var ks = memStore_({TEACHER_KEY: 'k'});
  var kc = apiCreateSession_(ks, 'k', {focus: '고래'}, 0, rand).code;
  apiJoinGroup_(ks, kc, 'Whale', 0);
  apiSetStage_(ks, 'k', 1, {}, 0);
  check_('round 1: hard rule alone is saved as in round 1 of the plan', apiSaveGroupWork_(ks, kc, 'Whale', {hardRule: 2}).ok && ks.data.Groups[0].hardRule === 2);
  apiSetStage_(ks, 'k', 2, {}, 0);
  apiAddQuestion_(ks, kc, 'Whale', '왜?', '', 0);
  apiAddQuestion_(ks, kc, 'Whale', '어디?', '', 0);
  apiSetStage_(ks, 'k', 3, {}, 0);
  check_('kinds: both is saved', apiSaveGroupWork_(ks, kc, 'Whale', {kinds: {1: 'both', 2: 'closed'}}).ok && ks.data.Questions[0].kind === 'both');
  var kTeacher = apiGetState_(ks, '', '', 'k', 0);
  check_('teacher: both is sorted and counted', kTeacher.tally.both === 1 && kTeacher.tally.closed === 1 && kTeacher.groups[0].sorted === 2);
  apiSetStage_(ks, 'k', 4, {}, 0);
  check_('a rewrite of a both question has no kind', apiAddQuestion_(ks, kc, 'Whale', '왜 그럴까?', 1, 0).no === 3 && ks.data.Questions[2].kind === '');

  // Kinds: '' clears a question's sorting (both kind buttons turned off).
  var es = memStore_({TEACHER_KEY: 'k'});
  var ec = apiCreateSession_(es, 'k', {focus: '고래'}, 0, rand).code;
  apiJoinGroup_(es, ec, 'Whale', 0);
  apiSetStage_(es, 'k', 2, {}, 0);
  apiAddQuestion_(es, ec, 'Whale', '왜?', '', 0);
  apiAddQuestion_(es, ec, 'Whale', '어디?', '', 0);
  apiSetStage_(es, 'k', 3, {}, 0);
  apiSaveGroupWork_(es, ec, 'Whale', {kinds: {1: 'closed', 2: 'open'}});
  check_('clear: stamp 3 before clearing', apiGetState_(es, ec, 'Whale', '', 0).stamps[2] === true);
  check_('clear: kinds "" is saved', apiSaveGroupWork_(es, ec, 'Whale', {kinds: {1: ''}}).ok && es.data.Questions[0].kind === '');
  check_('clear: stamp 3 is undone', apiGetState_(es, ec, 'Whale', '', 0).stamps[2] === false);
  var eTeacher = apiGetState_(es, ec, '', 'k', 0);
  check_('clear: teacher counts it as unsorted', eTeacher.tally.closed === 0 && eTeacher.tally.open === 1 && eTeacher.tally.both === 0 && eTeacher.groups[0].sorted === 1);
  check_('clear: other values are badInput', [null, 'x', 5, 0, false].every(function (v) {
    return apiSaveGroupWork_(es, ec, 'Whale', {kinds: {2: v}}).error === 'err.badInput';
  }) && es.data.Questions[1].kind === 'open');
  // Clearing an original that has a rewrite leaves the rewrite and its link as they are.
  apiSaveGroupWork_(es, ec, 'Whale', {kinds: {1: 'closed'}});
  apiSetStage_(es, 'k', 4, {}, 0);
  apiAddQuestion_(es, ec, 'Whale', '왜 그럴까?', 1, 0);
  check_('clear: an original with a rewrite', apiSaveGroupWork_(es, ec, 'Whale', {kinds: {1: ''}}).ok && es.data.Questions[0].kind === '' &&
    es.data.Questions[2].kind === 'open' && es.data.Questions[2].fromNo === 1 && es.data.Questions[2].text === '왜 그럴까?' &&
    apiGetState_(es, ec, 'Whale', '', 0).stamps[3] === false && apiGetState_(es, ec, '', 'k', 0).groups[0].rewritten === 1);
  var w3 = memStore_({TEACHER_KEY: 'k'});
  var wc = apiCreateSession_(w3, 'k', {focus: '고래', round: 3, parts: ['weigh']}, 0, rand).code;
  apiJoinGroup_(w3, wc, 'Whale', 0);
  apiSetStage_(w3, 'k', 1, {}, 0);
  check_('round 3: hard rule alone is saved', apiSaveGroupWork_(w3, wc, 'Whale', {hardRule: 2}).ok && w3.data.Groups[0].hardRule === 2);
  apiSetStage_(w3, 'k', 2, {}, 0);
  apiAddQuestion_(w3, wc, 'Whale', '왜?', '', 0);
  apiSetStage_(w3, 'k', 3, {}, 0);
  check_('sort off: kinds are wrongStage', apiSaveGroupWork_(w3, wc, 'Whale', {kinds: {1: 'open'}}).error === 'err.wrongStage');
  apiSetStage_(w3, 'k', 4, {}, 0);
  check_('sort off: kinds in stage 4 are wrongStage too', apiSaveGroupWork_(w3, wc, 'Whale', {kinds: {1: 'open'}}).error === 'err.wrongStage');
  check_('sort off: clearing a kind is wrongStage too', apiSaveGroupWork_(w3, wc, 'Whale', {kinds: {1: ''}}).error === 'err.wrongStage');
  check_('convert off: a rewrite is wrongStage', apiAddQuestion_(w3, wc, 'Whale', '어떻게?', 1, 0).error === 'err.wrongStage' && w3.data.Questions.length === 1);
  check_('weigh on: notes are saved', apiSaveGroupWork_(w3, wc, 'Whale', {closedPros: 'p'}).ok);
  var s3 = memStore_({TEACHER_KEY: 'k'});
  var sc = apiCreateSession_(s3, 'k', {focus: '고래', round: 3, parts: ['sort']}, 0, rand).code;
  apiJoinGroup_(s3, sc, 'Whale', 0);
  apiSetStage_(s3, 'k', 4, {}, 0);
  check_('weigh off: the four notes are wrongStage', ['closedPros', 'closedCons', 'openPros', 'openCons'].every(function (k) {
    var p = {};
    p[k] = '좋다';
    return apiSaveGroupWork_(s3, sc, 'Whale', p).error === 'err.wrongStage';
  }) && s3.data.Groups[0].closedPros === '');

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

  // Numbers are given when rows are read: a group's rows in sheet order are 1, 2, 3..., whatever their no cells say. A row
  // with the text and original of an earlier row of its group is a resend (0) and counts nowhere.
  var qrow = function (group, text, fromNo, no) { return {group: group, text: text, fromNo: fromNo === undefined ? '' : fromNo, no: no === undefined ? '' : no}; };
  check_('numbers: row order per group, not the no cells', questionNos_([qrow('A', 'a', '', 3), qrow('B', 'b', '', 3), qrow(' a', 'c', '', 3)]).join() === '1,1,2');
  check_('numbers: a resend is 0; another original or another group is not', questionNos_([qrow('A', 'x'), qrow('a ', 'x'), qrow('B', 'x'), qrow('A', 'x', 1),
    qrow('A', 'x', '1'), qrow('A', 'x', 2)]).join() === '1,0,1,2,0,3');
  var grown = [qrow('A', 'x'), qrow('B', 'y'), qrow('A', 'z', 1)];
  check_('numbers: a row added at the end changes no earlier number', [qrow('A', 'x'), qrow('A', 'w'), qrow('C', 'x'), qrow('B', 'y', 2)].every(function (late) {
    return questionNos_(grown.concat([late])).slice(0, 3).join() === questionNos_(grown).join();
  }));
  var rn = memStore_({TEACHER_KEY: 'k'});
  var rnc = apiCreateSession_(rn, 'k', {focus: '바다'}, 0, rand).code;
  apiJoinGroup_(rn, rnc, 'Whale', 0);
  apiJoinGroup_(rn, rnc, '번개', 0);
  var put = function (group, no, text) { rn.data.Questions.push({code: rnc, group: group, no: no, text: text, kind: '', fromNo: '', priority: false, at: 0}); };
  var readOf = function (group) { return apiGetState_(rn, rnc, group, '', 0).questions.map(function (q) { return q.no + q.text; }).join(); };
  // Two devices of one group sent at the same moment: both rows say no 3.
  put('Whale', 1, '하나?'); put('Whale', 2, '둘?'); put('Whale', 3, '셋?'); put('Whale', 3, '넷?');
  // A first send that stalled landed after its resend: both rows say no 1, and the later one is the resend.
  put('번개', 1, '왜?'); put('번개', 2, '어디?'); put('번개', 1, '왜?');
  check_('read numbers: two rows written as 3 read as 3 and 4', readOf('Whale') === '1하나?,2둘?,3셋?,4넷?');
  check_('read numbers: a resend row is skipped', readOf('번개') === '1왜?,2어디?');
  apiSetStage_(rn, 'k', 3, {}, 0);
  var kindsOf = function () { return rn.data.Questions.map(function (q) { return q.kind; }).join(); };
  check_('save by read number: kinds of 4 change only the second row written as 3', apiSaveGroupWork_(rn, rnc, 'Whale', {kinds: {4: 'open'}}).ok &&
    kindsOf() === ',,,open,,,');
  check_('save by read number: a resend row is not changed', apiSaveGroupWork_(rn, rnc, '번개', {kinds: {1: 'closed', 2: 'open'}}).ok &&
    kindsOf() === ',,,open,closed,open,');
  apiSetStage_(rn, 'k', 4, {}, 0);
  var rewrite = apiAddQuestion_(rn, rnc, 'Whale', '넷은 무엇일까?', 4, 0);
  var rewritten = rn.data.Questions[rn.data.Questions.length - 1];
  check_('rewrite: fromNo is the read number of its original; the no cell is the count read + 1', rewrite.no === 5 && rewritten.fromNo === 4 &&
    rewritten.kind === 'closed' && rewritten.no === 5 && apiGetState_(rn, rnc, 'Whale', '', 0).questions[4].fromNo === 4);
  apiSetStage_(rn, 'k', 5, {}, 0);
  check_('save by read number: picks skip a resend row', apiSaveGroupWork_(rn, rnc, '번개', {priorityNos: [1]}).ok &&
    rn.data.Questions.slice(4, 7).map(function (q) { return q.priority; }).join() === 'true,false,false');
  var rnT = apiGetState_(rn, rnc, '', 'k', 0);
  check_('teacher: a resend row is not counted', rnT.total === 7 && rnT.tally.closed === 2 && rnT.tally.open === 2 && rnT.groups[1].count === 2 &&
    rnT.groups[1].sorted === 2 && rnT.groups[1].priority.join() === '왜?' && rnT.few === 1);

  // A resend after a lost answer must not save the same question twice: the same text and original as any question of the
  // group gives that question's number and adds no row.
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
  check_('api: an earlier question sent again returns its number and adds no row', addTo('Whale', '왜 짤까?', '') === 1 && rs.data.Questions.length === 3);
  apiSetStage_(rs, 'k', 4, {}, 0);
  check_('api: a rewrite resend returns its number; the same text from another original adds', addTo('Whale', '바다는 왜 짤까?', 1) === 3 &&
    addTo('Whale', '바다는 왜 짤까?', '1') === 3 && addTo('Whale', '바다는 왜 짤까?', 2) === 4 && rs.data.Questions.length === 5);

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
  // The limit counts the questions as read: a resend row is not one.
  var lr = memStore_({TEACHER_KEY: 'k'});
  var lrc = apiCreateSession_(lr, 'k', {focus: '바다'}, 0, rand).code;
  apiJoinGroup_(lr, lrc, 'Whale', 0);
  apiSetStage_(lr, 'k', 2, {}, 0);
  for (var lq = 1; lq <= 200; lq++) lr.data.Questions.push({code: lrc, group: 'Whale', no: lq, text: '질문 ' + (lq % 199 || 199) + '?', kind: '', fromNo: '', priority: false, at: 0});
  check_('api: the limit counts questions as read, not resend rows', apiAddQuestion_(lr, lrc, 'Whale', '하나 더?', '', 0).no === 200 &&
    apiAddQuestion_(lr, lrc, 'Whale', '또 하나?', '', 0).error === 'err.limit');

  var ps = memStore_({});
  for (var j = 0; j < 12; j++) ps.data.Practice_ko.push({game: 'A', prompt: 'p' + j, answer: 'open', sample1: '', sample2: '', note: ''});
  check_('api: practice set of 10', apiGetPracticeSet_(ps, 'ko', 'A', rand).length === 10 &&
    apiGetPracticeSet_(ps, 'fr', 'A', rand).length === 10 &&
    apiGetPracticeSet_(ps, 'xx', 'A', rand).error === 'err.badInput');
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

  // Practice sets: rows fit their game, counts per game, and prompts short enough for a phone (80 CJK/ko / 120 others).
  var answerOk = {A: /^(closed|open)$/, B: /^[1-4]$/, C: /^$/, D: /^(closed|open)$/};
  LANG_CODES_.forEach(function (lang) {
    var rows = SEED_[lang];
    var max = ['ko', 'ja', 'zh-CN', 'zh-TW'].indexOf(lang) >= 0 ? 80 : 120;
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
    if (lang === 'ko' || lang === 'en') {
      // One surface rule (a cue word means open) must not sort A by itself: at most 14 of 20 right.
      var cue = lang === 'ko' ? function (s) { return /어떤|어떻게|왜|까닭/.test(s); }
        : function (s) { return /\b(might|could|would|can|why)\b/i.test(s) || /^how\b(?!\s+many)/i.test(s); };
      check_(p + 'A is not sorted by cue words alone', of('A').filter(function (r) { return (cue(r[1]) ? 'open' : 'closed') === r[2]; }).length <= 14);
    }
    check_(p + 'no prompt twice', rows.every(function (r, i) { return rows.map(function (x) { return x[1]; }).indexOf(r[1]) === i; }));
  });

  // I18N lives in an HTML file, so only the Node runner can see it; the editor skips these checks.
  if (typeof I18N !== 'undefined') {
    check_('i18n keys match across all 15 languages', LANG_CODES_.every(function (lang) {
      return I18N[lang] && missingKeys_(I18N.ko, I18N[lang]).length === 0 && missingKeys_(I18N[lang], I18N.ko).length === 0;
    }));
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
