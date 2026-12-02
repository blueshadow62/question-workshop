// The store over this script's spreadsheet. api*_ must not be able to tell it from memStore_.

var TABS_ = {
  Sessions: ['code', 'createdAt', 'status', 'focus', 'imageUrl', 'produceSec', 'priorityPrompt', 'pickCount', 'stage', 'stageStartedAt', 'nextSteps',
    'label', 'round', 'parts'],
  Groups: ['code', 'name', 'joinedAt', 'hardRule', 'hardRuleWhy', 'closedPros', 'closedCons', 'openPros', 'openCons', 'priorityWhy', 'reflection'],
  Questions: ['code', 'group', 'no', 'text', 'kind', 'fromNo', 'priority', 'at'],
  Practice_ko: ['game', 'prompt', 'answer', 'sample1', 'sample2', 'note'],
  Practice_en: ['game', 'prompt', 'answer', 'sample1', 'sample2', 'note'],
  PracticeResults: ['at', 'nickname', 'lang', 'game', 'score', 'total', 'bestStreak']
};

// Adds the documented columns missing from a tab's header after its last used column, widening the sheet first when it has
// too few columns (a range past them throws). Moves and clears nothing. Returns the added names.
function addMissingColumns_(sheet, name, head) {
  var missing = (TABS_[name] || []).filter(function (h) { return head.indexOf(h) < 0; });
  if (!missing.length) return missing;
  var last = sheet.getLastColumn();
  var short = last + missing.length - sheet.getMaxColumns();
  if (short > 0) sheet.insertColumnsAfter(sheet.getMaxColumns(), short);
  sheet.getRange(1, last + 1, 1, missing.length).setValues([missing]);
  return missing;
}

// Cache entry of the sheet ID that passed the owner check (never the teacher key). Setup removes it.
function bookCacheKey_(scriptId) {
  return 'book:' + scriptId;
}

