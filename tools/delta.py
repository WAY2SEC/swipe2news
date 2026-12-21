#!/usr/bin/env python3
"""SwipeDelta – "What changed? / ఏం మారింది?" history writer and checker (owner, 21 Dec 2026).

Runs after every newsroom publish (workflow "SwipeDelta history"). For every story that carries a
verified change record ("chg", written by the newsroom), it keeps the story's real published versions in

    delta/<edition>/<key>.json     {"key","ed","versions":[{v,at,h,p,en,hi,src,url}],"before_missing"?,"wd"?}
    delta/<edition>/index.json     {"updated", "stories": {key: {"v","up"}}}

The earlier version is copied from the previously published feed (git), never reconstructed or guessed.
If it is not available, the file says "before_missing": true and the app says so honestly.
Wording-only edits have no "chg" and are never recorded. Stdlib only, no network, no AI.

    python3 tools/delta.py news.json in              # India
    python3 tools/delta.py editions/ng/news.json ng  # Nigeria
    python3 tools/delta.py news.json in --check      # only check the chg records, write nothing
    python3 tools/delta.py news.json in --prev old.json   # compare with a given earlier feed (tests)
"""
import argparse, json, re, subprocess, sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TYPES = {'new', 'correction', 'clarification', 'confirmed', 'removed'}
LANGS = {'in': ['te', 'en', 'hi'], 'ng': ['en'], 'rj': ['hi', 'en']}
MAX_VERSIONS = 12


def djb2(t):
    h = 5381
    for ch in t:
        h = ((h << 5) + h + ord(ch)) & 0xFFFFFFFF
    return h


def b36(n):
    s = ''
    while True:
        n, r = divmod(n, 36); s = '0123456789abcdefghijklmnopqrstuvwxyz'[r] + s
        if not n: return s


def key_of(s):
    """Same key as delta.js: id, else _sid, else a hash of url|headline."""
    if s.get('id'): return str(s['id'])
    if s.get('_sid'): return str(s['_sid'])
    return 'h' + b36(djb2((s.get('url') or '') + '|' + (s.get('h') or '')))


def safe(k): return re.sub(r'[^A-Za-z0-9_-]', '_', k)[:80]


def stories(d): return d if isinstance(d, list) else d.get('stories', [])


def text_of(s, ed):
    v = {'h': s.get('h', ''), 'p': s.get('p', '')}
    for lg in LANGS.get(ed, []):
        if lg in ('te',) or not isinstance(s.get(lg), dict): continue
        v[lg] = {'h': s[lg].get('h', ''), 'p': s[lg].get('p', '')}
    return v


def check_chg(s, ed):
    """Problems with a story's change records (an empty list = fine). The app shows only valid, verified entries."""
    out = []
    chg = s.get('chg')
    if chg is None: return out
    if not isinstance(chg, list): return ['chg must be a list']
    if not s.get('id'): out.append('story with chg needs a stable "id"')
    need = [l for l in LANGS.get(ed, ['en'])]
    for i, c in enumerate(chg):
        w = f'chg[{i}]'
        if not isinstance(c, dict): out.append(f'{w} must be an object'); continue
        if c.get('type') not in TYPES: out.append(f'{w}.type must be one of {sorted(TYPES)}')
        try: datetime.fromisoformat(str(c.get('at', '')))
        except ValueError: out.append(f'{w}.at must be an ISO time')
        for lg in need:
            if not str(c.get(lg, '')).strip(): out.append(f'{w}.{lg} summary missing (every language of the edition)')
        src = c.get('src') or []
        if not src or not all(str(u).startswith('https://') for u in src): out.append(f'{w}.src needs at least one https source link')
        if c.get('st') not in ('verified', 'pending'): out.append(f'{w}.st must be "verified" or "pending"')
        for k in ('prev', 'now'):
            if k in c and not isinstance(c[k], dict): out.append(f'{w}.{k} must be {{"en": …}} per language')
    return out


def previous_feed(feed):
    """The feed as published before the latest commit that changed it (git)."""
    try:
        revs = subprocess.run(['git', 'log', '-2', '--format=%H', '--', feed], cwd=ROOT, capture_output=True, text=True, check=True).stdout.split()
        if len(revs) < 2: return None
        out = subprocess.run(['git', 'show', f'{revs[1]}:{feed}'], cwd=ROOT, capture_output=True, text=True, check=True).stdout
        return json.loads(out)
    except Exception:
        return None


def find_prev(s, prev):
    if not prev: return None
    ps = stories(prev)
    for k in ('id', '_sid', 'url'):
        val = s.get(k)
        if not val: continue
        for p in ps:
            if p.get(k) == val: return p
    return None


def run(feed, ed, check_only=False, prev_path=None):
    cur = json.loads((ROOT / feed).read_text(encoding='utf-8'))
    prev = json.loads(Path(prev_path).read_text(encoding='utf-8')) if prev_path else previous_feed(feed)
    base = ROOT / 'delta' / ed
    idx_p = base / 'index.json'
    idx = json.loads(idx_p.read_text(encoding='utf-8')) if idx_p.exists() else {'stories': {}}
    problems, written = [], 0
    for s in stories(cur):
        if not s.get('chg'): continue
        probs = check_chg(s, ed)
        if probs:
            problems += [f"{(s.get('h') or '')[:60]}: {x}" for x in probs]
            if not s.get('id'): continue
        if check_only: continue
        k = key_of(s); f = base / f'{safe(k)}.json'
        H = json.loads(f.read_text(encoding='utf-8')) if f.exists() else {'key': k, 'ed': ed, 'versions': []}
        up = s.get('up') or s['chg'][0].get('at')
        now_v = {'v': s.get('v') or len(H['versions']) + 1, 'at': up, **text_of(s, ed), 'src': s.get('src'), 'url': s.get('url')}
        if s.get('wd'): H['wd'] = True
        if any(x.get('at') == up for x in H['versions']):
            pass                                   # this version is already stored
        else:
            if not H['versions']:
                p = find_prev(s, prev)
                if p and text_of(p, ed) != text_of(s, ed):
                    H['versions'].append({'v': p.get('v') or 1, 'at': p.get('up') or p.get('pub'), **text_of(p, ed), 'src': p.get('src'), 'url': p.get('url')})
                else:
                    H['before_missing'] = True     # never reconstruct: the app says the earlier version was not stored
            last = H['versions'][-1] if H['versions'] else None
            if not last or {k2: last.get(k2) for k2 in text_of(s, ed)} != text_of(s, ed):
                H['versions'].append(now_v)
            H['versions'] = H['versions'][-MAX_VERSIONS:]
            f.parent.mkdir(parents=True, exist_ok=True)
            f.write_text(json.dumps(H, ensure_ascii=False, indent=1) + '\n', encoding='utf-8'); written += 1
        idx['stories'][k] = {'v': s.get('v'), 'up': up}
    if not check_only:
        idx['updated'] = datetime.now(timezone.utc).isoformat(timespec='seconds')
        base.mkdir(parents=True, exist_ok=True)
        idx_p.write_text(json.dumps(idx, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    for x in problems: print('check:', x)
    print(f'{feed} ({ed}): {sum(1 for s in stories(cur) if s.get("chg"))} stories with changes, {written} history files written, {len(problems)} problems')
    return 1 if (check_only and problems) else 0


if __name__ == '__main__':
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('feed'); a.add_argument('ed', choices=sorted(LANGS))
    a.add_argument('--check', action='store_true'); a.add_argument('--prev')
    o = a.parse_args()
    sys.exit(run(o.feed, o.ed, o.check, o.prev))
