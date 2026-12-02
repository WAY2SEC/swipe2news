#!/usr/bin/env python3
"""Image policy check (EDITORIAL_IMAGE_POLICY.md). Free, offline, runs in the check-news workflow.

  python3 tools/imagecheck.py news.json archive/2026-12-02.json [--report tools/reports/image-check.md]

Errors (exit 1): a story photo that is not a local photos/ file (hotlinked / RSS / publisher image), a retired picture,
a new library picture that is not 3:2, an image record without a status.
Warnings: story photo without credit / source / licence / status, library photos and logos still "pending" in
art/credits.json, the same AI picture twice on one day."""
import collections, glob, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RETIRED = {'e/bus-accident'}
LOCAL = re.compile(r'^photos/[A-Za-z0-9._-]+\.(jpe?g|png|webp)$')


def main():
    args = sys.argv[1:]
    rep = None
    if '--report' in args:
        i = args.index('--report'); rep = args[i + 1]; del args[i:i + 2]
    files = [f for f in args if os.path.exists(f)] or [os.path.join(ROOT, 'news.json')]
    err, warn = [], []
    seen = set()
    per_day = collections.defaultdict(collections.Counter)
    for f in files:
        d = json.load(open(f, encoding='utf-8'))
        for s in d.get('stories', []):
            if not isinstance(s, dict): continue
            k = (s.get('url') or '') + '|' + (s.get('h') or '')
            if k in seen: continue
            seen.add(k)
            h = (s.get('h') or '')[:60]
            img = str(s.get('img') or '')
            if img and s.get('kind') != 'promo':
                if not LOCAL.match(img):
                    err.append(f'photo is not a local Swipe2News file (never hotlink or copy publisher/RSS images): {h} → {img[:80]}')
                else:
                    if not s.get('imgcr'): warn.append(f'photo without credit (imgcr): {h}')
                    if not s.get('imgver'): warn.append(f'photo without verification status (imgver): {h}')
                    elif s['imgver'] not in ('verified', 'pending', 'rejected'): err.append(f'unknown imgver "{s["imgver"]}": {h}')
                    elif s['imgver'] == 'rejected': err.append(f'rejected photo still on a story: {h}')
            for fld in ('pic', 'artv'):
                if s.get(fld) in RETIRED: err.append(f'retired picture {s[fld]} ({fld}): {h}')
            if s.get('artv') and s['artv'] != 'logo':
                per_day[s.get('d') or d.get('date', '')][s['artv']] += 1
    for day, c in per_day.items():
        for k, n in c.items():
            if n > 1: warn.append(f'{day}: {k} used {n}× (no similar picture left in the library – consider adding one)')
    # library
    reg = json.load(open(os.path.join(ROOT, 'art/credits.json'), encoding='utf-8'))
    pend = collections.Counter()
    for k, v in reg.items():
        if k.startswith('_'): continue
        st = v.get('status')
        if st not in ('verified', 'pending', 'rejected', 'ai-owned', 'own-graphic'): err.append(f'credits.json {k}: missing/unknown status')
        elif st == 'pending': pend[k.split('/')[0] + ' ' + v.get('type', '')] += 1
        if st == 'verified' and not (v.get('source_url') and v.get('licence')): err.append(f'credits.json {k}: verified without source_url + licence')
    for f in glob.glob(os.path.join(ROOT, 'art/e/*.webp')) + glob.glob(os.path.join(ROOT, 'art/e/*.jpg')):
        k = 'e/' + os.path.splitext(os.path.basename(f))[0]
        if (k.startswith('e/photo-') or k.startswith('e/logo-') or k.startswith('e/party-')) and k not in reg:
            err.append(f'{k}: real photo/logo with no record in art/credits.json')
    try:
        from PIL import Image
        for f in glob.glob(os.path.join(ROOT, 'art/e/*.webp')):
            w, h = Image.open(f).size
            if abs(w / h - 1.5) > 0.02: err.append(f'{os.path.relpath(f, ROOT)} is {w}×{h}, not 3:2')
    except ImportError:
        pass
    if pend:
        warn.append('rights not yet confirmed in art/credits.json (status "pending"): ' + ', '.join(f'{n} {k}' for k, n in sorted(pend.items())))
    lines = [f'# Image policy check', '', f'Files: {", ".join(os.path.relpath(f, ROOT) for f in files)}', '',
             f'**{len(err)} error(s), {len(warn)} warning(s)**', '']
    if err: lines += ['## Errors', ''] + [f'- {e}' for e in err] + ['']
    if warn: lines += ['## Warnings', ''] + [f'- {w}' for w in warn] + ['']
    out = '\n'.join(lines)
    print(out if len(out) < 4000 else out[:4000] + '\n…')
    if rep:
        os.makedirs(os.path.dirname(rep), exist_ok=True); open(rep, 'w', encoding='utf-8').write(out + '\n')
    return 1 if err else 0


if __name__ == '__main__':
    sys.exit(main())
