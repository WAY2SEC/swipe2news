/**
 * Swipe2News newsroom inbox (Google Apps Script, bound to the "Swipe2News Reporters" Google Sheet).
 * Reporters send news from https://swipe2news.com/reporter/ ; the editor approves at https://swipe2news.com/editor/ ;
 * the Swipe2News publishing task collects approved stories and puts them live.
 *
 * Applications from https://swipe2news.com/reporter/join.html land in the "Applications" sheet; to accept someone, give them a PIN in "Reporters".
 * SETUP: Extensions → Apps Script → paste this file → set the two keys below → Run "setup" once → Deploy → New deployment
 *        → type "Web app" → Execute as: Me → Who has access: Anyone → Deploy → copy the Web app URL.
 * Keep EDITOR_KEY and BOT_KEY secret (do not put them on the website).
 */
const EDITOR_KEY = 'PUT-EDITOR-KEY-HERE';   // typed once on the editor page
const BOT_KEY    = 'PUT-BOT-KEY-HERE';      // used only by the Swipe2News publishing task
const FOLDER     = 'Swipe2News reporter photos';
// AUTO_APPROVE (user, 10 Nov 2026): reporter stories from active PINs go live automatically at the next :20 run –
// no editor click needed. The publishing task still screens each story; a risky one (crime allegation naming someone,
// death, communal tension, child, graphic photo…) stays "pending" with a 🤖 note for the editor. The editor can still
// ❌ reject a pending story before the next run. Set to false to go back to editor-only approval.
const AUTO_APPROVE = false;   // owner 17 Dec 2026: nothing posts until an admin approves it in the app (Admin portal)
const COLS = ['id','time','pin','reporter','district','place','lat','lng','headline','text','photo','status','note','link','video','email'];  // video + email added 17 Dec 2026 (Google login)
// "Review": web news that the news tasks HOLD for the editor (crime allegations, deaths, communal, elections, emergencies,
// conflicting reports). The editor approves at /editor/ (tab "వెబ్ వార్తలు"); the reporter-stories task publishes approved ones.
const RCOLS = ['id','time','risk','headline','source','url','story','status','note','link'];
// "Photos" (15 Nov 2026): OFFICIAL photos the editor attaches to a published story – government press releases (PIB, CMO, I&PR)
// or a party's/leader's official handle, for ANY party. Each row keeps the credit and the source link the photo came from.
const OCOLS = ['id','time','sid','headline','credit','person','party','srcurl','photo','status','note','link','licence']; // licence: permission basis (EDITORIAL_IMAGE_POLICY.md) – added as the last column so old rows still line up
function photos_() { let r = sheet_('Photos'); if (!r) { r = book_().insertSheet('Photos'); r.appendRow(OCOLS); r.setFrozenRows(1); } else if (r.getLastColumn() < OCOLS.length) r.getRange(1, OCOLS.length).setValue(OCOLS[OCOLS.length - 1]); return r; }
function prows_() { const v = photos_().getDataRange().getValues(); return v.slice(1).map((r, i) => { const o = { _row: i + 2 }; OCOLS.forEach((c, j) => o[c] = String(r[j])); return o; }); }
function review_() { let r = sheet_('Review'); if (!r) { r = book_().insertSheet('Review'); r.appendRow(RCOLS); r.setFrozenRows(1); } return r; }
function rrows_() {
  const v = review_().getDataRange().getValues(), h = v[0];
  return v.slice(1).map((r, i) => { const o = { _row: i + 2 }; h.forEach((k, j) => o[k] = r[j]); return o; });
}

// Works both inside a Google Sheet (Extensions → Apps Script) and as a separate script:
// if there is no sheet, setup() creates "Swipe2News Reporters" in your Google Drive and remembers it.
function book_() {
  const a = SpreadsheetApp.getActiveSpreadsheet(); if (a) return a;
  const p = PropertiesService.getScriptProperties(), id = p.getProperty('SHEET_ID');
  if (id) return SpreadsheetApp.openById(id);
  const s = SpreadsheetApp.create('Swipe2News Reporters'); p.setProperty('SHEET_ID', s.getId()); return s;
}

