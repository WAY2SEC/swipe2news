#!/usr/bin/env python3
"""Village Heritage Lab – publishing toolkit (stdlib only, GitHub Pages friendly).

Heritage records are permanent: nothing here ever trims, rotates or rewrites the whole archive.
Every command changes only the record(s) named, plus that record's row in heritage/villages.json
and heritage/coverage-register.csv.

  python3 tools/heritage/heritage.py validate                 # check every record (CI runs this)
  python3 tools/heritage/heritage.py reindex                  # rebuild index rows from records (after a schema change)
  python3 tools/heritage/heritage.py add heritage/_incoming/*.json
                                                             # daily: add new locations (as draft/review)
  python3 tools/heritage/heritage.py correct TS-000001 file.json --note "What changed and why"
                                                             # replace a record; old version kept in heritage/history/
  python3 tools/heritage/heritage.py approve TS-000001 --by "Editor name"
  python3 tools/heritage/heritage.py publish TS-000001 --by "Editor name"
  python3 tools/heritage/heritage.py withdraw TS-000001 --by "Editor name" --reason "..."

Status flow: draft → review → approved → published (→ withdrawn). The app shows only "published".
Exit code 1 on any error, so a workflow stops before committing.
"""
import argparse, csv, datetime as dt, json, re, sys, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
H = ROOT / 'heritage'
INDEX = H / 'villages.json'
REGISTER = H / 'coverage-register.csv'
CREDITS = H / 'photographs' / 'credits.json'
STATE_DIR = {'TS': 'telangana', 'AP': 'andhra-pradesh'}
# Nigeria: one folder, state kept in the record (ISO 3166-2:NG codes, FC = FCT Abuja)
NG_STATES = set('AB AD AK AN BA BY BE BO CR DE EB ED EK EN FC GO IM JI KD KN KT KE KO KW LA NA NI OG ON OS OY PL RI SO TA YO ZA'.split())
def is_ng(r): return (r.get('admin', {}).get('country') == 'NG') or str(r.get('id', '')).startswith('NG-')
def folder(r): return 'nigeria' if is_ng(r) else STATE_DIR.get(r.get('admin', {}).get('state', {}).get('code'))
STATUSES = ['draft', 'review', 'approved', 'published', 'withdrawn']
CLAIM = {'documented', 'tradition', 'legend', 'unverified'}
SCOPE = {'village', 'town', 'mandal', 'district', 'state', 'nearby'}
TYPES = {'revenue_village', 'gram_panchayat', 'municipality', 'municipal_corporation', 'census_town', 'mandal_hq', 'hamlet',
         'community', 'village', 'town', 'city', 'lga_hq'}   # last five: Nigeria
SRC_TYPES = {'official', 'secondary', 'news', 'unreviewed', 'community'}
PHOTO_TYPES = {'original', 'press', 'licensed', 'cc', 'public-domain'}
FIELD_ST = {'verified', 'secondary', 'unverified', 'not_verified'}
TE = re.compile(r'[ఀ-౿]')
ID = re.compile(r'^(TS|AP|NG)-\d{6}$')
SECTIONS = ['history', 'culture', 'monuments', 'occupations', 'personalities', 'legends', 'awaiting_review']
REG_COLS = ['id', 'state', 'district', 'mandal', 'name_en', 'name_te', 'type', 'status', 'version', 'researched_on',
            'last_checked', 'approved_by', 'published_on', 'hero_photo_cleared', 'posters_ready', 'notes']

