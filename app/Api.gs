// Server behavior over a store (see shared rules). Errors come back as {error: 'err.name'}, never thrown.

// Each written row makes every later read of the tab longer, so a page with developer tools must not fill a tab.
var MAX_QUESTIONS_ = 200; // per group in a session
var MAX_PRACTICE_RESULTS_ = 20000; // rows of PracticeResults
var PRACTICE_COLS_ = ['game', 'prompt', 'answer', 'sample1', 'sample2', 'note'];

var NOTES_ = ['hardRuleWhy', 'closedPros', 'closedCons', 'openPros', 'openCons', 'priorityWhy', 'reflection'];

// Which stages may save each patch key.
var PATCH_STAGES_ = {hardRule: [1], hardRuleWhy: [1], kinds: [3, 4], closedPros: [4], closedCons: [4], openPros: [4], openCons: [4],
  priorityNos: [5], priorityWhy: [5], reflection: [7]};

function teacherOk_(store, key) {
  return typeof key === 'string' && key !== '' && key === store.prop('TEACHER_KEY');
}

// Whole number >= 0 from a number or numeric string, else -1. Booleans are not numbers (Number(true) is 1).
function wholeNum_(v) {
  var n = Number(v);
  return filled_(v) && typeof v !== 'boolean' && n >= 0 && n % 1 === 0 ? n : -1;
}

function clampNum_(v, def, min, max) {
  var n = Math.round(Number(v));
  return filled_(v) && typeof v !== 'boolean' && !isNaN(n) ? Math.min(max, Math.max(min, n)) : def;
}

function optText_(v) {
  return filled_(v) ? cleanText_(v, 300) : {text: ''};
}

function findSession_(store, code) {
  var c = String(code === undefined || code === null ? '' : code).trim().toUpperCase();
  return c ? store.rows('Sessions', c)[0] : undefined;
}

function liveSession_(store) {
  return store.rows('Sessions').filter(function (s) { return s.status === 'live'; })[0];
}

function openSession_(store, code) {
  var session = findSession_(store, code);
  if (!session) return {error: 'err.noSession'};
  return session.status === 'ended' ? {error: 'err.ended'} : {session: session};
}

function openGroup_(store, code, name) {
  var open = openSession_(store, code);
  if (open.error) return open;
  open.group = store.rows('Groups', open.session.code).filter(function (g) { return filled_(name) && sameName_(g.name, name); })[0];
  return open.group ? open : {error: 'err.noGroup'};
}

// One group's questions with numbers and flags normalized, in number order.
function questionsOf_(all, group) {
  return all
    .filter(function (q) { return sameName_(q.group, group.name); })
    .map(function (q) {
      return {no: Number(q.no), text: String(q.text), kind: q.kind, fromNo: filled_(q.fromNo) ? Number(q.fromNo) : '', priority: isTrue_(q.priority)};
    })
    .sort(function (a, b) { return a.no - b.no; });
}

function sessionView_(session, nowMs) {
  return {code: session.code, stage: Number(session.stage), remainingSec: remainingSec_(session, nowMs), produceSec: Number(session.produceSec), focus: session.focus,
    imageUrl: session.imageUrl, priorityPrompt: session.priorityPrompt, pickCount: Number(session.pickCount), nextSteps: session.nextSteps};
}

function apiCreateSession_(store, key, params, nowMs, rand) {
  if (!teacherOk_(store, key)) return {error: 'err.badKey'};
  params = params || {};
  var focus = cleanText_(params.focus, 300);
  if (focus.error) return focus;
  var imageUrl = optText_(params.imageUrl);
  if (imageUrl.error) return imageUrl;
  var prompt = optText_(params.priorityPrompt);
  if (prompt.error) return prompt;
  var code;
  // shortcut: loops forever if rand keeps drawing used codes; fine with Math.random, tests must pass a changing rand.
  do { code = makeCode_(rand); } while (store.rows('Sessions', code).length);
  store.update('Sessions', {status: 'live'}, {status: 'ended'});
  store.append('Sessions', {code: code, createdAt: nowMs, status: 'live', focus: focus.text, imageUrl: imageUrl.text,
    produceSec: clampNum_(params.produceSec, 300, 30, 1800), priorityPrompt: prompt.text, pickCount: clampNum_(params.pickCount, 3, 1, 5),
    stage: 0, stageStartedAt: nowMs, nextSteps: ''});
  return {code: code};
}

