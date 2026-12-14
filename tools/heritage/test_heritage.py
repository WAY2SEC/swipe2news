#!/usr/bin/env python3
"""Tests for tools/heritage/heritage.py. Each test runs in a temporary copy of heritage/ – real records are never touched."""
import copy, hashlib, json, shutil, subprocess, sys, tempfile
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
PASS = FAIL = 0

def sandbox():
    t = Path(tempfile.mkdtemp())
    shutil.copytree(REPO / 'heritage', t / 'heritage')
    (t / 'tools').mkdir(); shutil.copytree(REPO / 'tools' / 'heritage', t / 'tools' / 'heritage')
    return t

def run(t, *args):
    r = subprocess.run([sys.executable, str(t / 'tools/heritage/heritage.py'), *args], capture_output=True, text=True, cwd=t)
    return r.returncode, r.stdout + r.stderr

def rec(t, rel): return json.loads((t / rel).read_text(encoding='utf-8'))
def put(t, rel, d): (t / rel).parent.mkdir(parents=True, exist_ok=True); (t / rel).write_text(json.dumps(d, ensure_ascii=False, indent=2), encoding='utf-8')
def sha(p): return hashlib.sha256(Path(p).read_bytes()).hexdigest()

def test(name, cond, out=''):
    global PASS, FAIL
    if cond: PASS += 1; print(f'PASS {name}')
    else: FAIL += 1; print(f'FAIL {name}\n{out}')

def new_record(t, rid, en, te, mandal=('Alair', 'ఆలేరు')):
    r = copy.deepcopy(rec(t, 'heritage/telangana/aler.json'))
    r.update(id=rid, slug=en.lower() + '-test', status='draft', version=1)
    r['names'] = {'te': te, 'en': en, 'alt': [], 'historical': []}
    r['admin']['mandal'] = {'en': mandal[0], 'te': mandal[1]}
    r.pop('revisions', None)
    return r

def as_draft(t):
    """Gate tests start from a draft copy of Aler (the real Aler is published), checks reset."""
    r = rec(t, 'heritage/telangana/aler.json'); r['status'] = 'draft'
    for k in r['verification']['checks']: r['verification']['checks'][k] = False
    r['verification'].update(approved_by=None, approved_on=None, published_on=None)
    put(t, 'heritage/telangana/aler.json', r); run(t, 'reindex'); return t

def ready_for_approval(r):
    for k in r['verification']['checks']: r['verification']['checks'][k] = True
    r['awaiting_review'] = []
    return r

# 1 real data validates
t = sandbox(); c, o = run(t, 'validate'); test('real Aler and Lepakshi records validate', c == 0 and 'OK' in o, o)

# 2 duplicate by spelling in the same mandal is refused
t = sandbox(); put(t, 'heritage/_incoming/x.json', new_record(t, 'TS-000002', 'Alair', 'ఆలేరు'))
c, o = run(t, 'add', 'heritage/_incoming/x.json'); test('duplicate (Alair = Aler, same mandal) refused', c == 1 and 'duplicate of TS-000001' in o, o)

# 3 same name in another mandal is allowed with a warning
t = sandbox(); put(t, 'heritage/_incoming/x.json', new_record(t, 'TS-000002', 'Aleru', 'ఆలేరు', ('Other', 'ఇతర')))
c, o = run(t, 'add', 'heritage/_incoming/x.json'); test('same name, other mandal: added with warning', c == 0 and 'same-name place' in o and 'added TS-000002' in o, o)

# 4 incremental: adding a record leaves the other records byte-identical
t = sandbox(); before = sha(t / 'heritage/andhra-pradesh/lepakshi.json'), sha(t / 'heritage/telangana/aler.json')
put(t, 'heritage/_incoming/x.json', new_record(t, 'TS-000002', 'Kolanupaka', 'కొలనుపాక'))
c, o = run(t, 'add', 'heritage/_incoming/x.json'); after = sha(t / 'heritage/andhra-pradesh/lepakshi.json'), sha(t / 'heritage/telangana/aler.json')
idx = rec(t, 'heritage/villages.json')
test('add is incremental (other records untouched, index grows by one)', c == 0 and before == after and len(idx['records']) == 3, o)

# 5 documented claim without a source is refused
t = sandbox(); r = new_record(t, 'TS-000002', 'Kolanupaka', 'కొలనుపాక'); r['history'][0]['src'] = []
put(t, 'heritage/_incoming/x.json', r); c, o = run(t, 'add', 'heritage/_incoming/x.json')
test('documented item without source refused', c == 1 and 'needs a source' in o, o)

