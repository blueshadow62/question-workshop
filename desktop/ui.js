// Assembles the student web page and the teacher local hub dashboard HTML from app/* assets.
// All hub UI elements are wired to 15-language HUB_I18N and stay synchronized with app/app.js.html language switches.
'use strict';

const { readAppAsset } = require('./assets');
const { HUB_I18N } = require('./hub-i18n');

const SUPPORTED_LANGS = new Set(Object.keys(HUB_I18N));

function safeBootJson(bootObj) {
  return JSON.stringify(bootObj).replace(/</g, '\\u003c');
}

function assembleAppHtml(bootObj, extraHead, extraBodyTop, extraBodyBottom) {
  let html = readAppAsset('index.html');
  const bootTag = /<script>var BOOT = <\?!=[^?]*\?>;<\/script>/;
  if (!bootTag.test(html)) throw new Error('app/index.html: BOOT scriptlet not found');

  html = html.replace(bootTag, () => `<script>var BOOT = ${safeBootJson(bootObj)};</script>`);
  html = html.replace(/<\?!= include_\('([\w.]+)'\) \?>/g, (_, name) => readAppAsset(name + '.html'));
  if (html.includes('<?')) throw new Error('app/index.html: unresolved scriptlet');

  html = html.replace('<head>', `<head>\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>질문 공방 · Question Workshop</title>${extraHead || ''}`);
  if (extraBodyTop) {
    html = html.replace('<main id="app" data-screen=""></main>', `${extraBodyTop}\n<main id="app" data-screen=""></main>`);
  }
  if (extraBodyBottom) {
    html = html.replace('</body>', `${extraBodyBottom}\n</body>`);
  }
  return html;
}

function renderStudentHtml(lang) {
  const safeLang = SUPPORTED_LANGS.has(String(lang || '')) ? String(lang) : '';
  return assembleAppHtml({
    view: '',
    key: '',
    lang: safeLang,
    apiUrl: '/api/rpc',
    wsPath: '/ws',
    localHub: true,
    practiceStorage: 'hub'
  });
}

