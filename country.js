/* Swipe2News™ – choose your country once (owner 17 Dec 2026: "like this and go live immediately").
   Shown once on the app pages (/ and /ng/) to every reader who has not chosen yet, new installs and existing ones.
   Saves localStorage s2n.ed ('in' | 'ng') + s2n.country (ISO code). After that the edition guard follows this choice
   and never switches by location. Change any time from ☰ menu → 🌍 Country. More country editions will come one by one;
   s2n.country is kept for them. */
(function () {
  try {
    var P = (location.pathname.indexOf('/ng/') === 0) ? 'ng' : 'in';
    var q = new URLSearchParams(location.search), ls = localStorage;
    if (/bot|crawl|spider|slurp|facebookexternalhit|WhatsApp|Twitterbot|TelegramBot|Lighthouse|Google-InspectionTool/i.test(navigator.userAgent)) return;
    if (q.has('build') || q.has('sharecard')) return;
    var EN = (P === 'ng');                      // Nigeria app: English only; India app: Telugu + English
    var C = [
      { c: 'IN', f: '🇮🇳', n: 'భారత్ · India', ne: 'India', ed: 'in', top: 1 },
      { c: 'NG', f: '🇳🇬', n: 'Nigeria', ed: 'ng', top: 1 },
      { c: 'GH', f: '🇬🇭', n: 'Ghana', ed: 'ng', top: 1 },
      { c: 'AE', f: '🇦🇪', n: 'UAE (దుబాయ్)', ne: 'UAE (Dubai)', k: 'dubai abu dhabi emirates sharjah', ed: 'in', ask: 1 },
      { c: 'SA', f: '🇸🇦', n: 'Saudi Arabia (సౌదీ)', ne: 'Saudi Arabia', k: 'riyadh jeddah ksa', ed: 'in', ask: 1 },
      { c: 'QA', f: '🇶🇦', n: 'Qatar (ఖతార్)', ne: 'Qatar', k: 'doha', ed: 'in', ask: 1 },
      { c: 'KW', f: '🇰🇼', n: 'Kuwait (కువైట్)', ne: 'Kuwait', ed: 'in', ask: 1 },
      { c: 'OM', f: '🇴🇲', n: 'Oman (ఒమన్)', ne: 'Oman', k: 'muscat', ed: 'in', ask: 1 },
      { c: 'BH', f: '🇧🇭', n: 'Bahrain', ed: 'in', ask: 1 },
      { c: 'US', f: '🇺🇸', n: 'USA (అమెరికా)', ne: 'USA', k: 'america united states', ed: 'in', ask: 1 },
      { c: 'GB', f: '🇬🇧', n: 'United Kingdom', k: 'uk london england', ed: 'in', ask: 1 },
      { c: 'CA', f: '🇨🇦', n: 'Canada', ed: 'in', ask: 1 },
      { c: 'AU', f: '🇦🇺', n: 'Australia', ed: 'in', ask: 1 },
      { c: 'SG', f: '🇸🇬', n: 'Singapore', ed: 'in', ask: 1 },
      { c: 'MY', f: '🇲🇾', n: 'Malaysia', ed: 'in', ask: 1 },
      { c: 'KE', f: '🇰🇪', n: 'Kenya', ed: 'ng', ask: 1 },
      { c: 'ZA', f: '🇿🇦', n: 'South Africa', ed: 'ng', ask: 1 },
      { c: 'XX', f: '🌍', n: 'వేరే దేశం · Other country', ne: 'Other country', ed: 'in', ask: 1 }
    ];
    var T = EN ? {
      h: 'Which country are you in?', h2: '', why: 'Pick your country and language. Asked only once.',
      lbl: 'Country', srch: 'Search country', g1: 'Our editions', g2: 'Other countries', pick: 'Pick your news below',
      which: 'Which news do you want?', abroad: 'Telugu people abroad can choose India news.', inN: '🇮🇳 India news', inS: 'Telugu · English · Hindi',
      ngN: '🇳🇬 Nigeria news', ngS: 'English', note: 'You can change this any time in ☰ Menu → Country. We never switch it by your location.',
      go: 'Start reading →', edIn: 'India edition', wel: 'Welcome to Swipe2News', lang: 'Language', soon: 'More languages coming soon', edNg: 'Nigeria edition', gh: 'Nigeria edition (English) · closest to you', menu: '🌍 Country', skip: 'Skip'
    } : {
      h: 'మీరు ఏ దేశంలో ఉన్నారు?', h2: 'Which country are you in?',
      why: 'మీ దేశం, భాష ఎంచుకోండి. ఒక్కసారే అడుగుతాం.<br>Pick your country and language. Asked only once.',
      lbl: 'దేశం · Country', srch: 'దేశం వెతకండి · Search country', g1: 'ఎడిషన్లు ఉన్న దేశాలు · Our editions', g2: 'ఇతర దేశాలు · Other countries',
      pick: 'మీకు ఏ వార్తలు కావాలో కింద ఎంచుకోండి · Pick your news below', which: 'ఏ వార్తలు కావాలి? · Which news do you want?',
      abroad: 'విదేశాల్లో ఉన్న తెలుగు వారు భారత్ వార్తలు ఎంచుకోవచ్చు. · Telugu people abroad can choose India news.',
      inN: '🇮🇳 భారత్ వార్తలు', inS: 'తెలుగు · English · हिन्दी', ngN: '🇳🇬 Nigeria news', ngS: 'English',
      note: 'తర్వాత ☰ మెనూ → ‘దేశం / Country’ లో ఎప్పుడైనా మార్చుకోవచ్చు. మీ లొకేషన్ చూసి మేం మార్చం.<br>You can change this any time in ☰ Menu → Country. We never switch it by your location.',
      go: 'మొదలుపెట్టండి · Start →', wel: 'స్వాగతం! · Welcome', lang: 'భాష · Language', soon: 'More languages coming soon', edIn: '🇮🇳 భారత్ ఎడిషన్ · India edition', edNg: '🇳🇬 Nigeria edition',
      gh: 'Nigeria edition (English) · closest to you', menu: '🌍 దేశం · Country', skip: 'దాటవేయి · Skip'
    };
    var nm = function (x) { return EN ? (x.ne || x.n) : x.n; };
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); };
    function guess() {
      var g = window.__s2nGuess || (ls.getItem('s2n.geo') || '').split('|')[0], tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
      if (!g) { if (tz === 'Africa/Lagos') g = 'NG'; else if (tz === 'Africa/Accra') g = 'GH'; else if (/^Asia\/(Kolkata|Calcutta)$/.test(tz)) g = 'IN';
        else if (tz === 'Asia/Dubai') g = 'AE'; else if (tz === 'Asia/Riyadh') g = 'SA'; else if (tz === 'Asia/Qatar') g = 'QA'; else if (/^America\//.test(tz)) g = 'US'; else if (tz === 'Europe/London') g = 'GB'; }
      return C.find(function (x) { return x.c === g; }) || (g ? C[C.length - 1] : C.find(function (x) { return x.ed === P; }));
    }
    var css = '#ctyPick{position:fixed;inset:0;z-index:9500;font-family:Outfit,"Noto Sans Telugu","Noto Sans Devanagari",system-ui,sans-serif;color:#fff;' +
      'background:radial-gradient(120% 70% at 85% 0%,rgba(245,162,58,.28),transparent 60%),linear-gradient(170deg,#4A0E3F,#2A0A24);overflow-y:auto}' +
      '#ctyPick[hidden]{display:none}#ctyPick *{box-sizing:border-box}#ctyPick button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}' +
      '#ctyPick .cw{max-width:480px;margin:0 auto;min-height:100%;display:flex;flex-direction:column;padding:22px 20px calc(22px + env(safe-area-inset-bottom))}' +
      '#ctyPick .ct{display:flex;align-items:center;gap:10px}#ctyPick .ct img.ic{width:44px;height:44px;border-radius:12px}#ctyPick .ct img.wm{height:26px}' +
      '#ctyPick .cskip{margin-left:auto;font-size:14px;opacity:.75}' +
      '#ctyPick h1{font-size:25px;line-height:1.35;font-weight:800;margin:22px 0 0}#ctyPick h1 small{display:block;font-size:16px;font-weight:600;opacity:.8;margin-top:4px}' +
      '#ctyPick .why{font-size:14.5px;line-height:1.6;opacity:.85;margin-top:10px}' +
      '#ctyPick .lbl{font-size:13px;font-weight:700;letter-spacing:.03em;opacity:.8;margin:18px 0 8px;text-transform:uppercase}' +
      '#ctyPick .dd{position:relative}#ctyPick .ddb{width:100%;text-align:left;display:flex;align-items:center;gap:12px;background:#FFFDF5;color:#2A0A24;border-radius:16px;padding:14px 16px;font-size:18px;font-weight:700;min-height:60px;border:2px solid transparent}' +
      '#ctyPick .dd.open .ddb{border-color:#F5A23A;border-radius:16px 16px 0 0}#ctyPick .ddb .f{font-size:26px}#ctyPick .ddb small{display:block;font-size:12.5px;font-weight:500;color:#6B5A66}' +
      '#ctyPick .car{margin-left:auto;font-size:18px;color:#4A0E3F}#ctyPick .dd.open .car{transform:rotate(180deg)}' +
      '#ctyPick .lst{position:absolute;left:0;right:0;top:100%;z-index:5;background:#FFFDF5;color:#2A0A24;border-radius:0 0 16px 16px;border:2px solid #F5A23A;border-top:1px solid #E7DCCB;max-height:330px;overflow-y:auto;display:none;box-shadow:0 12px 30px rgba(0,0,0,.35)}' +
      '#ctyPick .dd.open .lst{display:block}#ctyPick .srch{position:sticky;top:0;background:#FFFDF5;padding:10px 12px;border-bottom:1px solid #E7DCCB}' +
      '#ctyPick .srch input{width:100%;border:1.5px solid #E7DCCB;border-radius:10px;padding:10px 12px;font:500 15px Outfit,"Noto Sans Telugu",sans-serif;color:#2A0A24;background:#fff}' +
      '#ctyPick .grp{font-size:11.5px;font-weight:800;color:#8A7A85;letter-spacing:.05em;text-transform:uppercase;padding:10px 16px 4px}' +
      '#ctyPick .opt{width:100%;display:flex;align-items:center;gap:12px;padding:11px 16px;font-size:16px;font-weight:600;text-align:left;min-height:48px;color:#2A0A24}' +
      '#ctyPick .opt .f{font-size:22px}#ctyPick .opt small{margin-left:auto;font-size:12px;font-weight:600;color:#8A7A85}#ctyPick .opt[aria-selected=true]{background:#FDEBD2}' +
      '#ctyPick .ed{margin-top:16px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);border-radius:16px;padding:14px}#ctyPick .ed[hidden]{display:none}' +
      '#ctyPick .ed b{font-size:15px}#ctyPick .ed p{font-size:13.5px;opacity:.85;margin:4px 0 10px;line-height:1.5}' +
      '#ctyPick .seg{display:flex;gap:8px}#ctyPick .seg button{flex:1;border:2px solid rgba(255,255,255,.35);border-radius:14px;padding:12px 8px;font-weight:700;font-size:15px;line-height:1.3}' +
      '#ctyPick .seg button small{display:block;font-weight:500;font-size:12px;opacity:.8}#ctyPick .seg button[aria-pressed=true]{background:#FFFDF5;color:#2A0A24;border-color:#F5A23A}' +
      '#ctyPick .note{font-size:12.5px;opacity:.7;margin:12px 0 14px;line-height:1.5}' +
      '#ctyPick .cgo{margin-top:auto;position:sticky;bottom:0;width:100%;min-height:56px;border-radius:999px;background:#F5A23A!important;color:#2A0A24!important;font-weight:800!important;font-size:18px;box-shadow:0 8px 22px rgba(245,162,58,.35)}' +
      '#ctyPick .wel{font-size:15px;font-weight:700;color:#F5A23A;margin:20px 0 -14px}#ctyPick .lng{display:flex;gap:8px;flex-wrap:wrap}' +
      '#ctyPick .lng button{flex:1 1 30%;min-height:54px;border:2px solid rgba(255,255,255,.35);border-radius:14px;padding:10px 8px;font-weight:800;font-size:17px}' +
      '#ctyPick .lng button[aria-pressed=true]{background:#FFFDF5;color:#2A0A24;border-color:#F5A23A}#ctyPick .lsoon{font-size:12.5px;opacity:.7;margin-top:8px}' +
      '#s2nTour{position:fixed;inset:0;z-index:9400;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;color:#fff;font-family:Outfit,"Noto Sans Telugu","Noto Sans Devanagari",system-ui,sans-serif;background:rgba(26,6,22,.96);backdrop-filter:blur(4px)}' +
      '#s2nTour .tph{position:relative;width:170px;height:230px;margin-bottom:26px}#s2nTour .tcd{position:absolute;inset:0;border-radius:18px;background:#fff;box-shadow:0 14px 34px rgba(0,0,0,.45);overflow:hidden}' +
      '#s2nTour .tcd i{display:block;height:46%;background:linear-gradient(135deg,#4A0E3F,#F5A23A)}#s2nTour .tcd b{display:block;height:12px;margin:14px 14px 0;border-radius:6px;background:#E9DDE4}#s2nTour .tcd b+b{width:60%}' +
      '#s2nTour .tcd.a{animation:s2nSw 2.4s ease-in-out infinite}#s2nTour .tcd.b{transform:scale(.92);opacity:.55}' +
      '#s2nTour .thd{position:absolute;right:-6px;bottom:40px;font-size:46px;animation:s2nHd 2.4s ease-in-out infinite;filter:drop-shadow(0 4px 8px rgba(0,0,0,.5))}' +
      '@keyframes s2nSw{0%,25%{transform:translateX(0) rotate(0)}60%,100%{transform:translateX(-150%) rotate(-12deg);opacity:0}}' +
      '@keyframes s2nHd{0%,20%{transform:translateX(0)}60%{transform:translateX(-120px)}61%,100%{transform:translateX(0);opacity:1}}' +
      '@media (prefers-reduced-motion:reduce){#s2nTour .tcd.a,#s2nTour .thd{animation:none}}' +
      '#s2nTour h2{font-size:24px;font-weight:800;margin:0 0 6px}#s2nTour p{font-size:15px;opacity:.85;margin:0 0 18px}' +
      '#s2nTour ul{list-style:none;padding:0;margin:0 0 24px;text-align:left;display:grid;gap:10px;font-size:15.5px;font-weight:600}#s2nTour li span{display:inline-block;width:34px;text-align:center}' +
      '#s2nTour button{min-width:240px;min-height:54px;border:0;border-radius:999px;background:#F5A23A;color:#2A0A24;font:800 17px Outfit,"Noto Sans Telugu","Noto Sans Devanagari",sans-serif;cursor:pointer;box-shadow:0 8px 22px rgba(245,162,58,.35)}' +
      '.ctyRow{display:flex;align-items:center;gap:10px;width:calc(100% - 36px);margin:6px 18px 10px;padding:12px 14px;border-radius:14px;background:#FDEBD2;color:#2A0A24;font:700 15px Outfit,"Noto Sans Telugu",sans-serif;border:0;text-align:left;cursor:pointer}' +
      '.ctyRow small{margin-left:auto;font-weight:600;color:#6B5A66}';
    var st = document.createElement('style'); st.id = 'cty-style'; st.textContent = css; document.head.appendChild(st);

    var sel, ed, touched = false, box = null, lang = '';
    var LANGS = { in: [['te', 'తెలుగు'], ['en', 'English'], ['hi', 'हिन्दी']], ng: [['en', 'English']] };
    function curLang() { try { var p = JSON.parse(ls.getItem('w2s.prefs') || 'null'); if (p && p.lang) return p.lang; } catch (e) {} return P === 'ng' ? 'en' : 'te'; }
    function opt(x) { return '<button type="button" class="opt" role="option" data-c="' + x.c + '" aria-selected="' + (x.c === sel.c) + '"><span class="f">' + x.f + '</span>' + esc(nm(x)) +
      '<small>' + (x.ask ? '' : (x.ed === 'in' ? 'India edition' : 'Nigeria edition')) + '</small></button>'; }
    function list(f) { f = (f || '').toLowerCase(); var m = C.filter(function (x) { return !f || (x.n + ' ' + (x.ne || '') + ' ' + (x.k || '')).toLowerCase().indexOf(f) >= 0 || x.c.toLowerCase() === f; });
      var t = m.filter(function (x) { return x.top; }), r = m.filter(function (x) { return !x.top; });
      box.querySelector('.opts').innerHTML = (t.length ? '<div class="grp">' + T.g1 + '</div>' + t.map(opt).join('') : '') + (r.length ? '<div class="grp">' + T.g2 + '</div>' + r.map(opt).join('') : ''); }
    function draw() {
      box.querySelector('.ddb .f').textContent = sel.f; box.querySelector('.ddb .nm').textContent = nm(sel);
      box.querySelector('.ddb small').textContent = sel.ask ? T.pick : (sel.c === 'GH' ? T.gh : (sel.ed === 'in' ? T.edIn : T.edNg));
      var e = box.querySelector('.ed'); e.hidden = !sel.ask;
      e.querySelector('b').textContent = sel.f + ' ' + nm(sel).split(' (')[0] + ' – ' + T.which;
      box.querySelectorAll('.seg button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-e') === ed); });
      list(box.querySelector('.srch input').value);
      var L = LANGS[ed] || LANGS.in; if (L.map(function (x) { return x[0]; }).indexOf(lang) < 0) lang = L[0][0];
      box.querySelector('.lng').innerHTML = L.map(function (x) { return '<button type="button" data-l="' + x[0] + '" aria-pressed="' + (x[0] === lang) + '">' + x[1] + '</button>'; }).join('');
      box.querySelector('.lsoon').hidden = L.length > 1;
    }
    function open(fromMenu) {
      if (!box) {
        box = document.createElement('section'); box.id = 'ctyPick'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Country');
        box.innerHTML = '<div class="cw"><div class="ct"><img class="ic" src="/brand/app-icon-glow-tm-192.png" alt=""><img class="wm" src="/brand/swipe2news-wordmark-light.svg" alt="swipe2news">' +
          '<button type="button" class="cskip">' + T.skip + '</button></div>' +
          (fromMenu ? '' : '<div class="wel">' + T.wel + '</div>') + '<h1>' + T.h + (T.h2 ? '<small>' + T.h2 + '</small>' : '') + '</h1><p class="why">' + T.why + '</p><div class="lbl">' + T.lbl + '</div>' +
          '<div class="dd"><button type="button" class="ddb" aria-haspopup="listbox" aria-expanded="false"><span class="f"></span><span><span class="nm"></span><small></small></span><span class="car">▾</span></button>' +
          '<div class="lst" role="listbox"><div class="srch"><input placeholder="' + T.srch + '" autocomplete="off"></div><div class="opts"></div></div></div>' +
          '<div class="ed" hidden><b></b><p>' + T.abroad + '</p><div class="seg"><button type="button" data-e="in">' + T.inN + '<small>' + T.inS + '</small></button>' +
          '<button type="button" data-e="ng">' + T.ngN + '<small>' + T.ngS + '</small></button></div></div>' +
          '<div class="lbl">' + T.lang + '</div><div class="lng"></div><div class="lsoon" hidden>' + T.soon + '</div>' +
          '<p class="note">' + T.note + '</p><button type="button" class="cgo">' + T.go + '</button></div>';
        document.body.appendChild(box);
        var dd = box.querySelector('.dd');
        box.querySelector('.ddb').onclick = function () { var o = dd.classList.toggle('open'); this.setAttribute('aria-expanded', o); };
        box.querySelector('.srch input').oninput = function () { list(this.value); };
        box.querySelector('.opts').addEventListener('click', function (e) { var b = e.target.closest('.opt'); if (!b) return;
          touched = true; sel = C.find(function (x) { return x.c === b.getAttribute('data-c'); }); ed = sel.ed; dd.classList.remove('open'); box.querySelector('.srch input').value = ''; draw(); });
        box.querySelectorAll('.seg button').forEach(function (b) { b.onclick = function () { touched = true; ed = b.getAttribute('data-e'); draw(); }; });
        box.querySelector('.lng').addEventListener('click', function (e) { var b = e.target.closest('button[data-l]'); if (!b) return; lang = b.getAttribute('data-l'); draw(); });
        box.querySelector('.cgo').onclick = function () { save(sel.c, ed); };
        box.querySelector('.cskip').onclick = function () { save(sel.c, ed, true); };   // skip = keep our best guess
        window.addEventListener('s2nguess', function () { if (!touched && !fromMenu) { sel = guess(); ed = sel.ed; draw(); } });
      }
      if (fromMenu) { var cur = ls.getItem('s2n.country'); sel = C.find(function (x) { return x.c === cur; }) || guess(); ed = ls.getItem('s2n.ed') || sel.ed; }
      else { sel = guess(); ed = sel.ed; }
      lang = curLang(); box._first = !fromMenu;
      if (!fromMenu) { /* one welcome only: the old India 5-step welcome and the Nigeria welcome picture are not shown */
        try { ['onbDone', 'tutDone', 'langPicked'].forEach(function (k) { ls.setItem('w2s.' + k, '1'); }); ls.setItem('s2n.ng.welcomed', '1'); ls.setItem('s2n.ng.welcomed.app', '1'); } catch (x) {}
        var hideOld = function () { ['onb', 'wel', 'tut'].forEach(function (id) { var o = document.getElementById(id); if (o) o.hidden = true; }); };
        hideOld(); setTimeout(hideOld, 900); setTimeout(hideOld, 2000); }
      draw(); box.hidden = false; document.documentElement.style.overflow = 'hidden';
      try { window.gtag && gtag('event', 'country_pick_show', { guess: sel.c, from: fromMenu ? 'menu' : 'first' }); } catch (e) {}
    }
    function save(c, e, skipped) {
      try { ls.setItem('s2n.country', c); ls.setItem('s2n.ed', e); } catch (x) {}
      try { window.gtag && gtag('event', 'country_pick', { country: c, edition: e, skipped: !!skipped }); } catch (x) {}
      try { window.OneSignalDeferred && OneSignalDeferred.push(function (OS) { try { OS.User.addTags({ edition: e, country: c }); } catch (x) {} }); } catch (x) {}
      var L = LANGS[e] || LANGS.in; if (L.map(function (x) { return x[0]; }).indexOf(lang) < 0) lang = L[0][0];
      var langChanged = false;
      try { var pf = JSON.parse(ls.getItem('w2s.prefs') || 'null') || {}; langChanged = (pf.lang || (P === 'ng' ? 'en' : 'te')) !== lang; pf.lang = lang; ls.setItem('w2s.prefs', JSON.stringify(pf)); } catch (x) {}
      try { window.OneSignalDeferred && OneSignalDeferred.push(function (OS) { try { OS.User.addTags({ lang: lang }); } catch (x) {} }); } catch (x) {}
      try { window.gtag && gtag('event', 'lang_pick', { lang: lang, edition: e }); } catch (x) {}
      if (box._first) try { ls.setItem('s2n.tourPending', '1'); } catch (x) {}
      if (e !== P) { var src = q.get('source'); location.replace((e === 'ng' ? '/ng/' : '/') + (src ? '?source=' + encodeURIComponent(src) : '')); return; }
      if (langChanged && P === 'in') { location.reload(); return; }
      box.hidden = true; document.documentElement.style.overflow = '';
      try { window.dispatchEvent(new Event('s2ncountry')); } catch (x) {}
      tour();
    }
    window.s2nCountry = function () { open(true); };

    /* how to swipe – once, right after the first welcome (all countries) */
    var TT = {
      te: ['ఇలా చదవండి', 'ఒక్కో వార్త 60 పదాల్లో', [['👈', 'ఎడమకు స్వైప్ – తర్వాతి వార్త'], ['👉', 'కుడికి స్వైప్ – మునుపటి వార్త'], ['▶', '‘వినండి’ – వార్త చదివి వినిపిస్తుంది'], ['💬', 'WhatsApp – మీ వాళ్లకు పంపండి']], 'చదవడం మొదలుపెట్టండి'],
      en: ['How to read', 'Every story in about 60 words', [['👈', 'Swipe left – next story'], ['👉', 'Swipe right – previous story'], ['▶', 'Listen – hear the story read aloud'], ['💬', 'WhatsApp – share with your people']], 'Start reading'],
      hi: ['ऐसे पढ़ें', 'हर ख़बर क़रीब 60 शब्दों में', [['👈', 'बाएँ स्वाइप – अगली ख़बर'], ['👉', 'दाएँ स्वाइप – पिछली ख़बर'], ['▶', 'सुनें – ख़बर पढ़कर सुनाई जाती है'], ['💬', 'WhatsApp – अपनों को भेजें']], 'पढ़ना शुरू करें']
    };
    function tour() {
      try { if (ls.getItem('s2n.tourPending') !== '1') return; ls.removeItem('s2n.tourPending'); } catch (x) { return; }
      var t = TT[curLang()] || TT.en, o = document.createElement('section'); o.id = 's2nTour'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', t[0]);
      o.innerHTML = '<div class="tph" aria-hidden="true"><div class="tcd b"><i></i><b></b><b></b></div><div class="tcd a"><i></i><b></b><b></b><b></b></div><div class="thd">👆</div></div>' +
        '<h2>' + esc(t[0]) + '</h2><p>' + esc(t[1]) + '</p><ul>' + t[2].map(function (r) { return '<li><span>' + r[0] + '</span>' + esc(r[1]) + '</li>'; }).join('') + '</ul><button type="button">' + esc(t[3]) + ' ›</button>';
      document.body.appendChild(o);
      var close = function () { o.remove(); try { window.gtag && gtag('event', 'tour_swipe_done', {}); } catch (x) {} try { window.dispatchEvent(new Event('s2ntourdone')); } catch (x) {} };
      o.querySelector('button').onclick = close;
      var x0 = null; o.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
      o.addEventListener('touchend', function (e) { if (x0 != null && Math.abs(e.changedTouches[0].clientX - x0) > 50) close(); x0 = null; }, { passive: true });
      try { window.gtag && gtag('event', 'tour_swipe_show', { lang: curLang() }); } catch (x) {}
    }

    /* ☰ menu: add "🌍 Country" (India: Explore sheet; Nigeria: menu panel) */
    function addRow() {
      var host = document.querySelector('#exSheet .exhead') || document.querySelector('#menu .hello');
      if (!host || host.parentNode.querySelector('.ctyRow')) return;
      var cur = C.find(function (x) { return x.c === ls.getItem('s2n.country'); });
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ctyRow';
      b.innerHTML = T.menu + '<small>' + (cur ? cur.f + ' ' + esc(nm(cur).split(' (')[0]) : '') + ' ›</small>';
      b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); open(true); };
      host.parentNode.insertBefore(b, host.nextSibling);
    }
    new MutationObserver(addRow).observe(document.body, { childList: true, subtree: true });

    var chosen = ls.getItem('s2n.ed');
    if (chosen === P && ls.getItem('s2n.tourPending') === '1' && q.get('country') !== 'pick') {
      var later = function () { setTimeout(tour, 600); };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', later); else later(); }
    if ((chosen !== 'in' && chosen !== 'ng') || q.get('country') === 'pick') {
      var show = function () { open(false); };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show); else show();
    }
  } catch (e) {}
})();
