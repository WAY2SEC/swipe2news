#!/usr/bin/env python3
"""Tests for tools/delta.py (SwipeDelta history). Runs in temporary folders; touches nothing in the repo.
    python3 tools/test_delta.py
"""
import json, shutil, subprocess, sys, tempfile
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
PASS = FAIL = 0


def test(name, cond, out=''):
    global PASS, FAIL
    if cond: PASS += 1; print('PASS', name)
    else: FAIL += 1; print('FAIL', name); print('   ', out[-600:])


def sandbox(cur, prev=None):
    t = Path(tempfile.mkdtemp()); (t / 'tools').mkdir()
    shutil.copy(REPO / 'tools' / 'delta.py', t / 'tools' / 'delta.py')
    (t / 'news.json').write_text(json.dumps(cur, ensure_ascii=False), encoding='utf-8')
    if prev is not None: (t / 'prev.json').write_text(json.dumps(prev, ensure_ascii=False), encoding='utf-8')
    return t


def run(t, *a):
    r = subprocess.run([sys.executable, str(t / 'tools' / 'delta.py'), *a], cwd=t, capture_output=True, text=True)
    return r.returncode, r.stdout + r.stderr


def story(**k):
    s = {'h': 'TEST హెడ్‌లైన్', 'p': 'TEST సారాంశం పాతది', 'url': 'https://example.org/a', 'pub': '2026-12-21T06:00+05:30', 'src': 'Example',
         'en': {'h': 'TEST headline', 'p': 'TEST old summary'}, 'hi': {'h': 'TEST शीर्षक', 'p': 'TEST पुराना सार'}}
    s.update(k); return s


CHG = {'at': '2026-12-21T09:00+05:30', 'type': 'new', 'te': 'TEST కొత్త సంఖ్య', 'en': 'TEST new figure', 'hi': 'TEST नया आंकड़ा',
       'prev': {'te': '5', 'en': '5', 'hi': '5'}, 'now': {'te': '7', 'en': '7', 'hi': '7'}, 'src': ['https://example.org/b'], 'st': 'verified'}

old = story()
new = story(id='T1', v=2, up=CHG['at'], p='TEST సారాంశం కొత్తది', en={'h': 'TEST headline', 'p': 'TEST new summary'}, chg=[CHG])

# 1 real earlier version is copied from the previous feed, plus the new one
t = sandbox({'stories': [new]}, {'stories': [old]}); c, o = run(t, 'news.json', 'in', '--prev', 'prev.json')
H = json.loads((t / 'delta/in/T1.json').read_text(encoding='utf-8')) if (t / 'delta/in/T1.json').exists() else {}
test('earlier version copied from the published feed + new version',
     c == 0 and len(H.get('versions', [])) == 2 and H['versions'][0]['p'] == old['p'] and H['versions'][1]['p'] == new['p'] and not H.get('before_missing'), o)
idx = json.loads((t / 'delta/in/index.json').read_text(encoding='utf-8'))
test('index lists the story with its version', idx['stories'].get('T1', {}).get('v') == 2, json.dumps(idx))

# 2 running again changes nothing (no duplicate versions)
c, o = run(t, 'news.json', 'in', '--prev', 'prev.json'); H2 = json.loads((t / 'delta/in/T1.json').read_text(encoding='utf-8'))
test('second run adds no duplicate version', len(H2['versions']) == 2, o)

# 3 no earlier version available → honest flag, nothing invented
t = sandbox({'stories': [new]}, {'stories': []}); c, o = run(t, 'news.json', 'in', '--prev', 'prev.json')
H = json.loads((t / 'delta/in/T1.json').read_text(encoding='utf-8'))
test('missing earlier version: before_missing, only the real current version', H.get('before_missing') is True and len(H['versions']) == 1, o)

# 4 a story without chg (wording fix) is never recorded
fixed = story(p='TEST సారాంశం (అక్షర దోషం సరిచేశాం)')
t = sandbox({'stories': [fixed]}, {'stories': [old]}); c, o = run(t, 'news.json', 'in', '--prev', 'prev.json')
test('wording fix without chg: no history file', c == 0 and not list((t / 'delta/in').glob('*.json'))[1:] and 'stories with changes' in o and '0 history' in o, o)

# 5 checker: missing language, http source, bad type, no id
bad = story(v=2, chg=[{'at': 'yesterday', 'type': 'guess', 'en': 'x', 'src': ['http://x'], 'st': 'ok'}])
t = sandbox({'stories': [bad]}); c, o = run(t, 'news.json', 'in', '--check')
test('checker flags bad change records', c == 1 and all(w in o for w in ['needs a stable "id"', '.type must be', '.at must be', '.te summary missing', 'https source', '.st must be']), o)

# 6 Nigeria needs only English
ng = {'h': 'TEST NG', 'p': 'TEST old', 'url': 'https://example.ng/a', 'pub': '2026-12-21T06:00+01:00'}
ngn = dict(ng, id='ng-1', v=2, up='2026-12-21T09:00+01:00', p='TEST new', chg=[{'at': '2026-12-21T09:00+01:00', 'type': 'confirmed', 'en': 'TEST confirmed', 'src': ['https://example.ng/b'], 'st': 'verified'}])
t = sandbox({'stories': [ngn]}, {'stories': [ng]}); c, o = run(t, 'news.json', 'ng', '--prev', 'prev.json')
test('Nigeria: English-only record accepted and both versions kept', c == 0 and '0 problems' in o and len(json.loads((t / 'delta/ng/ng-1.json').read_text())['versions']) == 2, o)

# 7 match the earlier version by url when the old card had no id
t = sandbox({'stories': [new]}, {'stories': [dict(old, h='TEST పాత హెడ్‌లైన్')]}); c, o = run(t, 'news.json', 'in', '--prev', 'prev.json')
H = json.loads((t / 'delta/in/T1.json').read_text(encoding='utf-8'))
test('earlier version found by url when the headline changed', H['versions'][0]['h'] == 'TEST పాత హెడ్‌లైన్', o)

# 8 withdrawn story is marked
t = sandbox({'stories': [dict(new, wd=True)]}, {'stories': [old]}); c, o = run(t, 'news.json', 'in', '--prev', 'prev.json')
test('withdrawn story marked wd in history', json.loads((t / 'delta/in/T1.json').read_text())['wd'] is True, o)

# 9 the real feeds pass the checker
for f, ed in (('news.json', 'in'), ('editions/ng/news.json', 'ng')):
    r = subprocess.run([sys.executable, str(REPO / 'tools/delta.py'), f, ed, '--check'], cwd=REPO, capture_output=True, text=True)
    test(f'real {f}: change records valid', r.returncode == 0, r.stdout + r.stderr)

print(f'\n{PASS} passed, {FAIL} failed'); sys.exit(1 if FAIL else 0)
