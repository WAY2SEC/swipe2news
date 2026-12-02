#!/usr/bin/env python3
"""Kerala edition – card check (run by the newsroom task before every push).

  python3 tools/kl/check_kl.py [editions/kl/news.json]

Every story needs: Malayalam h/p (Malayalam script), an English en.h/en.p, district keys that exist in
editions/kl/districts.json, st KL or IN, an outlet link (not news.google.com), a valid pub time and a topic-only cat
(no district or city name – owner's rule). Prints the problems and exits 1 if there are any.
"""
import datetime as dt, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
path = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "editions", "kl", "news.json")
DIST = json.load(open(os.path.join(ROOT, "editions", "kl", "districts.json"), encoding="utf-8"))["districts"]
KEYS = {d["k"] for d in DIST}
PLACES = {n.lower() for d in DIST for n in [d["en"], d["ml"]] + d["alias"]} | {"kerala", "keralam", "കേരളം", "kochi", "കൊച്ചി"}
DEV = re.compile(r"[\u0D00-\u0D7F]")
PICS = {l.strip() for l in open(os.path.join(ROOT, "tools", "kl", "pictures.txt"), encoding="utf-8") if l.strip() and not l.startswith("#")}

d = json.load(open(path, encoding="utf-8"))
bad = []
for k in ("version", "edition", "tz", "updated", "date"):
    if k not in d:
        bad.append(f"feed: missing {k}")
seen = set()
for n, s in enumerate(d.get("stories", []), 1):
    w = lambda m: bad.append(f"#{n} {s.get('h', '')[:40]}: {m}")
    if s.get("by") == "owner":
        continue
    if not DEV.search(s.get("h", "")) or not DEV.search(s.get("p", "")):
        w("h/p must be Malayalam")
    e = s.get("en") or {}
    if not e.get("h") or not e.get("p") or DEV.search(e.get("h", "") + e.get("p", "")):
        w("en.h / en.p missing or not English")
    for f in ("stat", "statl", "cat"):
        if not s.get(f):
            w(f"missing {f}")
        if not e.get(f):
            w(f"missing en.{f}")
    pw = len(s.get("p", "").split())
    if not 18 <= pw <= 60:   # Malayalam words are long (agglutinative): 25–45 words ≈ 40–60 English words
        w(f"Malayalam p has {pw} words (25–45)")
    ew = len(e.get("p", "").split())
    if not 30 <= ew <= 75:
        w(f"en.p has {ew} words (40–60)")
    if len(s.get("h", "")) > 75 or len(e.get("h", "")) > 75:
        w("headline too long")
    if s.get("st") not in ("KL", "IN"):
        w("st must be KL or IN")
    if not isinstance(s.get("dist"), list) or any(x not in KEYS for x in s.get("dist", [])) or len(s.get("dist", [])) > 3:
        w(f"bad dist {s.get('dist')}")
    for c in (s.get("cat", ""), e.get("cat", "")):
        if any(p in c.lower() for p in PLACES):
            w(f"cat '{c}' names a place (topic only)")
    u = s.get("url", "")
    if not u.startswith("https://") or "news.google.com" in u:
        w("url must be the outlet's own https link")
    if u in seen:
        w("duplicate url")
    seen.add(u)
    try:
        dt.datetime.fromisoformat(s.get("pub", ""))
    except Exception:
        w("bad pub")
    if s.get("lbl") not in ("fact", "claim", "opinion", "forecast"):
        w("bad lbl")
    if s.get("vs") not in ("official", "confirmed", "single", "editor", "owner"):
        w("bad vs")
    if s.get("vs") == "confirmed" and not s.get("srcs"):
        w("vs confirmed needs srcs")
    pic = s.get("pic", "logo")
    if pic != "logo" and not (pic.startswith("e/") and pic[2:] in PICS):
        w(f"pic {pic} not in tools/kl/pictures.txt")
print(f"{len(d.get('stories', []))} stories · {len(bad)} problems")
for b in bad:
    print("  " + b)
sys.exit(1 if bad else 0)
