/* Swipe2News Village Heritage (మన ఊరు) – heritage library screens.
   Data: ../heritage/villages.json (index) + one JSON per location, loaded only when opened.
   Shows only status "published". ?preview=1 also shows draft/review records, clearly labelled, for editors.
   Offline: every opened profile is kept on the phone (localStorage) and the service worker keeps the page. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const KEY = 's2n.heritage.v1';
  const PREVIEW = /[?&]preview=1\b/.test(location.search);
  const MAX_CACHE = 40;
  /* Edition: India (Telugu + English, TS/AP, mandal) or Nigeria (English, 36 states + FCT, LGA). ?ed=ng / ?ed=in sets it and it is remembered. */
  const EDQ = (location.search.match(/[?&]ed=(ng|in)\b/) || [])[1];
  let S; try { S = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { S = {}; }
  S = Object.assign({ lang: 'te', saved: [], native: null, cache: {}, ed: 'in' }, S);
  /* a shared link decides by itself: #NG-… opens Nigeria, #TS-…/#AP-… opens India, whatever this phone used last */
  const EDH = /^#NG-/.test(location.hash) ? 'ng' : /^#(TS|AP)-/.test(location.hash) ? 'in' : null;
  if (EDQ || EDH) S.ed = EDQ || EDH;
  const NG = S.ed === 'ng';
  const LANG0 = S.lang;           // the Indian reader's language choice is kept; Nigeria shows English without overwriting it
  if (NG) S.lang = 'en';
  const NG_STATES = { AB: 'Abia', AD: 'Adamawa', AK: 'Akwa Ibom', AN: 'Anambra', BA: 'Bauchi', BY: 'Bayelsa', BE: 'Benue', BO: 'Borno', CR: 'Cross River', DE: 'Delta', EB: 'Ebonyi', ED: 'Edo', EK: 'Ekiti', EN: 'Enugu',
    FC: 'FCT Abuja', GO: 'Gombe', IM: 'Imo', JI: 'Jigawa', KD: 'Kaduna', KN: 'Kano', KT: 'Katsina', KE: 'Kebbi', KO: 'Kogi', KW: 'Kwara', LA: 'Lagos', NA: 'Nasarawa', NI: 'Niger', OG: 'Ogun', ON: 'Ondo', OS: 'Osun', OY: 'Oyo',
    PL: 'Plateau', RI: 'Rivers', SO: 'Sokoto', TA: 'Taraba', YO: 'Yobe', ZA: 'Zamfara' };
  const inEd = r => NG ? (r.country === 'NG' || /^NG-/.test(r.id)) : !(r.country === 'NG' || /^NG-/.test(r.id));
  const local = r => NG ? r.lga : r.mandal;   // index row or record.admin
  const snap = () => JSON.stringify(Object.assign({}, S, { lang: S.ed === 'ng' ? (typeof LANG0 === 'string' ? LANG0 : 'te') : S.lang }));
  const store = () => { try { localStorage.setItem(KEY, snap()); } catch (e) { /* storage full: drop oldest cached profile and retry once */
    const ids = Object.keys(S.cache).sort((a, b) => S.cache[a].at - S.cache[b].at); if (ids.length) { delete S.cache[ids[0]]; try { localStorage.setItem(KEY, snap()); } catch (_) {} } } };
  const V = { index: null, filter: { st: 'all', d: '', m: '', q: '' }, rec: null, offline: false };

  const T = {
    te: { title: 'మన ఊరు', camp: 'ప్రతి ఊరికీ ఒక కథ ఉంది', search: 'ఊరు, మండలం లేదా జిల్లా వెతకండి', all: 'అన్నీ', ts: 'తెలంగాణ', ap: 'ఆంధ్రప్రదేశ్', district: 'జిల్లా', mandal: 'మండలం',
      anyD: 'అన్ని జిల్లాలు', anyM: 'అన్ని మండలాలు', latest: 'తాజా వారసత్వ కథలు', mine: 'నా ఊళ్లు', native: 'స్వగ్రామం', results: 'ఊళ్లు', none: 'ఇంకా ప్రచురించిన ఊళ్లు లేవు.',
      noneSub: 'మొదటి ఊళ్లు ఎడిటర్ పరిశీలనలో ఉన్నాయి. ధృవీకరించిన సమాచారం మాత్రమే ఇక్కడ కనిపిస్తుంది.', nomatch: 'ఈ వెతుకులాటకు ఫలితం లేదు.', draftBar: 'ఎడిటర్ ప్రివ్యూ · ముసాయిదా రికార్డులు ప్రజలకు కనిపించవు',
      draft: 'ముసాయిదా', back: 'వెనుకకు', listen: 'వినండి', stop: 'ఆపండి', save: 'సేవ్', saved: 'సేవ్ అయింది', share: 'షేర్', photoNone: 'ధృవీకరించిన ఊరి ఫోటో ఇంకా లేదు. హక్కులు నిర్ధారించిన నిజమైన ఫోటో మాత్రమే ఇక్కడ వస్తుంది.',
      pop: 'జనాభా', census: 'జనగణన', area: 'విస్తీర్ణం', pin: 'పిన్ కోడ్', lgd: 'LGD కోడ్', type: 'రకం', notVer: 'ఇంకా ధృవీకరించలేదు', secondary: 'ద్వితీయ మూలం',
      history: 'చరిత్ర', timeline: 'పరిపాలనా కాలక్రమం', culture: 'సంస్కృతి, సంప్రదాయాలు', monuments: 'చారిత్రక కట్టడాలు, ప్రదేశాలు', occupations: 'సంప్రదాయ వృత్తులు', personalities: 'ప్రముఖులు',
      legends: 'స్థానిక కథనాలు', legendNote: 'ఇవి స్థానికంగా చెప్పుకునే కథలు లేదా నమ్మకాలు; ఆధారపూర్వక చరిత్ర కాదు.', nearby: 'సమీప ప్రదేశాలు', notDoc: 'ఇంకా నమోదు కానివి', sources: 'మూలాలు', photoCr: 'ఫోటో క్రెడిట్లు',
      lastChk: 'చివరి పరిశీలన', version: 'వెర్షన్', posters: 'ఇన్ఫోగ్రాఫిక్', posterNone: 'ఈ పోస్టర్ ఇంకా ఆమోదం పొందలేదు', open: 'పెద్దగా చూడండి', contribute: 'మీ ఊరి చరిత్ర పంచుకోండి',
      contribSub: 'పాత ఫోటోలు, పత్రాలు, జ్ఞాపకాలు, సవరణలు. ప్రతి సమర్పణను ఎడిటర్లు పరిశీలించిన తర్వాతే ప్రచురిస్తాం.', doc: 'ఆధారాలతో', legend: 'కథనం', tradition: 'సంప్రదాయ నమ్మకం',
      scope: { village: 'గ్రామం', town: 'పట్టణం', mandal: 'మండల స్థాయి', district: 'జిల్లా స్థాయి', state: 'రాష్ట్ర స్థాయి', nearby: 'సమీప ప్రదేశం' },
      types: { municipality: 'పురపాలక సంఘం', revenue_village: 'రెవెన్యూ గ్రామం', gram_panchayat: 'గ్రామ పంచాయతీ', municipal_corporation: 'నగర పాలక సంస్థ', census_town: 'జనగణన పట్టణం', mandal_hq: 'మండల కేంద్రం', hamlet: 'శివారు గ్రామం' },
      setNative: 'నా స్వగ్రామంగా గుర్తించు', isNative: 'మీ స్వగ్రామం', offline: 'ఇంటర్నెట్ లేదు · ఫోన్‌లో దాచిన వెర్షన్ చూపిస్తున్నాం', offlineNone: 'ఇంటర్నెట్ లేదు. ఈ ఊరిని ఇంతకు ముందు తెరవలేదు కాబట్టి ఫోన్‌లో లేదు.',
      copied: 'లింక్ కాపీ అయింది', prev: 'మునుపటి', next: 'తర్వాత', send: 'ఇమెయిల్ ద్వారా పంపండి' },
    en: { title: 'My Village', camp: 'Every Village Has a Story.', search: 'Search village, mandal or district', all: 'All', ts: 'Telangana', ap: 'Andhra Pradesh', district: 'District', mandal: 'Mandal',
      anyD: 'All districts', anyM: 'All mandals', latest: 'Latest heritage stories', mine: 'My villages', native: 'Native village', results: 'Villages', none: 'No villages published yet.',
      noneSub: 'The first villages are with our editors. Only verified information appears here.', nomatch: 'Nothing matches this search.', draftBar: 'Editor preview · draft records are not visible to the public',
      draft: 'Draft', back: 'Back', listen: 'Listen', stop: 'Stop', save: 'Save', saved: 'Saved', share: 'Share', photoNone: 'No verified photograph of this place yet. Only a real photo with cleared rights will appear here.',
      pop: 'Population', census: 'Census', area: 'Area', pin: 'PIN code', lgd: 'LGD code', type: 'Type', notVer: 'Not yet verified', secondary: 'secondary source',
      history: 'History', timeline: 'Administrative timeline', culture: 'Culture and traditions', monuments: 'Monuments and heritage sites', occupations: 'Traditional occupations', personalities: 'Local personalities',
      legends: 'Local legends', legendNote: 'These are stories or beliefs told locally, not documented history.', nearby: 'Nearby', notDoc: 'Not yet documented', sources: 'Sources', photoCr: 'Photo credits',
      lastChk: 'Last verified', version: 'version', posters: 'Infographics', posterNone: 'This poster is not approved yet', open: 'Open full screen', contribute: 'Contribute your village history',
      contribSub: 'Old photographs, documents, memories and corrections. Editors review every contribution before anything is published.', doc: 'Documented', legend: 'Legend', tradition: 'Tradition',
      scope: { village: 'Village', town: 'Town', mandal: 'Mandal-level', district: 'District-level', state: 'State-level', nearby: 'Nearby place' },
      types: { municipality: 'Municipality', revenue_village: 'Revenue village', gram_panchayat: 'Gram panchayat', municipal_corporation: 'Municipal corporation', census_town: 'Census town', mandal_hq: 'Mandal headquarters', hamlet: 'Hamlet' },
      setNative: 'Mark as my native village', isNative: 'Your native village', offline: 'No internet · showing the copy saved on this phone', offlineNone: 'No internet. You have not opened this village before, so it is not on this phone.',
      copied: 'Link copied', prev: 'Previous', next: 'Next', send: 'Send by email' }
  };
  /* Nigeria wording (English only) */
  T.ng = Object.assign({}, T.en, { title: 'Our Heritage', camp: 'Every Community Has a Story.', search: 'Search town, community or LGA', mandal: 'LGA', district: 'State', anyD: 'All states', anyM: 'All LGAs',
    mine: 'My communities', native: 'Hometown', results: 'Communities', none: 'No communities published yet.', noneSub: 'Our editors are researching the first Nigerian towns and communities. Only verified information appears here.',
    photoNone: 'No verified photograph of this place yet. Only a real photo with cleared rights will appear here.', lgd: 'LGA', pin: 'Postal code', census: 'Census', timeline: 'Timeline',
    scope: Object.assign({}, T.en.scope, { mandal: 'LGA-level', district: 'State-level', village: 'Community' }), setNative: 'Mark as my hometown', isNative: 'Your hometown',
    offlineNone: 'No internet. You have not opened this place before, so it is not on this phone.', contribute: 'Share your community’s history',
    types: Object.assign({}, T.en.types, { community: 'Community', village: 'Village', town: 'Town', city: 'City', lga_hq: 'LGA headquarters' }) });
  const t = () => NG ? T.ng : T[S.lang];
  const L = o => (o && (o[S.lang] || o.en)) || '';
  const esc = x => String(x == null ? '' : x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const toast = m => { const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2400); };
  const visible = r => r.status === 'published' || (PREVIEW && (r.status === 'draft' || r.status === 'review' || r.status === 'approved'));
  const first = s => { s = String(s || ''); try { return [...new Intl.Segmenter('te', { granularity: 'grapheme' }).segment(s)].slice(0, 1).map(x => x.segment).join(''); } catch (e) { return s.slice(0, 1); } };
  const ST_L = { draft: { te: 'ముసాయిదా', en: 'Draft' }, review: { te: 'పరిశీలనలో', en: 'In review' }, approved: { te: 'ఆమోదం పొందింది, ఇంకా ప్రచురించలేదు', en: 'Approved, not yet published' } };
  const fmtN = n => Number(n).toLocaleString('en-IN');
  const norm = s => String(s || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-zఀ-౿]/g, '').replace(/aa/g, 'a').replace(/ee|ii/g, 'i').replace(/oo|uu/g, 'u').replace(/ai/g, 'e').replace(/th/g, 't').replace(/y/g, 'i').replace(/(.)\1+/g, '$1')
    .replace(/pali$/, 'pale').replace(/peta$/, 'pet').replace(/u$/, '');
  const icon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${{ listen: '<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16 9a4 4 0 0 1 0 6"/>', save: '<path d="M6 3h12v18l-6-4-6 4z"/>', share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6"/>', wa: '<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/>', back: '<path d="M15 5l-7 7 7 7"/>', zoom: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4M11 8v6M8 11h6"/>' }[n]}</svg>`;

  async function getJSON(url) {
    const r = await fetch(url, { cache: 'no-cache' }); if (!r.ok) throw new Error(r.status); return r.json();
  }

  /* ---------- home ---------- */
  async function loadIndex() {
    try { V.index = await getJSON('../heritage/villages.json'); S.cache.__index = { data: V.index, at: Date.now() }; store(); }
    catch (e) { V.index = S.cache.__index && S.cache.__index.data; V.offline = true; }
  }
  function records() { return ((V.index && V.index.records) || []).filter(r => visible(r) && inEd(r)); }
  function matches(r) {
    const f = V.filter;
    if (f.st !== 'all' && r.state !== f.st) return false;
    if (!NG && f.d && r.district.en !== f.d) return false;
    if (f.m && local(r).en !== f.m) return false;
    if (!f.q) return true;
    const q = norm(f.q), raw = f.q.trim().toLowerCase();
    return [r.en, r.te, ...(r.alt || []), ...(NG ? [r.lga.en, NG_STATES[r.state]] : [r.district.en, r.district.te, r.mandal.en, r.mandal.te])].some(x => x && (norm(x).includes(q) || String(x).toLowerCase().includes(raw)));
  }
  function vrow(r) {
    const nat = S.native === r.id;
    return `<a class="card" href="#${esc(r.id)}"><div class="vrow">${r.thumb ? `<img class="thumb" src="../${esc(r.thumb)}" alt="" loading="lazy" width="64" height="64">` : `<span class="thumb" aria-hidden="true">${esc(first(S.lang === 'te' ? r.te : r.en))}</span>`}
      <span><b>${esc(S.lang === 'te' ? r.te : r.en)}${(S.lang === 'te' ? r.en : r.te) ? ` <span style="font-weight:500;font-size:15px">· ${esc(S.lang === 'te' ? r.en : r.te)}</span>` : ''}</b>
      <small>${NG ? `${esc(r.lga.en)} LGA · ${esc(NG_STATES[r.state] || r.state)} State` : `${esc(L(r.mandal))} ${esc(t().mandal)} · ${esc(L(r.district))} · ${r.state === 'TS' ? esc(t().ts) : esc(t().ap)}`}</small>
      ${r.status !== 'published' ? `<span class="tag draftt">${esc(L(ST_L[r.status]) || r.status)}</span> ` : ''}${nat ? `<span class="tag">${esc(t().isNative)}</span>` : ''}</span></div></a>`;
  }
  function renderHome() {
    const recs = records(), f = V.filter, inState = recs.filter(r => f.st === 'all' || r.state === f.st);
    const ds = NG ? [] : [...new Set(inState.map(r => r.district.en))].sort();
    const ms = [...new Set(inState.filter(r => NG || !f.d || r.district.en === f.d).map(r => local(r).en))].sort();
    const list = recs.filter(matches);
    const mine = [...new Set([S.native, ...S.saved].filter(Boolean))].map(id => recs.find(r => r.id === id)).filter(Boolean);
    const stories = Object.values(S.cache).map(c => c.data).filter(d => d && d.id && visible(d) && inEd(d))
      .flatMap(d => (d.history || []).concat(d.monuments || [], d.culture || []).filter(c => c.status === 'documented').slice(0, 2).map(c => ({ d, c })));
    $('#app').innerHTML = `${PREVIEW ? `<div class="draft">${esc(t().draftBar)}</div>` : ''}${V.offline ? `<div class="draft">${esc(t().offline)}</div>` : ''}
      ${NG ? `<section class="hero"><div class="te" style="font-family:Inter,sans-serif">Our Heritage 🇳🇬</div><div class="en">Every Community Has a Story.</div><div style="font-size:13px;color:#f3dbe9;margin-top:4px">Community to World</div></section>`
        : `<section class="hero"><div class="te">ప్రతి ఊరికీ ఒక కథ ఉంది</div><div class="en">Every Village Has a Story.</div><div style="font-size:13px;color:#f3dbe9;margin-top:4px">Village to World</div></section>`}
      <div class="pad">
        <input class="search" id="q" type="search" value="${esc(f.q)}" placeholder="${esc(t().search)}" aria-label="${esc(t().search)}" autocomplete="off">
        ${NG ? '' : `<div class="chips" role="group" aria-label="State" style="margin:12px 0 8px">${[['all', t().all], ['TS', t().ts], ['AP', t().ap]].map(([k, l]) => `<button class="chip" type="button" data-st="${k}" aria-pressed="${f.st === k}">${esc(l)}</button>`).join('')}</div>`}
        <div class="row2"${NG ? ' style="margin-top:12px"' : ''}>${NG ? `<select id="fs" aria-label="State"><option value="all">${esc(t().anyD)}</option>${Object.entries(NG_STATES).sort((a, b) => a[1].localeCompare(b[1])).map(([k, n]) => `<option value="${k}"${k === f.st ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select>`
          : `<select id="fd" aria-label="${esc(t().district)}"><option value="">${esc(t().anyD)}</option>${ds.map(d => `<option${d === f.d ? ' selected' : ''}>${esc(d)}</option>`).join('')}</select>`}
          <select id="fm" aria-label="${esc(t().mandal)}"><option value="">${esc(t().anyM)}</option>${ms.map(m => `<option${m === f.m ? ' selected' : ''}>${esc(m)}</option>`).join('')}</select></div>
        ${mine.length ? `<h2>${esc(t().mine)}</h2>${mine.map(vrow).join('')}` : ''}
        ${stories.length ? `<h2>${esc(t().latest)}</h2><div class="rail" id="rail">${stories.map(({ d, c }) => `<a class="story" href="#${esc(d.id)}" style="text-decoration:none"><span class="k">${esc(L(d.names))}</span><p>${esc(L(c))}</p><span class="s">${esc(t().doc)} · ${esc((d.sources.find(s => (c.src || []).includes(s.id)) || {}).publisher || '')}</span></a>`).join('')}</div>
          <div class="railnav"><button class="ib" type="button" data-rail="-1" aria-label="${esc(t().prev)}">‹</button><button class="ib" type="button" data-rail="1" aria-label="${esc(t().next)}">›</button></div>` : ''}
        <h2>${esc(t().results)} <span class="note">(${list.length})</span></h2>
        <div id="list">${recs.length ? (list.length ? list.map(vrow).join('') : `<div class="empty">${esc(t().nomatch)}</div>`) : `<div class="empty"><b>${esc(t().none)}</b><p class="note">${esc(t().noneSub)}</p></div>`}</div>
        <a class="btn alt w" href="#contribute" style="margin-top:14px">${esc(t().contribute)}</a>
      </div>`;
    $('#q').addEventListener('input', e => { V.filter.q = e.target.value; $('#list').innerHTML = records().filter(matches).map(vrow).join('') || `<div class="empty">${esc(t().nomatch)}</div>`; });
    if (NG) $('#fs').addEventListener('change', e => { V.filter.st = e.target.value; V.filter.m = ''; renderHome(); });
    else $('#fd').addEventListener('change', e => { V.filter.d = e.target.value; V.filter.m = ''; renderHome(); });
    $('#fm').addEventListener('change', e => { V.filter.m = e.target.value; renderHome(); });
  }

  /* ---------- village ---------- */
  async function loadRecord(id) {
    const row = ((V.index && V.index.records) || []).find(r => r.id === id);
    if (!row || !visible(row) || !inEd(row)) return null;
    try { const d = await getJSON('../' + row.file); S.cache[id] = { data: d, at: Date.now() }; trimCache(); store(); V.offline = false; return d; }
    catch (e) { V.offline = true; return S.cache[id] ? S.cache[id].data : undefined; }
  }
  function trimCache() { const ids = Object.keys(S.cache).filter(k => k !== '__index').sort((a, b) => S.cache[b].at - S.cache[a].at); ids.slice(MAX_CACHE).forEach(k => delete S.cache[k]); }
  const srcLine = (d, ids) => { const s = (ids || []).map(i => d.sources.find(x => x.id === i)).filter(Boolean); return s.length ? `<div class="srcl">${esc(t().sources)}: ${s.map(x => `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.publisher)}</a>`).join(' · ')}</div>` : ''; };
  const stTag = c => c.status === 'documented' ? `<span class="tag doc">${esc(t().doc)}</span>` : `<span class="tag leg">${esc(t()[c.status] || c.status)}</span>`;
  const items = (d, arr) => arr.map(c => `<div class="item">${stTag(c)} <span class="tag">${esc(t().scope[c.scope] || c.scope)}</span>${c.place ? ` <span class="note">${esc(c.place)}</span>` : ''}<p>${esc(L(c))}</p>${srcLine(d, c.src)}</div>`).join('');
  const fieldVal = (f, render) => f && f.value != null ? `${render(f.value)}${f.status !== 'verified' ? ` <span class="note">(${esc(f.status === 'secondary' ? t().secondary : t().notVer)})</span>` : ''}` : `<span class="note">${esc(t().notVer)}</span>`;
  function renderVillage(d) {
    const a = d.admin, saved = S.saved.includes(d.id), url = `https://swipe2news.com/villages/${NG ? '?ed=ng' : ''}#${d.id}`;
    const cr = d.photo_credits || {};
    const hero = d.hero_photo ? `<img src="../${esc(d.hero_photo)}" alt="${esc(L(d.names))}" loading="eager">${cr.hero ? `<span class="cr">📷 ${esc(cr.hero)}</span>` : ''}` : esc(t().photoNone);
    const secs = ['history', 'culture', 'monuments', 'occupations', 'personalities'];
    const empty = secs.filter(k => !(d[k] || []).length).map(k => t()[k]);
    const g = d.infographics || {};
    const share = `${L(d.names)} – ${NG ? t().camp : S.lang === 'te' ? 'ప్రతి ఊరికీ ఒక కథ ఉంది' : 'Every Village Has a Story.'}\n${url}`;
    $('#app').innerHTML = `${d.status !== 'published' ? `<div class="draft">${esc(t().draftBar)} · ${esc(L(ST_L[d.status]) || d.status)}</div>` : ''}${V.offline ? `<div class="draft">${esc(t().offline)}</div>` : ''}
      <div class="pad" style="padding-bottom:0"><a class="btn alt" href="#" style="min-height:44px">${icon('back')}${esc(t().back)}</a></div>
      <div class="photo" style="margin-top:10px">${hero}</div>
      <div class="vname">${NG ? `<div class="te" style="font-family:Inter,sans-serif">${esc(d.names.en)}</div>${(d.names.alt || []).length ? `<div class="en">${esc(d.names.alt.join(' · '))}</div>` : ''}
        <div class="where">${esc(a.lga.en)} LGA · ${esc(L(a.state))} State · Nigeria</div>`
        : `<div class="te">${esc(d.names.te)}</div><div class="en">${esc(d.names.en)}</div>
        <div class="where">${esc(L(a.mandal))} ${esc(t().mandal)} · ${esc(L(a.district))} ${esc(t().district)} · ${esc(L(a.state))}</div>`}
        <div style="margin-top:6px"><span class="tag">${esc(t().types[a.type] || a.type)}</span> ${S.native === d.id ? `<span class="tag">${esc(t().isNative)}</span>` : ''}</div></div>
      <div class="acts"><button type="button" data-act="listen">${icon('listen')}<span id="lsn">${esc(t().listen)}</span></button>
        <button type="button" data-act="save" aria-pressed="${saved}">${icon('save')}${esc(saved ? t().saved : t().save)}</button>
        <button type="button" data-act="share" data-text="${esc(share)}">${icon('share')}${esc(t().share)}</button>
        <a class="wa" href="https://wa.me/?text=${encodeURIComponent(share)}" target="_blank" rel="noopener">${icon('wa')}WhatsApp</a></div>
      <div class="pad">
        <p style="font-size:17px;margin:0 0 10px">${esc(L(d.intro))}</p>
        <div class="facts">
          <div class="fact"><span>${esc(t().pop)}</span><b>${fieldVal(d.population, v => fmtN(v))}</b>${d.population && d.population.year ? `<span>${esc(t().census)} ${esc(d.population.year)} · ${esc(t().scope[d.population.scope] || '')}</span>` : ''}</div>
          <div class="fact"><span>${esc(t().area)}</span><b>${fieldVal(d.area_ha, v => fmtN(v) + ' ha')}</b></div>
          ${NG ? `<div class="fact"><span>LGA</span><b>${esc(a.lga.en)}</b></div>` : `<div class="fact"><span>${esc(t().lgd)}</span><b>${fieldVal(a.lgd ? { value: a.lgd.code, status: a.lgd.status } : null, v => esc(v))}</b></div>`}
          <div class="fact"><span>${esc(t().pin)}</span><b>${fieldVal(d.pin, v => esc(v))}</b></div></div>
        ${(d.history || []).length ? `<div class="sec"><h3>${esc(t().history)}</h3>${items(d, d.history)}</div>` : ''}
        ${(d.timeline || []).length ? `<div class="sec"><h3>${esc(t().timeline)}</h3><div class="tl">${d.timeline.filter(e => e.status !== 'unverified' || PREVIEW).map(e => `<div class="e ${e.status === 'unverified' ? 'u' : ''}"><b>${esc(e.year)}</b> ${e.status === 'unverified' ? `<span class="tag draftt">${esc(t().notVer)}</span>` : ''}<p style="margin:2px 0">${esc(L(e))}</p>${srcLine(d, e.src)}</div>`).join('')}</div></div>` : ''}
        ${(d.culture || []).length ? `<div class="sec"><h3>${esc(t().culture)}</h3>${items(d, d.culture)}</div>` : ''}
        ${(d.monuments || []).length ? `<div class="sec"><h3>${esc(t().monuments)}</h3>${items(d, d.monuments)}</div>` : ''}
        ${(d.occupations || []).length ? `<div class="sec"><h3>${esc(t().occupations)}</h3>${items(d, d.occupations)}</div>` : ''}
        ${(d.personalities || []).length ? `<div class="sec"><h3>${esc(t().personalities)}</h3>${items(d, d.personalities)}</div>` : ''}
        ${(d.legends || []).length ? `<div class="sec"><h3>${esc(t().legends)}</h3><div class="legend">${esc(t().legendNote)}</div>${items(d, d.legends)}</div>` : ''}
        ${(d.nearby || []).length ? `<div class="sec"><h3>${esc(t().nearby)}</h3>${d.nearby.map(n => `<div class="item"><p>${esc(L(n))} <span class="note">· ${esc(typeof n.distance === 'object' ? L(n.distance) : (n.distance || ''))}</span></p>${srcLine(d, n.src)}</div>`).join('')}</div>` : ''}
        ${empty.length ? `<p class="note">${esc(t().notDoc)}: ${esc(empty.join(', '))}</p>` : ''}
        <div class="sec"><h3>${esc(t().posters)}</h3><div class="posters">${(NG ? ['en'] : ['te', 'en']).map(l => { const p = g[l] || {}; return p.status === 'approved' ? `<button class="poster" type="button" data-poster="../${esc(p.file)}" aria-label="${esc(t().open)} (${l})"><img src="../${esc(p.file)}" alt="${esc(L(d.names))} – ${l === 'te' ? 'తెలుగు' : 'English'} infographic" loading="lazy"></button>` : `<div class="poster">${l === 'te' ? 'తెలుగు' : 'English'}<br>${esc(t().posterNone)}</div>`; }).join('')}</div></div>
        <div class="sec"><h3>${esc(t().sources)}</h3>${d.sources.map(s => `<div class="item"><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a><div class="srcl">${esc(s.publisher)} · ${esc(s.accessed)}</div></div>`).join('')}
          ${Object.keys(cr).length ? `<h3 style="margin-top:10px">${esc(t().photoCr)}</h3>${Object.values(cr).map(x => `<div class="srcl">${esc(x)}</div>`).join('')}` : ''}</div>
        <p class="note">${esc(t().lastChk)}: ${esc(d.verification.last_checked)} · ${esc(t().version)} ${esc(d.version)} · ID ${esc(d.id)}</p>
        <button class="btn alt w" type="button" data-act="native">${esc(S.native === d.id ? t().isNative + ' ✓' : t().setNative)}</button>
        <a class="btn alt w" href="#contribute" style="margin-top:8px">${esc(t().contribute)}</a>
      </div>`;
    document.title = NG ? `${d.names.en} – Swipe2News Nigeria · Our Heritage` : `${d.names.te} · ${d.names.en} – Swipe2News మన ఊరు`;
  }

  /* ---------- infographic viewer: pinch, drag, double-tap, buttons ---------- */
  function openViewer(src) {
    const v = document.createElement('div'); v.className = 'viewer'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true');
    v.innerHTML = `<div class="bar"><button type="button" data-z="-1" aria-label="Zoom out">−</button><button type="button" data-z="1" aria-label="Zoom in">+</button><button type="button" data-z="0" aria-label="Close">×</button></div><div class="stage"><img src="${esc(src)}" alt="Infographic" draggable="false"></div>`;
    document.body.appendChild(v);
    const img = v.querySelector('img'), pts = new Map(); let sc = 1, x = 0, y = 0, start = null, lastTap = 0;
    const apply = () => { sc = Math.min(5, Math.max(1, sc)); if (sc === 1) { x = 0; y = 0; } img.style.transform = `translate(${x}px,${y}px) scale(${sc})`; };
    const dist = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    v.addEventListener('pointerdown', e => { if (e.target.closest('.bar')) return; try { v.setPointerCapture(e.pointerId); } catch (_) {} pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      start = { sc, x, y, d: pts.size === 2 ? dist() : 0, px: e.clientX, py: e.clientY };
      if (pts.size === 1) { const now = Date.now(); if (now - lastTap < 300) { sc = sc > 1 ? 1 : 2.5; apply(); } lastTap = now; } });
    v.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2 && start.d) { sc = start.sc * dist() / start.d; apply(); } else if (pts.size === 1 && sc > 1) { x = start.x + e.clientX - start.px; y = start.y + e.clientY - start.py; apply(); } });
    const up = e => { pts.delete(e.pointerId); if (pts.size === 1) { const p = [...pts.values()][0]; start = { sc, x, y, d: 0, px: p.x, py: p.y }; } };
    v.addEventListener('pointerup', up); v.addEventListener('pointercancel', up);
    v.addEventListener('wheel', e => { e.preventDefault(); sc *= e.deltaY < 0 ? 1.15 : 0.87; apply(); }, { passive: false });
    const close = () => { v.remove(); document.removeEventListener('keydown', key); };
    const key = e => { if (e.key === 'Escape') close(); if (e.key === '+' || e.key === '=') { sc *= 1.25; apply(); } if (e.key === '-') { sc /= 1.25; apply(); } };
    document.addEventListener('keydown', key);
    v.querySelector('.bar').addEventListener('click', e => { const z = e.target.closest('[data-z]'); if (!z) return; const k = +z.dataset.z; if (!k) close(); else { sc *= k > 0 ? 1.25 : 0.8; apply(); } });
    v.querySelector('[data-z="0"]').focus();
  }

  /* ---------- contribute (no public posting: everything goes to editors) ---------- */
  function renderContribute() {
    const opts = records().map(r => `<option value="${esc(r.id)}">${NG ? esc(r.en) : `${esc(r.te)} · ${esc(r.en)}`}</option>`).join('');
    $('#app').innerHTML = `<div class="pad"><a class="btn alt" href="#" style="min-height:44px">${icon('back')}${esc(t().back)}</a>
      <h2>${esc(t().contribute)}</h2><p class="note">${esc(t().contribSub)}</p>
      <form id="cf" novalidate>
        <label for="cv">${NG ? 'Town or community' : S.lang === 'te' ? 'ఊరు' : 'Village'}</label><select id="cv"><option value="">${NG ? 'Not listed / another place' : S.lang === 'te' ? 'జాబితాలో లేదు / వేరే ఊరు' : 'Not listed / another village'}</option>${opts}</select>
        <label for="cn">${NG ? 'Town or community, LGA, state (if not listed)' : S.lang === 'te' ? 'ఊరి పేరు, మండలం, జిల్లా (జాబితాలో లేకపోతే)' : 'Village, mandal, district (if not listed)'}</label><input type="text" id="cn">
        <label for="ck">${S.lang === 'te' ? 'మీరు పంపేది' : 'What you are sharing'}</label><select id="ck">${(S.lang === 'te' ? ['పాత ఫోటో', 'చారిత్రక పత్రం', 'జ్ఞాపకం', 'సవరణ'] : ['Old photograph', 'Historical document', 'Memory', 'Correction']).map(x => `<option>${x}</option>`).join('')}</select>
        <label for="cd">${S.lang === 'te' ? 'వివరాలు (సంవత్సరం, ప్రదేశం, ఎవరు తీశారు)' : 'Details (year, place, who took or wrote it)'}</label><textarea id="cd" required></textarea>
        <label class="ck"><input type="checkbox" id="c1" required> <span>${S.lang === 'te' ? 'ఈ ఫోటో/పత్రం నాది, లేదా పంచుకునే అనుమతి నాకు ఉంది.' : 'I own this photograph/document or have permission to share it.'}</span></label>
        <label class="ck"><input type="checkbox" id="c2" required> <span>${S.lang === 'te' ? 'ఫోటోలో ఉన్నవారు అంగీకరించారు. పిల్లల ముఖాలు, ఫోన్ నంబర్లు, చిరునామాలు లేవు.' : 'People shown agree. No children’s faces, phone numbers or home addresses.'}</span></label>
        <label class="ck"><input type="checkbox" id="c3" required> <span>${S.lang === 'te' ? 'ఎడిటర్లు పరిశీలించి, ధృవీకరించాకే ప్రచురిస్తారని అర్థమైంది.' : 'I understand editors check everything and publish only what they can verify.'}</span></label>
        <button class="btn w" style="margin-top:14px">${esc(t().send)}</button>
        <p class="note" style="margin-top:8px">${S.lang === 'te' ? 'మీ ఇమెయిల్ యాప్ తెరుచుకుంటుంది; ఫోటోలను అందులో అటాచ్ చేయండి. చిరునామా:' : 'Your email app opens; attach photos there. Address:'} swipe2news@gmail.com</p>
      </form></div>`;
    $('#cf').addEventListener('submit', e => {
      e.preventDefault();
      if (!$('#cd').value.trim() || !['c1', 'c2', 'c3'].every(id => $('#' + id).checked)) { toast(S.lang === 'te' ? 'వివరాలు రాసి, మూడు అంగీకారాలు టిక్ చేయండి' : 'Add details and tick all three confirmations'); return; }
      const v = $('#cv').value, body = [`Edition: ${NG ? 'Nigeria' : 'India'}`, `${NG ? 'Community' : 'Village'}: ${v || $('#cn').value}`, `Type: ${$('#ck').value}`, '', $('#cd').value, '', 'Owner/permission confirmed: yes', 'Consent of people shown, no children/private details: yes', 'Understands editorial review: yes'].join('\n');
      location.href = `mailto:swipe2news@gmail.com?subject=${encodeURIComponent((NG ? 'Nigeria heritage contribution ' : 'Village history contribution ') + (v || ''))}&body=${encodeURIComponent(body)}`;
    });
  }

  /* ---------- router + actions ---------- */
  let speaking = false;
  async function route() {
    if (speaking) { try { speechSynthesis.cancel(); } catch (e) {} speaking = false; }
    const h = decodeURIComponent(location.hash.slice(1));
    $('#langBtn').textContent = S.lang === 'te' ? 'EN' : 'తె'; $('#langBtn').hidden = NG; $('#langBtn').style.display = NG ? 'none' : ''; document.documentElement.lang = NG ? 'en-NG' : S.lang;
    const home = $('.top a'); if (home) { home.href = NG ? '../ng/' : '../'; home.setAttribute('aria-label', NG ? 'Swipe2News Nigeria home' : 'Swipe2News హోమ్'); }
    if (!V.index) await loadIndex();
    if (h === 'contribute') { renderContribute(); window.scrollTo(0, 0); return; }
    if (/^(TS|AP|NG)-\d{6}$/.test(h)) {
      const d = await loadRecord(h);
      if (d) { V.rec = d; renderVillage(d); window.scrollTo(0, 0); return; }
      $('#app').innerHTML = `<div class="pad"><a class="btn alt" href="#">${icon('back')}${esc(t().back)}</a><div class="empty" style="margin-top:12px">${esc(d === undefined ? t().offlineNone : t().none)}</div></div>`; return;
    }
    V.rec = null; document.title = NG ? 'Our Heritage – Swipe2News Nigeria' : 'మన ఊరు · Village Heritage – Swipe2News'; renderHome();
  }
  document.addEventListener('click', e => {
    const st = e.target.closest('[data-st]'); if (st) { V.filter.st = st.dataset.st; V.filter.d = ''; V.filter.m = ''; renderHome(); return; }
    const rl = e.target.closest('[data-rail]'); if (rl) { const r = $('#rail'); r.scrollBy({ left: +rl.dataset.rail * r.clientWidth * 0.85, behavior: 'smooth' }); return; }
    const p = e.target.closest('[data-poster]'); if (p) { openViewer(p.dataset.poster); return; }
    const a = e.target.closest('[data-act]'); if (!a || !V.rec) return; const d = V.rec;
    if (a.dataset.act === 'save') { const i = S.saved.indexOf(d.id); i < 0 ? S.saved.push(d.id) : S.saved.splice(i, 1); store(); renderVillage(d); toast(i < 0 ? t().saved : '✓'); }
    if (a.dataset.act === 'native') { S.native = S.native === d.id ? null : d.id; store(); renderVillage(d); }
    if (a.dataset.act === 'share') { const text = a.dataset.text; if (navigator.share) navigator.share({ title: L(d.names), text }).catch(() => {}); else navigator.clipboard && navigator.clipboard.writeText(text).then(() => toast(t().copied), () => {}); }
    if (a.dataset.act === 'listen') {
      try { const s = window.speechSynthesis; if (!s) throw 0;
        if (speaking) { s.cancel(); speaking = false; $('#lsn').textContent = t().listen; return; }
        const parts = [L(d.names), L(d.intro), ...(d.history || []).concat(d.monuments || [], d.culture || []).map(L)];
        const u = new SpeechSynthesisUtterance(parts.join('. ')); u.lang = NG ? 'en-NG' : S.lang === 'te' ? 'te-IN' : 'en-IN';
        u.onend = u.onerror = () => { speaking = false; const l = $('#lsn'); if (l) l.textContent = t().listen; };
        s.speak(u); speaking = true; $('#lsn').textContent = t().stop;
      } catch (_) { toast(S.lang === 'te' && !NG ? 'ఈ ఫోన్‌లో చదివి వినిపించే వాయిస్ లేదు' : 'No reading voice on this phone'); }
    }
  });
  $('#langBtn').addEventListener('click', () => { S.lang = S.lang === 'te' ? 'en' : 'te'; store(); route(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && speaking) { try { speechSynthesis.cancel(); } catch (e) {} speaking = false; } });
  window.addEventListener('hashchange', route);
  route();
})();
