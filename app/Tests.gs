// Pure-layer tests. No Google services, so runTests_ also runs from the Apps Script editor.
var testResult_ = null;

function check_(name, cond) {
  if (cond) testResult_.passed++;
  else testResult_.failed.push(name);
}

function runTests_() {
  testResult_ = {passed: 0, failed: []};

  check_('code has 4 letters from the safe alphabet', /^[ABCDEFGHJKMNPQRSTUVWXYZ]{4}$/.test(makeCode_(() => 0.5)));
  check_('clean trims', cleanText_('  왜? ', 300).text === '왜?');
  check_('clean empty', cleanText_('   ', 300).error === 'err.empty');
  check_('clean 300 ok / 301 too long', !cleanText_('가'.repeat(300), 300).error && cleanText_('가'.repeat(301), 300).error === 'err.tooLong');
  check_('clean non-string', cleanText_(null, 300).error === 'err.badInput');
  check_('full-width question mark counts', endsAsQuestion_('왜 그럴까？ ') && endsAsQuestion_('Why?') && !endsAsQuestion_('그렇다.'));
  check_('same name ignores case and spaces', sameName_(' Whale', 'whale ') && !sameName_('고래', '번개'));
  check_('safe cell', safeCell_('=1+1') === "'=1+1" && safeCell_('@x') === "'@x" && safeCell_('왜?') === '왜?' && safeCell_(3) === 3);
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

  // Shows the result in the Apps Script editor log; Node has no Logger, so its output stays clean.
  if (typeof Logger !== 'undefined') Logger.log(JSON.stringify(testResult_));
  return testResult_;
}
