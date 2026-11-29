// Classic (non-module) loader so an old WebView still shows something. Order: Telegram SDK (5s cap) -> app bundle. Any failure prints a visible message.
(function () {
  var root = document.getElementById('app');
  function show(msg) { if (root && !root.getAttribute('data-ready')) { root.textContent = 'Hot Bee Honey: ' + msg; root.style.cssText = 'padding:24px;color:#f5b700;font:14px sans-serif;word-break:break-word;direction:ltr'; } }
  window.addEventListener('error', function (e) { show('error: ' + (e && e.message ? e.message : 'unknown') + (e && e.lineno ? ' (line ' + e.lineno + ')' : '')); });
  window.addEventListener('unhandledrejection', function (e) { show('error: ' + (e && e.reason && e.reason.message ? e.reason.message : 'unknown')); });
  var started = false;
  function shim() {   // if the SDK file did not load, rebuild initData from the launch hash that Telegram always passes
    if (window.Telegram && window.Telegram.WebApp) return;
    try {
      var h = new URLSearchParams(location.hash.slice(1)); var d = h.get('tgWebAppData'); if (!d) return;
      var u = new URLSearchParams(d).get('user');
      window.Telegram = { WebApp: { initData: d, initDataUnsafe: { user: u ? JSON.parse(u) : null }, ready: function () {}, expand: function () {} } };
    } catch (e) {}
  }
  function go() { if (started) return; started = true; shim(); loadApp(); }
  function loadApp() { fetch('version.txt?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.text(); }).catch(function () { return String(Math.floor(Date.now() / 600000)); }).then(function (v) { v = (v || String(Math.floor(Date.now() / 600000))).trim().replace(/[^0-9a-z.]/gi, '') || String(Math.floor(Date.now() / 600000)); var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'app.css?v=' + v; document.head.appendChild(l); var s = document.createElement('script'); s.src = 'app.bundle.js?v=' + v; s.onerror = function () { show('could not load app.bundle.js'); }; document.body.appendChild(s); }); }
  var sdk = document.createElement('script'); sdk.src = 'https://telegram.org/js/telegram-web-app.js'; sdk.onload = go; sdk.onerror = go; document.head.appendChild(sdk);
  setTimeout(go, 5000);
})();
