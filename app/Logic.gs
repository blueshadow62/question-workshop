// Pure logic. No Google services, no Date.now(), no Math.random(): time and randomness come in as arguments.
// Sheet values may arrive as numeric strings, 'TRUE'/'FALSE', or '' for empty cells.

function makeCode_(rand) {
  // No I, L, O: they look like 1 and 0 on a projector. No vowels (A, E, U), so four letters never spell a rude word.
  var letters = 'BCDFGHJKMNPQRSTVWXYZ';
  var code = '';
  for (var i = 0; i < 4; i++) code += letters.charAt(Math.floor(rand() * letters.length));
  return code;
}

function cleanText_(s, max) {
  if (typeof s !== 'string') return {error: 'err.badInput'};
  var text = s.trim();
  if (!text) return {error: 'err.empty'};
  if (text.length > max) return {error: 'err.tooLong'};
  return {text: text};
}

var LANG_CODES_ = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'fr', 'de', 'pt-BR', 'ru', 'vi', 'id', 'it', 'pl', 'tr'];

function supportedLang_(lang) {
  return LANG_CODES_.indexOf(String(lang || '')) >= 0;
}

function endsAsQuestion_(s) {
  return /[?？؟]\s*$/.test(String(s));
}

function sameName_(a, b) {
  return String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
}

// Stops a spreadsheet from reading text as a formula, number or date ('1-2' would become a date).
// Assumption to check at deployment: the sheet drops this apostrophe from the value, so getValues() returns the text without it.
function safeCell_(v) {
  return typeof v === 'string' && v !== '' ? "'" + v : v;
}

function remainingSec_(session, nowMs) {
  if (Number(session.stage) !== 2) return 0;
  var passed = Math.floor((nowMs - Number(session.stageStartedAt)) / 1000);
  return Math.max(0, Number(session.produceSec) - passed);
}

function filled_(v) {
  return v !== null && v !== undefined && String(v).trim() !== '';
}

function isTrue_(v) {
  return v === true || String(v).toLowerCase() === 'true';
}

// The number of each of one class's Questions rows, given in sheet order: 1, 2, 3... within its group, or 0 for a resend
// (a row with the text and original of an earlier row of its group: a device sends again when an answer is lost; the write
// refuses it, but rows written without the lock, as in version 10, can hold one). The no cells are not used: such rows may
// share one. A row added at the end changes no earlier number. Reads and writes number with this alone.
function questionNos_(rows) {
  var groups = [];
  return rows.map(function (q) {
    var g = groups.filter(function (x) { return sameName_(x.name, q.group); })[0];
    if (!g) groups.push(g = {name: q.group, count: 0, seen: {}});
    var key = JSON.stringify([String(q.text), filled_(q.fromNo) ? Number(q.fromNo) : '']);
    if (g.seen[key]) return 0;
    g.seen[key] = true;
    return ++g.count;
  });
}

function hasConversion_(questions, fromKind, toKind) {
  return questions.some(function (q) {
    return filled_(q.fromNo) && q.kind === toKind && questions.some(function (src) {
      return String(src.no) === String(q.fromNo).trim() && src.kind === fromKind;
    });
  });
}

// sort: stage 3 sorting; weigh: stage 4 good and bad points; convert: stage 4 rewrites. Always this order.
var PARTS_ = ['sort', 'weigh', 'convert'];

// A row made before rounds existed has no round: it reads as round 1.
function roundOf_(session) {
  var n = Number(session.round);
  return n === 2 || n === 3 ? n : 1;
}

// Rounds 1 and 2 use every activity; in round 3 the cell lists the chosen ones ('' is none).
function partsOf_(session) {
  if (roundOf_(session) < 3) return PARTS_.slice();
  var list = String(session.parts === undefined || session.parts === null ? '' : session.parts).split(',').map(function (p) { return p.trim(); });
  return PARTS_.filter(function (p) { return list.indexOf(p) >= 0; });
}

function isSorted_(q) {
  return q.kind === 'closed' || q.kind === 'open' || q.kind === 'both';
}

function stamps_(session, group, questions) {
  var stage = Number(session.stage);
  var parts = partsOf_(session);
  var on = function (p) { return parts.indexOf(p) >= 0; };
  var originals = questions.filter(function (q) { return !filled_(q.fromNo); });
  var hasKind = function (kind) { return originals.some(function (q) { return q.kind === kind; }); };
  var picked = questions.filter(function (q) { return isTrue_(q.priority); }).length;
  var need = Math.min(Number(session.pickCount), questions.length);
  var rule = Number(group.hardRule);
  var sorted = questions.length > 0 && questions.every(isSorted_);
  var weighed = filled_(group.closedPros) && filled_(group.closedCons) && filled_(group.openPros) && filled_(group.openCons);
  var converted = (!hasKind('closed') || hasConversion_(questions, 'closed', 'open')) && (!hasKind('open') || hasConversion_(questions, 'open', 'closed'));
  return [
    rule >= 1 && rule <= 4,
    stage > 2 && questions.length > 0,
    on('sort') ? sorted : stage > 3,
    on('weigh') || on('convert') ? (!on('sort') || sorted) && (!on('weigh') || weighed) && (!on('convert') || converted) : stage > 4,
    need >= 1 && picked === need && filled_(group.priorityWhy),
    stage > 6,
    filled_(group.reflection)
  ];
}

function allAsQuestions_(questions) {
  var originals = questions.filter(function (q) { return !filled_(q.fromNo); });
  return originals.length > 0 && originals.every(function (q) { return endsAsQuestion_(q.text); });
}

function pickSet_(rows, game, n, rand) {
  var list = rows.filter(function (r) { return r.game === game; });
  for (var i = list.length - 1; i > 0; i--) {
    var j = Math.floor(rand() * (i + 1));
    var t = list[i]; list[i] = list[j]; list[j] = t;
  }
  return list.slice(0, n);
}

function scoreAuto_(items, answers) {
  var score = 0, streak = 0, bestStreak = 0;
  items.forEach(function (item, i) {
    if (String(item.answer) === String(answers[i])) {
      score++;
      streak++;
      bestStreak = Math.max(bestStreak, streak);
    } else {
      streak = 0;
    }
  });
  return {score: score, total: items.length, bestStreak: bestStreak};
}

function missingKeys_(a, b) {
  return Object.keys(a).filter(function (k) { return !Object.prototype.hasOwnProperty.call(b, k); });
}