function setup() {
  const ss = book_();
  let r = ss.getSheetByName('Reporters');
  if (!r) { r = ss.insertSheet('Reporters'); r.appendRow(['pin','name','phone','district','place','active']); r.appendRow(['1001','Sample Reporter','','yadadri','ఆలేరు','yes']); }
  let s = ss.getSheetByName('Submissions');
  if (!s) { s = ss.insertSheet('Submissions'); s.appendRow(COLS); s.setFrozenRows(1); }
  let a = ss.getSheetByName('Applications');
  if (!a) { a = ss.insertSheet('Applications'); a.appendRow(['time','name','phone','age','district','mandal','village','about','status','pin']); a.setFrozenRows(1); }
  folder_();
  Logger.log('Swipe2News Reporters sheet: ' + ss.getUrl());
}

function folder_() {
  const it = DriveApp.getFoldersByName(FOLDER);
  return it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER);
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function sheet_(n) { return book_().getSheetByName(n); }
function rows_() {
  const s = sheet_('Submissions'), v = s.getDataRange().getValues(), h = v[0];
  return v.slice(1).map((r, i) => { const o = { _row: i + 2 }; h.forEach((k, j) => o[k] = r[j]); return o; });
}
function reporter_(pin) {
  const v = sheet_('Reporters').getDataRange().getValues();
  for (let i = 1; i < v.length; i++) if (String(v[i][0]).trim() === String(pin).trim() && String(v[i][5]).toLowerCase() !== 'no') return { name: v[i][1], district: v[i][3], place: v[i][4] };
  return null;
}
function clean_(t, n) { return String(t || '').replace(/[<>]/g, '').slice(0, n); }


/* ===== Google login for reporters and admins (owner 17 Dec 2026) =====
   Reporters sign in with Google at https://swipe2news.com/reporter/login.html – their Gmail, name and mobile number are saved
   in the "GReporters" sheet (private). An admin approves them once. Admins (OWNER_EMAILS + emails in the "Admins" sheet)
   approve or reject stories at https://swipe2news.com/admin/ ; approved stories go live at the next publishing run.
   The Google Client ID is public (not a secret). */
const CLIENT_ID = '302174042806-31pv74kha8e611q51h1d39pu6ha42e5n.apps.googleusercontent.com';
const OWNER_EMAILS = ['swipe2news@gmail.com'];
const GCOLS = ['email','name','phone','district','mandal','village','about','status','time','sub','note','device'];  // device: one Gmail = one phone (owner 17 Dec 2026)
function guser_(t) {
  t = String(t || ''); if (t.length < 100) return null;
  const c = CacheService.getScriptCache(), k = 'g' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, t)).slice(0, 40);
  const hit = c.get(k); if (hit) return JSON.parse(hit);
  const r = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(t), { muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) return null;
  const j = JSON.parse(r.getContentText());
  if (j.aud !== CLIENT_ID || String(j.email_verified) !== 'true' || !/accounts\.google\.com$/.test(String(j.iss))) return null;
  const u = { email: String(j.email).toLowerCase(), name: String(j.name || ''), sub: String(j.sub || '') };
  c.put(k, JSON.stringify(u), 600); return u;
}
function isAdmin_(e) { if (OWNER_EMAILS.indexOf(e) >= 0) return true; const a = sheet_('Admins'); if (!a) return false;
  return a.getDataRange().getValues().slice(1).some(r => String(r[0]).trim().toLowerCase() === e); }
