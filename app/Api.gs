// Server behavior over a store (see shared rules). Errors come back as {error: 'err.name'}, never thrown.

// Each written row makes every later read of the tab longer, so a page with developer tools must not fill a tab.
var MAX_QUESTIONS_ = 200; // per group in a session
var MAX_PRACTICE_RESULTS_ = 20000; // rows of PracticeResults
var MAX_LIVE_ = 30; // live sessions in one copy; also the length of the teacher's session list
var PRACTICE_COLS_ = ['game', 'prompt', 'answer', 'sample1', 'sample2', 'note'];

var NOTES_ = ['hardRuleWhy', 'closedPros', 'closedCons', 'openPros', 'openCons', 'priorityWhy', 'reflection'];

// Which stages may save each patch key.
var PATCH_STAGES_ = {hardRule: [1], hardRuleWhy: [1], kinds: [3, 4], closedPros: [4], closedCons: [4], openPros: [4], openCons: [4],
  priorityNos: [5], priorityWhy: [5], reflection: [7]};
// The activity a patch key belongs to; a round-3 class may switch it off.
var PATCH_PARTS_ = {kinds: 'sort', closedPros: 'weigh', closedCons: 'weigh', openPros: 'weigh', openCons: 'weigh'};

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

function optText_(v, max) {
  return filled_(v) ? cleanText_(v, max || 300) : {text: ''};
}

function findSession_(store, code, cached) {
  var c = String(code === undefined || code === null ? '' : code).trim().toUpperCase();
  return c ? store.rows('Sessions', c, cached)[0] : undefined;
}

function isLive_(session) {
  return session.status === 'live';
}

function openSession_(store, code, cached) {
  var session = findSession_(store, code, cached);
  if (!session) return {error: 'err.noSession'};
  return session.status === 'ended' ? {error: 'err.ended'} : {session: session};
}

function openGroup_(store, code, name, cached) {
  var open = openSession_(store, code, cached);
  if (open.error) return open;
  open.group = store.rows('Groups', open.session.code, cached).filter(function (g) { return filled_(name) && sameName_(g.name, name); })[0];
  return open.group ? open : {error: 'err.noGroup'};
}

// One group's questions with their read numbers (Logic.gs questionNos_) and flags normalized, in number order; resends left out.
// all: one class's Questions rows in sheet order.
function questionsOf_(all, group) {
  var nos = questionNos_(all);
  return all
    .map(function (q, i) {
      return {no: nos[i], text: String(q.text), kind: q.kind, fromNo: filled_(q.fromNo) ? Number(q.fromNo) : '', priority: isTrue_(q.priority)};
    })
    .filter(function (q, i) { return q.no && sameName_(all[i].group, group.name); });
}

function sessionView_(session, nowMs) {
  return {code: session.code, stage: Number(session.stage), remainingSec: remainingSec_(session, nowMs), produceSec: Number(session.produceSec), focus: session.focus,
    imageUrl: session.imageUrl, priorityPrompt: session.priorityPrompt, pickCount: Number(session.pickCount), nextSteps: session.nextSteps,
    round: roundOf_(session), parts: partsOf_(session)};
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
  var label = optText_(params.label, 30);
  if (label.error) return label;
  var round = filled_(params.round) ? wholeNum_(params.round) : 1;
  if (round < 1 || round > 3) return {error: 'err.badInput'};
  var parts = PARTS_;
  if (round === 3) {
    var asked = params.parts;
    if (!Array.isArray(asked) || asked.length > PARTS_.length || asked.some(function (p) { return PARTS_.indexOf(p) < 0; })) return {error: 'err.badInput'};
    parts = PARTS_.filter(function (p) { return asked.indexOf(p) >= 0; });
    // Rewriting into the other kind needs the questions sorted first.
    if (parts.indexOf('convert') >= 0 && parts.indexOf('sort') < 0) return {error: 'err.badInput'};
  }
  if (store.rows('Sessions').filter(isLive_).length >= MAX_LIVE_) return {error: 'err.limit'};
  var code;
  // Ended sessions keep their rows, so a new code differs from every code in the tab, not only the live ones.
  // shortcut: loops forever if rand keeps drawing used codes; fine with Math.random, tests must pass a changing rand.
  do { code = makeCode_(rand); } while (store.rows('Sessions', code).length);
  store.append('Sessions', {code: code, createdAt: nowMs, status: 'live', focus: focus.text, imageUrl: imageUrl.text,
    produceSec: clampNum_(params.produceSec, 300, 30, 1800), priorityPrompt: prompt.text, pickCount: clampNum_(params.pickCount, 3, 1, 5),
    stage: 0, stageStartedAt: nowMs, nextSteps: '', label: label.text, round: round, parts: parts.join(',')});
  return {code: code};
}

