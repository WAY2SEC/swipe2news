/* Swipe2News™ – ONE global welcome for every country and language (owner 17 Dec 2026, design "Global Welcome & Onboarding").
   - Shown once on the app pages (/ and /ng/) to readers who have not chosen an edition yet (new installs).
   - Country = the news edition the reader wants, not where the phone is. No GPS. The reader always has the final choice.
   - Countries and languages come from CFG below: add a country or a language there when its news feed is live.
   - Saves: s2n.country (selectedCountry), s2n.ed (edition), w2s.prefs.lang (selectedLanguage),
     s2n.onb = '1' (onboardingCompleted), s2n.onbV (onboardingVersion).
   - After the welcome: a 3-step tour (swipe · read · listen), once.
   - Change any time from ☰ menu → 🌍 Country (same screen, with a close button). */
(function () {
  try {
    var P = (location.pathname.indexOf('/ng/') === 0) ? 'ng' : 'in';
    var q = new URLSearchParams(location.search), ls = localStorage, ONBV = '2';
    if (/bot|crawl|spider|slurp|facebookexternalhit|WhatsApp|Twitterbot|TelegramBot|Lighthouse|Google-InspectionTool/i.test(navigator.userAgent)) return;
    if (q.has('build') || q.has('sharecard')) return;

    /* ---- CountryConfiguration: only editions whose news feeds are live (index.html = India, /ng/ = Nigeria) ---- */
    var CFG = {
      countries: [
        { code: 'IN', name: 'India', te: 'భారతదేశం', hi: 'भारत', flag: '🇮🇳', ed: 'in', enabled: true, languages: ['te', 'en', 'hi'], def: 'te' },
        { code: 'NG', name: 'Nigeria', te: 'నైజీరియా', hi: 'नाइजीरिया', flag: '🇳🇬', ed: 'ng', enabled: true, languages: ['en'], def: 'en' }
        /* later, when their feeds are live: GH, KE, ZA, ET, GB, US, AE, MY, ID */
      ],
      languages: { te: { name: 'Telugu', native: 'తెలుగు' }, en: { name: 'English', native: 'English' }, hi: { name: 'Hindi', native: 'हिन्दी' } }
    };
    var COUNTRIES = CFG.countries.filter(function (c) { return c.enabled; });

    /* ---- LocalizationProvider ---- */
    var TX = {
      en: { wel: 'Welcome to Swipe2News™', h1: 'Get News from Your Country, ', h1b: 'In Your Language', sub: 'Local to Global · Trending · In Your Language',
        cty: 'Select Country', lng: 'Select Language', go: 'Continue', note: 'You can change this any time in ☰ Menu → Country.',
        f: ['All News in One Place', 'Breaking Updates', 'Quick Reads', 'Save & Read Later'], close: 'Close' },
      te: { wel: 'స్వైప్ టూ న్యూస్‌కు స్వాగతం!', h1: 'మీ దేశం వార్తలు, ', h1b: 'మీ భాషలో', sub: 'ఊరి నుంచి ప్రపంచం దాకా · తాజా వార్తలు · మీ భాషలో',
        cty: 'దేశాన్ని ఎంచుకోండి', lng: 'భాషను ఎంచుకోండి', go: 'కొనసాగించండి', note: '☰ మెనూ → దేశం లో ఎప్పుడైనా మార్చుకోవచ్చు.',
        f: ['అన్ని వార్తలు ఒకేచోట', 'తాజా వార్తలు', 'క్లుప్తంగా వార్తలు', 'తర్వాత చదవడానికి సేవ్ చేయండి'], close: 'మూసివేయండి' },
      hi: { wel: 'Swipe2News™ में आपका स्वागत है', h1: 'अपने देश की ख़बरें, ', h1b: 'अपनी भाषा में', sub: 'गाँव से दुनिया तक · ताज़ा · आपकी भाषा में',
        cty: 'देश चुनें', lng: 'भाषा चुनें', go: 'आगे बढ़ें', note: '☰ मेनू → देश में कभी भी बदल सकते हैं।',
        f: ['सारी ख़बरें एक जगह', 'ताज़ा अपडेट', 'छोटी ख़बरें', 'सेव करें, बाद में पढ़ें'], close: 'बंद करें' }
    };
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); };
    var byCode = function (c) { return COUNTRIES.filter(function (x) { return x.code === c; })[0]; };
    var byEd = function (e) { return COUNTRIES.filter(function (x) { return x.ed === e; })[0]; };

    /* ---- UserPreferences ---- */
    function prefLang() { try { var p = JSON.parse(ls.getItem('w2s.prefs') || 'null'); if (p && p.lang) return p.lang === 'tl' ? 'te' : p.lang; } catch (e) {} return ''; }
    function deviceLang(c) {
      var L = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || '']).map(function (x) { return String(x).toLowerCase(); });
      if (c.languages.indexOf('te') >= 0 && L.some(function (x) { return x.indexOf('te') === 0; })) return 'te';
      if (c.languages.indexOf('hi') >= 0 && (L[0] || '').indexOf('hi') === 0) return 'hi';
      return c.def;
    }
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
      '#ctyPick h1{margin:10px 18px 0;text-align:center;font-size:clamp(22px,6.6vw,28px);line-height:1.22;font-weight:800}#ctyPick h1 em{color:#F7B24A;font-style:italic}' +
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
      '#ctySheet .gr{width:44px;height:5px;border-radius:3px;background:#E2D6DC;margin:6px auto 10px}#ctySheet h2{margin:0 6px 10px;font-size:19px;color:#4A0E3F}' +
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
      '.ctyRow small{margin-left:auto;font-weight:600;color:#6B5A66}' +
      /* tour */
      '#s2nTour{position:fixed;inset:0;z-index:9400;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:calc(20px + env(safe-area-inset-top)) 22px calc(20px + env(safe-area-inset-bottom));text-align:center;color:#fff;font-family:' + F + ';' +
      'background:radial-gradient(80% 50% at 50% 0%,rgba(245,162,58,.22),transparent 65%),rgba(30,6,26,.97)}' +
      '#s2nTour .tsk{position:absolute;top:calc(12px + env(safe-area-inset-top));right:14px;min-height:44px;padding:0 14px;border:0;background:none;color:#fff;opacity:.75;font:600 15px ' + F + ';cursor:pointer}' +
      '#s2nTour .tst{font:800 12px/1 Outfit,"Noto Sans Telugu",sans-serif;letter-spacing:.12em;color:#F5A23A;margin-bottom:14px}' +
      '#s2nTour .tph{position:relative;width:190px;height:250px;margin:0 auto 24px}' +
      '#s2nTour .tcd{position:absolute;inset:0;border-radius:20px;background:#fff;box-shadow:0 16px 36px rgba(0,0,0,.45);overflow:hidden;text-align:left;color:#222}' +
      '#s2nTour .tcd .im{height:44%;background:linear-gradient(135deg,#4A0E3F,#B34A2E 70%,#F5A23A)}#s2nTour .tcd .ln{height:10px;margin:12px 14px 0;border-radius:5px;background:#E9DDE4}#s2nTour .tcd .ln.s{width:55%}#s2nTour .tcd .ln.h{height:13px;background:#4A0E3F;width:80%}' +
      '#s2nTour .tcd.b{transform:scale(.92) translateY(10px);opacity:.5}#s2nTour .st0 .tcd.a{animation:tSw 2.6s ease-in-out infinite}' +
      '#s2nTour .thd{position:absolute;right:-8px;bottom:44px;font-size:48px;filter:drop-shadow(0 4px 8px rgba(0,0,0,.5))}#s2nTour .st0 .thd{animation:tHd 2.6s ease-in-out infinite}' +
      '#s2nTour .fs{position:absolute;right:12px;bottom:14px;padding:6px 10px;border-radius:10px;border:1.5px solid #4A0E3F;color:#4A0E3F;font:800 11px ' + F + ';animation:tPu 1.4s ease-in-out infinite}' +
      '#s2nTour .st1 .ln:not(.h){background:#F3D9B8}' +
      '#s2nTour .ls{position:absolute;left:12px;right:12px;bottom:16px;display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:999px;border:1.5px solid #4A0E3F;color:#4A0E3F;font:800 12px ' + F + '}' +
      '#s2nTour .bars{display:flex;gap:3px;align-items:flex-end;height:16px;margin-left:auto}#s2nTour .bars i{width:4px;height:6px;background:#F5A23A;border-radius:2px;animation:tBar .9s ease-in-out infinite}' +
      '#s2nTour .bars i:nth-child(2){animation-delay:.15s}#s2nTour .bars i:nth-child(3){animation-delay:.3s}#s2nTour .bars i:nth-child(4){animation-delay:.45s}' +
      '@keyframes tSw{0%,25%{transform:none}60%,100%{transform:translateX(-150%) rotate(-12deg);opacity:0}}@keyframes tHd{0%,20%{transform:none}60%{transform:translateX(-130px)}61%,100%{transform:none}}' +
      '@keyframes tPu{0%,100%{box-shadow:0 0 0 0 rgba(245,162,58,.7)}50%{box-shadow:0 0 0 8px rgba(245,162,58,0)}}@keyframes tBar{0%,100%{height:4px}50%{height:16px}}' +
      '#s2nTour h2{font-size:25px;font-weight:800;margin:0 0 8px}#s2nTour p{font-size:15.5px;line-height:1.55;opacity:.9;margin:0 auto 16px;max-width:340px}' +
      '#s2nTour .try{min-height:46px;padding:0 18px;border-radius:999px;border:1.5px solid rgba(255,255,255,.5);background:none;color:#fff;font:700 15px ' + F + ';cursor:pointer;margin-bottom:14px}' +
      '#s2nTour .dts{display:flex;gap:7px;justify-content:center;margin:4px 0 18px}#s2nTour .dts i{width:8px;height:8px;border-radius:4px;background:rgba(255,255,255,.3);transition:width .2s}#s2nTour .dts i.on{width:22px;background:#F5A23A}' +
      '#s2nTour .nx{min-width:250px;min-height:56px;border:0;border-radius:999px;background:linear-gradient(180deg,#FFC061,#F5A23A);color:#2A0A24;font:800 18px ' + F + ';cursor:pointer;box-shadow:0 8px 22px rgba(245,162,58,.4)}';
    var st = document.createElement('style'); st.id = 'cty-style'; st.textContent = css; document.head.appendChild(st);

    var ICON = {
      pin: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.6" fill="#fff"/></svg>',
      cv: '<svg class="cv" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
      f: ['<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="15" height="14" rx="2"/><path d="M18 8h3v9a2 2 0 0 1-2 2M6 9h9M6 13h4M12 13h3M6 16h9"/></svg>',
        '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>',
        '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l6-3.5z"/></svg>',
        '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg>']
    };

    var box = null, sheet = null, sel = null, lang = '', ui = '', fromMenu = false, busy = false;
    /* UI language: bilingual (English + Telugu) until the reader picks a language; the Nigeria page starts in English */
    function T() { return TX[ui === 'bi' ? 'en' : ui] || TX.en; }
    function cName(c) { var l = ui === 'bi' ? 'en' : ui; return l === 'te' ? c.te : l === 'hi' ? c.hi : c.name; }
    function lName(k) { var L = CFG.languages[k]; return k === 'en' ? 'English' : (ui === 'bi' || ui === 'en') ? L.name + ' (' + L.native + ')' : L.native; }

    function render() {
      var t = T(), bi = ui === 'bi', te = TX.te;
      var two = function (a, b) { return '<b>' + esc(a) + '</b>' + (b ? '<small>' + esc(b) + '</small>' : ''); };
      box.setAttribute('aria-label', t.wel); document.documentElement.lang = bi ? 'en' : ui;
      box.innerHTML = '<div class="cw">' + (fromMenu ? '<button type="button" class="cx" aria-label="' + esc(t.close) + '">×</button>' : '') +
        '<div class="bh"><img class="ic" src="/brand/app-icon-glow-192.png" alt="" width="76" height="76"><div><span class="wm"><img src="/brand/swipe2news-wordmark-light.svg" alt="swipe2news"><sup>™</sup></span></div>' +
        '<div class="tg">Know More. Scroll Less.</div><div class="sw" aria-hidden="true"></div></div>' +
        '<h1>' + esc(t.h1) + '<em>' + esc(t.h1b) + '</em></h1><div class="sb">' + esc(t.sub) + '</div>' +
        '<div class="hero" aria-hidden="true"><picture><source srcset="/art/welcome/hero.webp" type="image/webp"><img src="/art/welcome/hero.jpg" alt="" width="1086" height="210"></picture></div>' +
        '<div class="fm">' +
        '<div class="rw"><span class="ri">' + ICON.pin + '</span><span class="rl">' + two(t.cty, bi ? te.cty : '') + '</span>' +
        '<button type="button" class="sel" data-k="c" aria-haspopup="dialog" aria-label="' + esc(t.cty + ': ' + cName(sel)) + '"><span class="fl">' + sel.flag + '</span><span class="nm">' + esc(cName(sel)) + '</span>' + ICON.cv + '</button></div>' +
        '<div class="rw"><span class="ri">Aఅ</span><span class="rl">' + two(t.lng, bi ? te.lng : '') + '</span>' +
        '<button type="button" class="sel" data-k="l" aria-haspopup="dialog" aria-label="' + esc(t.lng + ': ' + lName(lang)) + '"><span class="nm">' + esc(lName(lang)) + '</span>' + ICON.cv + '</button></div>' +
        '<button type="button" class="go">' + esc(t.go) + ' →' + (bi ? '<small>' + esc(te.go) + '</small>' : '') + '</button>' +
        '<p class="nt">' + esc(t.note) + '</p></div>' +
        '<div class="ft">' + t.f.map(function (x, i) { return '<div>' + ICON.f[i] + esc(x) + '</div>'; }).join('') + '</div></div>';
      box.querySelectorAll('.sel').forEach(function (b) { b.onclick = function () { openSheet(b.getAttribute('data-k')); }; });
      box.querySelector('.go').onclick = go;
      var cx = box.querySelector('.cx'); if (cx) cx.onclick = closeBox;
    }

    function openSheet(k) {
      if (!sheet) { sheet = document.createElement('div'); sheet.id = 'ctySheet'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); document.body.appendChild(sheet);
        sheet.addEventListener('click', function (e) { if (e.target === sheet) sheet.hidden = true; }); }
      var t = T(), sub = function (c) { return ui === 'hi' ? c.hi : ui === 'en' ? '' : c.te; };
      var items = k === 'c'
        ? COUNTRIES.map(function (c) { var s = sub(c); return { v: c.code, on: c.code === sel.code, h: '<span class="fl">' + c.flag + '</span><span><b>' + esc(c.name) + '</b>' + (s ? '<small>' + esc(s) + '</small>' : '') + '</span>' }; })
        : sel.languages.map(function (l) { var L = CFG.languages[l]; return { v: l, on: l === lang, h: '<span><b>' + esc(L.native) + '</b>' + (l !== 'en' ? '<small>' + esc(L.name) + '</small>' : '') + '</span>' }; });
      sheet.setAttribute('aria-label', k === 'c' ? t.cty : t.lng);
      sheet.innerHTML = '<div class="sh"><div class="gr" aria-hidden="true"></div><h2>' + esc(k === 'c' ? t.cty : t.lng) + '</h2><div role="radiogroup">' +
        items.map(function (x) { return '<button type="button" class="op" role="radio" aria-checked="' + x.on + '" data-v="' + x.v + '">' + x.h + '<span class="ck" aria-hidden="true">' + (x.on ? '✓' : '') + '</span></button>'; }).join('') + '</div></div>';
      sheet.querySelectorAll('.op').forEach(function (b) { b.onclick = function () {
        var v = b.getAttribute('data-v');
        if (k === 'c') { sel = byCode(v); if (sel.languages.indexOf(lang) < 0) lang = deviceLang(sel); if (ui !== 'bi' && sel.languages.indexOf(ui) < 0) ui = lang; }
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
      if (fromMenu) { sel = byCode(ls.getItem('s2n.country')) || byEd(ls.getItem('s2n.ed')) || guess(); }
      else {
        sel = guess();
        /* one welcome only: the old India 5-step welcome and the Nigeria welcome picture are not shown */
        try { ['onbDone', 'tutDone', 'langPicked'].forEach(function (k) { ls.setItem('w2s.' + k, '1'); }); ls.setItem('s2n.ng.welcomed', '1'); ls.setItem('s2n.ng.welcomed.app', '1'); } catch (x) {}
        var hideOld = function () { ['onb', 'wel', 'tut'].forEach(function (id) { var o = document.getElementById(id); if (o) o.hidden = true; }); };
        hideOld(); setTimeout(hideOld, 900); setTimeout(hideOld, 2000);
      }
      var pl = prefLang(); lang = sel.languages.indexOf(pl) >= 0 ? pl : deviceLang(sel);
      ui = fromMenu ? lang : (P === 'ng' ? 'en' : 'bi');
      render(); box.hidden = false; box.scrollTop = 0; document.documentElement.style.overflow = 'hidden';
      try { window.gtag && gtag('event', 'country_pick_show', { guess: sel.code, from: fromMenu ? 'menu' : 'first' }); } catch (e) {}
    }
    function closeBox() { box.hidden = true; if (sheet) sheet.hidden = true; document.documentElement.style.overflow = ''; document.documentElement.lang = prefLang() || (P === 'ng' ? 'en' : 'te'); }

    /* NewsEditionResolver: country + language → the live edition page. India: / (te/en/hi), Nigeria: /ng/ (en) */
    function go() {
      if (busy) return; busy = true; var b = box.querySelector('.go'); if (b) b.disabled = true;
      var c = sel, e = c.ed, L = c.languages.indexOf(lang) >= 0 ? lang : c.def, first = !fromMenu, langChanged = false;
      try { ls.setItem('s2n.country', c.code); ls.setItem('s2n.ed', e); ls.setItem('s2n.onb', '1'); ls.setItem('s2n.onbV', ONBV); } catch (x) {}
      try { var pf = JSON.parse(ls.getItem('w2s.prefs') || 'null') || {}; langChanged = (pf.lang || (P === 'ng' ? 'en' : 'te')) !== L; pf.lang = L; ls.setItem('w2s.prefs', JSON.stringify(pf)); } catch (x) {}
      try { window.gtag && gtag('event', 'country_pick', { country: c.code, edition: e, lang: L, from: first ? 'first' : 'menu' }); } catch (x) {}
      try { window.OneSignalDeferred && OneSignalDeferred.push(function (OS) { try { OS.User.addTags({ edition: e, country: c.code, lang: L }); } catch (x) {} }); } catch (x) {}
      if (first) try { ls.setItem('s2n.tourPending', '1'); } catch (x) {}
      if (e !== P) { var src = q.get('source'); location.replace((e === 'ng' ? '/ng/' : '/') + (src ? '?source=' + encodeURIComponent(src) : '')); return; }
      if (langChanged && P === 'in') { location.reload(); return; }   /* fresh feed in the new language – no mixed-language cards */
      closeBox();
      try { window.dispatchEvent(new Event('s2ncountry')); } catch (x) {}
      tour();
    }
    window.s2nCountry = function () { open(true); };

    /* ---- tour: how to swipe · read · listen (once, after the first welcome) ---- */
    var TT = {
      te: { st: 'దశ', sk: 'దాటవేయి', nx: 'తర్వాత ›', end: 'చదవడం మొదలుపెట్టండి ›', fs: 'పూర్తి వార్త ↗', ls: '▶ వినండి', tr: '🔊 ఇప్పుడే విని చూడండి',
        say: 'స్వైప్ టూ న్యూస్‌కు స్వాగతం. వార్తలను ఇలా విని తెలుసుకోవచ్చు.', vl: 'te-IN',
        s: [['స్వైప్ చేయండి', 'ఎడమకు స్వైప్ చేస్తే తర్వాతి వార్త. కుడికి స్వైప్ చేస్తే మునుపటి వార్త.'],
          ['చదవండి', 'ఒక్కో వార్త సుమారు 60 పదాల్లోనే. పూర్తి వివరాలు కావాలంటే ‘పూర్తి వార్త’ నొక్కండి.'],
          ['వినండి', '‘▶ వినండి’ నొక్కితే వార్తను చదివి వినిపిస్తాం. పనిలో ఉన్నా వార్తలు వినొచ్చు.']] },
      en: { st: 'STEP', sk: 'Skip', nx: 'Next ›', end: 'Start reading ›', fs: P === 'ng' ? 'Read original ↗' : 'Full story ↗', ls: '▶ Listen', tr: '🔊 Try it now',
        say: 'Welcome to Swipe2News. This is how you can listen to the news.', vl: P === 'ng' ? 'en-NG' : 'en-IN',
        s: [['Swipe', 'Swipe left for the next story. Swipe right to go back.'],
          ['Read', 'Every story in about 60 words. Tap ‘' + (P === 'ng' ? 'Read original source' : 'Full story') + '’ for all the details.'],
          ['Listen', 'Tap ‘▶ Listen’ and we read the story aloud – news even when your hands are busy.']] },
      hi: { st: 'चरण', sk: 'छोड़ें', nx: 'आगे ›', end: 'पढ़ना शुरू करें ›', fs: 'पूरी ख़बर ↗', ls: '▶ सुनें', tr: '🔊 अभी सुनकर देखें',
        say: 'स्वाइप टू न्यूज़ में आपका स्वागत है। ख़बरें ऐसे सुन सकते हैं।', vl: 'hi-IN',
        s: [['स्वाइप करें', 'बाएँ स्वाइप करें – अगली ख़बर। दाएँ स्वाइप करें – पिछली ख़बर।'],
          ['पढ़ें', 'हर ख़बर क़रीब 60 शब्दों में। पूरी जानकारी के लिए ‘पूरी ख़बर’ दबाएँ।'],
          ['सुनें', '‘▶ सुनें’ दबाएँ, हम ख़बर पढ़कर सुनाएँगे – काम करते हुए भी ख़बरें सुनें।']] }
    };
    function tour() {
      try { if (ls.getItem('s2n.tourPending') !== '1') return; ls.removeItem('s2n.tourPending'); } catch (x) { return; }
      var L = prefLang() || (P === 'ng' ? 'en' : 'te'), t = TT[L] || TT.en, k = 0;
      var o = document.createElement('section'); o.id = 's2nTour'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); document.body.appendChild(o);
      var stop = function () { try { speechSynthesis.cancel(); } catch (x) {} };
      var close = function () { stop(); o.remove(); try { window.gtag && gtag('event', 'tour_swipe_done', { step: k + 1 }); } catch (x) {} try { window.dispatchEvent(new Event('s2ntourdone')); } catch (x) {} };
      function draw() {
        var s = t.s[k], ph;
        if (k === 0) ph = '<div class="tcd b"><div class="im"></div><div class="ln h"></div><div class="ln"></div></div><div class="tcd a"><div class="im"></div><div class="ln h"></div><div class="ln"></div><div class="ln s"></div></div><div class="thd">👆</div>';
        else if (k === 1) ph = '<div class="tcd"><div class="im"></div><div class="ln h"></div><div class="ln"></div><div class="ln"></div><div class="ln s"></div><span class="fs">' + esc(t.fs) + '</span></div>';
        else ph = '<div class="tcd"><div class="im"></div><div class="ln h"></div><div class="ln"></div><div class="ln s"></div><span class="ls">' + esc(t.ls) + '<span class="bars"><i></i><i></i><i></i><i></i></span></span></div>';
        o.setAttribute('aria-label', s[0]);
        o.innerHTML = '<button type="button" class="tsk">' + esc(t.sk) + '</button><div class="tst">' + esc(t.st) + ' ' + (k + 1) + ' / 3</div>' +
          '<div class="tph st' + k + '" aria-hidden="true">' + ph + '</div><h2>' + esc(s[0]) + '</h2><p>' + esc(s[1]) + '</p>' +
          (k === 2 && 'speechSynthesis' in window ? '<button type="button" class="try">' + esc(t.tr) + '</button>' : '') +
          '<div class="dts" aria-hidden="true">' + [0, 1, 2].map(function (i) { return '<i' + (i === k ? ' class="on"' : '') + '></i>'; }).join('') + '</div>' +
          '<button type="button" class="nx">' + esc(k < 2 ? t.nx : t.end) + '</button>';
        o.querySelector('.tsk').onclick = close;
        o.querySelector('.nx').onclick = function () { if (k < 2) { k++; stop(); draw(); } else close(); };
        var tr = o.querySelector('.try'); if (tr) tr.onclick = function () { try { stop(); var u = new SpeechSynthesisUtterance(t.say); u.lang = t.vl; u.rate = .95;
          var v = (speechSynthesis.getVoices() || []).filter(function (x) { return (x.lang || '').toLowerCase().indexOf(t.vl.slice(0, 2)) === 0; })[0]; if (v) u.voice = v;
          speechSynthesis.speak(u); window.gtag && gtag('event', 'tour_listen_try', { lang: L }); } catch (x) {} };
        var n = o.querySelector('.nx'); if (n) n.focus();
      }
      var x0 = null; o.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
      o.addEventListener('touchend', function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
        if (dx < -50) { if (k < 2) { k++; stop(); draw(); } else close(); } else if (dx > 50 && k > 0) { k--; stop(); draw(); } }, { passive: true });
      draw(); try { window.gtag && gtag('event', 'tour_swipe_show', { lang: L }); } catch (x) {}
    }

    /* ☰ menu: "🌍 Country · Language" row (India: Explore sheet; Nigeria: menu panel) */
    function addRow() {
      var host = document.querySelector('#exSheet .exhead') || document.querySelector('#menu .hello');
      if (!host || host.parentNode.querySelector('.ctyRow')) return;
      var cur = byCode(ls.getItem('s2n.country')) || byEd(ls.getItem('s2n.ed')), L = prefLang() || (P === 'ng' ? 'en' : 'te');
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ctyRow';
      b.innerHTML = (L === 'te' ? '🌍 దేశం · భాష' : L === 'hi' ? '🌍 देश · भाषा' : '🌍 Country · Language') + '<small>' + (cur ? cur.flag + ' ' + esc(cur.name) : '') + ' ›</small>';
      b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); open(true); };
      host.parentNode.insertBefore(b, host.nextSibling);
    }
    new MutationObserver(addRow).observe(document.body, { childList: true, subtree: true });

    var chosen = ls.getItem('s2n.ed');
    if (chosen === P && ls.getItem('s2n.tourPending') === '1' && q.get('country') !== 'pick') {
      var later = function () { setTimeout(tour, 600); };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', later); else later();
    }
    if ((chosen !== 'in' && chosen !== 'ng') || q.get('country') === 'pick') {
      var show = function () { open(false); };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show); else show();
    }
  } catch (e) {}
})();