# 6 existing id cannot be re-added
t = sandbox(); put(t, 'heritage/_incoming/x.json', rec(t, 'heritage/telangana/aler.json'))
c, o = run(t, 'add', 'heritage/_incoming/x.json'); test('existing id cannot be added again', c == 1 and 'already exists' in o, o)

# 7 approval gate: incomplete checks keep the draft
t = as_draft(sandbox()); c, o = run(t, 'approve', 'TS-000001', '--by', 'Test Editor')
test('approve refused while checks incomplete', c == 1 and 'stays draft' in o and rec(t, 'heritage/telangana/aler.json')['status'] == 'draft', o)

# 8 approval works when ready; old version kept in history; index updated
t = as_draft(sandbox()); v0 = rec(t, 'heritage/telangana/aler.json')['version']; put(t, 'heritage/telangana/aler.json', ready_for_approval(rec(t, 'heritage/telangana/aler.json')))
c, o = run(t, 'approve', 'TS-000001', '--by', 'Test Editor'); r = rec(t, 'heritage/telangana/aler.json')
row = [x for x in rec(t, 'heritage/villages.json')['records'] if x['id'] == 'TS-000001'][0]
test('approve when ready: approved, v2, history v1 kept, index synced',
     c == 0 and r['status'] == 'approved' and r['version'] == v0 + 1 and (t / f'heritage/history/TS-000001/v{v0}.json').exists() and row['status'] == 'approved', o)

# 9 a poster marked approved must really exist
r = rec(t, 'heritage/telangana/aler.json'); r['infographics']['te']['status'] = 'approved'; put(t, 'heritage/telangana/aler.json', r)
c, o = run(t, 'publish', 'TS-000001', '--by', 'Test Editor')
test('publish refused when an "approved" poster file is missing', c == 1 and 'file is missing' in o, o)

# 10 photos and posters may follow later (owner, 14 Dec 2026): publish works, with "coming soon" warnings
r = rec(t, 'heritage/telangana/aler.json'); r['infographics']['te']['status'] = 'missing'; put(t, 'heritage/telangana/aler.json', r)
c, o = run(t, 'publish', 'TS-000001', '--by', 'Test Editor'); r = rec(t, 'heritage/telangana/aler.json')
test('publish with photos/posters pending: published, warned "coming soon"', c == 0 and r['status'] == 'published' and r['verification']['published_on'] and 'coming soon' in o, o)

# 10b text checks are still required to go live
t2 = as_draft(sandbox()); r2 = ready_for_approval(rec(t2, 'heritage/telangana/aler.json')); r2['verification']['checks']['telugu_review'] = False; put(t2, 'heritage/telangana/aler.json', r2)
c, o = run(t2, 'approve', 'TS-000001', '--by', 'Test Editor'); test('India: approval still needs the Telugu review', c == 1 and 'telugu_review' in o, o)

# 11 a correction keeps history, bumps version and sends the record back to review
fix = copy.deepcopy(r); fix['intro']['en'] += ' (corrected)'; put(t, 'fix.json', fix)
c, o = run(t, 'correct', 'TS-000001', 'fix.json', '--note', 'Test correction'); r2 = rec(t, 'heritage/telangana/aler.json')
test('correction: version +1, back to review, previous version stored',
     c == 0 and r2['version'] == r['version'] + 1 and r2['status'] == 'review' and (t / f"heritage/history/TS-000001/v{r['version']}.json").exists(), o)

# 12 AI scenery can never be a real photo
t = sandbox(); r = rec(t, 'heritage/telangana/aler.json'); r['hero_photo'] = 'heritage/photographs/TS-000001-hero.webp'
(t / 'heritage/photographs/TS-000001-hero.webp').write_bytes(b'x')
cr = rec(t, 'heritage/photographs/credits.json'); cr['TS-000001-hero.webp'] = {'type': 'original', 'photoreal_ai': True, 'status': 'verified'}
put(t, 'heritage/photographs/credits.json', cr); put(t, 'heritage/telangana/aler.json', r)
c, o = run(t, 'validate'); test('photorealistic AI photo refused', c == 1 and 'AI scenery' in o, o)