// stage null with extra.status only ends or reopens; without extra.code the one live session is meant, if exactly one.
function apiSetStage_(store, key, stage, extra, nowMs) {
  if (!teacherOk_(store, key)) return {error: 'err.badKey'};
  extra = extra && typeof extra === 'object' ? extra : {};
  var status = extra.status === undefined ? '' : extra.status;
  if (status !== '' && status !== 'ended' && status !== 'live') return {error: 'err.badInput'};
  var move = stage !== null && stage !== undefined;
  var n = move ? wholeNum_(stage) : -1;
  if (move ? n < 0 || n > 7 || status === 'ended' : !status) return {error: 'err.badInput'};
  if (extra.code !== undefined && extra.code !== null && typeof extra.code !== 'string') return {error: 'err.badInput'};
  var live = store.rows('Sessions').filter(isLive_);
  var session;
  if (filled_(extra.code)) {
    session = findSession_(store, extra.code);
    if (!session) return {error: 'err.noSession'};
  } else if (live.length === 1) {
    session = live[0];
  } else {
    return {error: 'err.badInput'};
  }
  var patch = {};
  if (status && status !== session.status) {
    if (status === 'live' && live.length >= MAX_LIVE_) return {error: 'err.limit'};
    patch.status = status;
  }
  var nowStatus = status || String(session.status);
  if (move && nowStatus === 'ended') return {error: 'err.ended'};
  // The same stage sent again is written too: it restarts the produce timer.
  if (move) {
    patch.stage = n;
    patch.stageStartedAt = nowMs;
  }
  if (typeof extra.nextSteps === 'string') {
    // An empty string is allowed: it clears the next steps.
    patch.nextSteps = extra.nextSteps.trim();
    if (patch.nextSteps.length > 300) return {error: 'err.tooLong'};
  }
  if (Object.keys(patch).length) store.update('Sessions', {code: session.code}, patch);
  return {code: String(session.code), stage: move ? n : Number(session.stage), status: nowStatus};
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
    var mine = questionsOf_(store.rows('Questions', open.session.code), open.group);
    var group = {name: String(open.group.name), hardRule: filled_(open.group.hardRule) ? Number(open.group.hardRule) : ''};
    NOTES_.forEach(function (k) { group[k] = open.group[k]; });
    var view = sessionView_(open.session, nowMs);
    // Groups see the focus only when they start asking, so the rules stage is not spent on the topic.
    if (view.stage < 2) view.focus = view.imageUrl = '';
    return Object.assign(view, {group: group, questions: mine,
      stamps: stamps_(open.session, open.group, mine), allAsQuestions: allAsQuestions_(mine)});
  }
  if (!teacherOk_(store, key)) return {error: 'err.badKey'};
  // The board polls by code every 3 seconds, so that call reads only its own session's rows and carries no list.
  if (filled_(code)) {
    var chosen = findSession_(store, code);
    if (!chosen) return {error: 'err.noSession'};
    return teacherView_(chosen, store.rows('Groups', chosen.code), store.rows('Questions', chosen.code), nowMs);
  }
  // Without a code (the way in): the list, from each tab read whole once, and the live session if it is the only one.
  var all = store.rows('Sessions');
  var allGroups = store.rows('Groups');
  var allQuestions = store.rows('Questions');
  var countBy = function (rows) {
    var n = {};
    rows.forEach(function (r) { n[r.code] = (n[r.code] || 0) + 1; });
    return n;
  };
  // Rows, resends (rare) included: numbering would need each class's rows apart, and the list shows only a rough size.
  var groupCount = countBy(allGroups), questionCount = countBy(allQuestions);
  var sessions = all.slice().sort(function (a, b) { return Number(b.createdAt) - Number(a.createdAt); }).slice(0, MAX_LIVE_).map(function (s) {
    return {code: String(s.code), label: filled_(s.label) ? String(s.label) : '', round: roundOf_(s), stage: Number(s.stage), status: String(s.status),
      createdAt: Number(s.createdAt), groups: groupCount[s.code] || 0, questions: questionCount[s.code] || 0};
  });
  var lives = all.filter(isLive_);
  if (lives.length !== 1) return {code: '', sessions: sessions};
  var ofLive = function (r) { return String(r.code) === String(lives[0].code); };
  return Object.assign(teacherView_(lives[0], allGroups.filter(ofLive), allQuestions.filter(ofLive), nowMs), {sessions: sessions});
}