function renderTeacherHubHtml(opts) {
  const boot = {
    view: 'teacher',
    key: opts.teacherKey,
    lang: '',
    apiUrl: '/api/admin/rpc',
    adminToken: opts.adminToken,
    wsPath: '/ws'
  };

  const hubStyle = `
<style>
  .hub-bar { background: #1B2559; color: #FFFFFF; border-bottom: 4px solid #FFCF1A; padding: 12px 20px; font-size: 15px; }
  .hub-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 16px; max-width: 1120px; margin: 0 auto; }
  .hub-title { font-weight: 800; font-size: 16px; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
  .hub-pill { display: inline-block; padding: 2px 10px; border-radius: 999px; font-size: 13px; font-weight: 800; background: #2B50E4; color: #FFF; }
  .hub-pill.ok { background: #1F9D55; }
  .hub-pill.warn { background: #FFCF1A; color: #1B2559; }
  .hub-url { font-family: ui-monospace, Consolas, monospace; font-size: 15px; background: rgba(255,255,255,0.12); padding: 4px 10px; border-radius: 6px; user-select: all; direction: ltr; unicode-bidi: isolate; }
  .hub-actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  .hub-btn { border: 2px solid #FFFFFF; background: transparent; color: #FFFFFF; font: inherit; font-size: 14px; font-weight: 800; padding: 5px 12px; border-radius: 999px; cursor: pointer; }
  .hub-btn.accent { background: #FFCF1A; color: #1B2559; border-color: #FFCF1A; }
  .hub-btn.danger { border-color: #FF8A96; color: #FFD7DC; }
  .hub-panel { max-width: 1120px; margin: 12px auto 0; background: #FFFFFF; color: #1B2559; border: 3px solid #1B2559; padding: 16px 20px; }
  .hub-panel h2 { margin: 0 0 8px; font-size: 18px; }
  .hub-grid { display: grid; grid-template-columns: 240px 1fr; gap: 18px; align-items: start; }
  @media (max-width: 720px) { .hub-grid { grid-template-columns: 1fr; } }
  .hub-qr { width: 220px; height: 220px; border: 3px solid #1B2559; background: #FFF; padding: 6px; }
  .hub-qr img { width: 100%; height: 100%; display: block; }
  .hub-kv { margin: 6px 0; font-size: 15px; }
  .hub-select { font: inherit; padding: 4px 8px; border: 2px solid #1B2559; background: #FFF; color: #1B2559; }
  .hub-list { margin: 8px 0 0; padding-inline-start: 1.3em; font-size: 14px; }
  .hub-list li + li { margin-top: 4px; }
  .hub-status { margin-top: 10px; font-weight: 800; font-size: 14px; color: #2B50E4; }
  .hub-status.err { color: #C01C28; }
  .hub-modal { position: fixed; inset: 0; background: rgba(27,37,89,0.88); display: grid; place-items: center; z-index: 9999; padding: 20px; }
  .hub-modal-box { background: #FFFFFF; color: #1B2559; border: 4px solid #1B2559; padding: 24px 28px; text-align: center; max-width: 520px; width: 100%; }
  .hub-modal-box img { width: min(360px, 75vw); height: min(360px, 75vw); margin: 12px auto; display: block; }
  .hub-modal-url { font-family: ui-monospace, Consolas, monospace; font-size: 22px; font-weight: 800; word-break: break-all; margin: 8px 0 16px; direction: ltr; }
</style>`;

  const hubTop = `
<section id="hub-bar" class="hub-bar" aria-label="Local Hub">
  <div class="hub-row">
    <div class="hub-title">
      <span id="hub-title-text"></span>
      <span id="hub-ping-badge" class="hub-pill warn"></span>
      <span id="hub-url-text" class="hub-url"></span>
    </div>
    <div class="hub-actions">
      <button id="hub-btn-qr" class="hub-btn accent" type="button"></button>
      <button id="hub-btn-diag" class="hub-btn" type="button"></button>
      <button id="hub-btn-backup" class="hub-btn" type="button"></button>
      <button id="hub-btn-sec" class="hub-btn" type="button"></button>
      <button id="hub-btn-stop" class="hub-btn danger" type="button"></button>
    </div>
  </div>
  <div id="hub-panel-diag" class="hub-panel" hidden>
    <h2 id="hub-diag-title"></h2>
    <div class="hub-grid">
      <div class="hub-qr"><img id="hub-diag-qr" alt="QR"></div>
      <div>
        <p class="hub-kv"><b id="hub-diag-ip-lbl"></b> <select id="hub-ip-select" class="hub-select"></select></p>
        <p class="hub-kv"><b id="hub-diag-url-lbl"></b> <code id="hub-diag-url"></code> <button id="hub-btn-copy" class="btn plain" type="button" style="padding:2px 10px;font-size:14px"></button></p>
        <p class="hub-kv"><b id="hub-diag-ping-lbl"></b> <span id="hub-ping-detail"></span></p>
        <p class="hub-kv"><b id="hub-diag-fw-lbl"></b> <span id="hub-fw-note"></span></p>
        <p class="hub-kv"><b id="hub-diag-filt-lbl"></b> <span id="hub-filtered-nics"></span></p>
        <ul id="hub-fw-list" class="hub-list"></ul>
      </div>
    </div>
  </div>
  <div id="hub-panel-backup" class="hub-panel" hidden>
    <h2 id="hub-backup-title"></h2>
    <p class="hub-kv" id="hub-csv-desc"></p>
    <p class="hub-kv"><button id="hub-export-csv" class="btn blue" type="button" style="font-size:15px;padding:6px 16px"></button></p>
    <hr>
    <p class="hub-kv" id="hub-sheets-desc"></p>
    <p class="hub-kv" id="hub-google-state"></p>
    <p class="hub-kv">
      <button id="hub-export-sheets" class="btn" type="button" style="font-size:15px;padding:6px 16px"></button>
      <button id="hub-google-logout" class="btn plain" type="button" style="font-size:15px;padding:6px 16px"></button>
    </p>
    <p id="hub-backup-msg" class="hub-status" role="status"></p>
  </div>
  <div id="hub-panel-sec" class="hub-panel" hidden>
    <h2 id="hub-sec-title"></h2>
    <ul class="hub-list">
      <li id="hub-sec-i1"></li>
      <li id="hub-sec-i2"></li>
      <li id="hub-sec-i3"></li>
    </ul>
    <p class="hub-kv" style="margin-top:12px">
      <button id="hub-reset-ask" class="btn plain" type="button" style="font-size:15px;padding:6px 16px"></button>
      <button id="hub-reset-confirm" class="btn" type="button" style="font-size:15px;padding:6px 16px;background:#E5334B;color:#FFF" hidden></button>
      <button id="hub-reset-cancel" class="btn plain" type="button" style="font-size:15px;padding:6px 16px" hidden></button>
    </p>
    <p id="hub-sec-msg" class="hub-status" role="status"></p>
  </div>
</section>
<div id="hub-qr-modal" class="hub-modal" role="dialog" aria-modal="true" aria-labelledby="hub-qr-title" hidden>
  <div class="hub-modal-box">
    <h2 id="hub-qr-title"></h2>
    <img id="hub-modal-qr" alt="QR">
    <p id="hub-modal-url" class="hub-modal-url"></p>
    <p id="hub-qr-note" style="font-size:15px;color:#5B678C;margin-bottom:16px"></p>
    <button id="hub-modal-close" class="btn blue" type="button"></button>
  </div>
</div>`;

  const hubScript = `
<script>
(function () {
  var HUB_I18N = ${safeBootJson(HUB_I18N)};
  var adminToken = ${JSON.stringify(opts.adminToken)};
  var $ = function (id) { return document.getElementById(id); };
  var currentUrl = '';
  var diagData = null;

  function curLang() {
    var l = (typeof LANG === 'string' && HUB_I18N[LANG]) ? LANG : document.documentElement.lang;
    return HUB_I18N[l] ? l : 'ko';
  }

  function ht(key, vars) {
    var tbl = HUB_I18N[curLang()] || HUB_I18N.ko;
    var s = Object.prototype.hasOwnProperty.call(tbl, key) ? tbl[key] : (HUB_I18N.en[key] || key);
    if (!vars) return s;
    return s.replace(/\\{(\\w+)\\}/g, function (m, k) { return k in vars ? String(vars[k]) : m; });
  }

  function applyHubText() {
    $('hub-title-text').textContent = ht('hub.title');
    $('hub-btn-qr').textContent = ht('hub.btnQr');
    $('hub-btn-diag').textContent = ht('hub.btnDiag');
    $('hub-btn-backup').textContent = ht('hub.btnBackup');
    $('hub-btn-sec').textContent = ht('hub.btnSec');
    $('hub-btn-stop').textContent = ht('hub.btnStop');
    $('hub-diag-title').textContent = ht('hub.diagTitle');
    $('hub-diag-ip-lbl').textContent = ht('hub.diagIpLabel');
    $('hub-diag-url-lbl').textContent = ht('hub.diagUrlLabel');
    $('hub-btn-copy').textContent = ht('hub.copy');
    $('hub-diag-ping-lbl').textContent = ht('hub.diagPingLabel');
    $('hub-diag-fw-lbl').textContent = ht('hub.diagFwLabel');
    $('hub-diag-filt-lbl').textContent = ht('hub.diagFilteredLabel');
    $('hub-backup-title').textContent = ht('hub.backupTitle');
    $('hub-csv-desc').textContent = ht('hub.csvDesc');
    $('hub-export-csv').textContent = ht('hub.csvBtn');
    $('hub-sheets-desc').textContent = ht('hub.sheetsDesc');
    $('hub-export-sheets').textContent = ht('hub.sheetsBtn');
    $('hub-google-logout').textContent = ht('hub.googleLogoutBtn');
    $('hub-sec-title').textContent = ht('hub.secTitle');
    $('hub-sec-i1').textContent = ht('hub.secItem1');
    $('hub-sec-i2').textContent = ht('hub.secItem2');
    $('hub-sec-i3').textContent = ht('hub.secItem3');
    $('hub-reset-ask').textContent = ht('hub.resetAsk');
    $('hub-reset-confirm').textContent = ht('hub.resetConfirm');
    $('hub-reset-cancel').textContent = ht('hub.resetCancel');
    $('hub-qr-title').textContent = ht('hub.qrTitle');
    $('hub-qr-note').textContent = ht('hub.qrNote');
    $('hub-modal-close').textContent = ht('hub.close');
    if (!currentUrl) $('hub-url-text').textContent = ht('hub.loading');
    renderDynamicDiag();
  }

  function fwStateText(fw) {
    if (!fw) return ht('hub.loading');
    var st = fw.state || 'unknown';
    if (fw.platform === 'win32') {
      return st === 'on' ? ht('hub.fwStateWinOn') : st === 'off' ? ht('hub.fwStateWinOff') : ht('hub.fwStateWinUnknown');
    }
    if (fw.platform === 'darwin') {
      return st === 'on' ? ht('hub.fwStateMacOn') : st === 'off' ? ht('hub.fwStateMacOff') : ht('hub.fwStateMacUnknown');
    }
    return ht('hub.fwStateOther');
  }

  function errorText(err) {
    var code = err && (err.errorCode || err.code);
    if (code && HUB_I18N.ko['hub.err.' + code]) return ht('hub.err.' + code);
    return (err && err.message) || String(err);
  }

  function renderDynamicDiag() {
    if (!diagData) {
      $('hub-ping-badge').textContent = ht('hub.pingWait');
      $('hub-ping-detail').textContent = ht('hub.pingDetailWait');
      $('hub-fw-note').textContent = ht('hub.loading');
      $('hub-google-state').textContent = ht('hub.loading');
      return;
    }
    var badge = $('hub-ping-badge');
    if (diagData.ping.count > 0) {
      badge.textContent = ht('hub.pingOk', { n: diagData.ping.count });
      badge.className = 'hub-pill ok';
      $('hub-ping-detail').textContent = ht('hub.pingDetailOk', {
        n: diagData.ping.count,
        time: new Date(diagData.ping.lastAt).toLocaleTimeString(curLang())
      });
    } else {
      badge.textContent = ht('hub.pingWait');
      badge.className = 'hub-pill warn';
      $('hub-ping-detail').textContent = ht('hub.pingDetailWait');
    }
    $('hub-fw-note').textContent = fwStateText(diagData.firewall);
    $('hub-filtered-nics').textContent = diagData.network.filtered.length
      ? diagData.network.filtered.map(function (f) { return f.name + ' (' + f.address + ')'; }).join(', ')
      : ht('hub.none');
    var ul = $('hub-fw-list');
    ul.innerHTML = '';
    var keys = (diagData.checklistKeys && diagData.checklistKeys.length)
      ? diagData.checklistKeys
      : ['hub.fwCheck1', diagData.firewall.platform === 'darwin' ? 'hub.fwCheck2Mac' : 'hub.fwCheck2Win', 'hub.fwCheck3', 'hub.fwCheck4'];
    keys.forEach(function (k) {
      var li = document.createElement('li');
      li.textContent = ht(k, { port: diagData.studentPort });
      ul.appendChild(li);
    });
    var g = diagData.google;
    $('hub-google-state').textContent = g.configured
      ? (g.connected ? ht('hub.googleConnected', { min: Math.ceil(g.expiresInSec / 60) }) : ht('hub.googleDisconnected'))
      : ht('hub.googleNotConfigured');
  }

  function adminFetch(path, method, body) {
    var opts = { method: method || 'GET', headers: { 'X-Admin-Token': adminToken } };
    if (body !== undefined) {
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(body);
    }
    return fetch(path, opts).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok) {
          var err = new Error((j && (j.detail || j.message || j.errorCode || j.error)) || ('HTTP ' + r.status));
          if (j && (j.errorCode || j.error)) err.errorCode = j.errorCode || j.error;
          throw err;
        }
        return j;
      });
    });
  }

  function qrSrc(url) {
    return '/api/admin/qr.svg?url=' + encodeURIComponent(url) + '&token=' + encodeURIComponent(adminToken);
  }

  function setStudentUrl(ip) {
    if (!diagData) return;
    currentUrl = 'http://' + ip + ':' + diagData.studentPort;
    $('hub-url-text').textContent = currentUrl;
    $('hub-diag-url').textContent = currentUrl;
    $('hub-modal-url').textContent = currentUrl;
    var src = qrSrc(currentUrl);
    $('hub-diag-qr').src = src;
    $('hub-modal-qr').src = src;
  }

  function togglePanel(id) {
    ['hub-panel-diag', 'hub-panel-backup', 'hub-panel-sec'].forEach(function (pid) {
      var el = $(pid);
      if (pid === id) el.hidden = !el.hidden;
      else el.hidden = true;
    });
  }

  function refreshDiag() {
    adminFetch('/api/admin/diagnostics').then(function (d) {
      var first = !diagData;
      diagData = d;
      if (first) {
        var sel = $('hub-ip-select');
        sel.innerHTML = '';
        var list = d.network.candidates.length ? d.network.candidates : [{ name: 'localhost', address: '127.0.0.1' }];
        list.forEach(function (c) {
          var opt = document.createElement('option');
          opt.value = c.address;
          opt.textContent = c.address + ' (' + c.name + ')';
          if (c.address === d.network.recommended) opt.selected = true;
          sel.appendChild(opt);
        });
        setStudentUrl(sel.value || d.network.recommended);
      }
      renderDynamicDiag();
    }).catch(function () {});
  }

  var qrReturnFocus = null;
  function openQrModal() {
    qrReturnFocus = document.activeElement;
    $('hub-qr-modal').hidden = false;
    $('hub-modal-close').focus();
  }
  function closeQrModal() {
    var modal = $('hub-qr-modal');
    if (modal.hidden) return;
    modal.hidden = true;
    var target = (qrReturnFocus && typeof qrReturnFocus.focus === 'function') ? qrReturnFocus : $('hub-btn-qr');
    qrReturnFocus = null;
    if (target) target.focus();
  }

  window.addEventListener('qw-lang-change', applyHubText);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !$('hub-qr-modal').hidden) {
      e.preventDefault();
      closeQrModal();
    }
  });
  $('hub-ip-select').addEventListener('change', function () { setStudentUrl(this.value); });
  $('hub-btn-qr').addEventListener('click', openQrModal);
  $('hub-modal-close').addEventListener('click', closeQrModal);
  $('hub-qr-modal').addEventListener('click', function (e) { if (e.target === this) closeQrModal(); });
  $('hub-btn-diag').addEventListener('click', function () { togglePanel('hub-panel-diag'); refreshDiag(); });
  $('hub-btn-backup').addEventListener('click', function () { togglePanel('hub-panel-backup'); refreshDiag(); });
  $('hub-btn-sec').addEventListener('click', function () { togglePanel('hub-panel-sec'); });

  $('hub-btn-copy').addEventListener('click', function () {
    if (navigator.clipboard && currentUrl) {
      navigator.clipboard.writeText(currentUrl).then(function () {
        $('hub-btn-copy').textContent = ht('hub.copied');
        setTimeout(function () { $('hub-btn-copy').textContent = ht('hub.copy'); }, 1500);
      }).catch(function () {});
    }
  });

  $('hub-export-csv').addEventListener('click', function () {
    var msg = $('hub-backup-msg');
    msg.className = 'hub-status';
    msg.textContent = ht('hub.csvWorking');
    adminFetch('/api/admin/export/csv', 'POST', {}).then(function (r) {
      msg.textContent = ht('hub.csvDone', { dir: r.dir, n: r.files.length });
    }, function (e) {
      msg.className = 'hub-status err';
      msg.textContent = ht('hub.csvFail', { err: e.message });
    });
  });

  $('hub-export-sheets').addEventListener('click', function () {
    var msg = $('hub-backup-msg');
    msg.className = 'hub-status';
    msg.textContent = ht('hub.sheetsWorking');
    adminFetch('/api/admin/export/sheets', 'POST', { oneShot: true }).then(function (r) {
      msg.textContent = ht('hub.sheetsDone', { url: r.url });
      refreshDiag();
    }, function (e) {
      msg.className = 'hub-status err';
      msg.textContent = errorText(e);
    });
  });

  $('hub-google-logout').addEventListener('click', function () {
    adminFetch('/api/admin/auth/logout', 'POST', {}).then(function () {
      $('hub-backup-msg').className = 'hub-status';
      $('hub-backup-msg').textContent = ht('hub.googleLoggedOut');
      refreshDiag();
    });
  });

  $('hub-reset-ask').addEventListener('click', function () {
    $('hub-reset-confirm').hidden = false;
    $('hub-reset-cancel').hidden = false;
  });
  $('hub-reset-cancel').addEventListener('click', function () {
    $('hub-reset-confirm').hidden = true;
    $('hub-reset-cancel').hidden = true;
  });
  $('hub-reset-confirm').addEventListener('click', function () {
    adminFetch('/api/admin/data/reset', 'POST', {}).then(function () {
      $('hub-sec-msg').textContent = ht('hub.resetDone');
      setTimeout(function () { location.reload(); }, 600);
    }, function (e) {
      $('hub-sec-msg').className = 'hub-status err';
      $('hub-sec-msg').textContent = ht('hub.resetFail', { err: e.message });
    });
  });

  $('hub-btn-stop').addEventListener('click', function () {
    if (!confirm(ht('hub.stopConfirm'))) return;
    adminFetch('/api/admin/shutdown', 'POST', {}).then(function () {
      document.body.innerHTML = '<div class="card"><h1>' + ht('hub.stoppedTitle') + '</h1><p>' + ht('hub.stoppedBody') + '</p></div>';
    });
  });

  applyHubText();
  refreshDiag();
  setInterval(refreshDiag, 5000);
})();
</script>`;

  return assembleAppHtml(boot, hubStyle, hubTop, hubScript);
}

module.exports = {
  assembleAppHtml,
  renderStudentHtml,
  renderTeacherHubHtml
};
