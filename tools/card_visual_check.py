#!/usr/bin/env python3
"""Swipe2News News Card Design System V1.0 – visual regression + layout check.

Opens the real app (index.html + news.json from this folder) in headless Chromium,
without any web server or network: every request for this site is answered from the
files on disk, and outside requests are blocked (so tests never touch production).

For each screen size, language and reader text size it:
  * saves a screenshot of a short and a long news card, and
  * checks the locked rules: font sizes / weights / line heights, left alignment,
    normal letter spacing, 3:2 picture, full summary (nothing clamped or cut),
    reading area above the bottom bar, no sideways overflow.

    pip install playwright && python -m playwright install chromium
    python3 tools/card_visual_check.py --out tools/reports/card-shots [--fonts DIR] [--dark]

--fonts DIR: optional folder of .woff2 files (e.g. from @fontsource packages) used in
place of Google Fonts, for faithful offline screenshots.
"""
import argparse
import asyncio
import json
import mimetypes
import pathlib
import re
import sys

from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = "http://s2n.local/"
SIZES = [(320, 568), (360, 740), (375, 667), (390, 844), (412, 915), (430, 932)]
# expected px at reader size "normal" (rem x 16); k = .9 small, 1.15 large
TOK = {"te": dict(h=22, hw=600, hl=1.5, b=18, bl=1.65), "en": dict(h=21, hw=600, hl=1.35, b=17, bl=1.55)}
K = {"s": 0.9, "m": 1.0, "l": 1.15}


def font_css(fdir):
    faces = []
    for f in sorted(pathlib.Path(fdir).glob("*.woff2")):
        m = re.match(r"(inter|outfit|noto-sans-telugu|noto-sans)-(latin|telugu|latin-ext)-(\d+)-normal", f.stem)
        if not m:
            continue
        fam = {"inter": "Inter", "outfit": "Outfit", "noto-sans-telugu": "Noto Sans Telugu", "noto-sans": "Noto Sans"}[m.group(1)]
        faces.append(f"@font-face{{font-family:'{fam}';font-weight:{m.group(3)};font-display:swap;src:url({SITE}__fonts/{f.name}) format('woff2')}}")
    return "\n".join(faces)


async def route(r, fdir):
    url = r.request.url
    if url.startswith(SITE + "__fonts/") and fdir:
        p = pathlib.Path(fdir) / url[len(SITE) + 8:].split("?")[0]
        return await r.fulfill(path=str(p), content_type="font/woff2")
    if url.startswith("https://fonts.googleapis.com/") and fdir:
        return await r.fulfill(body=font_css(fdir), content_type="text/css")
    if url.startswith(SITE):
        rel = url[len(SITE):].split("?")[0].split("#")[0] or "index.html"
        p = (ROOT / rel).resolve()
        if ROOT in p.parents and p.is_file():
            return await r.fulfill(path=str(p), content_type=mimetypes.guess_type(p.name)[0] or "application/octet-stream")
        return await r.fulfill(status=404, body="")
    return await r.abort()  # nothing leaves the test browser


PICK = """() => { const ix=[...cards].map((c,i)=>(c.classList.contains('nc')||(c.matches('.story.s2n:not(.promo2):not(.house):not(.locq):not(.mandi)')&&c.querySelector('.text>.sum')&&c.querySelector('.text>h2')))?i:-1).filter(i=>i>=0).slice(0,40);
  const len=i=>(cards[i].querySelector('.sum')||{textContent:''}).textContent.length+(cards[i].querySelector('h2')||{textContent:''}).textContent.length;
  ix.sort((a,b)=>len(a)-len(b)); return {short: ix[0], long: ix[ix.length-1]}; }"""

MEASURE = """() => { const c=cards[cur], tx=c.querySelector('.text'), h=c.querySelector('.text>h2'), s=c.querySelector('.text>.sum'),
  bn=c.querySelector('.panel.bnr'), dk=c.querySelector('.cfoot'); const cs=e=>getComputedStyle(e);
  const r=e=>e.getBoundingClientRect();
  return { nc:c.classList.contains('nc'), hFs:parseFloat(cs(h).fontSize), hFw:cs(h).fontWeight, hLh:parseFloat(cs(h).lineHeight)/parseFloat(cs(h).fontSize),
    hAlign:cs(h).textAlign, bFs:parseFloat(cs(s).fontSize), bFw:cs(s).fontWeight, bLh:parseFloat(cs(s).lineHeight)/parseFloat(cs(s).fontSize),
    bAlign:cs(s).textAlign, bLs:cs(s).letterSpacing, clamped:s.scrollHeight>s.clientHeight+1||cs(s).webkitLineClamp!=='none',
    ell:/…$/.test(s.textContent.trim()), ratio:r(bn).width/r(bn).height, textBottom:r(tx).bottom, dockTop:dk?r(dk).top:1e9,
    sideways:c.scrollWidth>c.clientWidth+1, scrolls:tx.scrollHeight>tx.clientHeight+1, faded:tx.classList.contains('ncmore'),
    padL:parseFloat(cs(tx).paddingLeft),
    src:(()=>{ const sr=c.querySelector('.text>.srow'), sn=sr&&sr.querySelector('.sn'), fn=sr&&sr.querySelector('.fn'), lb=sr&&sr.querySelector('.srcb>small'), T=r(tx);
      const vis=e=>{ if(!e) return false; const b=r(e); return cs(e).display!=='none'&&cs(e).visibility!=='hidden'&&b.width>0&&b.top>=T.top-1&&b.bottom<=T.bottom+1&&b.bottom<=(dk?r(dk).top:1e9)+0.5; };
      return {row:vis(sr), name:vis(sn)&&sn.scrollWidth<=sn.clientWidth+1, link:vis(fn), label:vis(lb)}; })() }; }"""


