/* Swipe2News – Google sign-in helper for the reporter and admin pages (owner 17 Dec 2026).
   Uses Google Identity Services. The ID token stays on this phone (localStorage) and is checked by the newsroom
   Apps Script on every call; it expires after about an hour and Google renews it silently (auto select). */
(function () {
  var CLIENT_ID = '302174042806-31pv74kha8e611q51h1d39pu6ha42e5n.apps.googleusercontent.com', K = 'w2s.g.tok';
  var cb = null, btnEl = null, ready = null;
  function payload(t) { try { var p = t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'); return JSON.parse(decodeURIComponent(escape(atob(p)))); } catch (e) { return null; } }
  function tok() { try { var t = localStorage.getItem(K) || '', p = payload(t); return p && p.exp * 1000 > Date.now() + 60000 ? t : ''; } catch (e) { return ''; } }
  function lang() { try { var p = JSON.parse(localStorage.getItem('w2s.prefs') || 'null'); return p && p.lang === 'en' ? 'en' : p && p.lang === 'hi' ? 'hi' : 'te'; } catch (e) { return 'te'; } }
  function load() {
    if (ready) return ready;
    ready = new Promise(function (res) {
      if (window.google && google.accounts && google.accounts.id) return res(true);
      var s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
      s.onload = function () { res(true); }; s.onerror = function () { res(false); }; document.head.appendChild(s);
    });
    return ready;
  }
  function onCred(r) { try { localStorage.setItem(K, r.credential); } catch (e) {} if (cb) cb(); }
  function render() {
    if (!btnEl || !window.google) return;
    btnEl.innerHTML = '';
    google.accounts.id.renderButton(btnEl, { type: 'standard', theme: 'outline', size: 'large', shape: 'pill', text: 'signin_with', width: 300, locale: lang() === 'en' ? 'en' : lang() });
  }
  var G = {
    init: function (o) {
      cb = o.onSignIn; btnEl = o.button || null;
      return load().then(function (ok) {
        if (!ok) return false;
        google.accounts.id.initialize({ client_id: CLIENT_ID, callback: onCred, auto_select: true, cancel_on_tap_outside: false, use_fedcm_for_prompt: true });
        render();
        if (tok()) { cb(); return true; }
        try { google.accounts.id.prompt(); } catch (e) {}
        return false;
      });
    },
    button: function (el) { btnEl = el; render(); },
    token: tok,
    user: function () { var p = payload(tok() || (localStorage.getItem(K) || '')); return p ? { email: p.email, name: p.name, picture: p.picture } : null; },
    signOut: function () { try { localStorage.removeItem(K); localStorage.removeItem('s2n.admin'); } catch (e) {} try { google.accounts.id.disableAutoSelect(); } catch (e) {} },
    call: function (body, ms) {
      var t = tok();
      if (!t) { try { google.accounts.id.prompt(); } catch (e) {} return Promise.resolve({ ok: false, error: 'login' }); }
      if (!window.W2S_NEWSROOM) return Promise.resolve({ ok: false, error: 'setup' });
      body.token = t;
      try { var d = localStorage.getItem('w2s.dev'); if (!d) { d = 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); localStorage.setItem('w2s.dev', d); } body.dev = d; } catch (e) {}
      var ctl = window.AbortController ? new AbortController() : null, tm = ctl ? setTimeout(function () { ctl.abort(); }, ms || 30000) : 0;
      return fetch(window.W2S_NEWSROOM, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), signal: ctl ? ctl.signal : undefined })
        .then(function (r) { return r.json(); })
        .then(function (j) { clearTimeout(tm); if (j && j.error === 'not allowed') return { ok: false, error: 'setup' }; return j || { ok: false }; })
        .catch(function () { clearTimeout(tm); return { ok: false, error: 'net' }; });
    }
  };
  window.G = G;
})();