# 13 hand-edited index is caught
t = sandbox(); idx = rec(t, 'heritage/villages.json'); idx['records'][0]['status'] = 'withdrawn'; put(t, 'heritage/villages.json', idx)
c, o = run(t, 'validate'); test('hand-edited index row detected', c == 1 and 'out of date' in o, o)

# 14 withdraw needs a reason (argparse enforces) and hides the record
t = sandbox(); c, o = run(t, 'withdraw', 'AP-000001', '--by', 'Test Editor', '--reason', 'Test')
test('withdraw records status and reason', c == 0 and rec(t, 'heritage/andhra-pradesh/lepakshi.json')['status'] == 'withdrawn', o)

# ---------- Nigeria (test-only records in a sandbox; never committed) ----------
def ng_record(t, rid='NG-000001', en='Test Community', lga='Test LGA', state=('Lagos', 'LA')):
    r = copy.deepcopy(rec(t, 'heritage/telangana/aler.json'))
    r.update(id=rid, slug=en.lower().replace(' ', '') + '-test', status='draft', version=1)
    r['names'] = {'en': en, 'alt': [], 'historical': []}
    r['admin'] = {'country': 'NG', 'state': {'en': state[0], 'code': state[1]}, 'lga': {'en': lga}, 'type': 'community',
                  'lgd': {'code': None, 'status': 'not_verified', 'src': []}, 'census2011': {'code': None, 'status': 'not_verified', 'src': []}}
    r['intro'] = {'en': 'Test record used only by the automated tests.'}
    for sec in ('history', 'culture', 'monuments', 'legends', 'awaiting_review'):
        for c in r.get(sec, []): c.pop('te', None)
    r['timeline'] = []; r['nearby'] = []; r.pop('revisions', None)
    return r

t = sandbox(); put(t, 'heritage/_incoming/ng.json', ng_record(t))
c, o = run(t, 'add', 'heritage/_incoming/ng.json'); row = [x for x in rec(t, 'heritage/villages.json')['records'] if x['id'] == 'NG-000001']
test('Nigeria record added under heritage/nigeria/ with LGA in the index',
     c == 0 and (t / 'heritage/nigeria/test-community.json').exists() and row and row[0]['country'] == 'NG' and row[0]['lga']['en'] == 'Test LGA', o)

t = sandbox(); put(t, 'heritage/_incoming/ng.json', ng_record(t, state=('Lagos', 'XX')))
c, o = run(t, 'add', 'heritage/_incoming/ng.json'); test('Nigeria: unknown state code refused', c == 1 and 'Nigerian state code' in o, o)

t = sandbox(); r = ng_record(t); r['names']['te'] = 'టెస్ట్'; put(t, 'heritage/_incoming/ng.json', r)
c, o = run(t, 'add', 'heritage/_incoming/ng.json'); test('Nigeria: Telugu name refused', c == 1 and 'must not carry Telugu' in o, o)

t = sandbox(); put(t, 'heritage/_incoming/a.json', ng_record(t)); run(t, 'add', 'heritage/_incoming/a.json')
put(t, 'heritage/_incoming/b.json', ng_record(t, rid='NG-000002', en='Test Comunity'))
c, o = run(t, 'add', 'heritage/_incoming/b.json'); test('Nigeria: duplicate spelling in the same LGA refused', c == 1 and 'duplicate of NG-000001' in o, o)
put(t, 'heritage/_incoming/c.json', ng_record(t, rid='NG-000003', lga='Other LGA'))
c, o = run(t, 'add', 'heritage/_incoming/c.json'); test('Nigeria: same name in another LGA allowed with warning', c == 0 and 'same-name place' in o, o)

t = sandbox(); r = ng_record(t); r['verification']['checks'] = {'sources': True, 'english_review': True, 'photos': True, 'posters': True}
r['awaiting_review'] = []; r['infographics'] = {'en': {'file': None, 'status': 'missing'}}; put(t, 'heritage/_incoming/ng.json', r); run(t, 'add', 'heritage/_incoming/ng.json')
c, o = run(t, 'approve', 'NG-000001', '--by', 'Test Editor')
test('Nigeria: approval does not need a Telugu review', c == 0, o)
c, o = run(t, 'publish', 'NG-000001', '--by', 'Test Editor')
test('Nigeria: publish allowed with the English poster pending, warned', c == 0 and 'en poster not approved yet' in o, o)

print(f'\n{PASS} passed, {FAIL} failed')
sys.exit(1 if FAIL else 0)
