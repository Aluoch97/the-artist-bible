/* "A new version is ready. Tap to update."
   The page knows which build its own code came from (window.__BUILD_ID__, set in main.tsx) and compares it with /version.json (never kept in a cache). It looks again when the app comes
   back to the screen, when the phone goes back online, and every 5 minutes. If the version has changed, a small bar appears at the bottom;
   tapping it lets the service worker fetch the new version, then reloads. Your saved work (songs, releases, drafts)
   lives in localStorage and is not touched. Never shown inside a frame or on /admin. Plain text only; nothing from the network is shown. */
(function () {
  if (window.top !== window) return;
  if (/^\/admin(\/|$)/.test(location.pathname)) return;
  var shown = false;

  function readBuild() {
    return fetch('/version.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { return j && j.build ? String(j.build) : null; }).catch(function () { return null; });
  }
  function update(btn) {
    btn.disabled = true; btn.textContent = 'Updating…';
    var gone = false;
    function reload() {
      if (gone) return; gone = true;
      try { var u = new URL(location.href); u.searchParams.set('r', String(Date.now())); location.replace(u.toString()); } catch (e) { location.reload(); }
    }
    setTimeout(reload, 8000);   // never leave the person stuck on "Updating…"
    // Do NOT delete the saved copies here. The app's own service worker serves the page from them; with nothing saved it asks the network for
    // /index.html, which the host answers with a redirect, and a redirected answer to a page load is refused ("Response served by service worker
    // has redirections"). Instead let the service worker fetch the new version and take over (its own cleanup drops the old copies), then reload.
    if (!('serviceWorker' in navigator)) { reload(); return; }
    navigator.serviceWorker.getRegistration().then(function (reg) {
      if (!reg) { reload(); return; }
      return reg.update().then(function () {
        var w = reg.installing || reg.waiting;
        if (!w) { reload(); return; }
        if (w.state === 'activated') { reload(); return; }
        w.addEventListener('statechange', function () { if (w.state === 'activated') reload(); });
        try { if (reg.waiting) reg.waiting.postMessage({ type: 'SKIP_WAITING' }); } catch (e) {}
      });
    }).catch(reload);
  }
  function show() {
    if (shown) return; shown = true;
    var bar = document.createElement('div');
    bar.setAttribute('role', 'status'); bar.setAttribute('data-update-banner', '');
    bar.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(var(--tab-h,64px) + 24px + env(safe-area-inset-bottom,0px));z-index:2147483000;max-width:520px;margin:0 auto;display:flex;align-items:center;gap:8px;padding:8px 8px 8px 16px;border-radius:16px;background:var(--surface-solid,#2a1d15);color:var(--fg,#fff);font:600 15px/1.3 Inter,system-ui,-apple-system,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.45);border:1px solid var(--accent,#f08a3c)';
    var text = document.createElement('span'); text.style.cssText = 'flex:1;min-width:0'; text.textContent = 'A new version is ready.';
    var go = document.createElement('button'); go.type = 'button'; go.textContent = 'Tap to update';
    go.style.cssText = 'min-height:44px;padding:0 16px;border:0;border-radius:999px;background:var(--accent,#f08a3c);color:var(--accent-fg,#1a0d04);font:700 15px Inter,system-ui,-apple-system,sans-serif;cursor:pointer';
    go.addEventListener('click', function () { update(go); });
    var later = document.createElement('button'); later.type = 'button'; later.setAttribute('aria-label', 'Not now'); later.textContent = '×';
    later.style.cssText = 'min-width:44px;min-height:44px;border:0;background:transparent;color:inherit;font:400 24px/1 system-ui,sans-serif;cursor:pointer';
    later.addEventListener('click', function () { bar.remove(); });
    bar.appendChild(text); bar.appendChild(go); bar.appendChild(later);
    document.body.appendChild(bar);
  }
  function check() {
    if (navigator.onLine === false) return; // offline: nothing to look at, and no failed request to log
    // Compare the live build with the build THIS running code was made from. (Comparing with whatever version.json said when the
    // page opened missed the Home Screen case: an old saved copy opens, reads the new file, and thinks it is up to date.)
    readBuild().then(function (live) {
      var mine = window.__BUILD_ID__;
      if (!live || !mine) return;
      if (live !== mine) show();
    });
  }
  check();
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') check(); });
  window.addEventListener('online', check);
  setTimeout(check, 3000);   // the app's own code sets window.__BUILD_ID__ a moment after this script runs
  setTimeout(check, 20000);
  setInterval(check, 5 * 60 * 1000);
})();