// TeacherState of one session from its own Groups and Questions rows.
function teacherView_(session, groups, questions, nowMs) {
  var hardRuleCounts = [0, 0, 0, 0];
  groups.forEach(function (g) {
    var i = wholeNum_(g.hardRule) - 1;
    if (hardRuleCounts[i] !== undefined) hardRuleCounts[i]++;
  });
  var nos = questionNos_(questions);
  var kept = questions.filter(function (q, i) { return nos[i] > 0; });
  var countKind = function (kind) { return kept.filter(function (q) { return q.kind === kind; }).length; };
  var few = 0;
  var groupViews = groups.map(function (g) {
    var mine = questionsOf_(questions, g);
    if (mine.length < 5) few++;
    // sorted (stage 3) and rewritten (stage 4) are each group's progress on the board.
    return {name: String(g.name), count: mine.length, stamps: stamps_(session, g, mine),
      sorted: mine.filter(isSorted_).length,
      rewritten: mine.filter(function (q) { return q.fromNo !== ''; }).length,
      priority: mine.filter(function (q) { return q.priority; }).map(function (q) { return q.text; }),
      priorityWhy: g.priorityWhy, reflection: g.reflection};
  });
  return Object.assign(sessionView_(session, nowMs), {label: filled_(session.label) ? String(session.label) : '', status: String(session.status),
    stageStartedAt: Number(session.stageStartedAt), total: kept.length, few: few,
    tally: {closed: countKind('closed'), open: countKind('open'), both: countKind('both')}, hardRuleCounts: hardRuleCounts,
    groups: groupViews});
}

// A group's write checks its class and group on the rows the polls cached (up to 5 seconds old): each tab read costs about
// 0.3 s (inside the lock), and 12 groups write at once. An error is checked again on the
// sheet, so old rows refuse nothing; they can only let a write in up to 5 seconds after the teacher moved on or ended the
// class. run saves nothing when it answers an error.
function fresh_(run) {
  var r = run(true);
  return r.error ? run(false) : r;
}

function apiAddQuestion_(store, code, name, text, fromNo, nowMs) {
  return fresh_(function (cached) { return addQuestion_(store, code, name, text, fromNo, nowMs, cached); });
}

function addQuestion_(store, code, name, text, fromNo, nowMs, cached) {
  var open = openGroup_(store, code, name, cached);
  if (open.error) return open;
  var stage = Number(open.session.stage);
  var mine = questionsOf_(store.rows('Questions', open.session.code), open.group);
  var from = '';
  var kind = '';
  if (filled_(fromNo)) {
    if (stage !== 4 || partsOf_(open.session).indexOf('convert') < 0) return {error: 'err.wrongStage'};
    from = wholeNum_(fromNo);
    var original = mine.filter(function (q) { return q.no === from; })[0];
    if (!original) return {error: 'err.badInput'};
    // A rewrite turns a question into the other kind; saving it here keeps stamp 3 (all sorted) from dropping in between.
    // A 'both' question has no single other kind, so its rewrite is left for the group to sort.
    kind = {closed: 'open', open: 'closed'}[original.kind] || '';
  } else if (stage !== 2) {
    return {error: 'err.wrongStage'};
  }
  var clean = cleanText_(text, 300);
  if (clean.error) return clean;
  // A device sends again when an answer is lost: the same text and original as any question of the group is that resend.
  // Rows written without the lock (version 10) may still hold a resend after its first send; it is skipped when read.
  var same = mine.filter(function (q) { return q.text === clean.text && q.fromNo === from; })[0];
  if (same) return {no: same.no};
  if (mine.length >= MAX_QUESTIONS_) return {error: 'err.limit'};
  // The app numbers the rows when it reads them (Logic.gs questionNos_); the cell is only for a teacher reading the sheet.
  var no = mine.length + 1;
  store.append('Questions', {code: open.session.code, group: open.group.name, no: no, text: clean.text, kind: kind, fromNo: from, priority: false, at: nowMs});
  return {no: no};
}

