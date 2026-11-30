// The store over this script's spreadsheet. api*_ must not be able to tell it from memStore_.

var TABS_ = {
  Sessions: ['code', 'createdAt', 'status', 'focus', 'imageUrl', 'produceSec', 'priorityPrompt', 'pickCount', 'stage', 'stageStartedAt', 'nextSteps'],
  Groups: ['code', 'name', 'joinedAt', 'hardRule', 'hardRuleWhy', 'closedPros', 'closedCons', 'openPros', 'openCons', 'priorityWhy', 'reflection'],
  Questions: ['code', 'group', 'no', 'text', 'kind', 'fromNo', 'priority', 'at'],
  Practice_ko: ['game', 'prompt', 'answer', 'sample1', 'sample2', 'note'],
  Practice_en: ['game', 'prompt', 'answer', 'sample1', 'sample2', 'note'],
  PracticeResults: ['at', 'nickname', 'lang', 'game', 'score', 'total', 'bestStreak']
};

// True when Setup ran in this script project. A copied file gets a new script ID but may carry the script properties
// of the copy it came from, so SHEET_ID and TEACHER_KEY count only after Setup in this copy.
function setUpHere_() {
  return PropertiesService.getScriptProperties().getProperty('SHEET_OWNER') === ScriptApp.getScriptId();
}

// The teacher key of this copy, or null when it was not made here (an inherited key opens nothing).
function ownKey_() {
  return setUpHere_() ? PropertiesService.getScriptProperties().getProperty('TEACHER_KEY') : null;
}

// The official guide says bound scripts cannot use the getActive methods when run as a web app; the real behavior is
// checked at deployment. So this falls back to the ID that Setup saved. Throws with the cause if neither works.
function sheetBook_() {
  var book = null;
  try { book = SpreadsheetApp.getActive(); } catch (e) {}
  if (book) return book;
  var id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  if (!id || !setUpHere_()) throw new Error('Spreadsheet not found: getActive() gave none and SHEET_ID was not saved by Setup in this copy (run Setup from the sheet menu of this copy).');
  try {
    return SpreadsheetApp.openById(id);
  } catch (e) {
    throw new Error('Spreadsheet not found: getActive() gave none and openById(SHEET_ID) failed: ' + (e && e.message));
  }
}

// skipCache: writers read the sheet itself, because a reader may have cached rows read just before the last write.
function sheetStore_(skipCache) {
  var book = null; // found on the first tab read, so prop() (doGet's key check) never needs the sheet
  var cache = CacheService.getScriptCache();
  var tabs = {};
  // No colon before the code part for "all rows", so no code (not even '*') can hit the all-rows entry.
  var keyOf = function (name, code) { return code === undefined ? 'rows:' + name : 'rows:' + name + ':' + code; };
  // Each tab is read once per store; writes change these values in place.
  var tab = function (name) {
    if (!tabs[name]) {
      book = book || sheetBook_();
      var sheet = book.getSheetByName(name);
      tabs[name] = {sheet: sheet, values: sheet.getDataRange().getValues()};
    }
    return tabs[name];
  };
  // Keys of written tabs; clearCache drops them once the writes are flushed, so no reader caches pre-write rows after it.
  var stale = [];
  var forget = function (name, codes) {
    stale = stale.concat([keyOf(name)], codes.filter(filled_).map(function (c) { return keyOf(name, String(c)); }));
  };
  return {
    rows: function (name, code) {
      var key = keyOf(name, code), hit = null;
      // A key over the cache's length limit throws; then the sheet is read.
      try { if (!skipCache) hit = cache.get(key); } catch (e) {}
      if (hit) return JSON.parse(hit);
      var values = tab(name).values, head = values[0], c = head.indexOf('code');
      var list = values.slice(1)
        .filter(function (row) { return code === undefined || String(row[c]) === String(code); })
        .map(function (row) {
          var obj = {};
          head.forEach(function (h, i) { obj[h] = row[i]; });
          return obj;
        });
      var json = JSON.stringify(list);
      // Too big for the cache: serve it uncached.
      try { cache.put(key, json, 5); } catch (e) {}
      // Same shape as a cache hit: a Date typed into the sheet by hand becomes a string, since google.script.run fails on Date.
      return JSON.parse(json);
    },
    append: function (name, obj) {
      var t = tab(name);
      var row = t.values[0].map(function (h) { return obj[h] === undefined ? '' : obj[h]; });
      t.sheet.appendRow(row.map(safeCell_));
      t.values.push(row);
      forget(name, [obj.code]);
    },
    update: function (name, match, patch) {
      var t = tab(name), values = t.values, head = values[0];
      var first = 0, last = 0, codes = [];
      for (var r = 1; r < values.length; r++) {
        var row = values[r];
        if (!Object.keys(match).every(function (k) { return String(row[head.indexOf(k)]) === String(match[k]); })) continue;
        Object.keys(patch).forEach(function (k) { if (head.indexOf(k) >= 0) row[head.indexOf(k)] = patch[k]; });
        first = first || r;
        last = r;
        codes.push(row[head.indexOf('code')]);
      }
      // One write for the block from the first to the last changed row; every cell goes through safeCell_ again,
      // since text read back from the sheet has lost its protecting apostrophe.
      if (first) {
        t.sheet.getRange(first + 1, 1, last - first + 1, head.length)
          .setValues(values.slice(first, last + 1).map(function (row) { return row.map(safeCell_); }));
      }
      forget(name, codes);
      return codes.length;
    },
    prop: function (name) { return name === 'TEACHER_KEY' ? ownKey_() : PropertiesService.getScriptProperties().getProperty(name); },
    // A failed clear must not turn a saved write into an error (a retry would save it twice); entries expire in 5 s anyway.
    clearCache: function () {
      try { if (stale.length) cache.removeAll(stale); } catch (e) {}
      stale = [];
    }
  };
}
