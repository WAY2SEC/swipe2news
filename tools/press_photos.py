#!/usr/bin/env python3
"""Official press photos (owner, 22 Dec 2026).

The newsroom puts the link of a photo from an OFFICIAL press-release page into a story:
    "pressimg": "<direct image link on the official site>",
    "pressurl": "<the press-release page it came from>",
    "pressby":  "<who released it, e.g. PIB / Telangana CMO / I&PR Telangana>"
This script (run by .github/workflows/press-photos.yml, which has normal internet) downloads it, checks it,
crops it to 3:2 and attaches it to the story with the credit "<pressby> (press photo)".

Safety rules (EDITORIAL_IMAGE_POLICY.md level 2):
- Only hosts in ALLOW (government press sites). Anything else is refused and left as it is.
- The release page must be on an allowed host too (a social-media repost is not permission).
- Picture must be a real JPEG/PNG/WebP, at least 600 px wide. Never touch watermarks.
- Stories that already have their own photo are never changed.
Usage: python3 tools/press_photos.py            (India news.json + Nigeria editions/ng/news.json)
"""
import hashlib, io, json, re, sys, urllib.request, urllib.parse
from pathlib import Path

try:
    from PIL import Image
except ImportError:
    sys.exit('pip install pillow')

ROOT = Path(__file__).resolve().parent.parent
ALLOW = (  # government press-release sites only
    'pib.gov.in', 'static.pib.gov.in', 'pibindia.gov.in', 'pmindia.gov.in', 'mygov.in', 'static.mygov.in',
    'ipr.telangana.gov.in', 'telangana.gov.in', 'cm.telangana.gov.in', 'cmo.telangana.gov.in',
    'ap.gov.in', 'apcmo.ap.gov.in', 'cmo.ap.gov.in', 'apdpr.ap.gov.in', 'ipr.ap.gov.in',
    'statehouse.gov.ng', 'nigeria.gov.ng', 'fmino.gov.ng', 'lagosstate.gov.ng', 'inecnigeria.org',
)
UA = {'User-Agent': 'Mozilla/5.0 (Swipe2News press photo fetcher; +https://swipe2news.com)'}


def allowed(url):
    try:
        h = urllib.parse.urlparse(url).hostname or ''
    except Exception:
        return False
    return urllib.parse.urlparse(url).scheme == 'https' and any(h == a or h.endswith('.' + a) for a in ALLOW)


def sid(s):  # same id as the app / build_previews (djb2 of url|h)
    t = (s.get('url') or '') + '|' + (s.get('h') or '')
    h = 5381
    for ch in t:
        h = ((h << 5) + h + ord(ch)) & 0xFFFFFFFF
    return h


def b36(n):
    a = '0123456789abcdefghijklmnopqrstuvwxyz'; o = ''
    while n: n, r = divmod(n, 36); o = a[r] + o
    return o or '0'


def fetch(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        if not allowed(r.geturl()):
            raise ValueError('redirected off the official site: ' + r.geturl())
        data = r.read(15_000_000)
    im = Image.open(io.BytesIO(data))
    if im.format not in ('JPEG', 'PNG', 'WEBP', 'MPO'):
        raise ValueError('not a photo: ' + str(im.format))
    im = im.convert('RGB')
    if im.width < 600:
        raise ValueError(f'too small ({im.width}px)')
    return im


def crop32(im, fy=0.35):
    w, h = im.size
    if w / h > 1.5:   # too wide: cut the sides
        nw = int(h * 1.5); x = (w - nw) // 2; im = im.crop((x, 0, x + nw, h))
    else:             # too tall: cut top/bottom, keep faces (upper part)
        nh = int(w / 1.5); y = int((h - nh) * fy); im = im.crop((0, y, w, y + nh))
    return im.resize((1600, 1067), Image.LANCZOS)


def run(path, ed):
    p = ROOT / path
    if not p.exists():
        return 0
    d = json.loads(p.read_text())
    st = d['stories'] if isinstance(d, dict) else d
    n = 0
    for s in st:
        u, page = s.get('pressimg'), s.get('pressurl')
        if not u or s.get('pressdone') or s.get('pressfail'):
            continue
        has_own = s.get('img') if ed == 'in' else (s.get('pic') and s.get('pic') != 'logo')
        if has_own:
            s['pressdone'] = 'kept own photo'; continue
        if not (allowed(u) and page and allowed(page)):
            s['pressfail'] = 'not an official press site'; print('refused', u); continue
        try:
            im = crop32(fetch(u), s.get('imgfy', 0.35))
        except Exception as e:
            s['pressfail'] = str(e)[:120]; print('failed', u, e); continue
        tag = hashlib.md5(u.encode()).hexdigest()[:8]
        by = (s.get('pressby') or 'Official').strip()[:60]
        if ed == 'in':
            day = (s.get('pub') or '')[:10] or 'press'
            out = ROOT / 'photos' / 'press' / f'{day}-{tag}.jpg'
            out.parent.mkdir(parents=True, exist_ok=True); im.save(out, quality=86)
            s['img'] = str(out.relative_to(ROOT)); s['imgcr'] = by + ' (press photo)'; s.setdefault('imgfy', 0.35)
            card = ROOT / 'cards' / f'{b36(sid(s))}.jpg'   # old card without the photo → rebuilt by build_previews.py
            if card.exists(): card.unlink()
            s['cardv'] = (s.get('cardv') or 4) + 1
            arch = ROOT / 'archive' / f"{day}.json"   # keep the day's archive copy the same
            if arch.exists():
                a = json.loads(arch.read_text())
                for x in a.get('stories', []):
                    if x.get('url') == s.get('url') and x.get('h') == s.get('h'):
                        x.update({k: s[k] for k in ('img', 'imgcr', 'imgfy', 'cardv')})
                arch.write_text(json.dumps(a, ensure_ascii=False, indent=1))
        else:
            out = ROOT / 'art' / 'ng' / f'press-{tag}'
            im.save(str(out) + '.jpg', quality=86); im.resize((960, 640), Image.LANCZOS).save(str(out) + '.webp', quality=82)
            s['pic'] = f'press-{tag}'; s['cr'] = by + ' (press photo)'
        s['pressdone'] = 'ok'; n += 1; print('attached', ed, u)
    if n or any(s.get('pressfail') or s.get('pressdone') for s in st):
        p.write_text(json.dumps(d, ensure_ascii=False, indent=1))
    return n


if __name__ == '__main__':
    total = run('news.json', 'in') + run('editions/ng/news.json', 'ng')
    print('press photos attached:', total)
