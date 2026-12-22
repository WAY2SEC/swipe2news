/* Swipe2News™ – ONE global welcome for every country and language (owner 17 Dec 2026, design "Global Welcome & Onboarding").
   - Shown once on the app pages (/ and /ng/) to readers who have not chosen an edition yet (new installs).
   - Country = the news edition the reader wants, not where the phone is. No GPS. The reader always has the final choice.
   - Countries and languages come from CFG below: add a country or a language there when its news feed is live.
   - Saves: s2n.country (selectedCountry), s2n.ed (edition), w2s.prefs.lang (selectedLanguage),
     s2n.onb = '1' (onboardingCompleted), s2n.onbV (onboardingVersion).
   - After the welcome: a tour of every option, one step at a time, once (owner 21 Dec 2026). Readers who already had the app see new features once (NEW_STEPS).
   - Change any time from ☰ menu → 🌍 Country (same screen, with a close button). */
(function () {
  try {
    var P = (location.pathname.indexOf('/ng/') === 0) ? 'ng' : (location.pathname.indexOf('/rj/') === 0) ? 'rj' : 'in';
    var q = new URLSearchParams(location.search), ls = localStorage, ONBV = '2';
    if (/bot|crawl|spider|slurp|facebookexternalhit|WhatsApp|Twitterbot|TelegramBot|Lighthouse|Google-InspectionTool/i.test(navigator.userAgent)) return;
    if (q.has('build') || q.has('sharecard')) return;

    /* ---- CountryConfiguration: only editions whose news feeds are live (index.html = India, /ng/ = Nigeria) ---- */
    var CFG = {
      countries: [
        { code: 'IN', name: 'India', te: 'భారతదేశం', hi: 'भारत', flag: '🇮🇳', ed: 'in', enabled: true, languages: ['te', 'en', 'hi'], def: 'te',
          /* State dropdown after the country (owner 18 Dec 2026): add a state here when its news feed is live. place = the w2s.prefs district key for the whole state; page = its own edition page */
          states: [
            { code: 'TG', name: 'Telangana', te: 'తెలంగాణ', hi: 'तेलंगाना', page: '/', place: 'TS' },
            { code: 'AP', name: 'Andhra Pradesh', te: 'ఆంధ్రప్రదేశ్', hi: 'आंध्र प्रदेश', page: '/', place: 'AP' },
            { code: 'RJ', name: 'Rajasthan', te: 'రాజస్థాన్', hi: 'राजस्थान', page: '/rj/', languages: ['hi', 'en'], def: 'hi', hold: true }   /* owner 18 Dec 2026: Rajasthan on hold – not offered in the list (only on /rj/ itself, so its readers can switch). Remove hold to offer it again */
          ] },
        { code: 'NG', name: 'Nigeria', te: 'నైజీరియా', hi: 'नाइजीरिया', flag: '🇳🇬', ed: 'ng', enabled: true, languages: ['en'], def: 'en' }
        /* later, when their feeds are live: GH, KE, ZA, ET, GB, US, AE, MY, ID */
      ],
      languages: { te: { name: 'Telugu', native: 'తెలుగు' }, en: { name: 'English', native: 'English' }, hi: { name: 'Hindi', native: 'हिन्दी' } }
    };
    var COUNTRIES = CFG.countries.filter(function (c) { return c.enabled; });

    /* ---- LocalizationProvider ---- */
    var TX = {
      en: { wel: 'Welcome to Swipe2News™', h1: 'Get News from Your Country, ', h1b: 'In Your Language', sub: 'Local to Global · Trending · In Your Language',
        cty: 'Select Country', sta: 'Select State', lng: 'Select Language', go: 'Continue', note: 'You can change country, state and language any time in the ☰ menu.',
        f: ['All News in One Place', 'Breaking Updates', 'Quick Reads', 'Save & Read Later'], close: 'Close' },
      te: { wel: 'స్వైప్ టూ న్యూస్‌కు స్వాగతం!', h1: 'మీ దేశం వార్తలు, ', h1b: 'మీ భాషలో', sub: 'ఊరి నుంచి ప్రపంచం దాకా · తాజా వార్తలు · మీ భాషలో',
        cty: 'దేశాన్ని ఎంచుకోండి', sta: 'రాష్ట్రాన్ని ఎంచుకోండి', lng: 'భాషను ఎంచుకోండి', go: 'కొనసాగించండి', note: 'దేశం, రాష్ట్రం, భాషను ☰ మెనూలో ఎప్పుడైనా మార్చుకోవచ్చు.',
        f: ['అన్ని వార్తలు ఒకేచోట', 'తాజా వార్తలు', 'క్లుప్తంగా వార్తలు', 'తర్వాత చదవడానికి సేవ్ చేయండి'], close: 'మూసివేయండి' },
      hi: { wel: 'Swipe2News™ में आपका स्वागत है', h1: 'अपने देश की ख़बरें, ', h1b: 'अपनी भाषा में', sub: 'गाँव से दुनिया तक · ताज़ा · आपकी भाषा में',
        cty: 'देश चुनें', sta: 'राज्य चुनें', lng: 'भाषा चुनें', go: 'आगे बढ़ें', note: 'देश, राज्य और भाषा ☰ मेनू में कभी भी बदल सकते हैं।',
        f: ['सारी ख़बरें एक जगह', 'ताज़ा अपडेट', 'छोटी ख़बरें', 'सेव करें, बाद में पढ़ें'], close: 'बंद करें' }
    };
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); };
    var byCode = function (c) { return COUNTRIES.filter(function (x) { return x.code === c; })[0]; };
    var byEd = function (e) { return COUNTRIES.filter(function (x) { return x.ed === e; })[0]; };

    /* ---- UserPreferences ---- */
    function prefLang() { if (P === 'rj') { try { return JSON.parse(ls.getItem('s2n.rj.lang') || '"hi"'); } catch (e) { return 'hi'; } } try { var p = JSON.parse(ls.getItem('w2s.prefs') || 'null'); if (p && p.lang) return p.lang === 'tl' ? 'te' : p.lang; } catch (e) {} return ''; }
    function deviceLang(c) {
      var L = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || '']).map(function (x) { return String(x).toLowerCase(); });
      if (c.languages.indexOf('te') >= 0 && L.some(function (x) { return x.indexOf('te') === 0; })) return 'te';
      if (c.languages.indexOf('hi') >= 0 && (L[0] || '').indexOf('hi') === 0) return 'hi';
      return c.def;
    }
    /* the reader's state: the one chosen here, else the state of the saved district */
    function stList(c) { return (c.states || []).filter(function (s) { return !s.hold || P === 'rj'; }); }
    function stBy(c, k) { return stList(c).filter(function (s) { return s.code === k; })[0]; }
    function placeSt() { try { var k = (JSON.parse(ls.getItem('w2s.prefs') || 'null') || {}).place || ''; return k === 'AP' || k.indexOf('ap-') === 0 ? 'AP' : k === 'st-RJ' ? 'RJ' : 'TG'; } catch (e) { return 'TG'; } }
    function curSt(c) { return c.states ? stBy(c, P === 'rj' ? 'RJ' : placeSt()) || c.states[0] : null; }
    function LC() { return sst && sst.languages ? sst : sel; }   /* languages of the chosen state, else of the country */
    function guess() {   /* time zone only (no GPS); the edition guard may also pass a hint */
      var g = window.__s2nGuess || (ls.getItem('s2n.geo') || '').split('|')[0], tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
      if (!g) { if (tz === 'Africa/Lagos' || tz === 'Africa/Accra') g = 'NG'; else if (/^Asia\/(Kolkata|Calcutta)$/.test(tz)) g = 'IN'; }
      if (g === 'GH') g = 'NG';
      return byCode(g) || byEd(P) || COUNTRIES[0];
    }

    /* ---- styles ---- */
    var F = 'Outfit,"Noto Sans Telugu","Noto Sans Devanagari",system-ui,sans-serif';
    var css = '' +
      '#ctyPick{position:fixed;inset:0;z-index:9500;overflow-y:auto;overflow-x:hidden;color:#fff;font-family:' + F + ';-webkit-tap-highlight-color:transparent;' +
      'background:radial-gradient(80% 45% at 92% 0%,rgba(255,122,47,.45),transparent 62%),radial-gradient(120% 70% at 50% 0%,#6A1559,transparent 70%),linear-gradient(180deg,#4A0E3F 0%,#3A0A33 55%,#2A0A24 100%)}' +
      '#ctyPick[hidden]{display:none}#ctyPick *{box-sizing:border-box}#ctyPick button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
      '#ctyPick .cw{position:relative;max-width:480px;margin:0 auto;min-height:100%;display:flex;flex-direction:column;padding:calc(18px + env(safe-area-inset-top)) 0 env(safe-area-inset-bottom)}' +
      '#ctyPick .cx{position:absolute;top:calc(10px + env(safe-area-inset-top));right:12px;width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.14)!important;font-size:24px;line-height:1;z-index:2}' +
      '#ctyPick .bh{text-align:center;animation:wFade .6s ease both}#ctyPick .bh .ic{width:76px;height:76px;border-radius:20px;filter:drop-shadow(0 10px 24px rgba(255,140,60,.45))}' +
      '#ctyPick .bh .wm{display:inline-flex;align-items:flex-start;margin-top:4px}#ctyPick .bh .wm img{height:38px}#ctyPick .bh .wm sup{font:700 11px Outfit,sans-serif;margin:2px 0 0 1px}' +
      '#ctyPick .bh .tg{font:600 15px/1.2 Outfit,sans-serif;margin-top:2px;opacity:.95}#ctyPick .bh .sw{width:120px;height:10px;margin:6px auto 0;border-top:3px solid #F5A23A;border-radius:50%}' +
      '#ctyPick h1{color:#fff;margin:10px 18px 0;text-align:center;font-size:clamp(22px,6.6vw,28px);line-height:1.22;font-weight:800}#ctyPick h1 em{color:#F7B24A;font-style:italic}' +
      '#ctyPick .sb{text-align:center;font-size:13px;opacity:.88;margin:8px 16px 0;line-height:1.4}' +
      '#ctyPick .hero{position:relative;margin:4px -6% -30px;pointer-events:none;-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 22%,#000 72%,transparent 100%);mask-image:linear-gradient(180deg,transparent 0,#000 22%,#000 72%,transparent 100%)}' +
      '#ctyPick .hero img{display:block;width:100%;height:auto;animation:wGlow 4s ease-in-out infinite alternate}' +
      '#ctyPick .fm{position:relative;margin:0 14px;padding:12px;border-radius:24px;background:rgba(255,248,240,.97);box-shadow:0 18px 40px rgba(0,0,0,.35);color:#222}' +
      '#ctyPick .rw{display:flex;align-items:center;flex-wrap:wrap;gap:8px 10px;padding:10px;border-radius:18px;background:#fff;box-shadow:0 2px 8px rgba(74,14,63,.08)}#ctyPick .rw+.rw{margin-top:10px}' +
      '#ctyPick .rw .ri{flex:none;width:42px;height:42px;border-radius:50%;background:#4A0E3F;color:#fff;display:grid;place-items:center;font:800 14px Outfit,"Noto Sans Telugu",sans-serif}' +
      '#ctyPick .rw .rl{flex:1 1 110px;min-width:0}#ctyPick .rw .rl b{display:block;font-size:15.5px;line-height:1.25;color:#4A0E3F;font-weight:800}#ctyPick .rw .rl small{display:block;font-size:12.5px;line-height:1.35;color:#5B4A55;font-weight:600}' +
      '#ctyPick .sel{flex:1 1 150px;min-height:52px;display:flex;align-items:center;gap:10px;padding:8px 12px 8px 14px;border-radius:999px;border:1.5px solid #EADBE3!important;background:#FFFDF9!important;color:#222!important;text-align:left;font-size:16.5px;font-weight:800}' +
      '#ctyPick .sel .fl{font-size:24px;line-height:1}#ctyPick .sel .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#ctyPick .sel .cv{flex:none;width:18px;height:18px;color:#4A0E3F}' +
      '#ctyPick .sel:focus-visible,#ctyPick .go:focus-visible{outline:3px solid #F5A23A;outline-offset:2px}' +
      '#ctyPick .go{display:block;width:100%;min-height:60px;margin-top:14px;border-radius:999px;background:linear-gradient(180deg,#FFC061 0%,#F5A23A 55%,#EE8A1E 100%)!important;color:#3A0A31!important;font-weight:800;font-size:21px;line-height:1.1;padding:8px 16px;box-shadow:0 10px 24px rgba(245,162,58,.45),inset 0 1px 0 rgba(255,255,255,.5);transition:transform .12s}' +
      '#ctyPick .go small{display:block;font-size:14px;font-weight:700;margin-top:2px}#ctyPick .go:active{transform:scale(.97)}#ctyPick .go[disabled]{opacity:.6}' +
      '#ctyPick .nt{text-align:center;font-size:12px;color:#6B5A66;margin:10px 4px 2px;line-height:1.4}' +
      '#ctyPick .ft{margin-top:auto;padding:22px 8px calc(14px + env(safe-area-inset-bottom));display:flex;background:radial-gradient(130% 60% at 50% 0%,rgba(245,162,58,.18),transparent 70%)}' +
      '#ctyPick .ft div{flex:1;text-align:center;font-size:11.5px;line-height:1.3;font-weight:600;padding:0 4px;opacity:.92}#ctyPick .ft div+div{border-left:1px solid rgba(255,255,255,.22)}#ctyPick .ft svg{display:block;width:26px;height:26px;margin:0 auto 6px}' +
      '@media (max-height:690px){#ctyPick .hero{display:none}#ctyPick .fm{margin-top:16px}#ctyPick .bh .ic{width:58px;height:58px}#ctyPick .ft{display:none}}' +
      /* bottom sheet */
      '#ctySheet{position:fixed;inset:0;z-index:9600;background:rgba(20,4,17,.55);display:flex;align-items:flex-end;justify-content:center;font-family:' + F + ';animation:wFade .2s ease both}#ctySheet[hidden]{display:none}' +
      '#ctySheet .sh{width:100%;max-width:480px;max-height:80vh;overflow-y:auto;background:#fff;color:#222;border-radius:24px 24px 0 0;padding:8px 14px calc(18px + env(safe-area-inset-bottom));animation:wUp .25s ease both}' +
      '#ctySheet .gr{width:44px;height:5px;border-radius:3px;background:#E2D6DC;margin:6px auto 10px}#ctySheet h2{margin:0 6px 10px;font-size:19px;color:#4A0E3F}#ctySheet h2 small{display:block;font-size:14px;font-weight:600;color:#6B5A66;margin-top:2px}' +
      '#ctySheet .op{width:100%;display:flex;align-items:center;gap:14px;min-height:60px;padding:10px 12px;border-radius:16px;border:0;background:none;text-align:left;font:inherit;color:#222;cursor:pointer}' +
      '#ctySheet .op+.op{margin-top:4px}#ctySheet .op[aria-checked=true]{background:#FDF1E2}#ctySheet .op .fl{font-size:28px;line-height:1}#ctySheet .op:focus-visible{outline:3px solid #F5A23A}' +
      '#ctySheet .op b{display:block;font-size:17px}#ctySheet .op small{display:block;font-size:13px;color:#6B5A66}' +
      '#ctySheet .op .ck{margin-left:auto;flex:none;width:28px;height:28px;border-radius:50%;border:2px solid #E2D6DC;display:grid;place-items:center;color:#fff;font-size:15px;font-weight:800}' +
      '#ctySheet .op[aria-checked=true] .ck{background:#F5A23A;border-color:#F5A23A;animation:wPop .25s ease}' +
      '@keyframes wFade{from{opacity:0}to{opacity:1}}@keyframes wUp{from{transform:translateY(40px);opacity:.4}to{transform:none;opacity:1}}@keyframes wPop{0%{transform:scale(.6)}70%{transform:scale(1.15)}100%{transform:none}}' +
      '@keyframes wGlow{from{filter:brightness(.95)}to{filter:brightness(1.08)}}' +
      '@media (prefers-reduced-motion:reduce){#ctyPick *,#ctySheet *,#s2nTour *{animation:none!important;transition:none!important}}' +
      /* menu row */
      '.ctyRow{display:flex;align-items:center;gap:10px;width:calc(100% - 36px);margin:6px 18px 10px;padding:12px 14px;border-radius:14px;background:#FDEBD2;color:#2A0A24;font:700 15px Outfit,"Noto Sans Telugu",sans-serif;border:0;text-align:left;cursor:pointer}' +
      '.ctyRow span i{display:block;font-style:normal;font-weight:600;font-size:12.5px;color:#6B5A66;margin-top:2px}' +
      '.ctyRow small{margin-left:auto;font-weight:600;color:#6B5A66}' +
      /* in-app tour (spotlight on real cards) */
      '#s2nTour{position:fixed;inset:0;z-index:9400;pointer-events:none;font-family:' + F + '}' +
      '#s2nTour.k0{background:linear-gradient(180deg,transparent 0,transparent 45%,rgba(20,4,17,.55) 100%)}' +
      '#s2nTour .th{position:fixed;border-radius:16px;box-shadow:0 0 0 9999px rgba(20,4,17,.72),0 0 0 3px #F5A23A,0 0 26px 6px rgba(245,162,58,.6);transition:all .3s ease}' +
      '#s2nTour .tw{position:fixed;font-size:44px;line-height:1;filter:drop-shadow(0 4px 8px rgba(0,0,0,.5));transform:translate(-50%,0)}' +
      '#s2nTour.k0.kv .tw{animation:tHv 2.2s ease-in-out infinite}@keyframes tHv{0%,15%{transform:translate(-50%,0);opacity:1}65%{transform:translate(-50%,-170px);opacity:1}66%,100%{transform:translate(-50%,0);opacity:0}}' +
      '#s2nTour.k0 .tw{animation:tHd 2.2s ease-in-out infinite}#s2nTour.k1 .tw,#s2nTour.k2 .tw{animation:tTap 1.3s ease-in-out infinite}' +
      '@keyframes tHd{0%,15%{transform:translate(-50%,0);opacity:1}65%{transform:translate(-190px,0);opacity:1}66%,100%{transform:translate(-50%,0);opacity:0}}' +
      '@keyframes tTap{0%,100%{transform:translate(-50%,0)}50%{transform:translate(-50%,-10px)}}' +
      '#s2nTour .tb{position:fixed;left:14px;right:14px;max-width:420px;margin:0 auto;pointer-events:auto;background:#4A0E3F;color:#FFFDF5;border:1px solid rgba(245,162,58,.5);border-radius:20px;padding:14px 16px 14px;box-shadow:0 16px 40px rgba(0,0,0,.5);transition:top .3s ease}' +
      '#s2nTour .tt{display:flex;align-items:center;justify-content:space-between;font:800 12px/1 Outfit,"Noto Sans Telugu",sans-serif;letter-spacing:.08em;color:#F5A23A}' +
      '#s2nTour .tsk{min-height:40px;padding:0 4px 0 14px;border:0;background:none;color:#fff;opacity:.75;font:600 14px ' + F + ';cursor:pointer}' +
      '#s2nTour .tb b{display:block;font-size:20px;margin:2px 0 4px}#s2nTour .tb b.ok{font-size:22px;text-align:center;margin:10px 0}' +
      '#s2nTour .tb p{margin:0;font-size:15px;line-height:1.55;opacity:.95}' +
      '#s2nTour .tf{display:flex;align-items:center;justify-content:space-between;margin-top:12px;min-height:8px}' +
      '#s2nTour .dts{display:flex;gap:6px}#s2nTour .dts i{width:8px;height:8px;border-radius:4px;background:rgba(255,255,255,.3)}#s2nTour .dts i.on{width:20px;background:#F5A23A}' +
      '#s2nTour .nx{min-height:46px;padding:0 20px;border:0;border-radius:999px;background:linear-gradient(180deg,#FFC061,#F5A23A);color:#2A0A24;font:800 16px ' + F + ';cursor:pointer}';
    var st = document.createElement('style'); st.id = 'cty-style'; st.textContent = css; document.head.appendChild(st);

    var ICON = {
      map: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4L3 6.5v13L9 17l6 3 6-2.5v-13L15 7z"/><path d="M9 4v13M15 7v13"/></svg>',
      pin: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.6" fill="#fff"/></svg>',
      cv: '<svg class="cv" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
      f: ['<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="15" height="14" rx="2"/><path d="M18 8h3v9a2 2 0 0 1-2 2M6 9h9M6 13h4M12 13h3M6 16h9"/></svg>',
        '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>',
        '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l6-3.5z"/></svg>',
        '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg>']
    };

    var box = null, sheet = null, sel = null, sst = null, lang = '', ui = '', fromMenu = false, busy = false;
    /* UI language: bilingual (English + Telugu) until the reader picks a language; the Nigeria page starts in English */
    /* owner 18 Dec 2026: country, state and language words are ALWAYS in English plus the local language, so nobody is stuck in a script they can't read */
    function T() { return TX.en; }
    function LO() { return lang !== 'en' ? lang : !sst ? '' : sst.code === 'RJ' ? 'hi' : 'te'; }   /* the second (local) language; none for Nigeria */
    function native(c) { var l = c.code === 'RJ' ? 'hi' : c.code === 'TG' || c.code === 'AP' ? 'te' : LO(); return l ? c[l] : ''; }   /* a state's own language */
    function cName(c) { var n = native(c); return c.name + (n ? ' (' + n + ')' : ''); }
    function lName(k) { var L = CFG.languages[k]; return k === 'en' ? 'English' : L.name + ' (' + L.native + ')'; }

    function render() {
      var t = T(), bi = !!LO(), te = TX[LO()] || {};
      var two = function (a, b) { return '<b>' + esc(a) + '</b>' + (b ? '<small>' + esc(b) + '</small>' : ''); };
      box.setAttribute('aria-label', t.wel); document.documentElement.lang = 'en';
      box.innerHTML = '<div class="cw">' + (fromMenu ? '<button type="button" class="cx" aria-label="' + esc(t.close) + '">×</button>' : '') +
        '<div class="bh"><img class="ic" src="/brand/app-icon-glow-192.png" alt="" width="76" height="76"><div><span class="wm"><img src="/brand/swipe2news-wordmark-light.svg" alt="swipe2news"><sup>™</sup></span></div>' +
        '<div class="tg">Know More. Scroll Less.</div><div class="sw" aria-hidden="true"></div></div>' +
        '<h1>' + esc(t.h1) + '<em>' + esc(t.h1b) + '</em></h1><div class="sb">' + esc(bi ? te.h1 + te.h1b : t.sub) + '</div>' +
        '<div class="hero" aria-hidden="true"><picture><source srcset="/art/welcome/hero.webp" type="image/webp"><img src="/art/welcome/hero.jpg" alt="" width="1086" height="210"></picture></div>' +
        '<div class="fm">' +
        '<div class="rw"><span class="ri">' + ICON.pin + '</span><span class="rl">' + two(t.cty, bi ? te.cty : '') + '</span>' +
        '<button type="button" class="sel" data-k="c" aria-haspopup="dialog" aria-label="' + esc(t.cty + ': ' + cName(sel)) + '"><span class="fl">' + sel.flag + '</span><span class="nm">' + esc(cName(sel)) + '</span>' + ICON.cv + '</button></div>' +
        (sst ? '<div class="rw"><span class="ri">' + ICON.map + '</span><span class="rl">' + two(t.sta, bi ? te.sta : '') + '</span>' +
        '<button type="button" class="sel" data-k="s" aria-haspopup="dialog" aria-label="' + esc(t.sta + ': ' + cName(sst)) + '"><span class="nm">' + esc(cName(sst)) + '</span>' + ICON.cv + '</button></div>' : '') +
        '<div class="rw"><span class="ri">Aఅ</span><span class="rl">' + two(t.lng, bi ? te.lng : '') + '</span>' +
        '<button type="button" class="sel" data-k="l" aria-haspopup="dialog" aria-label="' + esc(t.lng + ': ' + lName(lang)) + '"><span class="nm">' + esc(lName(lang)) + '</span>' + ICON.cv + '</button></div>' +
        '<button type="button" class="go">' + esc(t.go) + ' →' + (bi ? '<small>' + esc(te.go) + '</small>' : '') + '</button>' +
        '<p class="nt">' + esc(t.note) + (bi ? '<br>' + esc(te.note) : '') + '</p></div>' +
        '<div class="ft">' + t.f.map(function (x, i) { return '<div>' + ICON.f[i] + esc(x) + '</div>'; }).join('') + '</div></div>';
      box.querySelectorAll('.sel').forEach(function (b) { b.onclick = function () { openSheet(b.getAttribute('data-k')); }; });
      box.querySelector('.go').onclick = go;
      var cx = box.querySelector('.cx'); if (cx) cx.onclick = closeBox;
    }

    function openSheet(k) {
      if (!sheet) { sheet = document.createElement('div'); sheet.id = 'ctySheet'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); document.body.appendChild(sheet);
        sheet.addEventListener('click', function (e) { if (e.target === sheet) sheet.hidden = true; }); }
      var t = T(), sub = native, lo = TX[LO()] || {};
      var items = k === 'c'
        ? COUNTRIES.map(function (c) { var s = sub(c); return { v: c.code, on: c.code === sel.code, h: '<span class="fl">' + c.flag + '</span><span><b>' + esc(c.name) + '</b>' + (s ? '<small>' + esc(s) + '</small>' : '') + '</span>' }; })
        : k === 's'
        ? stList(sel).map(function (c) { var s = native(c); return { v: c.code, on: c.code === sst.code, h: '<span><b>' + esc(c.name) + '</b><small>' + esc(s) + '</small></span>' }; })
        : LC().languages.map(function (l) { var L = CFG.languages[l]; return { v: l, on: l === lang, h: '<span><b>' + esc(L.name) + '</b>' + (l !== 'en' ? '<small>' + esc(L.native) + '</small>' : '') + '</span>' }; });
      var ttl = k === 'c' ? t.cty : k === 's' ? t.sta : t.lng; sheet.setAttribute('aria-label', ttl);
      sheet.innerHTML = '<div class="sh"><div class="gr" aria-hidden="true"></div><h2>' + esc(ttl) + (lo.cty ? '<small>' + esc(k === 'c' ? lo.cty : k === 's' ? lo.sta : lo.lng) + '</small>' : '') + '</h2><div role="radiogroup">' +
        items.map(function (x) { return '<button type="button" class="op" role="radio" aria-checked="' + x.on + '" data-v="' + x.v + '">' + x.h + '<span class="ck" aria-hidden="true">' + (x.on ? '✓' : '') + '</span></button>'; }).join('') + '</div></div>';
      sheet.querySelectorAll('.op').forEach(function (b) { b.onclick = function () {
        var v = b.getAttribute('data-v');
        if (k === 'c' || k === 's') {
          if (k === 'c') { sel = byCode(v); sst = curSt(sel); } else { var was = LC(); sst = stBy(sel, v); if (LC() !== was) { lang = deviceLang(LC()); if (ui !== 'bi') ui = lang; } }
          if (LC().languages.indexOf(lang) < 0) lang = deviceLang(LC()); if (ui !== 'bi' && LC().languages.indexOf(ui) < 0) ui = lang; }
        else { lang = v; ui = v; }   /* the screen switches to the chosen language at once */
        try { navigator.vibrate && navigator.vibrate(8); } catch (e) {}
        sheet.querySelectorAll('.op').forEach(function (o) { var on = o === b; o.setAttribute('aria-checked', on); o.querySelector('.ck').textContent = on ? '✓' : ''; });
        setTimeout(function () { sheet.hidden = true; render(); var f = box.querySelector('.sel[data-k="' + k + '"]'); if (f) f.focus(); }, 180);
      }; });
      sheet.hidden = false; var f = sheet.querySelector('.op[aria-checked=true]') || sheet.querySelector('.op'); if (f) f.focus();
    }

    function open(menu) {
      fromMenu = !!menu; busy = false;
      if (!box) { box = document.createElement('section'); box.id = 'ctyPick'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); document.body.appendChild(box); }
      if (fromMenu) { sel = P === 'rj' ? byCode('IN') : byCode(ls.getItem('s2n.country')) || byEd(ls.getItem('s2n.ed')) || guess(); }
      else {
        sel = guess();
        /* one welcome only: the old India 5-step welcome and the Nigeria welcome picture are not shown */
        try { ['onbDone', 'tutDone', 'langPicked'].forEach(function (k) { ls.setItem('w2s.' + k, '1'); }); ls.setItem('s2n.ng.welcomed', '1'); ls.setItem('s2n.ng.welcomed.app', '1'); } catch (x) {}
        var hideOld = function () { ['onb', 'wel', 'tut'].forEach(function (id) { var o = document.getElementById(id); if (o) o.hidden = true; }); };
        hideOld(); setTimeout(hideOld, 900); setTimeout(hideOld, 2000);
      }
      sst = curSt(sel);
      var pl = prefLang(); lang = LC().languages.indexOf(pl) >= 0 ? pl : deviceLang(LC());
      ui = fromMenu ? lang : (P === 'ng' ? 'en' : 'bi');
      render(); box.hidden = false; box.scrollTop = 0; document.documentElement.style.overflow = 'hidden';
      try { window.gtag && gtag('event', 'country_pick_show', { guess: sel.code, from: fromMenu ? 'menu' : 'first' }); } catch (e) {}
    }
    function closeBox() { box.hidden = true; if (sheet) sheet.hidden = true; document.documentElement.style.overflow = ''; document.documentElement.lang = prefLang() || (P === 'ng' ? 'en' : 'te'); }

    /* NewsEditionResolver: country + language → the live edition page. India: / (te/en/hi), Nigeria: /ng/ (en) */
    function go() {
      if (busy) return; busy = true; var b = box.querySelector('.go'); if (b) b.disabled = true;
      var c = sel, e = c.ed, s = c.states ? sst : null, LL = LC(), L = LL.languages.indexOf(lang) >= 0 ? lang : LL.def, first = !fromMenu, langChanged = false, stChanged = false;
      var rj = !!(s && s.code === 'RJ'), to = rj ? 'rj' : e, keep = s && !rj && P === 'in' && placeSt() === s.code;
      try { ls.setItem('s2n.country', c.code); ls.setItem('s2n.ed', e); ls.setItem('s2n.onb', '1'); ls.setItem('s2n.onbV', ONBV);
        if (s) { ls.setItem('s2n.state', s.code); ls.setItem('s2n.region', s.code); ls.setItem('s2n.regionAt', String(Date.now())); } else ls.removeItem('s2n.state'); } catch (x) {}
      if (rj) { try { ls.setItem('s2n.rj.lang', JSON.stringify(L)); } catch (x) {} }   /* the Telugu app's own language stays as it was */
      else
      try { var pf = JSON.parse(ls.getItem('w2s.prefs') || 'null') || {}; langChanged = (pf.lang || (P === 'ng' ? 'en' : 'te')) !== L; pf.lang = L;
        if (s && !keep && placeSt() !== s.code) { pf.place = s.place; pf.st = s.code; stChanged = true; }   /* same state: the saved district stays */
        ls.setItem('w2s.prefs', JSON.stringify(pf)); } catch (x) {}
      try { window.gtag && gtag('event', 'country_pick', { country: c.code, state: s ? s.code : '', edition: to, lang: L, from: first ? 'first' : 'menu' }); } catch (x) {}
      if (!rj) try { window.OneSignalDeferred && OneSignalDeferred.push(function (OS) { try { OS.User.addTags({ edition: e, country: c.code, lang: L }); } catch (x) {} }); } catch (x) {}
      if (first && !rj) try { ls.setItem('s2n.tourPending', '1'); } catch (x) {}
      if (to !== P) { var src = q.get('source'); location.replace((to === 'ng' ? '/ng/' : to === 'rj' ? '/rj/' : '/') + (src ? '?source=' + encodeURIComponent(src) : '')); return; }
      if (P === 'rj') { closeBox(); try { window.rjSetLang && window.rjSetLang(L); } catch (x) {} return; }
      if ((langChanged || stChanged) && P === 'in') { location.replace(q.has('cards') ? '/?cards=1' : '/'); return; }   /* fresh feed in the new language – no mixed-language cards */
      closeBox();
      try { window.dispatchEvent(new Event('s2ncountry')); } catch (x) {}
      tour();
    }
    window.s2nCountry = function () { open(true); };

    /* ---- in-app tour on the real cards, ONE step per option (owner 21 Dec 2026: "whenever anyone newly installs the app they see all
       options' tours one by one"). Every step has an id. New installs see every step of their edition, in order. Readers who already had
       the app see, once, only the steps in NEW_STEPS they have not seen yet (s2n.tourSeen). RULE for every new feature: add its step here
       and put its id in NEW_STEPS – see CLAUDE.md "Tours". ?tour=all shows the full tour again, ?tour=<id> one step (for checking). ---- */
    var NEW_STEPS = ['save', 'delta', 'vswipe'];   /* vswipe: owner 22 Dec 2026 – swipe up = next, down = previous */          /* newest features for readers who already had the app (save: 18 Dec, delta: 21 Dec 2026) */
    var TTX = {   /* tour texts – NOT "TX" (that name is the welcome texts above; reusing it emptied the welcome screen, 21–22 Dec 2026) */
      swipe: { te: ['స్వైప్ చేసి చూడండి', 'ఈ వార్తను ఎడమకు స్వైప్ చేయండి – తర్వాతి వార్త వస్తుంది. కుడికి స్వైప్ చేస్తే మునుపటి వార్త.'],
        en: ['Try a swipe', 'Swipe this story to the left – the next story comes. Swipe right to go back.'],
        hi: ['स्वाइप करके देखें', 'इस ख़बर को बाएँ स्वाइप करें – अगली ख़बर आएगी। दाएँ स्वाइप करें – पिछली ख़बर।'] },
      vswipe: { te: ['పైకి స్వైప్ కూడా చేయొచ్చు', 'వార్తను కింది నుంచి పైకి స్వైప్ చేసినా తర్వాతి వార్త వస్తుంది. పై నుంచి కిందికి స్వైప్ చేస్తే మునుపటి వార్త.'],
        en: ['Swipe up too', 'You can also swipe a story up (bottom to top) for the next one, and down (top to bottom) to go back.'],
        hi: ['ऊपर भी स्वाइप करें', 'ख़बर को नीचे से ऊपर स्वाइप करें – अगली ख़बर आएगी। ऊपर से नीचे स्वाइप करें – पिछली ख़बर।'] },
      read: { te: ['చదవండి', 'ఒక్కో వార్త సుమారు 60 పదాల్లోనే. పూర్తి వివరాలు కావాలంటే ఈ ‘పూర్తి వార్త’ బటన్ నొక్కండి.'],
        en: ['Read', 'Every story in about 60 words. For all the details, tap this ‘' + (P === 'ng' ? 'Read original source' : 'Full story') + '’ button.'],
        hi: ['पढ़ें', 'हर ख़बर क़रीब 60 शब्दों में। पूरी जानकारी के लिए यह ‘पूरी ख़बर’ बटन दबाएँ।'] },
      listen: { te: ['వినండి', 'ఈ ‘▶ వినండి’ నొక్కి చూడండి – వార్తను చదివి వినిపిస్తాం. పనిలో ఉన్నా వార్తలు వినొచ్చు.'],
        en: ['Listen', 'Tap this ‘▶ Listen’ button – we read the story aloud, even when your hands are busy.'],
        hi: ['सुनें', 'यह ‘▶ सुनें’ बटन दबाकर देखें – हम ख़बर पढ़कर सुनाएँगे।'] },
      save: { te: ['సేవ్ చేయండి', 'నచ్చిన వార్తను ఈ 🔖 బటన్‌తో సేవ్ చేయండి. తర్వాత ☰ మెనూ → మీరు → ‘సేవ్ చేసినవి’లో మళ్లీ చదవొచ్చు.'],
        en: ['Save', 'Keep a story with this 🔖 button. Read it again later from ☰ menu → ' + (P === 'ng' ? 'Saved' : 'You → Saved') + '.'],
        hi: ['सेव करें', 'पसंद की ख़बर इस 🔖 बटन से सेव करें। बाद में ☰ मेनू → आप → ‘सेव की गई’ में फिर पढ़ें।'] },
      size: { te: ['అక్షరాల సైజు', 'ఈ aA బటన్‌తో వార్త అక్షరాలను చిన్నగా లేదా పెద్దగా చేసుకోండి.'],
        en: ['Text size', 'Make the story text smaller or bigger with this aA button.'],
        hi: ['अक्षरों का आकार', 'इस aA बटन से ख़बर के अक्षर छोटे या बड़े करें।'] },
      tabs: { en: ['Sections', 'For You, Election ’27, Business, Local news for your state and Jobs – tap a tab to switch.'] },
      wa: { te: ['WhatsAppలో పంపండి', 'ఈ ఆకుపచ్చ బటన్‌తో వార్తను నేరుగా WhatsAppలో మీ వాళ్లకు పంపండి.'],
        en: ['Share on WhatsApp', 'Send this story straight to family and friends on WhatsApp with this green button.'],
        hi: ['WhatsApp पर भेजें', 'इस हरे बटन से ख़बर सीधे WhatsApp पर अपनों को भेजें।'] },
      mys: { te: ['My Swipe', 'ఎన్ని వార్తలు చదివారో ఇక్కడ కనిపిస్తుంది. నొక్కితే మీరు ఆపిన చోటుకు లేదా చదవని తర్వాతి వార్తకు వెళ్లొచ్చు.'],
        en: ['My Swipe', 'Shows how far you have read. Tap it to go back to where you stopped or to your next unread story.'],
        hi: ['My Swipe', 'यहाँ दिखता है आपने कितनी ख़बरें पढ़ीं। दबाकर वहीं लौटें जहाँ रुके थे या अगली अनपढ़ी ख़बर पर जाएँ।'] },
      today: { te: ['ఈరోజు మీ కోసం', 'ఈరోజు ముఖ్యమైన వార్తలు ఒకేచోట – ఈ బటన్ నొక్కండి.'],
        en: ['Today for you', 'Today’s most important stories in one place – tap this button.'],
        hi: ['आज आपके लिए', 'आज की ज़रूरी ख़बरें एक जगह – यह बटन दबाएँ।'] },
      menu: { te: ['మెనూ', 'భాష, దేశం, సేవ్ చేసినవి ఇంకా మరిన్ని సేవలు – అన్నీ ఈ ☰ మెనూలో.'],
        en: ['Menu', 'Language, country, saved stories and more – all in this ☰ menu.'],
        hi: ['मेनू', 'भाषा, देश, सेव की गई ख़बरें और बहुत कुछ – सब इस ☰ मेनू में।'] },
      delta: { te: ['ఏం మారింది?', 'వార్తలో కొత్త సమాచారం వస్తే దాని ఫోటోపై ఈ గుర్తు కనిపిస్తుంది. నొక్కితే ముందు ఏం ఉంది, ఇప్పుడు ఏం మారింది, మూలం ఏది – అన్నీ చూపిస్తాం. ఆ వార్తను ఫాలో కూడా అవ్వొచ్చు.'],
        en: ['What changed?', 'When a story gets new verified information, this label appears on its picture. Tap it to see what it said before, what is new now and the source. You can follow the story too.'],
        hi: ['क्या बदला?', 'ख़बर में नई पुष्ट जानकारी आने पर उसकी तस्वीर पर यह निशान दिखेगा। दबाकर देखें पहले क्या था, अब क्या नया है और स्रोत क्या है। ख़बर को फ़ॉलो भी कर सकते हैं।'] }
    };
    var UI = { te: { st: 'దశ', sk: 'దాటవేయి', nx: 'తర్వాత ›', end: 'చదవడం మొదలుపెట్టండి ›', ok: 'బాగుంది! 👍', nw: 'కొత్తది ✨', ex: 'ఇలా కనిపిస్తుంది:', pill: 'ఏం మారింది?' },
      en: { st: 'STEP', sk: 'Skip', nx: 'Next ›', end: 'Start reading ›', ok: 'Great! 👍', nw: 'NEW ✨', ex: 'It looks like this:', pill: 'What changed?' },
      hi: { st: 'चरण', sk: 'छोड़ें', nx: 'आगे ›', end: 'पढ़ना शुरू करें ›', ok: 'बढ़िया! 👍', nw: 'नया ✨', ex: 'ऐसा दिखेगा:', pill: 'क्या बदला?' } };
    function vis(sels) { /* first matching element that is on screen */
      for (var i = 0; i < sels.length; i++) { var l = document.querySelectorAll(sels[i]);
        for (var j = 0; j < l.length; j++) { var r = l[j].getBoundingClientRect(); if (r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.left < innerWidth && r.right > 0) return l[j]; } }
      return null; }
    /* tap: the reader can press the real button and the tour moves on. centre: no real part on screen → the bubble shows an example instead. */
    var STEPS = P === 'ng'
      ? [{ id: 'swipe', sel: ['#card'] }, { id: 'vswipe', sel: ['#card'] }, { id: 'read', sel: ['#card a.orig', '#card .srcbar'] }, { id: 'listen', sel: ['#card #say', '#say'], tap: 1 },
         { id: 'save', sel: ['#card .meta .msv', '.meta .msv'], tap: 1 }, { id: 'size', sel: ['#card #aa', '#aa'] }, { id: 'tabs', sel: ['#tabs'] },
         { id: 'wa', sel: ['#dWa', '.dwa'] }, { id: 'mys', sel: ['#mysBtn'] }, { id: 'today', sel: ['#today'] }, { id: 'menu', sel: ['#menuBtn'] },
         { id: 'delta', sel: ['#card .s2nDP'], centre: 1 }]
      : [{ id: 'swipe', sel: ['.story.s2n:not([hidden])'] }, { id: 'vswipe', sel: ['.story.s2n:not([hidden])'] }, { id: 'read', sel: ['.story.s2n:not([hidden]) .srcfull a.fn', '.story.s2n:not([hidden]) .srow'] },
         { id: 'listen', sel: ['.story.s2n:not([hidden]) .lis', '#listenBtn'], tap: 1 }, { id: 'save', sel: ['.story.s2n:not([hidden]) .sline .slsave', '.story .slsave'], tap: 1 },
         { id: 'size', sel: ['.story.s2n:not([hidden]) .tsz'] }, { id: 'wa', sel: ['.story.s2n:not([hidden]) .ca.wa', '.ca.wa.dact'] },
         { id: 'mys', sel: ['.story.s2n:not([hidden]) .dcw', '.dcw'] }, { id: 'today', sel: ['#homeBtn'] }, { id: 'menu', sel: ['#menuBtn'] },
         { id: 'delta', sel: ['.story.s2n:not([hidden]) .s2nDP'], centre: 1 }];
    var TG = { card: STEPS[0].sel, save: STEPS.filter(function (x) { return x.id === 'save'; })[0].sel };
    function seenList() { try { var s = JSON.parse(ls.getItem('s2n.tourSeen') || '[]'); if (ls.getItem('s2n.tourSave') === '1' && s.indexOf('save') < 0) s.push('save'); return s; } catch (x) { return []; } }
    function markSeen(ids) { try { var s = seenList(); ids.forEach(function (i) { if (s.indexOf(i) < 0) s.push(i); }); ls.setItem('s2n.tourSeen', JSON.stringify(s)); if (ids.indexOf('save') >= 0) ls.setItem('s2n.tourSave', '1'); } catch (x) {} }
    function cardKey() { var c = vis(TG.card); if (!c) return ''; var h = c.querySelector('h1,h2'); return (h && h.textContent || '').slice(0, 60); }
    /* ids: the steps to show (default: every step, for a new install). fresh: the "NEW" badge instead of step numbers. */
    function tour(ids, fresh) {
      if (ids === undefined) { try { if (ls.getItem('s2n.tourPending') !== '1') return; } catch (x) { return; } }
      var L = prefLang() || (P === 'ng' ? 'en' : 'te'), u = UI[L] || UI.en;
      var list = STEPS.filter(function (s) { return (!ids || ids.indexOf(s.id) >= 0) && TTX[s.id] && (TTX[s.id][L] || TTX[s.id].en); });
      if (!list.length) return;
      var N = list.length, k = 0, tries = 0, key0 = '', o, hole, bub, hand, tick = null, missSince = 0, done = false;
      var wait = setInterval(function () {   /* wait until the first real card is on screen (and no other window covers it) */
        tries++; var cp = document.getElementById('ctyPick'), busy = (cp && !cp.hidden) || document.querySelector('.lgsv:not([hidden])') || document.getElementById('s2nDS');
        if (!busy && cardKey()) { clearInterval(wait); start(); } else if (tries > 60) clearInterval(wait);
      }, 250);
      function st() { return list[k]; }
      function start() {
        try { ls.removeItem('s2n.tourPending'); } catch (x) {}
        markSeen(list.map(function (s) { return s.id; }));   /* seen as soon as it shows, even if skipped */
        o = document.createElement('div'); o.id = 's2nTour'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-live', 'polite');
        o.innerHTML = '<div class="th"></div><div class="tw">👆</div><div class="tb"></div>'; document.body.appendChild(o);
        hole = o.querySelector('.th'); hand = o.querySelector('.tw'); bub = o.querySelector('.tb');
        key0 = cardKey(); draw(); tick = setInterval(update, 300);
        try { window.gtag && gtag('event', 'tour_show', { lang: L, steps: N, kind: fresh ? 'new_features' : 'full' }); } catch (x) {}
      }
      function close(how) { if (done) return; done = true; clearInterval(tick); if (o) o.remove();
        try { window.gtag && gtag('event', 'tour_end', { step: k + 1, of: N, id: st() ? st().id : '', how: how || 'done' }); } catch (x) {} try { window.dispatchEvent(new Event('s2ntourdone')); } catch (x) {} }
      function next() { if (k < N - 1) { k++; missSince = 0; draw(); } else close('done'); }
      function target() { return vis(st().sel); }
      function draw() {
        var s = st(), t = TTX[s.id][L] || TTX[s.id].en, last = k >= N - 1, swipe = (s.id === 'swipe' || s.id === 'vswipe') && !fresh;
        var ex = s.id === 'delta' && !target() ? '<div style="margin:10px 0 2px;font-size:13px;opacity:.85">' + esc(u.ex) + '</div><span style="display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:0 12px 0 10px;border-radius:999px;border:1.5px solid #F5A23A;background:#4A0E3F;color:#FFFDF5;font-weight:800;font-size:13px">🔄 ' + esc(u.pill) + ' <i style="font-style:normal;background:#F5A23A;color:#4A0E3F;border-radius:999px;padding:2px 7px;font-size:11.5px">1</i></span>' : '';
        bub.innerHTML = '<div class="tt"><span>' + (fresh ? esc(u.nw) + (N > 1 ? ' · ' + (k + 1) + ' / ' + N : '') : esc(u.st) + ' ' + (k + 1) + ' / ' + N) + '</span><button type="button" class="tsk">' + esc(u.sk) + '</button></div>' +
          '<b>' + esc(t[0]) + '</b><p>' + esc(t[1]) + '</p>' + ex + '<div class="tf"><span class="dts">' + (N > 1 ? list.map(function (_, i) { return '<i' + (i === k ? ' class="on"' : '') + '></i>'; }).join('') : '') + '</span>' +
          (swipe ? '' : '<button type="button" class="nx">' + esc(last ? (fresh ? u.ok : u.end) : u.nx) + '</button>') + '</div>';
        bub.querySelector('.tsk').onclick = function () { close('skip'); }; var n = bub.querySelector('.nx'); if (n) n.onclick = next;
        o.className = 'k' + (s.id === 'swipe' || s.id === 'vswipe' ? (s.id === 'vswipe' ? '0 kv' : 0) : s.tap ? 2 : 1);
        o.style.pointerEvents = s.id === 'swipe' || s.id === 'vswipe' || s.tap ? 'none' : 'auto';   /* other steps: the page waits, so a tap cannot open WhatsApp or a menu mid-tour */
        update();
      }
      function update() {
        if (!o || !o.parentNode) { clearInterval(tick); return; }
        var s = st();
        if ((s.id === 'swipe' || s.id === 'vswipe') && !fresh && key0 && cardKey() && cardKey() !== key0) {   /* the reader swiped a real card */
          bub.innerHTML = '<b class="ok">' + esc(u.ok) + '</b>'; key0 = ''; setTimeout(function () { next(); key0 = cardKey(); }, 900); return; }
        var el = target(), r = el ? el.getBoundingClientRect() : null;
        if (!r) {
          hole.style.display = 'none'; hand.style.display = 'none';
          if (s.centre) { var bh0 = bub.offsetHeight || 200; bub.style.top = Math.max(12, (innerHeight - bh0) / 2) + 'px'; o.style.background = 'rgba(20,4,17,.66)'; return; }
          if (!missSince) missSince = Date.now(); else if (Date.now() - missSince > 1500) next();   /* this part is not on screen: skip the step */
          return; }
        missSince = 0; o.style.background = '';
        var pad = s.id === 'swipe' || s.id === 'vswipe' ? 0 : 8;
        hole.style.display = s.id === 'swipe' || s.id === 'vswipe' ? 'none' : 'block';
        hole.style.left = (r.left - pad) + 'px'; hole.style.top = (r.top - pad) + 'px'; hole.style.width = (r.width + pad * 2) + 'px'; hole.style.height = (r.height + pad * 2) + 'px';
        hand.style.display = 'block';
        if (s.id === 'swipe') { hand.style.left = (r.left + r.width * .62) + 'px'; hand.style.top = (r.top + r.height * .45) + 'px'; }
        if (s.id === 'vswipe') { hand.style.left = (r.left + r.width * .5) + 'px'; hand.style.top = (r.top + r.height * .62) + 'px'; }
        else { hand.style.left = (r.left + Math.min(r.width * .5, 60)) + 'px'; hand.style.top = (r.bottom + 2) + 'px'; }
        var bh = bub.offsetHeight || 160, up = s.id === 'swipe' || s.id === 'vswipe' ? false : (r.top + r.height / 2 > innerHeight / 2);
        var top = s.id === 'swipe' ? innerHeight - bh - 110 : up ? Math.max(12, r.top - pad - bh - 16) : Math.min(innerHeight - bh - 12, r.bottom + pad + 54);
        bub.style.top = top + 'px';
      }
      /* tapping the real Listen / Save button moves on (Listen keeps playing) */
      document.addEventListener('click', function lc(e) { if (!o || !o.parentNode) { document.removeEventListener('click', lc, true); return; } if (!st().tap) return; var el = target();
        if (el && el.contains(e.target)) { var kk = k; setTimeout(function () { try { window.gtag && gtag('event', 'tour_try', { id: list[kk].id, lang: L }); } catch (x) {} if (k === kk) next(); }, 400); } }, true);
    }
    window.s2nTourShow = function (ids, fresh) { tour(ids || STEPS.map(function (s) { return s.id; }), !!fresh); };

    /* ☰ menu: "🌍 Country · Language" row (India: Explore sheet; Nigeria: menu panel) */
    function addRow() {
      var host = document.querySelector('#exSheet .exmorehd') || document.querySelector('#exSheet .exhead') || document.querySelector('#menu .hello');
      if (!host || host.parentNode.querySelector('.ctyRow')) return;
      var cur = P === 'rj' ? byCode('IN') : byCode(ls.getItem('s2n.country')) || byEd(ls.getItem('s2n.ed')), cs = cur ? curSt(cur) : null, L = prefLang() || (P === 'ng' ? 'en' : 'te');
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ctyRow';
      b.innerHTML = '<span>🌍 Country' + (cs ? ' · State' : '') + ' · Language' + (cs ? '<i>' + (cs.code === 'RJ' ? 'देश · राज्य · भाषा' : 'దేశం · రాష్ట్రం · భాష') + '</i>' : '') + '</span><small>' + (cur ? cur.flag + ' ' + esc(cs ? cs.name : cur.name) : '') + ' ›</small>';
      b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); open(true); };
      host.parentNode.insertBefore(b, host.nextSibling);
      /* reporter Google login + admin portal (owner 17 Dec 2026). GLOGIN goes true once the new newsroom script is deployed. */
      var GLOGIN = true; try { GLOGIN = GLOGIN || ls.getItem('s2n.glogin') === '1'; } catch (x) {}
      if (!GLOGIN || P !== 'in') return;
      var mk = function (href, ic, t, sub) { var a = document.createElement('a'); a.className = 'ctyRow'; a.href = href; a.style.textDecoration = 'none';
        a.innerHTML = ic + ' ' + t + '<small>' + sub + ' ›</small>'; return a; };
      var rep = mk('/reporter/login.html', '🎙️', L === 'en' ? 'Reporter login' : L === 'hi' ? 'रिपोर्टर लॉगिन' : 'రిపోర్టర్ లాగిన్', L === 'en' ? 'Send your village news' : L === 'hi' ? 'गाँव की ख़बर भेजें' : 'మీ ఊరి వార్త పంపండి');
      b.parentNode.insertBefore(rep, b.nextSibling);
      var isAdm = false; try { isAdm = ls.getItem('s2n.admin') === '1'; } catch (x) {}
      if (isAdm) rep.parentNode.insertBefore(mk('/admin/', '🛡️', L === 'en' ? 'Admin' : L === 'hi' ? 'एडमिन' : 'అడ్మిన్', L === 'en' ? 'Approve news' : L === 'hi' ? 'ख़बरें मंज़ूर करें' : 'వార్తలు ఆమోదించండి'), rep.nextSibling);
    }
    new MutationObserver(addRow).observe(document.body, { childList: true, subtree: true });

    if (P === 'rj') return;   /* Rajasthan page: only the chooser (header badge, ☰ menu); its own welcome asks for the district */
    var chosen = ls.getItem('s2n.ed');
    if (chosen === 'in' && P === 'in' && q.get('region') === 'ask') { var askS = function () { open(true); }; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', askS); else askS(); return; }
    if (chosen === P && ls.getItem('s2n.tourPending') === '1' && q.get('country') !== 'pick') {
      var later = function () { setTimeout(tour, 600); };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', later); else later();
    }
    else if (chosen === P && q.get('country') !== 'pick') {
      /* readers who already had the app: once, only the new features they have not seen (NEW_STEPS); ?tour=all / ?tour=<id> for checking */
      var tq = q.get('tour'), seen = seenList(), want = tq === 'all' ? STEPS.map(function (s) { return s.id; }) : tq && TTX[tq] ? [tq] : NEW_STEPS.filter(function (id) { return seen.indexOf(id) < 0; });
      if (want.length) {
        var later2 = function () { setTimeout(function () { var w = 0, iv = setInterval(function () { w++; var busy = vis(['.lgsv:not([hidden])', '#s2nTour', '.lgtour:not([hidden])', '#ctySheet:not([hidden])', '#s2nDS', '#mysTour']); if (!busy && cardKey()) { clearInterval(iv); tour(want, tq !== 'all'); } else if (w > 480) clearInterval(iv); }, 250); }, 2500); };
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', later2); else later2(); } }
    if ((chosen !== 'in' && chosen !== 'ng') || q.get('country') === 'pick') {
      var show = function () { open(false); };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show); else show();
    }
  } catch (e) {}
})();