function apiSetStage_(store, key, stage, extra, nowMs) {
  if (!teacherOk_(store, key)) return {error: 'err.badKey'};
  var n = wholeNum_(stage);
  if (n < 0 || n > 7) return {error: 'err.badInput'};
  var live = liveSession_(store);
  if (!live) return {error: 'err.noSession'};
  var patch = {stage: n, stageStartedAt: nowMs};
  if (extra && typeof extra.nextSteps === 'string') {
    // An empty string is allowed: it clears the next steps.
    patch.nextSteps = extra.nextSteps.trim();
    if (patch.nextSteps.length > 300) return {error: 'err.tooLong'};
  }
  store.update('Sessions', {code: live.code}, patch);
  return {stage: n};
}

function apiJoinGroup_(store, code, name, nowMs) {
  var open = openSession_(store, code);
  if (open.error) return open;
  var clean = cleanText_(name, 20);
  if (clean.error) return clean;
  var groups = store.rows('Groups', open.session.code);
  var same = groups.filter(function (g) { return sameName_(g.name, clean.text); })[0];
  if (same) return {name: String(same.name)};
  if (groups.length >= 12) return {error: 'err.full'};
  var row = {code: open.session.code, name: clean.text, joinedAt: nowMs, hardRule: ''};
  NOTES_.forEach(function (k) { row[k] = ''; });
  store.append('Groups', row);
  return {name: clean.text};
}

function apiGetState_(store, code, name, key, nowMs) {
  if (filled_(name)) {
    var open = openGroup_(store, code, name);
    if (open.error) return open;
    var all = store.rows('Questions', open.session.code);
    var mine = questionsOf_(all, open.group);
    var group = {name: String(open.group.name), hardRule: filled_(open.group.hardRule) ? Number(open.group.hardRule) : ''};
    NOTES_.forEach(function (k) { group[k] = open.group[k]; });
    return Object.assign(sessionView_(open.session, nowMs), {group: group, questions: mine,
      stamps: stamps_(open.session, open.group, mine), allAsQuestions: allAsQuestions_(mine),
      classTotal: all.length, classGoal: classGoal_(store.rows('Groups', open.session.code).length)});
  }
  if (!teacherOk_(store, key)) return {error: 'err.badKey'};
  var session = filled_(code) ? findSession_(store, code) : liveSession_(store);
  if (!session) return filled_(code) ? {error: 'err.noSession'} : {code: ''};
  var groups = store.rows('Groups', session.code);
  var questions = store.rows('Questions', session.code);
  var hardRuleCounts = [0, 0, 0, 0];
  groups.forEach(function (g) {
    var i = wholeNum_(g.hardRule) - 1;
    if (hardRuleCounts[i] !== undefined) hardRuleCounts[i]++;
  });
  var countKind = function (kind) { return questions.filter(function (q) { return q.kind === kind; }).length; };
  return Object.assign(sessionView_(session, nowMs), {total: questions.length, goal: classGoal_(groups.length),
    tally: {closed: countKind('closed'), open: countKind('open')}, hardRuleCounts: hardRuleCounts,
    groups: groups.map(function (g) {
      var mine = questionsOf_(questions, g);
      // sorted (stage 3) and rewritten (stage 4) are each group's progress on the board.
      return {name: String(g.name), count: mine.length, stamps: stamps_(session, g, mine),
        sorted: mine.filter(function (q) { return q.kind === 'closed' || q.kind === 'open'; }).length,
        rewritten: mine.filter(function (q) { return q.fromNo !== ''; }).length,
        priority: mine.filter(function (q) { return q.priority; }).map(function (q) { return q.text; }),
        priorityWhy: g.priorityWhy, reflection: g.reflection};
    })});
}

function apiAddQuestion_(store, code, name, text, fromNo, nowMs) {
  var open = openGroup_(store, code, name);
  if (open.error) return open;
  var stage = Number(open.session.stage);
  var mine = questionsOf_(store.rows('Questions', open.session.code), open.group);
  var from = '';
  var kind = '';
  if (filled_(fromNo)) {
    if (stage !== 4) return {error: 'err.wrongStage'};
    from = wholeNum_(fromNo);
    var original = mine.filter(function (q) { return q.no === from; })[0];
    if (!original) return {error: 'err.badInput'};
    // A rewrite turns a question into the other kind; saving it here keeps stamp 3 (all sorted) from dropping in between.
    kind = {closed: 'open', open: 'closed'}[original.kind] || '';
  } else if (stage !== 2) {
    return {error: 'err.wrongStage'};
  }
  var clean = cleanText_(text, 300);
  if (clean.error) return clean;
  // A device sends again when an answer is lost; the same text and original as the group's last question is that resend.
  var last = mine[mine.length - 1];
  if (last && last.text === clean.text && last.fromNo === from) return {no: last.no};
  if (mine.length >= MAX_QUESTIONS_) return {error: 'err.limit'};
  var no = mine.reduce(function (max, q) { return Math.max(max, q.no); }, 0) + 1;
  store.append('Questions', {code: open.session.code, group: open.group.name, no: no, text: clean.text, kind: kind, fromNo: from, priority: false, at: nowMs});
  return {no: no};
}

