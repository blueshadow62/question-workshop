// In-memory store for tests and the preview. Keeps values exactly as appended, like a sheet keeps typed cells.
function memStore_(props) {
  var data = {Sessions: [], Groups: [], Questions: [], Practice_ko: [], Practice_en: [], PracticeResults: []};
  var tab = function (name) { return data[name] || (data[name] = []); };
  var matches = function (row, match) {
    return Object.keys(match).every(function (k) { return String(row[k]) === String(match[k]); });
  };
  return {
    data: data,
    rows: function (name, code) {
      return tab(name)
        .filter(function (r) { return code === undefined || String(r.code) === String(code); })
        .map(function (r) { return Object.assign({}, r); });
    },
    append: function (name, obj) { tab(name).push(Object.assign({}, obj)); },
    update: function (name, match, patch) {
      var hits = tab(name).filter(function (r) { return matches(r, match); });
      var done = 0;
      hits.forEach(function (r) {
        var p = typeof patch === 'function' ? patch(Object.assign({}, r)) : patch;
        if (p) { Object.assign(r, p); done++; }
      });
      return done;
    },
    prop: function (name) { return (props || {})[name]; }
  };
}
