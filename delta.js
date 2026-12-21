/* Swipe2News™ SwipeDelta – "ఏం మారింది? / What changed?" (owner, 21 Dec 2026). India (/) and Nigeria (/ng/).
   - A small label on the card's PICTURE (never inside the locked card text design) appears only when the newsroom recorded a
     verified change for that story ("chg" in the feed, "st":"verified"). Wording fixes are never recorded, so they never show.
   - The sheet shows each change (type, time, before → now, sources), the published correction note word for word, and the
     full history of real published versions from /delta/<ed>/<key>.json (written by tools/delta.py from the published feed).
     A missing earlier version is said honestly – never reconstructed.
   - Follow / Unfollow: kept on this phone only (s2n.follow.<ed>). No sign-in, no notifications, no story ids sent anywhere.
   - Off switches: ?delta=0 (this phone, ?delta=1 turns it back on), /delta/config.json {"on": false} (everyone).
   Design: the card design system is untouched; this file adds its own small styles. Colours: plum #4A0E3F, apricot #F5A23A, ivory #FFFDF5. */
(function () {
  try {
    var P = location.pathname.indexOf('/ng/') === 0 ? 'ng' : location.pathname.indexOf('/rj/') === 0 ? 'rj' : 'in';
    if (P === 'rj') return;
    var q = new URLSearchParams(location.search), ls = localStorage;
    if (q.get('delta') === '0') try { ls.setItem('s2n.delta', '0'); } catch (x) {}
    if (q.get('delta') === '1') try { ls.removeItem('s2n.delta'); } catch (x) {}
    if (ls.getItem('s2n.delta') === '0') return;
    var FEED = P === 'ng' ? '/editions/ng/news.json' : '/news.json', FKEY = 's2n.follow.' + P;
    var TYPES = ['new', 'correction', 'clarification', 'confirmed', 'removed'];

    function lang() { if (P === 'ng') return 'en'; try { var l = (JSON.parse(ls.getItem('w2s.prefs') || '{}') || {}).lang; return l === 'en' || l === 'hi' ? l : 'te'; } catch (x) { return 'te'; } }
    var TX = {
      te: { pill: 'ఏం మారింది?', title: 'ఏం మారింది?', upd: 'నవీకరణ', ups: 'నవీకరణలు', before: 'ముందు', now: 'ఇప్పుడు', src: 'మూలం', hist: 'పూర్తి చరిత్ర చూడండి', histT: 'ప్రచురించిన వెర్షన్లు',
        miss: 'ఈ వార్త మునుపటి వెర్షన్ మా దగ్గర నిల్వ కాలేదు. అది ఏం చెప్పిందో మేం ఊహించి రాయం.', off: 'చరిత్ర ఇప్పుడు తెరవలేకపోయాం. ఇంటర్నెట్ ఉన్నప్పుడు మళ్లీ ప్రయత్నించండి.',
        corr: 'సవరణ నోట్', follow: '🔔 ఈ వార్తను ఫాలో అవ్వండి', following: '✓ ఫాలో అవుతున్నారు · ఆపేయండి', fnote: 'ఫాలో జాబితా మీ ఫోన్‌లోనే ఉంటుంది. నోటిఫికేషన్లు రావు.',
        close: 'మూసివేయండి', v: 'వెర్షన్', newInfo: 'మీరు ఫాలో అవుతున్న వార్తలో కొత్త సమాచారం', see: 'చూడండి', ago: { m: 'ని. క్రితం', h: 'గం. క్రితం', d: 'రోజుల క్రితం' },
        t: { new: 'కొత్త పరిణామం', correction: 'సవరణ', clarification: 'స్పష్టత', confirmed: 'ఇప్పుడు ధృవీకరించారు', removed: 'ఇక వార్తలో లేదు' } },
      en: { pill: 'What changed?', title: 'What changed?', upd: 'update', ups: 'updates', before: 'Before', now: 'Now', src: 'Source', hist: 'See full history', histT: 'Published versions',
        miss: 'An earlier version of this story was not stored. We will not reconstruct or guess what it said.', off: 'Could not open the history right now. Try again when you are online.',
        corr: 'Correction note', follow: '🔔 Follow this story', following: '✓ Following · Unfollow', fnote: 'Your follow list stays on this phone. No notifications.',
        close: 'Close', v: 'Version', newInfo: 'New information in a story you follow', see: 'See it', ago: { m: 'min ago', h: 'h ago', d: 'days ago' },
        t: { new: 'New development', correction: 'Correction', clarification: 'Clarification', confirmed: 'Now confirmed', removed: 'No longer in story' } },
      hi: { pill: 'क्या बदला?', title: 'क्या बदला?', upd: 'अपडेट', ups: 'अपडेट', before: 'पहले', now: 'अब', src: 'स्रोत', hist: 'पूरा इतिहास देखें', histT: 'प्रकाशित संस्करण',
        miss: 'इस ख़बर का पिछला संस्करण सहेजा नहीं गया। हम अंदाज़े से नहीं लिखेंगे कि उसमें क्या था।', off: 'इतिहास अभी नहीं खुल सका। इंटरनेट होने पर फिर कोशिश करें।',
        corr: 'सुधार नोट', follow: '🔔 इस ख़बर को फ़ॉलो करें', following: '✓ फ़ॉलो कर रहे हैं · बंद करें', fnote: 'फ़ॉलो सूची सिर्फ़ आपके फ़ोन में रहती है। कोई नोटिफ़िकेशन नहीं।',
        close: 'बंद करें', v: 'संस्करण', newInfo: 'आपकी फ़ॉलो की गई ख़बर में नई जानकारी', see: 'देखें', ago: { m: 'मिनट पहले', h: 'घंटे पहले', d: 'दिन पहले' },
        t: { new: 'नया घटनाक्रम', correction: 'सुधार', clarification: 'स्पष्टीकरण', confirmed: 'अब पुष्टि हुई', removed: 'अब ख़बर में नहीं' } }
    };
    var COL = { new: '#1E6B4A', correction: '#B3261E', clarification: '#4A0E3F', confirmed: '#0B5394', removed: '#6B5A66' };
    function T() { return TX[lang()] || TX.en; }
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function djb(t) { var h = 5381; for (var i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
    function key(s) { return s.id ? String(s.id) : s._sid ? String(s._sid) : 'h' + djb((s.url || '') + '|' + (s.h || '')); }
    function appSid(s) { return P === 'in' && s._sid ? s._sid : djb((s.url || '') + '|' + (s.h || '')); }
    function norm(t) { return String(t || '').replace(/^(అప్‌డేట్|అప్డేట్|Update|अपडेट)\s*:\s*/i, '').replace(/[\s\u200c\u200d.,:!?'"‘’“”–—-]/g, '').toLowerCase(); }
    function L(o) { if (!o) return ''; if (typeof o === 'string') return o; var l = lang(); return o[l] || (l === 'te' ? '' : o.en) || ''; }
    /* only entries the newsroom marked verified, with a summary in this language and a real https source */
    function valid(s) {
      if (!s || s.wd || !Array.isArray(s.chg)) return [];
      return s.chg.filter(function (c) { return c && c.st === 'verified' && TYPES.indexOf(c.type) >= 0 && L(c) && Array.isArray(c.src) && c.src.length && c.src.every(function (u) { return /^https:\/\//.test(u); }) && !isNaN(Date.parse(c.at)); })
        .sort(function (a, b) { return Date.parse(b.at) - Date.parse(a.at); });
    }
    function ago(t) { var m = Math.max(1, Math.round((Date.now() - Date.parse(t)) / 60000)), a = T().ago; return m < 60 ? m + ' ' + a.m : m < 1440 ? Math.round(m / 60) + ' ' + a.h : Math.round(m / 1440) + ' ' + a.d; }
    function when(t) { try { return new Date(t).toLocaleString(lang() === 'te' ? 'te-IN' : lang() === 'hi' ? 'hi-IN' : P === 'ng' ? 'en-NG' : 'en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: P === 'ng' ? 'Africa/Lagos' : 'Asia/Kolkata' }) + (P === 'ng' ? ' WAT' : ' IST'); } catch (x) { return t; } }
    function host(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (x) { return u; } }
    function ga(n, p) { try { window.gtag && gtag('event', n, p || {}); } catch (x) {} }
    function follows() { try { return JSON.parse(ls.getItem(FKEY) || '{}') || {}; } catch (x) { return {}; } }
    function setFollows(f) { try { ls.setItem(FKEY, JSON.stringify(f)); } catch (x) {} }

    /* ---- styles (own classes only) ---- */
    var css = document.createElement('style'); css.id = 's2nDeltaCss';
    css.textContent = '.s2nDP{position:absolute!important;z-index:6!important;top:10px!important;bottom:auto!important;width:auto!important;height:auto!important;margin:0!important;transform:none!important;' + (P === 'ng' ? 'left:10px!important;right:auto!important' : 'right:10px!important;left:auto!important') + ';display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:0 12px 0 10px;border-radius:999px;border:1.5px solid #F5A23A;background:rgba(74,14,63,.94);color:#FFFDF5;font:800 13px/1 Outfit,"Noto Sans Telugu","Noto Sans Devanagari",sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.35);cursor:pointer;-webkit-tap-highlight-color:transparent}' +
      '.s2nDP::after{content:"";position:absolute;inset:-5px}.s2nDP i{font-style:normal;background:#F5A23A;color:#4A0E3F;border-radius:999px;padding:3px 7px;font-size:11.5px}.s2nDP.nw::before{content:"";position:absolute;top:-3px;right:-3px;width:11px;height:11px;border-radius:50%;background:#F5A23A;border:2px solid #4A0E3F}' +
      '#s2nDS{position:fixed;inset:0;z-index:9300;background:rgba(20,4,17,.55);display:flex;align-items:flex-end;justify-content:center;font-family:Outfit,"Noto Sans Telugu","Noto Sans Devanagari",sans-serif}' +
      '#s2nDS .sh{width:100%;max-width:520px;max-height:88vh;overflow:auto;background:#FFFDF5;color:#2B1A27;border-radius:22px 22px 0 0;padding:14px 18px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -10px 40px rgba(0,0,0,.35)}' +
      '#s2nDS .hd{display:flex;align-items:center;justify-content:space-between;gap:8px}#s2nDS .hd b{font-size:20px;color:#4A0E3F}#s2nDS .x{min-width:44px;min-height:44px;border:0;background:none;font:400 28px/1 sans-serif;color:#4A0E3F;cursor:pointer}' +
      '#s2nDS .hl{font-size:15px;font-weight:700;line-height:1.5;margin:2px 0 4px}#s2nDS .mt{font-size:13px;color:#6B5A66;margin-bottom:10px}' +
      '#s2nDS .ch{border:1px solid #EADFCF;border-radius:16px;padding:12px;margin:10px 0;background:#fff}#s2nDS .ty{display:inline-block;color:#fff;border-radius:999px;padding:4px 10px;font-size:12px;font-weight:800;margin-right:6px}#s2nDS .tm{font-size:12.5px;color:#6B5A66}' +
      '#s2nDS .sm{font-size:15.5px;line-height:1.6;margin:8px 0 6px;font-weight:600}#s2nDS .ba{display:grid;grid-template-columns:1fr;gap:6px;margin:6px 0}#s2nDS .ba div{border-radius:12px;padding:8px 10px;font-size:14.5px;line-height:1.55}' +
      '#s2nDS .ba .b0{background:#F4EEE6;color:#5A4A55;text-decoration:line-through;text-decoration-color:rgba(90,74,85,.45)}#s2nDS .ba .b1{background:#FFF2DF;color:#2B1A27;border-left:4px solid #F5A23A}#s2nDS .ba small{display:block;font-size:11.5px;font-weight:800;text-decoration:none;letter-spacing:.04em;opacity:.8;margin-bottom:2px}' +
      '#s2nDS .sr a{display:inline-flex;align-items:center;min-height:36px;color:#4A0E3F;font-weight:800;font-size:13.5px;margin-right:12px;text-decoration:underline}#s2nDS .cn{background:#FDECEA;border-radius:12px;padding:10px;font-size:14.5px;line-height:1.55;margin:8px 0}' +
      '#s2nDS .bt{display:block;width:100%;min-height:48px;margin-top:10px;border-radius:999px;font:800 15px Outfit,"Noto Sans Telugu","Noto Sans Devanagari",sans-serif;cursor:pointer}#s2nDS .fl{background:#4A0E3F;color:#FFFDF5;border:0}#s2nDS .fl.on{background:#fff;color:#4A0E3F;border:2px solid #4A0E3F}#s2nDS .hb{background:#fff;color:#4A0E3F;border:2px solid #EADFCF}' +
      '#s2nDS .fn{font-size:12.5px;color:#6B5A66;text-align:center;margin-top:6px}#s2nDS .hv{border-left:3px solid #EADFCF;margin:8px 0 0 4px;padding:0 0 8px 12px}#s2nDS .hv b{font-size:14.5px;display:block;line-height:1.5}#s2nDS .hv p{font-size:14px;line-height:1.55;margin:4px 0 0;color:#3B2A36}#s2nDS .ms{background:#F4EEE6;border-radius:12px;padding:10px;font-size:14px;line-height:1.55;margin-top:8px}' +
      '#s2nDT{position:fixed;left:12px;right:12px;bottom:calc(90px + env(safe-area-inset-bottom));z-index:9200;max-width:440px;margin:0 auto;display:flex;align-items:center;gap:10px;background:#4A0E3F;color:#FFFDF5;border:1px solid rgba(245,162,58,.6);border-radius:16px;padding:10px 10px 10px 14px;font:700 14px/1.4 Outfit,"Noto Sans Telugu","Noto Sans Devanagari",sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35)}' +
      '#s2nDT button{min-height:44px;border:0;border-radius:12px;background:#F5A23A;color:#4A0E3F;font:800 14px Outfit,sans-serif;padding:0 14px;cursor:pointer}#s2nDT .tx{background:none;color:#FFFDF5;min-width:40px;padding:0;font-size:22px}' +
      ':root[data-theme="dark"] #s2nDS .sh{background:#1E1219;color:#F3E6EE}:root[data-theme="dark"] #s2nDS .ch{background:#2A1A24;border-color:#3A2833}:root[data-theme="dark"] #s2nDS .hl,:root[data-theme="dark"] #s2nDS .sm{color:#F3E6EE}' +
      '@media (prefers-reduced-motion:reduce){.s2nDP,#s2nDS *{transition:none!important;animation:none!important}}';
    document.head.appendChild(css);

    /* ---- feed ---- */
    var BY_URL = {}, BY_H = {}, FEEDD = null, lastLoad = 0, loading = false;
    function index(d) {
      FEEDD = d; BY_URL = {}; BY_H = {};
      ((d && d.stories) || []).forEach(function (s) {
        if (s.url) BY_URL[s.url] = s;
        [s.h, s.en && s.en.h, s.hi && s.hi.h].forEach(function (h) { if (h) BY_H[norm(h)] = s; });
      });
    }
    function load(force) {
      if (loading || (!force && Date.now() - lastLoad < 60000)) return; loading = true; lastLoad = Date.now();
      fetch(FEED + '?dv=' + Math.floor(Date.now() / 60000)).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { loading = false; if (d) { index(d); checkFollows(); } }).catch(function () { loading = false; });
    }
    var ON = true;
    fetch('/delta/config.json?t=' + Math.floor(Date.now() / 600000)).then(function (r) { return r.ok ? r.json() : null; }).then(function (c) { if (c && c.on === false) { ON = false; document.querySelectorAll('.s2nDP').forEach(function (e) { e.remove(); }); } }).catch(function () {});

    /* ---- which story is on screen ---- */
    function vis(sel) { var l = document.querySelectorAll(sel); for (var j = 0; j < l.length; j++) { var r = l[j].getBoundingClientRect(); if (r.width > 0 && r.height > 0 && r.bottom > 40 && r.top < innerHeight - 40) return l[j]; } return null; }
    function cardEl() { return P === 'ng' ? document.getElementById('card') : vis('.story.s2n:not([hidden])'); }
    function storyOf(c) {
      var a = c.querySelector(P === 'ng' ? 'a.orig' : '.srcfull a.fn'), u = a && a.getAttribute('href'), h = c.querySelector(P === 'ng' ? 'h2,h1' : '.hs,h1,h2');
      return (u && BY_URL[u]) || (h && BY_H[norm(h.textContent)]) || null;
    }
    function decorate() {
      if (!ON) return; var c = cardEl(); if (!c) return;
      var s = storyOf(c); if (!s) { load(false); return; }
      var ch = valid(s), pic = c.querySelector(P === 'ng' ? '.pic' : '.panel') || c.querySelector('.ph'), old = c.querySelector('.s2nDP');
      if (pic && pic.tagName === 'IMG') pic = pic.parentElement;
      if (!ch.length || !pic) { if (old) old.remove(); return; }
      var k = key(s), f = follows()[k], n = ch.length, t = T();
      if (old && old.dataset.k === k && old.dataset.n === String(n)) return;
      if (old) old.remove();
      var b = document.createElement('button'); b.type = 'button'; b.className = 's2nDP' + (f && (s.v || 0) > (f.v || 0) ? ' nw' : ''); b.dataset.k = k; b.dataset.n = String(n);
      b.setAttribute('aria-label', t.pill + ' – ' + n + ' ' + (n === 1 ? t.upd : t.ups) + ', ' + ago(ch[0].at));
      b.innerHTML = '🔄 ' + esc(t.pill) + ' <i>' + n + '</i>';
      ['pointerdown', 'touchstart', 'mousedown'].forEach(function (ev) { b.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true }); });
      b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); openSheet(s); }, true);
      if (getComputedStyle(pic).position === 'static') pic.style.position = 'relative';
      pic.appendChild(b);
    }

    /* ---- the sheet ---- */
    function openSheet(s) {
      var t = T(), ch = valid(s), k = key(s), fl = follows(), on = !!fl[k];
      if (on) { fl[k] = { v: s.v || ch.length + 1, t: Date.now() }; setFollows(fl); }
      ga('delta_open', { edition: P, type: ch[0] ? ch[0].type : '' });
      var o = document.createElement('div'); o.id = 's2nDS'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', t.title);
      var head = (lang() === 'en' && s.en ? s.en.h : lang() === 'hi' && s.hi ? s.hi.h : s.h) || s.h;
      var corr = s.corr ? L(s.corr) : '';
      o.innerHTML = '<div class="sh"><div class="hd"><b>🔄 ' + esc(t.title) + '</b><button type="button" class="x" aria-label="' + esc(t.close) + '">×</button></div>' +
        '<div class="hl">' + esc(head) + '</div><div class="mt">' + ch.length + ' ' + esc(ch.length === 1 ? t.upd : t.ups) + ' · ' + esc(when(ch[0].at)) + (s.v ? ' · ' + esc(t.v) + ' ' + s.v : '') + '</div>' +
        ch.map(function (c) {
          var pv = L(c.prev), nv = L(c.now);
          return '<div class="ch"><span class="ty" style="background:' + COL[c.type] + '">' + esc(t.t[c.type]) + '</span><span class="tm">' + esc(when(c.at)) + ' · ' + esc(ago(c.at)) + '</span>' +
            '<div class="sm">' + esc(L(c)) + '</div>' +
            (pv || nv ? '<div class="ba">' + (pv ? '<div class="b0"><small>' + esc(t.before) + '</small>' + esc(pv) + '</div>' : '') + (nv ? '<div class="b1"><small>' + esc(t.now) + '</small>' + esc(nv) + '</div>' : '') + '</div>' : '') +
            (c.type === 'correction' && corr ? '<div class="cn"><b>' + esc(t.corr) + ':</b> ' + esc(corr) + '</div>' : '') +
            '<div class="sr">' + esc(t.src) + ': ' + c.src.map(function (u) { return '<a href="' + esc(u) + '" target="_blank" rel="noopener nofollow">' + esc(host(u)) + ' ↗</a>'; }).join('') + '</div></div>';
        }).join('') +
        '<button type="button" class="bt hb">' + esc(t.hist) + '</button><div class="hw"></div>' +
        '<button type="button" class="bt fl' + (on ? ' on' : '') + '" aria-pressed="' + on + '">' + esc(on ? t.following : t.follow) + '</button><div class="fn">' + esc(t.fnote) + '</div></div>';
      document.body.appendChild(o);
      var prevFocus = document.activeElement, x = o.querySelector('.x');
      function close() { o.remove(); document.removeEventListener('keydown', kd); try { prevFocus && prevFocus.focus && prevFocus.focus(); } catch (e) {} decorate(); }
      function kd(e) { if (e.key === 'Escape') close(); }
      document.addEventListener('keydown', kd); x.onclick = close; o.addEventListener('click', function (e) { if (e.target === o) close(); }); x.focus();
      var fb = o.querySelector('.fl');
      fb.onclick = function () { var f = follows(); if (f[k]) delete f[k]; else { f[k] = { v: s.v || ch.length + 1, t: Date.now() }; var ks = Object.keys(f); if (ks.length > 30) delete f[ks.sort(function (a, b) { return f[a].t - f[b].t; })[0]]; }
        setFollows(f); var now = !!f[k]; fb.classList.toggle('on', now); fb.setAttribute('aria-pressed', String(now)); fb.textContent = now ? t.following : t.follow; ga('delta_follow', { edition: P, on: now ? 1 : 0 }); };
      var hb = o.querySelector('.hb'), hw = o.querySelector('.hw');
      hb.onclick = function () {
        hb.disabled = true;
        fetch('/delta/' + P + '/' + encodeURIComponent(k.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 80)) + '.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); }).then(function (H) {
          var vs = (H.versions || []).slice().reverse();
          hw.innerHTML = '<div class="tm" style="margin-top:12px;font-weight:800">' + esc(t.histT) + '</div>' + vs.map(function (v) {
            var vv = lang() === 'en' && v.en ? v.en : lang() === 'hi' && v.hi ? v.hi : v;
            return '<div class="hv"><span class="tm">' + esc(t.v) + ' ' + esc(v.v) + ' · ' + esc(when(v.at)) + '</span><b>' + esc(vv.h || v.h) + '</b><p>' + esc(vv.p || v.p) + '</p></div>'; }).join('') +
            (H.before_missing ? '<div class="ms">' + esc(t.miss) + '</div>' : '');
          hb.remove();
        }).catch(function (st) { hw.innerHTML = '<div class="ms">' + esc(st === 404 ? t.miss : t.off) + '</div>'; hb.remove(); });
      };
    }

    /* ---- followed stories with new information: one quiet note when the app opens (no notification) ---- */
    var noted = false;
    function checkFollows() {
      if (noted || !ON || !FEEDD) return; var f = follows(), ks = Object.keys(f); if (!ks.length) return;
      var hit = (FEEDD.stories || []).filter(function (s) { var e = f[key(s)]; return e && valid(s).length && (s.v || 0) > (e.v || 0); })[0];
      if (!hit) return; noted = true;
      setTimeout(function () {
        if (document.getElementById('s2nTour') || document.getElementById('s2nDT')) return;
        var t = T(), d = document.createElement('div'); d.id = 's2nDT'; d.setAttribute('role', 'status');
        d.innerHTML = '<span style="flex:1">🔔 ' + esc(t.newInfo) + '</span><button type="button" class="go">' + esc(t.see) + '</button><button type="button" class="tx" aria-label="' + esc(t.close) + '">×</button>';
        document.body.appendChild(d);
        d.querySelector('.tx').onclick = function () { d.remove(); };
        d.querySelector('.go').onclick = function () { location.href = (P === 'ng' ? '/ng/' : '/') + '?s=' + encodeURIComponent(appSid(hit)) + '&delta=open'; };
        setTimeout(function () { if (d.parentNode) d.remove(); }, 12000);
      }, 4000);
    }
    window.s2nDelta = { open: function () { var c = cardEl(), s = c && storyOf(c); if (s && valid(s).length) openSheet(s); }, valid: valid, key: key };

    load(true);
    setInterval(decorate, 500);
    if (q.get('delta') === 'open') { var tries = 0, iv = setInterval(function () { tries++; var c = cardEl(), s = c && storyOf(c); if (s && valid(s).length) { clearInterval(iv); openSheet(s); } else if (tries > 40) clearInterval(iv); }, 300); }
  } catch (e) {}
})();