function greps_() { let r = sheet_('GReporters'); if (!r) { r = book_().insertSheet('GReporters'); r.appendRow(GCOLS); r.setFrozenRows(1); } return r; }
function grows_() { const g = greps_(); if (g.getLastColumn() < GCOLS.length) g.getRange(1, 1, 1, GCOLS.length).setValues([GCOLS]); const v = g.getDataRange().getValues(); return v.slice(1).map((r, i) => { const o = { _row: i + 2 }; GCOLS.forEach((c, j) => o[c] = String(r[j])); return o; }); }
function now_() { return Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd.MM.yyyy HH:mm'); }
function notify_(subject, body) { try { MailApp.sendEmail(OWNER_EMAILS[0], subject, body); } catch (x) {} }
/* owner 18 Dec 2026: tell the reporter by email when they are approved and when their story is approved / live / not taken (free – MailApp) */
function tellRep_(email, subject, body) { email = String(email || '').trim(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return;
  try { MailApp.sendEmail({ to: email, subject: subject, body: body + '\n\n— Swipe2News టీమ్\nhttps://swipe2news.com/reporter/login.html', name: 'Swipe2News', replyTo: OWNER_EMAILS[0] }); } catch (x) {} }
function colsOk_() { const s = sheet_('Submissions'); if (s.getLastColumn() < COLS.length) s.getRange(1, 1, 1, COLS.length).setValues([COLS]); }
function gdo_(b) {   // returns a response object, or null when the action is not a Google-login action
  if (!/^g(me|join|submit|mine|list|photo|video|decide|reps|setrep|app)$/.test(String(b.action || ''))) return null;
  const u = guser_(b.token); if (!u) return { ok: false, error: 'login' };
  const admin = isAdmin_(u.email), me = grows_().find(r => r.email === u.email), dev = clean_(b.dev, 40);
  /* owner 17 Dec 2026: a reporter's Gmail works only on the first phone it signed in on (admins are not limited) */
  if (me && !admin) {
    if (me.device && dev && me.device !== dev) {
      const n = CacheService.getScriptCache(), nk = 'dv' + me._row;
      if (!n.get(nk)) { n.put(nk, '1', 21600); notify_('⚠️ Swipe2News: ' + me.name + ' – same Gmail on another phone (blocked)',
        'Gmail: ' + u.email + '\nThis Gmail tried to sign in on a second phone and was blocked.\nIf the reporter really changed phones, open https://swipe2news.com/admin/ → Reporters → "📱 ఫోన్ రీసెట్".'); }
      return { ok: false, error: 'device' };
    }
    if (!me.device && dev) greps_().getRange(me._row, GCOLS.indexOf('device') + 1).setValue(dev);
  }
  if (b.action === 'gme') return { ok: true, email: u.email, name: u.name, admin: admin,
    rep: me ? { status: me.status, name: me.name, phone: me.phone, district: me.district, mandal: me.mandal, village: me.village } : null };
  if (b.action === 'gjoin') {
    const phone = String(b.phone || '').replace(/[^\d+]/g, '');
    if (clean_(b.name, 60).length < 3 || !/^\+?\d{10,13}$/.test(phone)) return { ok: false, error: 'details' };
    const row = [u.email, clean_(b.name, 60), "'" + phone, clean_(b.district, 40), clean_(b.mandal, 40), clean_(b.village, 60), clean_(b.about, 400),
      me ? me.status : 'pending', me ? me.time : now_(), u.sub, me ? me.note : '', (me && me.device) || dev];
    if (me) greps_().getRange(me._row, 1, 1, GCOLS.length).setValues([row]); else greps_().appendRow(row);
    if (!me) notify_('🎙️ New Swipe2News reporter request – ' + clean_(b.name, 60),
      'Name: ' + clean_(b.name, 60) + '\nGmail: ' + u.email + '\nMobile: ' + phone + '\nPlace: ' + clean_(b.village, 60) + ', ' + clean_(b.mandal, 40) + ', ' + clean_(b.district, 40) +
      '\n\nApprove in the app: https://swipe2news.com/admin/');
    return { ok: true, status: me ? me.status : 'pending' };
  }
  if (b.action === 'gsubmit') {
    if (!me || me.status !== 'active') return { ok: false, error: me ? me.status : 'notreporter' };
    const text = clean_(b.text, 3000); if (text.length < 30) return { ok: false, error: 'short' };
    const id = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyMMddHHmmss') + '-' + Math.floor(Math.random() * 900 + 100);
    let photo = '', video = '';
    if (b.photo && /^data:image\/jpeg;base64,/.test(b.photo) && b.photo.length < 2800000)
      photo = folder_().createFile(Utilities.newBlob(Utilities.base64Decode(b.photo.split(',')[1]), 'image/jpeg', id + '.jpg')).getId();
    if (b.video && /^data:video\/[\w.+-]+;base64,/.test(b.video) && b.video.length < 34000000)
      video = folder_().createFile(Utilities.newBlob(Utilities.base64Decode(b.video.split(',')[1]), 'video/mp4', id + '.mp4')).getId();
    colsOk_();
    sheet_('Submissions').appendRow([id, now_(), 'G', me.name, clean_(b.district, 40) || me.district, clean_(b.place, 80) || me.mandal,
      Number(b.lat) || '', Number(b.lng) || '', clean_(b.headline, 160), text, photo, 'pending', '', '', video, u.email]);
    notify_('📰 New story from ' + me.name + ' – ' + (clean_(b.headline, 80) || text.slice(0, 60)), text.slice(0, 600) + '\n\nApprove in the app: https://swipe2news.com/admin/');
    return { ok: true, id: id, name: me.name };
  }
  if (b.action === 'gmine') return { ok: true, items: rows_().filter(r => String(r.email) === u.email).slice(-30).reverse()
    .map(r => ({ id: r.id, time: r.time, headline: r.headline || String(r.text).slice(0, 80), status: r.status, note: r.note, link: r.link })) };
  if (!admin) return { ok: false, error: 'admin' };
  if (b.action === 'glist') return { ok: true, items: rows_().slice(-80).reverse().map(r => Object.assign({}, r, { photo: r.photo ? 1 : 0, video: r.video ? 1 : 0 })) };
  if (b.action === 'gphoto') { const r = rows_().find(x => x.id === b.id); if (!r || !r.photo) return { ok: false };
    return { ok: true, data: 'data:image/jpeg;base64,' + Utilities.base64Encode(DriveApp.getFileById(r.photo).getBlob().getBytes()) }; }
  if (b.action === 'gvideo') { const r = rows_().find(x => x.id === b.id); if (!r || !r.video) return { ok: false };
    return { ok: true, url: 'https://drive.google.com/file/d/' + r.video + '/view' }; }
  if (b.action === 'gdecide') {
    const r = rows_().find(x => x.id === b.id); if (!r) return { ok: false, error: 'missing' };
    const st = b.decision === 'approve' ? 'approved' : 'rejected', s = sheet_('Submissions');
    s.getRange(r._row, COLS.indexOf('status') + 1).setValue(st); s.getRange(r._row, COLS.indexOf('note') + 1).setValue(clean_(b.note, 300) + ' · ' + u.email);
    const hd = String(r.headline || String(r.text || '').slice(0, 60));
    if (st === 'approved') tellRep_(r.email, '✅ మీ వార్త ఆమోదించబడింది – Swipe2News', 'నమస్కారం ' + (r.reporter || '') + ' గారు,\n\nమీరు పంపిన వార్త "' + hd + '" ఆమోదించబడింది. ఇది త్వరలో (గంటలోపు) Swipe2News యాప్‌లో వస్తుంది. వచ్చాక లింక్ పంపుతాం.\n\nధన్యవాదాలు 🙏');
    else tellRep_(r.email, 'ℹ️ మీ వార్త గురించి – Swipe2News', 'నమస్కారం ' + (r.reporter || '') + ' గారు,\n\nమీరు పంపిన వార్త "' + hd + '" ఈసారి ప్రచురించలేకపోయాం.' + (clean_(b.note, 300) ? '\nకారణం: ' + clean_(b.note, 300) : '') + '\n\nదయచేసి వివరాలు సరిచూసి మళ్లీ పంపండి. ధన్యవాదాలు 🙏');
    return { ok: true, status: st };
  }
  if (b.action === 'greps') {   // Google-login reporters + old join-form applications (owner 18 Dec 2026: show both in the admin panel)
    const ap = sheet_('Applications'), apps = [];
    if (ap) { const v = ap.getDataRange().getValues(), h = v[0].map(String);
      for (let i = 1; i < v.length; i++) { const o = { _row: i + 1 }; h.forEach((k, j) => o[k] = String(v[i][j] == null ? '' : v[i][j])); if (o.name) apps.push(o); } }
    return { ok: true, items: grows_().reverse().map(r => { delete r.sub; r.device = r.device ? 1 : 0; return r; }), apps: apps.reverse() };
  }
  if (b.action === 'gapp') {   // mark an old join-form application: invited / rejected
    const ap = sheet_('Applications'); if (!ap) return { ok: false, error: 'missing' };
    const row = Number(b.row), st = ['invited', 'rejected', 'new'].indexOf(b.status) >= 0 ? b.status : '';
    if (!st || row < 2 || row > ap.getLastRow()) return { ok: false, error: 'missing' };
    const h = ap.getRange(1, 1, 1, ap.getLastColumn()).getValues()[0].map(String), c = h.indexOf('status') + 1;
    if (!c) return { ok: false, error: 'missing' };
    ap.getRange(row, c).setValue(st); return { ok: true };
  }
  if (b.action === 'gsetrep') {
    const r = grows_().find(x => x.email === String(b.email || '').toLowerCase()); if (!r) return { ok: false, error: 'missing' };
    if (b.status === 'resetdevice') { greps_().getRange(r._row, GCOLS.indexOf('device') + 1).setValue('');
      greps_().getRange(r._row, GCOLS.indexOf('note') + 1).setValue(now_() + ' · phone reset · ' + u.email); return { ok: true, status: r.status, reset: true }; }
    const st = ['active', 'stopped', 'rejected'].indexOf(b.status) >= 0 ? b.status : 'pending';
    greps_().getRange(r._row, GCOLS.indexOf('status') + 1).setValue(st); greps_().getRange(r._row, GCOLS.indexOf('note') + 1).setValue(now_() + ' · ' + u.email);
    if (st === 'active' && r.status !== 'active') tellRep_(r.email, '🎉 మీరు Swipe2News రిపోర్టర్‌గా ఆమోదించబడ్డారు', 'నమస్కారం ' + (r.name || '') + ' గారు,\n\nమీ రిపోర్టర్ అభ్యర్థన ఆమోదించబడింది. ఇప్పుడు యాప్‌లో ☰ → మీరు → 🎙️ రిపోర్టర్ లాగిన్ ద్వారా మీ ఊరి వార్తలు, ఫోటోలు, వీడియోలు పంపవచ్చు.\n\nనియమాలు: నిజమైన వార్తలు మాత్రమే, మీరే తీసిన ఫోటోలు, ఎవరిపైనా ఆధారం లేని ఆరోపణలు వద్దు.\n\nస్వాగతం 🙏');
    if ((st === 'rejected' || st === 'stopped') && r.status !== st) tellRep_(r.email, 'ℹ️ మీ రిపోర్టర్ ఖాతా – Swipe2News', 'నమస్కారం ' + (r.name || '') + ' గారు,\n\n' + (st === 'rejected' ? 'ప్రస్తుతం మీ రిపోర్టర్ అభ్యర్థనను ఆమోదించలేకపోయాం.' : 'మీ రిపోర్టర్ ఖాతా ప్రస్తుతం నిలిపివేయబడింది.') + ' సందేహాలుంటే ఈ మెయిల్‌కు రిప్లై ఇవ్వండి.');
    return { ok: true, status: st };
  }
  return { ok: false, error: 'not allowed' };
}

function doPost(e) {
  let b = {}; try { b = JSON.parse(e.postData.contents); } catch (x) { return out_({ ok: false, error: 'bad request' }); }
  if (/^g(me|mine|list|photo|video|reps)$/.test(String(b.action || ''))) { try { return out_(gdo_(b)); } catch (x) { return out_({ ok: false, error: 'server' }); } }   // read-only: no lock
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const gr = gdo_(b); if (gr) return out_(gr);
    if (b.action === 'join') {   // new reporter application from https://swipe2news.com/reporter/join.html
      const phone = String(b.phone || '').replace(/\D/g, '');
      if (clean_(b.name, 60).length < 3 || !/^[6-9]\d{9}$/.test(phone) || Number(b.age) < 18) return out_({ ok: false, error: 'details' });
      let a = sheet_('Applications');
      if (!a) { a = book_().insertSheet('Applications'); a.appendRow(['time','name','phone','age','district','mandal','village','about','status','pin']); }
      const dup = a.getDataRange().getValues().some(r => String(r[2]) === phone);
      if (!dup) a.appendRow([Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd.MM.yyyy HH:mm'), clean_(b.name, 60), "'" + phone, Number(b.age) || '',
        clean_(b.district, 40), clean_(b.mandal, 40), clean_(b.village, 60), clean_(b.about, 400), 'new', '']);
      return out_({ ok: true });
    }
    if (b.action === 'submit') {
      const rep = reporter_(b.pin); if (!rep) return out_({ ok: false, error: 'pin' });
      const text = clean_(b.text, 3000); if (text.length < 30) return out_({ ok: false, error: 'short' });
      const id = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyMMddHHmmss') + '-' + Math.floor(Math.random() * 900 + 100);
      let photo = '';
      if (b.photo && /^data:image\/jpeg;base64,/.test(b.photo) && b.photo.length < 2800000) {
        const blob = Utilities.newBlob(Utilities.base64Decode(b.photo.split(',')[1]), 'image/jpeg', id + '.jpg');
        photo = folder_().createFile(blob).getId();
      }
      sheet_('Submissions').appendRow([id, Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd.MM.yyyy HH:mm'), String(b.pin), rep.name,
        clean_(b.district, 40) || rep.district, clean_(b.place, 80) || rep.place, Number(b.lat) || '', Number(b.lng) || '',
        clean_(b.headline, 160), text, photo, 'pending', '', '']);
      return out_({ ok: true, id: id, name: rep.name });
    }
    if (b.action === 'list' && b.key === EDITOR_KEY) {
      return out_({ ok: true, items: rows_().slice(-60).reverse() });  // newest first; photos load one by one with "photo"
    }
    if (b.action === 'photo' && b.key === EDITOR_KEY) {
      const r = rows_().find(x => x.id === b.id); if (!r || !r.photo) return out_({ ok: false });
      return out_({ ok: true, data: 'data:image/jpeg;base64,' + Utilities.base64Encode(DriveApp.getFileById(r.photo).getBlob().getBytes()) });
    }
    if (b.action === 'decide' && b.key === EDITOR_KEY) {
      const r = rows_().find(x => x.id === b.id); if (!r) return out_({ ok: false, error: 'missing' });
      const st = b.decision === 'approve' ? 'approved' : 'rejected';
      const s = sheet_('Submissions'); s.getRange(r._row, COLS.indexOf('status') + 1).setValue(st); s.getRange(r._row, COLS.indexOf('note') + 1).setValue(clean_(b.note, 300));
      return out_({ ok: true, status: st });
    }
    if (b.action === 'approved' && b.key === BOT_KEY) {
      const items = rows_().filter(r => r.status === 'approved' ||
          (AUTO_APPROVE && r.status === 'pending' && String(r.note || '').indexOf('🤖') !== 0)).map(r => Object.assign({}, r,
        { auto: r.status === 'pending', photo_data: r.photo ? Utilities.base64Encode(DriveApp.getFileById(r.photo).getBlob().getBytes()) : '' }));
      return out_({ ok: true, items: items });
    }
    if (b.action === 'video' && b.key === BOT_KEY) {   // the publishing task fetches a reporter's video by story id
      const r = rows_().find(x => x.id === b.id); if (!r || !r.video) return out_({ ok: false });
      return out_({ ok: true, data: Utilities.base64Encode(DriveApp.getFileById(r.video).getBlob().getBytes()) });
    }
    if (b.action === 'published' && b.key === BOT_KEY) {
      const r = rows_().find(x => x.id === b.id); if (!r) return out_({ ok: false });
      const s = sheet_('Submissions'); s.getRange(r._row, COLS.indexOf('status') + 1).setValue('published'); s.getRange(r._row, COLS.indexOf('link') + 1).setValue(clean_(b.link, 200));
      if (r.status !== 'published') tellRep_(r.email, '📰 మీ వార్త Swipe2News లో వచ్చింది!', 'నమస్కారం ' + (r.reporter || '') + ' గారు,\n\nమీ వార్త "' + String(r.headline || String(r.text || '').slice(0, 60)) + '" ఇప్పుడు Swipe2News యాప్‌లో ఉంది 🎉\n\n👉 ' + (clean_(b.link, 200) || 'https://swipe2news.com') + '\n\nఈ లింక్‌ను మీ WhatsApp గ్రూపుల్లో షేర్ చేయండి. ధన్యవాదాలు 🙏');
      return out_({ ok: true });
    }
    if (b.action === 'needseditor' && b.key === BOT_KEY) {   // auto-approve screen said "editor must check" – keep pending, stop re-sending it
      const r = rows_().find(x => x.id === b.id); if (!r || r.status !== 'pending') return out_({ ok: false });
      sheet_('Submissions').getRange(r._row, COLS.indexOf('note') + 1).setValue('🤖 ఎడిటర్ పరిశీలన అవసరం: ' + clean_(b.reason, 200));
      return out_({ ok: true });
    }
    if (b.action === 'hold' && b.key === BOT_KEY) {   // news task: [{risk, story}] – story = the full Swipe2News story object
      const s = review_(), have = new Set(rrows_().map(r => String(r.url)));
      let added = 0;
      (Array.isArray(b.items) ? b.items : []).slice(0, 40).forEach(it => {
        const st = it && it.story; if (!st || !st.h) return;
        const url = String(st.url || ''); if (url && have.has(url)) return; have.add(url);
        const id = 'r' + Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyMMddHHmmss') + '-' + Math.floor(Math.random() * 900 + 100);
        s.appendRow([id, Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd.MM.yyyy HH:mm'), clean_(it.risk, 200), clean_(st.h, 200),
          clean_(st.src, 80), url.slice(0, 500), JSON.stringify(st).slice(0, 45000), 'pending', '', '']);
        added++;
      });
      return out_({ ok: true, added: added });
    }
    if (b.action === 'reviewlist' && b.key === EDITOR_KEY) {
      return out_({ ok: true, items: rrows_().slice(-60).reverse().map(r => { let st = {}; try { st = JSON.parse(r.story); } catch (x) {} return Object.assign({}, r, { story: st }); }) });
    }
    if (b.action === 'reviewdecide' && b.key === EDITOR_KEY) {
      const r = rrows_().find(x => x.id === b.id); if (!r) return out_({ ok: false, error: 'missing' });
      const st = b.decision === 'approve' ? 'approved' : 'rejected', s = review_();
      s.getRange(r._row, RCOLS.indexOf('status') + 1).setValue(st); s.getRange(r._row, RCOLS.indexOf('note') + 1).setValue(clean_(b.note, 300));
      return out_({ ok: true, status: st });
    }
    if (b.action === 'reviewapproved' && b.key === BOT_KEY) {
      return out_({ ok: true, items: rrows_().filter(r => r.status === 'approved').map(r => { let st = {}; try { st = JSON.parse(r.story); } catch (x) {} return { id: r.id, risk: r.risk, note: r.note, story: st }; }) });
    }
    if (b.action === 'reviewpublished' && b.key === BOT_KEY) {
      const r = rrows_().find(x => x.id === b.id); if (!r) return out_({ ok: false });
      const s = review_(); s.getRange(r._row, RCOLS.indexOf('status') + 1).setValue('published'); s.getRange(r._row, RCOLS.indexOf('link') + 1).setValue(clean_(b.link, 200));
      return out_({ ok: true });
    }
    if (b.action === 'offphoto' && b.key === EDITOR_KEY) {   // editor attaches an official photo to a published story
      const src = String(b.srcurl || ''); if (!/^https:\/\//.test(src)) return out_({ ok: false, error: 'source link (https) required' });
      if (!b.sid || !b.data || !b.credit) return out_({ ok: false, error: 'missing' });
      const LIC = ['Official press release – media use', 'Written permission from the owner', 'Paid / written licence', 'Creative Commons / public domain (licence checked)'];
      if (LIC.indexOf(String(b.licence || '')) < 0) return out_({ ok: false, error: 'permission basis required (a social-media post alone is not permission)' });
      const id = 'o' + Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyMMddHHmmss') + '-' + Math.floor(Math.random() * 900 + 100);
      const bytes = Utilities.base64Decode(String(b.data).replace(/^data:image\/\w+;base64,/, ''));
      if (bytes.length > 4 * 1024 * 1024) return out_({ ok: false, error: 'photo too big' });
      const f = folder_().createFile(Utilities.newBlob(bytes, 'image/jpeg', id + '.jpg'));
      photos_().appendRow([id, Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd.MM.yyyy HH:mm'), clean_(b.sid, 40), clean_(b.headline, 200),
        clean_(b.credit, 80), clean_(b.person, 80), clean_(b.party, 60), src.slice(0, 500), f.getId(), 'approved', '', '', String(b.licence)]);
      return out_({ ok: true, id: id });
    }
    if (b.action === 'offphotolist' && b.key === EDITOR_KEY) {
      return out_({ ok: true, items: prows_().slice(-40).reverse().map(r => Object.assign({}, r, { photo: '' })) });
    }
    if (b.action === 'offphotos' && b.key === BOT_KEY) {
      return out_({ ok: true, items: prows_().filter(r => r.status === 'approved').map(r => Object.assign({}, r,
        { photo_data: r.photo ? Utilities.base64Encode(DriveApp.getFileById(r.photo).getBlob().getBytes()) : '' })) });
    }
    if (b.action === 'offphotodone' && b.key === BOT_KEY) {   // status: published | rejected (note says why)
      const r = prows_().find(x => x.id === b.id); if (!r) return out_({ ok: false });
      const s = photos_(); s.getRange(r._row, OCOLS.indexOf('status') + 1).setValue(b.status === 'published' ? 'published' : 'rejected');
      s.getRange(r._row, OCOLS.indexOf('note') + 1).setValue(clean_(b.note, 200)); s.getRange(r._row, OCOLS.indexOf('link') + 1).setValue(clean_(b.link, 200));
      return out_({ ok: true });
    }
    return out_({ ok: false, error: 'not allowed' });
  } finally { lock.releaseLock(); }
}

function doGet() { return out_({ ok: true, service: 'Swipe2News newsroom' }); }