function apiSaveGroupWork_(store, code, name, patch) {
  var open = openGroup_(store, code, name);
  if (open.error) return open;
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) return {error: 'err.badInput'};
  var keys = Object.keys(patch);
  if (!keys.length || keys.some(function (k) { return !Object.prototype.hasOwnProperty.call(PATCH_STAGES_, k); })) return {error: 'err.badInput'};
  var stage = Number(open.session.stage);
  if (keys.some(function (k) { return PATCH_STAGES_[k].indexOf(stage) < 0; })) return {error: 'err.wrongStage'};

  // Check every value before writing anything, so a bad patch saves nothing.
  var mine = questionsOf_(store.rows('Questions', open.session.code), open.group);
  var isMine = function (no) { return mine.some(function (q) { return q.no === Number(no); }); };
  var groupPatch = {};
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i], v = patch[k];
    if (NOTES_.indexOf(k) >= 0) {
      var clean = cleanText_(v, 300);
      if (clean.error) return clean;
      groupPatch[k] = clean.text;
    } else if (k === 'hardRule') {
      groupPatch.hardRule = wholeNum_(v);
      if (groupPatch.hardRule < 1 || groupPatch.hardRule > 4) return {error: 'err.badInput'};
    } else if (k === 'kinds') {
      if (!v || typeof v !== 'object' || Array.isArray(v)) return {error: 'err.badInput'};
      if (Object.keys(v).some(function (no) { return (v[no] !== 'closed' && v[no] !== 'open') || !isMine(no); })) return {error: 'err.badInput'};
    } else if (k === 'priorityNos') {
      if (!Array.isArray(v) || v.length > Number(open.session.pickCount)) return {error: 'err.badInput'};
      var nos = v.map(wholeNum_);
      if (nos.some(function (no, j) { return !isMine(no) || nos.indexOf(no) !== j; })) return {error: 'err.badInput'};
    }
  }

  var at = {code: open.session.code, name: open.group.name};
  var qAt = function (no) { return {code: open.session.code, group: open.group.name, no: no}; };
  if (Object.keys(groupPatch).length) store.update('Groups', at, groupPatch);
  if (patch.kinds) Object.keys(patch.kinds).forEach(function (no) { store.update('Questions', qAt(Number(no)), {kind: patch.kinds[no]}); });
  if (patch.priorityNos) {
    mine.forEach(function (q) {
      var picked = nos.indexOf(q.no) >= 0;
      if (picked !== q.priority) store.update('Questions', qAt(q.no), {priority: picked});
    });
  }
  return {ok: true};
}

function apiGetPracticeSet_(store, lang, game, rand) {
  if (['ko', 'en'].indexOf(lang) < 0 || ['A', 'B', 'C', 'D'].indexOf(game) < 0) return {error: 'err.badInput'};
  // Only the documented columns: a column the teacher added to the tab is not for students.
  return pickSet_(store.rows('Practice_' + lang), game, 10, rand).map(function (r) {
    var item = {};
    PRACTICE_COLS_.forEach(function (c) { item[c] = r[c]; });
    return item;
  });
}

function apiSavePracticeResult_(store, result, nowMs) {
  if (!result || typeof result !== 'object') return {error: 'err.badInput'};
  if (!filled_(result.nickname)) return {ok: true};
  var nick = cleanText_(result.nickname, 20);
  if (nick.error) return nick;
  var score = wholeNum_(result.score), total = wholeNum_(result.total), bestStreak = wholeNum_(result.bestStreak);
  if (['ko', 'en'].indexOf(result.lang) < 0 || ['A', 'B', 'C', 'D'].indexOf(result.game) < 0 ||
      score < 0 || bestStreak < 0 || score > total || total > 50) return {error: 'err.badInput'};
  // A full tab keeps what it has; the student still sees the result as saved (it is optional and only for the teacher).
  if (store.rows('PracticeResults').length >= MAX_PRACTICE_RESULTS_) return {ok: true};
  store.append('PracticeResults', {at: nowMs, nickname: nick.text, lang: result.lang, game: result.game, score: score, total: total, bestStreak: bestStreak});
  return {ok: true};
}