// skipCache: writers read the sheet itself, because a reader may have cached rows read just before the last write.
function sheetStore_(skipCache) {
  var book = null; // found on the first tab read, so prop() (doGet's key check) never needs the sheet
  var cache = CacheService.getScriptCache();
  // Script properties and the script ID are read at most once per call: each read counts against a daily quota.
  var memo = {};
  var scriptId = function () { return memo.id || (memo.id = ScriptApp.getScriptId()); };
  var props = function () { return memo.props || (memo.props = PropertiesService.getScriptProperties().getProperties()); };
  // A copied file gets a new script ID but may carry the script properties of the copy it came from, so SHEET_ID and
  // TEACHER_KEY count only after Setup in this copy wrote this script's ID into SHEET_OWNER.
  var setUpHere = function () { return props().SHEET_OWNER === scriptId(); };
  // The official guide says bound scripts cannot use the getActive methods when run as a web app; the real behavior is
  // checked at deployment. So this falls back to the ID that Setup saved. Throws with the cause if neither works.
  var findBook = function () {
    var found = null;
    try { found = SpreadsheetApp.getActive(); } catch (e) {}
    if (found) return found;
    var key = bookCacheKey_(scriptId()), id = null;
    try { id = cache.get(key); } catch (e) {}
    var checked = !id;
    if (checked) {
      id = props().SHEET_ID;
      if (!id || !setUpHere()) throw new Error('Spreadsheet not found: getActive() gave none and SHEET_ID was not saved by Setup in this copy (run Setup from the sheet menu of this copy).');
    }
    try {
      found = SpreadsheetApp.openById(id);
    } catch (e) {
      throw new Error('Spreadsheet not found: getActive() gave none and openById(SHEET_ID) failed: ' + (e && e.message));
    }
    if (checked) {
      try { cache.put(key, id, 600); } catch (e) {}
    }
    return found;
  };
  // Milliseconds this store spent by kind, for the slow-call line (Code.gs logSlow_). readMs includes finding the sheet.
  var spent = {readMs: 0, appendMs: 0, setValuesMs: 0, cacheGetMs: 0, cachePutMs: 0};
  var timed = function (kind, fn) {
    var start = Date.now();
    try { return fn(); } finally { spent[kind] += Date.now() - start; }
  };
  var tabs = {};
  // No colon before the code part for "all rows", so no code (not even '*') can hit the all-rows entry.
  var keyOf = function (name, code) { return code === undefined ? 'rows:' + name : 'rows:' + name + ':' + code; };
  // Each tab is read once per store; writes change these values in place.
  var tab = function (name) {
    if (!tabs[name]) {
      timed('readMs', function () {
        book = book || findBook();
        var sheet = book.getSheetByName(name);
        var values = sheet.getDataRange().getValues();
        // An empty tab reads as [['']]: one blank header cell would shift every written value one column right.
        if (values.length === 1 && values[0].join('') === '') values = [[]];
        tabs[name] = {sheet: sheet, values: values};
      });
    }
    return tabs[name];
  };
  // Keys of written tabs; clearCache drops them once the writes are flushed. A reader that read the sheet just before the
  // write can still put those older rows back after the drop, so for up to 5 seconds a screen may show the stage or a
  // kind from before the write. Writers read the cache only for rows they check and never write back (Api.gs fresh_):
  // the class and the group of a question or a group's save, never the Questions rows that numbers are built on.
  var stale = [];
  var forget = function (name, codes) {
    stale = stale.concat([keyOf(name)], codes.filter(filled_).map(function (c) { return keyOf(name, String(c)); }));
  };
  return {
    spent: spent,
    // cached: a writer may ask for cached rows too (Api.gs fresh_), for rows it only checks and never writes back.
    rows: function (name, code, cached) {
      var key = keyOf(name, code), hit = null;
      // A key over the cache's length limit throws; then the sheet is read.
      try { if (!skipCache || cached) hit = timed('cacheGetMs', function () { return cache.get(key); }); } catch (e) {}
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
      try { timed('cachePutMs', function () { cache.put(key, json, 5); }); } catch (e) {}
      // Same shape as a cache hit: a Date typed into the sheet by hand becomes a string, since google.script.run fails on Date.
      return JSON.parse(json);
    },
    append: function (name, obj) {
      var t = tab(name);
      // A copy updated without running Setup again would drop the values of new columns. Adding them needs the script lock
      // (two writers would add a column twice): addQuestion, the one write without it, takes it when hasColumns is false.
      var added = addMissingColumns_(t.sheet, name, t.values[0]);
      if (added.length) {
        var width = Array.prototype.push.apply(t.values[0], added);
        t.values.forEach(function (r) { while (r.length < width) r.push(''); });
      }
      var row = t.values[0].map(function (h) { return obj[h] === undefined ? '' : obj[h]; });
      timed('appendMs', function () { t.sheet.appendRow(row.map(safeCell_)); });
      t.values.push(row);
      forget(name, [obj.code]);
    },
    // patch: the values to set, or a function that gives them for one matching row (nothing: that row stays). The function
    // is called for the matching rows in sheet order, the order rows() gives them (Api.gs saveGroupWork_ counts on it).
    update: function (name, match, patch) {
      var t = tab(name), values = t.values, head = values[0];
      var first = 0, last = 0, codes = [];
      for (var r = 1; r < values.length; r++) {
        var row = values[r];
        if (!Object.keys(match).every(function (k) { return String(row[head.indexOf(k)]) === String(match[k]); })) continue;
        var p = typeof patch === 'function' ? patch(head.reduce(function (o, h, i) { o[h] = row[i]; return o; }, {})) : patch;
        if (!p) continue;
        Object.keys(p).forEach(function (k) { if (head.indexOf(k) >= 0) row[head.indexOf(k)] = p[k]; });
        first = first || r;
        last = r;
        codes.push(row[head.indexOf('code')]);
      }
      // One write for the block from the first to the last changed row; every cell goes through safeCell_ again,
      // since text read back from the sheet has lost its protecting apostrophe.
      if (first) {
        timed('setValuesMs', function () {
          t.sheet.getRange(first + 1, 1, last - first + 1, head.length)
            .setValues(values.slice(first, last + 1).map(function (row) { return row.map(safeCell_); }));
        });
      }
      forget(name, codes);
      return codes.length;
    },
    // The teacher key counts only in the copy whose Setup made it (an inherited key opens nothing).
    prop: function (name) {
      if (name === 'TEACHER_KEY' && !setUpHere()) return null;
      var v = props()[name];
      return v === undefined ? null : v;
    },
    // A failed clear must not turn a saved write into an error (a retry would save it twice); entries expire in 5 s anyway.
    clearCache: function () {
      try { if (stale.length) timed('cachePutMs', function () { cache.removeAll(stale); }); } catch (e) {}
      stale = [];
    },
    // Whether the tab's header has every documented column, so append will add none.
    hasColumns: function (name) {
      var head = tab(name).values[0];
      return TABS_[name].every(function (h) { return head.indexOf(h) >= 0; });
    }
  };
}