function apiSaveGroupWork_(store, code, name, patch) {
  return fresh_(function (cached) { return saveGroupWork_(store, code, name, patch, cached); });
}

function saveGroupWork_(store, code, name, patch, cached) {
  var open = openGroup_(store, code, name, cached);
  if (open.error) return open;
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) return {error: 'err.badInput'};
  var keys = Object.keys(patch);
  if (!keys.length || keys.some(function (k) { return !Object.prototype.hasOwnProperty.call(PATCH_STAGES_, k); })) return {error: 'err.badInput'};
  var stage = Number(open.session.stage);
  var parts = partsOf_(open.session);
  if (keys.some(function (k) { return PATCH_STAGES_[k].indexOf(stage) < 0 || (PATCH_PARTS_[k] && parts.indexOf(PATCH_PARTS_[k]) < 0); })) {
    return {error: 'err.wrongStage'};
  }

  // Check every value before writing anything, so a bad patch saves nothing.
  var all = store.rows('Questions', open.session.code);
  var mine = questionsOf_(all, open.group);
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
      // '' clears a question's sorting (the group turned both kind buttons off).
      if (Object.keys(v).some(function (no) { return ['', 'closed', 'open', 'both'].indexOf(v[no]) < 0 || !isMine(no); })) return {error: 'err.badInput'};
    } else if (k === 'priorityNos') {
      if (!Array.isArray(v) || v.length > Number(open.session.pickCount)) return {error: 'err.badInput'};
      var nos = v.map(wholeNum_);
      if (nos.some(function (no, j) { return !isMine(no) || nos.indexOf(no) !== j; })) return {error: 'err.badInput'};
    }
  }

  var at = {code: open.session.code, name: open.group.name};
  if (Object.keys(groupPatch).length) store.update('Groups', at, groupPatch);
  // Every changed question in one sheet write: a write per question cost about 0.2 s each inside the lock.
  var changes = {};
  var change = function (no) { return changes[no] || (changes[no] = {}); };
  if (patch.kinds) Object.keys(patch.kinds).forEach(function (no) { change(Number(no)).kind = patch.kinds[no]; });
  if (patch.priorityNos) {
    mine.forEach(function (q) {
      var picked = nos.indexOf(q.no) >= 0;
      if (picked !== q.priority) change(q.no).priority = picked;
    });
  }
  if (Object.keys(changes).length) {
    // The numbers the group saw: update visits the class's rows in the order rows() gave them (the same tab read), so the
    // i-th visited row is all[i]. A resend (0) is never changed.
    var nos = questionNos_(all), i = 0;
    store.update('Questions', {code: open.session.code}, function (row) {
      var no = nos[i++];
      return no && sameName_(row.group, open.group.name) ? changes[no] : undefined;
    });
  }
  return {ok: true};
}

function seedPracticeRows_(lang) {
  var raw = typeof SEED_ !== 'undefined' && SEED_[lang] ? SEED_[lang] : [];
  return raw.map(function (r) {
    var item = {};
    PRACTICE_COLS_.forEach(function (c, i) { item[c] = r[i] === undefined ? '' : r[i]; });
    return item;
  });
}

function apiGetPracticeSet_(store, lang, game, rand) {
  if (!supportedLang_(lang) || ['A', 'B', 'C', 'D'].indexOf(game) < 0) return {error: 'err.badInput'};
  // Keep Practice_ko and Practice_en backed by spreadsheet tabs (preserving custom teacher edits),
  // while serving the other 13 languages directly from embedded SEED_ to prevent 15-tab bloat.
  var sourceRows = (lang === 'ko' || lang === 'en') ? store.rows('Practice_' + lang) : seedPracticeRows_(lang);
  // Only the documented columns: a column the teacher added to the tab is not for students.
  return pickSet_(sourceRows, game, 10, rand).map(function (r) {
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
  if (!supportedLang_(result.lang) || ['A', 'B', 'C', 'D'].indexOf(result.game) < 0 ||
      score < 0 || bestStreak < 0 || score > total || total > 50) return {error: 'err.badInput'};
  // A full tab keeps what it has; the student still sees the result as saved (it is optional and only for the teacher).
  if (store.rows('PracticeResults').length >= MAX_PRACTICE_RESULTS_) return {ok: true};
  store.append('PracticeResults', {at: nowMs, nickname: nick.text, lang: result.lang, game: result.game, score: score, total: total, bestStreak: bestStreak});
  return {ok: true};
}