def check(m, lang, fsz):
    t, k, e = TOK[lang], K[fsz], []
    near = lambda a, b, tol=0.6: abs(a - b) <= tol
    if not m["nc"]: e.append("not a design-system card")
    if not near(m["hFs"], t["h"] * k): e.append(f"headline {m['hFs']}px != {t['h']*k:.1f}")
    if m["hFw"] != str(t["hw"]): e.append(f"headline weight {m['hFw']}")
    if not near(m["hLh"], t["hl"], .02): e.append(f"headline line height {m['hLh']:.2f}")
    if not near(m["bFs"], t["b"] * k): e.append(f"body {m['bFs']}px != {t['b']*k:.1f}")
    if m["bFw"] != "400": e.append(f"body weight {m['bFw']}")
    if not near(m["bLh"], t["bl"], .02): e.append(f"body line height {m['bLh']:.2f}")
    if m["hAlign"] not in ("left", "start") or m["bAlign"] not in ("left", "start"): e.append("text not left-aligned")
    if m["bLs"] not in ("normal", "0px"): e.append(f"letter spacing {m['bLs']}")
    if m["clamped"] or m["ell"]: e.append("summary clamped or cut")
    if abs(m["ratio"] - 1.5) > 0.02: e.append(f"picture ratio {m['ratio']:.2f}")
    if m["textBottom"] > m["dockTop"] + 0.5: e.append("text runs under the bottom bar")
    if m["sideways"]: e.append("sideways overflow")
    if m["scrolls"] and not m["faded"]: e.append("long text scrolls without the 'more below' fade")
    if abs(m["padL"] - 18) > 0.5: e.append(f"side padding {m['padL']}")
    for k, v in m["src"].items():  # owner 2 Dec 2026: source and full-story link always visible
        if not v: e.append(f"source row: {k} hidden or cut")
    return e


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=str(ROOT / "tools/reports/card-shots"))
    ap.add_argument("--fonts")
    ap.add_argument("--dark", action="store_true", help="also shoot the (switched-off) Midnight Pro dark theme")
    ap.add_argument("--sizes", default="all", help="'all' or e.g. 320x568,390x844")
    a = ap.parse_args()
    out = pathlib.Path(a.out); out.mkdir(parents=True, exist_ok=True)
    sizes = SIZES if a.sizes == "all" else [tuple(map(int, x.split("x"))) for x in a.sizes.split(",")]
    runs = [(w, h, lang, "m", "light") for (w, h) in sizes for lang in ("te", "en")]
    runs += [(390, 844, lang, f, "light") for lang in ("te", "en") for f in ("s", "l")]
    if a.dark:
        runs += [(390, 844, lang, "m", "dark") for lang in ("te", "en")]
    fails, report = 0, []
    async with async_playwright() as p:
        br = await p.chromium.launch()
        for (w, h, lang, fsz, theme) in runs:
            ctx = await br.new_context(viewport={"width": w, "height": h}, device_scale_factor=2, is_mobile=True, has_touch=True,
                                       timezone_id="Asia/Kolkata", locale="en-IN")  # India edition, phone
            prefs = {"place": "TS", "lang": lang}
            await ctx.add_init_script(
                "try{localStorage.setItem('w2s.prefs'," + json.dumps(json.dumps(prefs)) + ");"
                "localStorage.setItem('w2s.fsz','" + fsz + "');"
                "['newTour20261201','mysTour1','onbDone','tutDone','langPicked'].forEach(k=>localStorage.setItem('w2s.'+k,'1'));}catch(e){}")  # a returning reader: no welcome steps or tours
            await ctx.route("**/*", lambda r: route(r, a.fonts))
            pg = await ctx.new_page()
            errs = []
            pg.on("pageerror", lambda ex: errs.append(str(ex)))
            await pg.goto(SITE + "?cards=1&l=" + lang, wait_until="load")
            await pg.wait_for_function("() => typeof cards!=='undefined' && cards.length>3", timeout=20000)
            await pg.evaluate("document.fonts && document.fonts.ready")
            if theme == "dark":
                await pg.evaluate("document.documentElement.dataset.theme='dark'")
            pick = await pg.evaluate(PICK)
            for kind in ("short", "long"):
                await pg.evaluate(f"(i)=>{{ if(i!==cur) go(i, i>cur?'left':'right'); }}", pick[kind])
                await pg.wait_for_timeout(900)
                await pg.evaluate("()=>fit(cards[cur])")
                await pg.wait_for_timeout(150)
                m = await pg.evaluate(MEASURE)
                e = check(m, lang, fsz)
                name = f"{lang}-{w}x{h}-{fsz}-{theme}-{kind}.png"
                await pg.screenshot(path=str(out / name))
                fails += bool(e) + bool(errs)
                report.append(f"{'FAIL' if e or errs else 'ok  '} {name}  {'; '.join(e + errs[:2])}")
            await ctx.close()
        await br.close()
    (out / "report.txt").write_text("\n".join(report) + "\n", encoding="utf-8")
    print("\n".join(report))
    print(f"\n{len(report)} cards checked, {fails} failing")
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
