#!/usr/bin/env python3
"""Same-day picture rotation (EDITORIAL_IMAGE_POLICY.md, owner 2 Dec 2026).

  python3 tools/rotate_pics.py news.json archive/2026-12-02.json [--check]

Two stories on the same day must not show the same AI picture when the library has a similar one
(two accidents, two crime stories, two job stories…). The picture picker in scenes.js (artAssignDay) decides;
this script saves the choice on each story as "artv", so the app, website, previews, e-paper and daily card
all show the same picture. Stories that already have "artv" keep it (oldest story keeps its picture).
All given files are treated as one pool, so news.json and today's archive always agree.
--check: report only, change nothing (exit 1 if a picture is still repeated within a day).
Needs node (already used by the preview builders). Free, runs inside the existing GitHub workflow."""
import json, os, subprocess, sys, tempfile, collections

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RETIRED = {'e/bus-accident': 'e/bus-accident-2'}  # same as ART_RETIRED in scenes.js

JS = r"""
const fs=require('fs'); global.LG=()=>'te';
eval(fs.readFileSync(process.argv[2],'utf8')+'\n;global.__assign=artAssignDay;global.__base=s=>artPlanBase(s);');
const S=JSON.parse(fs.readFileSync(0,'utf8'));
const out=__assign(S);
const base=S.map(s=>{ let a=null; try{ a=__base(s); }catch(e){} return a&&a.bg||''; });
process.stdout.write(JSON.stringify({out,base}));
"""


def key(s):
    return str(s.get('url') or '') + '|' + str(s.get('h') or '')  # same as artStoryKey in scenes.js


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    check = '--check' in sys.argv
    files = [f for f in args if os.path.exists(f)]
    if not files:
        print('rotate_pics: no files'); return 0
    docs = {f: json.load(open(f, encoding='utf-8')) for f in files}
    pool, seen = [], set()
    for f, d in docs.items():
        date = d.get('date', '')
        for s in d.get('stories', []):
            if not isinstance(s, dict): continue
            k = key(s)
            if k == '|' or k in seen: continue
            seen.add(k)
            c = dict(s); c.setdefault('d', date)
            pool.append(c)
    with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False) as t:
        t.write(JS)
    r = subprocess.run(['node', t.name, os.path.join(ROOT, 'scenes.js')], input=json.dumps(pool, ensure_ascii=False),
                       capture_output=True, text=True, timeout=120)
    os.unlink(t.name)
    if r.returncode != 0:
        print('rotate_pics: node failed:', r.stderr[-500:]); return 2
    res = json.loads(r.stdout)
    out = res['out']
    # report: repeats within a day before / after
    by_day_before, by_day_after = collections.defaultdict(collections.Counter), collections.defaultdict(collections.Counter)
    for s, b in zip(pool, res['base']):
        if key(s) in out:
            by_day_before[s.get('d', '')][b] += 1
            by_day_after[s.get('d', '')][out[key(s)]] += 1
    rep_b = sum(n - 1 for c in by_day_before.values() for n in c.values() if n > 1)
    rep_a = sum(n - 1 for c in by_day_after.values() for k, n in c.items() if n > 1 and k != 'logo')
    left = sorted({k for c in by_day_after.values() for k, n in c.items() if n > 1 and k != 'logo'})
    print(f'rotate_pics: {len(out)} AI-picture stories · repeated pictures in a day: {rep_b} before → {rep_a} after')
    if left: print('  still repeated (no similar picture in the library yet):', ', '.join(left))
    if check:
        return 1 if rep_a else 0
    changed = 0
    for f, d in docs.items():
        dirty = False
        for s in d.get('stories', []):
            if not isinstance(s, dict): continue
            if s.get('pic') in RETIRED:
                s['pic'] = RETIRED[s['pic']]; dirty = True; changed += 1
            k = key(s)
            v = out.get(k)
            if v and s.get('artv') != v:
                s['artv'] = v; dirty = True; changed += 1
            elif not v and 'artv' in s:
                del s['artv']; dirty = True; changed += 1
        if dirty:
            json.dump(d, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f'rotate_pics: {changed} story picture(s) saved')
    return 0


if __name__ == '__main__':
    sys.exit(main())