today = lambda: dt.date.today().isoformat()
load = lambda p: json.loads(Path(p).read_text(encoding='utf-8'))
def save(p, d): Path(p).write_text(json.dumps(d, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

# ---------- duplicate detection ----------
def norm(name):
    """Spelling-tolerant key: Alair / Aler / Aleru / Alēru -> 'aler'; Lepaakshi -> 'lepakshi'."""
    s = unicodedata.normalize('NFKD', str(name)).encode('ascii', 'ignore').decode().lower()
    s = re.sub(r'\b(village|town|gram|grama|mandal|municipality)\b', '', s)
    s = re.sub(r'[^a-z]', '', s)
    for a, b in (('aa', 'a'), ('ee', 'i'), ('ii', 'i'), ('oo', 'u'), ('uu', 'u'), ('ai', 'e'), ('th', 't'), ('dh', 'd'), ('w', 'v'), ('y', 'i')):
        s = s.replace(a, b)
    s = re.sub(r'(.)\1+', r'\1', s)           # double letters
    s = re.sub(r'pali$', 'pale', s); s = re.sub(r'peta$', 'pet', s); s = re.sub(r'guda$', 'gudem', s)   # -palli/-palle, -peta/-pet
    return re.sub(r'u$', '', s) or s          # Telugu final -u (Aleru → Aler)

def name_keys(rec):
    n = rec['names']
    return {norm(x) for x in [n.get('en', '')] + n.get('alt', []) + n.get('historical', []) if x}

def local(r):
    a = r['admin']; return a.get('lga') if is_ng(r) else a.get('mandal')

def duplicates(rec, others):
    """Errors: same id / same LGD code / same place+name in the same mandal. Warnings: same name elsewhere."""
    errs, warns = [], []
    a = rec['admin']; keys = name_keys(rec)
    for o in others:
        if o['id'] == rec['id']:
            continue
        oa = o['admin']
        if a['lgd'].get('code') and a['lgd'].get('code') == oa['lgd'].get('code'):
            errs.append(f"same LGD code {a['lgd']['code']} as {o['id']}")
        if keys & name_keys(o):
            same_place = is_ng(rec) == is_ng(o) and a['state']['code'] == oa['state']['code'] and local(rec)['en'] == local(o)['en'] and (is_ng(rec) or a['district']['en'] == oa['district']['en'])
            if same_place:
                errs.append(f"duplicate of {o['id']} ({o['names']['en']}, same mandal)")
            else:
                warns.append(f"same-name place as {o['id']} ({o['names']['en']}, {local(o)['en']}) – show the local area and state everywhere")
    return errs, warns

# ---------- validation ----------
def credits():
    try:
        return {k: v for k, v in load(CREDITS).items() if not k.startswith('_')}
    except FileNotFoundError:
        return {}

def check(rec, for_status=None):
    """Return (errors, warnings). for_status = the status the record must qualify for (approve/publish gates)."""
    E, W = [], []
    e = E.append
    st = for_status or rec.get('status')
    if rec.get('schema') != 's2n.heritage.v1': e('schema must be s2n.heritage.v1')
    if not ID.match(rec.get('id', '')): e(f"id {rec.get('id')!r} must look like TS-000001 / AP-000001")
    if rec.get('status') not in STATUSES: e(f"status {rec.get('status')!r} not allowed")
    if not isinstance(rec.get('version'), int) or rec['version'] < 1: e('version must be an integer ≥ 1')
    n = rec.get('names', {})
    if not n.get('en'): e('names.en required')
    a = rec.get('admin', {})
    ng = is_ng(rec)
    if ng:
        if a.get('country') != 'NG' or not str(rec.get('id', '')).startswith('NG-'): e('Nigeria records need id NG-000000 and admin.country "NG"')
        if a.get('state', {}).get('code') not in NG_STATES: e('admin.state.code must be a Nigerian state code (e.g. LA, OY, FC)')
        if not a.get('lga', {}).get('en'): e('admin.lga.en (Local Government Area) required')
        if n.get('te'): e('Nigeria records must not carry Telugu names')
    else:
        if not TE.search(n.get('te', '')): e('names.te must be in Telugu script')
        if a.get('state', {}).get('code') not in STATE_DIR: e('admin.state.code must be TS or AP')
        elif not rec['id'].startswith(a['state']['code']): e('id prefix must match the state code')
        for k in ('district', 'mandal'):
            if not a.get(k, {}).get('en') or not TE.search(a.get(k, {}).get('te', '')): e(f'admin.{k} needs en and Telugu te')
    if a.get('type') not in TYPES: e(f"admin.type {a.get('type')!r} not allowed")
    lgd = a.get('lgd', {})
    if lgd.get('code') is not None and not re.fullmatch(r'\d{3,8}', str(lgd['code'])): e('admin.lgd.code must be the numeric LGD code')
    if lgd.get('code') and lgd.get('status') != 'verified': W.append('LGD code present but not marked verified')
    src_ids = set()
    for s in rec.get('sources', []):
        src_ids.add(s.get('id'))
        for k in ('id', 'title', 'publisher', 'url', 'type', 'accessed'):
            if not s.get(k): e(f"source {s.get('id')} missing {k}")
        if s.get('type') not in SRC_TYPES: e(f"source {s.get('id')} has bad type")
        if not str(s.get('url', '')).startswith('https://'): e(f"source {s.get('id')} url must start with https://")
    def refs(obj, where):
        for r in obj.get('src', []) or []:
            if r not in src_ids: e(f'{where}: unknown source {r}')
    for f in ('pin', 'geo', 'population', 'area_ha'):
        v = rec.get(f)
        if not v: continue
        if v.get('status') not in FIELD_ST: e(f'{f}.status invalid')
        if v.get('value') is not None and not v.get('src'): e(f'{f} has a value but no source')
        refs(v, f)
    p = rec.get('population')
    if p and p.get('value') is not None and not p.get('year'): e('population needs its census year')
    for k in ('lgd', 'census2011'):
        refs(a.get(k, {}), f'admin.{k}')
    for sec in SECTIONS:
        for i, c in enumerate(rec.get(sec, [])):
            w = f'{sec}[{i}]'
            if c.get('status') not in CLAIM: e(f'{w}: bad status')
            if c.get('scope') not in SCOPE: e(f'{w}: bad scope')
            if not c.get('en'): e(f'{w}: needs en')
            if not ng and not TE.search(c.get('te', '')): e(f'{w}: needs Telugu te')
            if c.get('status') in ('documented', 'tradition', 'legend') and not c.get('src'): e(f'{w}: {c["status"]} item needs a source')
            if sec == 'legends' and c.get('status') not in ('legend', 'tradition'): e(f'{w}: legends must be labelled legend/tradition')
            if sec != 'legends' and sec != 'awaiting_review' and c.get('status') in ('legend', 'unverified'): e(f'{w}: {c["status"]} item belongs in legends/awaiting_review')
            refs(c, w)
    for t in rec.get('timeline', []):
        if t.get('status') not in CLAIM: e(f"timeline {t.get('year')}: bad status")
        if t.get('status') == 'documented' and not t.get('src'): e(f"timeline {t.get('year')}: documented needs source")
        refs(t, f"timeline {t.get('year')}")
    cr = credits()
    photos = ([rec['hero_photo']] if rec.get('hero_photo') else []) + list(rec.get('photos', []))
    for ph in photos:
        c = cr.get(Path(ph).name)
        if not (ROOT / 'heritage' / 'photographs' / Path(ph).name).exists(): e(f'photo {ph} file missing')
        if not c: e(f'photo {ph} has no entry in photographs/credits.json')
        elif c.get('type') not in PHOTO_TYPES: e(f'photo {ph}: type {c.get("type")!r} not allowed for real-place photos')
        elif c.get('photoreal_ai'): e(f'photo {ph}: AI scenery cannot be used as a real photograph')
        elif st in ('approved', 'published') and c.get('status') != 'verified': e(f'photo {ph}: licence not verified')
        elif c.get('status') != 'verified': W.append(f'photo {ph}: licence pending')
    v = rec.get('verification', {})
    if not re.fullmatch(r'\d{4}-\d{2}-\d{2}', v.get('last_checked') or ''): e('verification.last_checked must be YYYY-MM-DD')
    if st in ('approved', 'published'):
        # Text must be checked before a place goes live. Photos and posters may follow later (owner, 14 Dec 2026):
        # the app shows a labelled "coming soon" frame until a verified photo / approved poster is added.
        chk = v.get('checks') or {}
        need = {'sources', 'english_review'} | (set() if is_ng(rec) else {'telugu_review'})
        missing = sorted(k for k in need if not chk.get(k))
        if missing: e('editorial checks not complete: ' + ', '.join(missing))
        for k in ('photos', 'posters'):
            if not chk.get(k): W.append(f'{k} still pending – shown as "coming soon" in the app')
        if rec.get('awaiting_review'): W.append(f"{len(rec['awaiting_review'])} item(s) awaiting review – never shown to readers until verified and moved")
    if st == 'published':
        need = ['en'] if is_ng(rec) else ['te', 'en']          # Nigeria: English poster only
        gs = rec.get('infographics') or {}
        for lang in need:
            if lang not in gs: W.append(f'{lang} poster slot missing – add it to infographics')
        for lang, g in gs.items():
            if g.get('status') == 'approved' and not (ROOT / (g.get('file') or '')).exists():
                e(f'{lang} poster marked approved but the file is missing ({g.get("file")})')
            elif g.get('status') != 'approved': W.append(f'{lang} poster not approved yet – shown as "coming soon"')
        if not rec.get('hero_photo'): W.append('no hero photograph – the app shows a labelled empty frame')
    if rec.get('status') == 'published' and not v.get('approved_by'): e('published record has no approved_by')
    return E, W

def all_records():
    out = {}
    for d in list(STATE_DIR.values()) + ['nigeria']:
        for f in sorted((H / d).glob('*.json')):
            r = load(f); out[r.get('id', f.name)] = (f, r)
    return out

def validate_all(verbose=True):
    recs = all_records(); idx = load(INDEX); errs = 0
    ids_in_index = [r['id'] for r in idx['records']]
    if len(ids_in_index) != len(set(ids_in_index)): print('ERROR index: duplicate ids'); errs += 1
    for rid, (f, r) in recs.items():
        E, W = check(r)
        dE, dW = duplicates(r, [x for _, x in recs.values()])
        E += dE; W += dW
        row = next((x for x in idx['records'] if x['id'] == rid), None)
        if not row: E.append('not listed in heritage/villages.json')
        elif row['status'] != r['status'] or row['version'] != r['version']: E.append('index row out of date (status/version) – run the script, do not hand-edit')
        if f.parent.name != folder(r): E.append(f'file must live in heritage/{folder(r)}/')
        for x in E: print(f'ERROR {rid}: {x}'); errs += 1
        if verbose:
            for x in W: print(f'warn  {rid}: {x}')
    for row in idx['records']:
        if row['id'] not in recs: print(f"ERROR index: {row['id']} has no profile file"); errs += 1
    print(f'{len(recs)} records checked: ' + ('OK' if not errs else f'{errs} error(s)'))
    return errs

# ---------- writing (always one record at a time) ----------
def index_row(r, path):
    a = r['admin']; ng = is_ng(r)
    row = {'id': r['id'], 'country': 'NG' if ng else 'IN', 'slug': r['slug'], 'status': r['status'], 'version': r['version'], 'te': r['names'].get('te', ''), 'en': r['names']['en'],
            'alt': r['names'].get('alt', []), 'state': a['state']['code'], 'state_name': {k: v for k, v in a['state'].items() if k != 'code'},
            **({'lga': a['lga']} if ng else {'district': a['district'], 'mandal': a['mandal']}),
            'type': r['admin']['type'], 'file': str(path.relative_to(ROOT)).replace('\\', '/'),
            'thumb': r.get('thumb'), 'updated': today()}
    return row

def upsert_index(r, path):
    idx = load(INDEX); row = index_row(r, path)
    for i, x in enumerate(idx['records']):
        if x['id'] == r['id']: idx['records'][i] = row; break
    else: idx['records'].append(row)
    idx['updated'] = today(); save(INDEX, idx)

def upsert_register(r):
    rows = list(csv.DictReader(REGISTER.open(encoding='utf-8'))) if REGISTER.exists() else []
    v = r['verification']; g = r.get('infographics', {})
    new = {'id': r['id'], 'state': r['admin']['state']['code'], 'district': (r['admin'].get('district') or {}).get('en', ''), 'mandal': local(r)['en'],
           'name_en': r['names']['en'], 'name_te': r['names'].get('te', ''), 'type': r['admin']['type'], 'status': r['status'], 'version': r['version'],
           'researched_on': next((x['date'] for x in r.get('revisions', []) if x.get('type') == 'created'), today()), 'last_checked': v.get('last_checked', ''),
           'approved_by': v.get('approved_by') or '', 'published_on': v.get('published_on') or '',
           'hero_photo_cleared': 'yes' if r.get('hero_photo') and credits().get(Path(r['hero_photo']).name, {}).get('status') == 'verified' else 'no',
           'posters_ready': 'yes' if all(x.get('status') == 'approved' for x in g.values()) and g else 'no', 'notes': ''}
    old = next((x for x in rows if x['id'] == r['id']), None)
    if old: new['notes'] = old.get('notes', ''); rows[rows.index(old)] = new
    else: rows.append(new)
    with REGISTER.open('w', encoding='utf-8', newline='') as fh:
        w = csv.DictWriter(fh, fieldnames=REG_COLS); w.writeheader(); w.writerows(rows)

def keep_history(path, r):
    d = H / 'history' / r['id']; d.mkdir(parents=True, exist_ok=True)
    save(d / f"v{r['version']}.json", r)

def free_path(r):
    """aler.json for the first place with that name; aler-<local-area>.json (then <ID>.json) for later same-name places.
    Never returns a file that holds another record."""
    base = re.sub(r'[^a-z0-9]+', '-', r['names']['en'].lower()).strip('-') or r['id'].lower()
    area = re.sub(r'[^a-z0-9]+', '-', local(r)['en'].lower()).strip('-')
    for name in (base, f'{base}-{area}', r['id'].lower()):
        p = H / folder(r) / f'{name}.json'
        if not p.exists() or load(p).get('id') == r['id']:
            return p
    raise SystemExit(f'ERROR: no free file name for {r["id"]}')

def write_record(r, note, kind, path=None):
    path = path or free_path(r)
    save(path, r); upsert_index(r, path); upsert_register(r)
    return path

def find(rid):
    recs = all_records()
    if rid not in recs: sys.exit(f'ERROR: no record {rid}')
    return recs[rid]

def cmd_add(files):
    recs = all_records(); bad = 0
    for fn in files:
        r = load(fn)
        if r.get('id') in recs: print(f'ERROR {fn}: {r["id"]} already exists – use "correct" to change it'); bad += 1; continue
        r['status'] = r.get('status') if r.get('status') in ('draft', 'review') else 'draft'   # new records never arrive approved
        r.setdefault('version', 1); r.setdefault('revisions', [{'version': 1, 'date': today(), 'type': 'created', 'note': 'Added by daily Heritage Lab run'}])
        E, W = check(r); dE, dW = duplicates(r, [x for _, x in recs.values()])
        for x in E + dE: print(f'ERROR {r.get("id")}: {x}')
        for x in W + dW: print(f'warn  {r.get("id")}: {x}')
        if E or dE: bad += 1; continue
        p = write_record(r, 'added', 'created'); recs[r['id']] = (p, r)
        print(f'added {r["id"]} → {p.relative_to(ROOT)}')
    return 1 if bad else 0

def cmd_correct(rid, fn, note, by):
    path, old = find(rid); new = load(fn)
    if new.get('id') != rid: sys.exit('ERROR: the corrected file must keep the same id')
    keep_history(path, old)
    new['version'] = old['version'] + 1
    new['status'] = 'review' if old['status'] in ('approved', 'published') else old['status']   # a changed record must be re-approved
    new['revisions'] = old.get('revisions', []) + [{'version': new['version'], 'date': today(), 'type': 'correction', 'note': note, 'by': by}]
    new.setdefault('verification', {})['approved_by'] = None if new['status'] == 'review' else new['verification'].get('approved_by')
    E, W = check(new); dE, _ = duplicates(new, [x for k, (_, x) in all_records().items() if k != rid])
    for x in E + dE: print(f'ERROR {rid}: {x}')
    if E or dE: return 1
    write_record(new, note, 'correction', path)
    print(f'corrected {rid}: v{old["version"]} kept in heritage/history/{rid}/, now v{new["version"]} ({new["status"]})'); return 0

def cmd_status(rid, target, by, reason=None):
    path, r = find(rid)
    order = {'approve': ('approved', ('review', 'draft')), 'publish': ('published', ('approved',)), 'withdraw': ('withdrawn', tuple(STATUSES))}
    new_status, allowed_from = order[target]
    if r['status'] not in allowed_from: print(f'ERROR {rid}: cannot {target} a record that is {r["status"]}'); return 1
    if target != 'withdraw':
        E, W = check(r, for_status=new_status)
        for x in W: print(f'warn  {rid}: {x}')
        if E:
            for x in E: print(f'ERROR {rid}: {x}')
            print(f'{rid} stays {r["status"]}.'); return 1
    elif not reason: print('ERROR: withdraw needs --reason'); return 1
    keep_history(path, r)
    r['status'] = new_status; r['version'] += 1
    v = r['verification']
    if target == 'approve': v['approved_by'], v['approved_on'] = by, today()
    if target == 'publish': v['published_on'] = today()
    r['revisions'].append({'version': r['version'], 'date': today(), 'type': target, 'by': by, **({'note': reason} if reason else {})})
    write_record(r, target, target, path)
    print(f'{rid} is now {new_status} (v{r["version"]})'); return 0

def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = ap.add_subparsers(dest='cmd', required=True)
    sp.add_parser('validate'); sp.add_parser('reindex', help='rebuild index rows from the records (no record changes)')
    a = sp.add_parser('add'); a.add_argument('files', nargs='+')
    c = sp.add_parser('correct'); c.add_argument('id'); c.add_argument('file'); c.add_argument('--note', required=True); c.add_argument('--by', default='editor')
    for k in ('approve', 'publish', 'withdraw'):
        x = sp.add_parser(k); x.add_argument('id'); x.add_argument('--by', required=True)
        if k == 'withdraw': x.add_argument('--reason', required=True)
    o = ap.parse_args(argv)
    if o.cmd == 'validate': return 1 if validate_all() else 0
    if o.cmd == 'reindex':
        idx = load(INDEX); idx['records'] = [dict(index_row(r, p), updated=next((x['updated'] for x in idx['records'] if x['id'] == r['id']), today())) for p, r in all_records().values()]
        save(INDEX, idx); print(f"{len(idx['records'])} index rows rebuilt"); return 0
    if o.cmd == 'add': return cmd_add(o.files) or (1 if validate_all(verbose=False) else 0)
    if o.cmd == 'correct': return cmd_correct(o.id, o.file, o.note, o.by)
    return cmd_status(o.id, o.cmd, o.by, getattr(o, 'reason', None))

if __name__ == '__main__':
    sys.exit(main())
