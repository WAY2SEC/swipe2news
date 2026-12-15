#!/usr/bin/env python3
"""Tests for the global preview (preview/global/). Serves nothing itself: needs `python3 -m http.server 8766`
in the repo root. Writes screenshots to preview/global/shots/ and prints PASS/FAIL per check.
Google Fonts can't be reached from the test machine, so Outfit + Noto Sans Telugu come from local @fontsource files."""
import asyncio, json, os, re, sys
from playwright.async_api import async_playwright

BASE = "http://localhost:8766/preview/global/index.html"
OUT = "preview/global/shots"; os.makedirs(OUT, exist_ok=True)
FS = "/tmp/fnt/node_modules/@fontsource"
FACES = [("Outfit", w, f"{FS}/outfit/files/outfit-latin-{w}-normal.woff2") for w in (500, 600, 700, 800)] + \
        [("Noto Sans Telugu", w, f"{FS}/noto-sans-telugu/files/noto-sans-telugu-telugu-{w}-normal.woff2") for w in (400, 500, 600, 700, 800)]
CSS = "".join(f"@font-face{{font-family:'{n}';font-weight:{w};src:url(http://localhost:8766/__font/{os.path.basename(p)}) format('woff2')}}" for n, w, p in FACES)
FILES = {os.path.basename(p): p for _, _, p in FACES}
results = []
def check(name, ok, detail=""):
    results.append((name, bool(ok), detail)); print(("PASS" if ok else "FAIL"), "-", name, ("· " + detail) if detail else "")

async def route_factory(log):
    async def route(r):
        u = r.request.url; log.append(u)
        if "fonts.googleapis.com" in u: return await r.fulfill(status=200, content_type="text/css", body=CSS)
        if "/__font/" in u: return await r.fulfill(status=200, content_type="font/woff2", body=open(FILES[u.rsplit('/',1)[1]], 'rb').read())
        if u.startswith("http://localhost:8766"): return await r.continue_()
        return await r.abort()
    return route

async def newpage(b, log=None, scale=2):
    ctx = await b.new_context(viewport={"width": 360, "height": 780}, device_scale_factor=scale, is_mobile=True, has_touch=True,
        user_agent="Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36")
    pg = await ctx.new_page(); log = log if log is not None else []
    await pg.route("**/*", await route_factory(log))
    await pg.add_init_script("window.open=(u)=>{window.__opened=u;return null};")
    return ctx, pg, log

async def ready(pg):
    await pg.wait_for_function("window.__s2n && document.fonts.status==='loaded'")
    await pg.evaluate("document.fonts.ready"); await pg.wait_for_timeout(400)

async def card_metrics(pg):
    return await pg.evaluate("""()=>{const c=document.querySelector('#card'),h=document.querySelector('#hd'),p=document.querySelector('.p');
      const lh=parseFloat(getComputedStyle(h).lineHeight);
      return {id:c.dataset.id, ed:c.dataset.ed, hLines:Math.round(h.getBoundingClientRect().height/lh),
        hWords:h.textContent.trim().split(/\\s+/).length, pWords:p.textContent.trim().split(/\\s+/).length,
        pLines:Math.round(p.getBoundingClientRect().height/parseFloat(getComputedStyle(p).lineHeight)),
        overflowX: document.documentElement.scrollWidth>360 || c.scrollWidth>c.clientWidth,
        clipped: [...c.querySelectorAll('*')].some(e=>{const s=getComputedStyle(e);return s.webkitLineClamp!=='none'&&s.webkitLineClamp!=='' || (s.textOverflow==='ellipsis')}),
        scrollable: c.scrollHeight>c.clientHeight, pFont: parseFloat(getComputedStyle(p).fontSize)}}""")

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])

        # 1 India Telugu home (default) – all three tabs
        ctx, pg, log = await newpage(b); await pg.goto(BASE); await ready(pg)
        await pg.screenshot(path=f"{OUT}/india-telugu-home.png")
        for tab in ("local", "national", "world"):
            await pg.click(f"[data-tab={tab}]"); await pg.wait_for_timeout(200); m = await card_metrics(pg)
            check(f"IN-te {tab}: no sideways overflow, nothing clipped", not m["overflowX"] and not m["clipped"], f"{m['id']}")
            check(f"IN-te {tab}: headline ≤2 lines at default size", m["hLines"] <= 2, f"{m['hLines']} lines, {m['hWords']} words")
            check(f"IN-te {tab}: summary 25–40 words, ~4–6 lines", 25 <= m["pWords"] <= 40 and 4 <= m["pLines"] <= 6, f"{m['pWords']} words, {m['pLines']} lines")
        # navigation: Next/Prev buttons + touch swipe
        await pg.click("[data-tab=local]"); i0 = await pg.evaluate("__s2n.idx")
        await pg.click("#next"); i1 = await pg.evaluate("__s2n.idx"); await pg.click("#prev"); i2 = await pg.evaluate("__s2n.idx")
        await pg.evaluate("""()=>{const c=document.querySelector('#card');c.scrollTop=c.scrollHeight;const t=(y)=>new Touch({identifier:1,target:c,clientX:180,clientY:y});
            c.dispatchEvent(new TouchEvent('touchstart',{touches:[t(600)],changedTouches:[t(600)],bubbles:true}));
            c.dispatchEvent(new TouchEvent('touchend',{touches:[],changedTouches:[t(300)],bubbles:true}));}""")
        i3 = await pg.evaluate("__s2n.idx")
        check("Next / Prev buttons move one story", (i0, i1, i2) == (0, 1, 0), f"{i0}->{i1}->{i2}")
        check("Swipe up moves to next story", i3 == 1, f"idx {i3}")
        # Listen / Save / WhatsApp
        await pg.click("#save"); saved = await pg.evaluate("__s2n.st.saved"); check("Save stores the story", len(saved) == 1, str(saved))
        await pg.click("#wa"); opened = await pg.evaluate("window.__opened||''"); share = await pg.evaluate("window.__lastShare")
        check("WhatsApp opens wa.me with story link", opened.startswith("https://wa.me/?text=") and "s%3Din-" in opened, share)
        lb = await pg.evaluate("[...document.querySelectorAll('.actions .act')].map(b=>Math.round(b.getBoundingClientRect().height))")
        check("Action buttons ≥48px tall (thumb reach, bottom of screen)", min(lb) >= 48, str(lb))
        # resume last position + newer pill
        await pg.reload(); await ready(pg); st = await pg.evaluate("[__s2n.idx, __s2n.newer, document.querySelector('#newer')?.textContent]")
        check("Resumes last position and shows newer-stories pill", st[0] == 1 and st[1] == 1 and st[2], str(st))
        await pg.click("#newer"); check("Newer pill jumps to newest story", await pg.evaluate("__s2n.idx") == 0)
        # Story Context
        await pg.click("#ctxOpen"); await pg.wait_for_timeout(250)
        await pg.screenshot(path=f"{OUT}/story-context.png")
        ctxt = await pg.inner_text("#panel"); href = await pg.get_attribute("#srcLink", "href")
        check("Story Context: changed / why / unknown / source / updated / corrections", all(k in ctxt for k in ("ఏం మారింది", "ఎందుకు ముఖ్యం", "ఇంకా తెలియనిది", "అసలు మూలం", "చివరి అప్‌డేట్", "సవరణలు")))
        check("Story Context source link is the published story's real source", href == "https://www.youtube.com/@subhashbandela4927", href)
        await ctx.close()

        # 2 India English
        ctx, pg, log = await newpage(b); await pg.goto(BASE + "?ed=in&lang=en"); await ready(pg)
        await pg.screenshot(path=f"{OUT}/india-english-home.png")
        for tab in ("local", "national", "world"):
            await pg.click(f"[data-tab={tab}]"); await pg.wait_for_timeout(200); m = await card_metrics(pg)
            check(f"IN-en {tab}: headline 6–10 words, ≤2 lines", 6 <= m["hWords"] <= 10 and m["hLines"] <= 2, f"{m['hWords']} words, {m['hLines']} lines")
            check(f"IN-en {tab}: summary 35–50 words", 35 <= m["pWords"] <= 50, f"{m['pWords']} words")
        await ctx.close()

        # 3 Nigeria English, chosen in Discover (no GPS), with India home district followed
        ctx, pg, log = await newpage(b); await pg.goto(BASE); await ready(pg)
        await pg.click("#edBtn"); await pg.click("[data-ed=ng]"); await pg.wait_for_timeout(200)
        await pg.screenshot(path=f"{OUT}/discover.png", full_page=False)
        dl = await pg.inner_text("#discover")
        check("Discover: edition + language chosen separately; Villages in Discover; Jobs → MyFuture",
              all(k in dl for k in ("News edition", "Reading language", "Villages", "Jobs → MyFuture")))
        await pg.click("[data-go=home]"); await pg.wait_for_timeout(300); await pg.click("[data-tab=national]")
        await pg.screenshot(path=f"{OUT}/nigeria-english-home.png")
        for tab in ("local", "national", "world"):
            await pg.click(f"[data-tab={tab}]"); await pg.wait_for_timeout(200); m = await card_metrics(pg)
            check(f"NG-en {tab}: headline 6–10 words ≤2 lines, summary 35–50", 6 <= m["hWords"] <= 10 and m["hLines"] <= 2 and 35 <= m["pWords"] <= 50,
                  f"{m['id']} · {m['hWords']}w/{m['hLines']}l · {m['pWords']}w")
        await pg.click("[data-tab=local]"); ids = await pg.evaluate("(()=>{const o=[];for(let i=0;i<__s2n.count;i++){o.push(__s2n.current.id);document.querySelector('#next').click();}return o})()")
        check("Lagos reader also sees India home district under Local (tagged)", "in-aler-dogs" in ids and "ng-ogba-fire" in ids, str(ids))
        await ctx.close()

        # 4 enlarged text (A++ = 130%) – card grows/scrolls, font not shrunk, nothing cut
        for lang in ("te", "en"):
            ctx, pg, log = await newpage(b); await pg.goto(BASE + f"?ed=in&lang={lang}"); await ready(pg)
            await pg.click("#edBtn"); await pg.click("[data-size='1.3']"); await pg.click("[data-go=home]"); await pg.wait_for_timeout(300)
            m = await card_metrics(pg)
            full = await pg.evaluate("document.querySelector('.p').textContent")
            check(f"Large text ({lang}): font enlarged, full summary kept, card scrolls, no overflow",
                  m["pFont"] >= 20.5 and m["scrollable"] and not m["overflowX"] and not m["clipped"] and len(full) > 100, f"font {m['pFont']}px")
            if lang == "te": await pg.screenshot(path=f"{OUT}/india-telugu-large-text.png")
            await ctx.close()

        # 5 text-first mode – no story images requested
        ctx, pg, log = await newpage(b); await pg.goto(BASE); await ready(pg)
        await pg.click("#edBtn"); await pg.click("#tfSw"); log.clear(); await pg.click("[data-go=home]")
        for tab in ("local", "national", "world"): await pg.click(f"[data-tab={tab}]"); await pg.wait_for_timeout(150)
        imgreq = [u for u in log if "/photos/" in u or "/art/" in u]
        await pg.click("[data-tab=local]"); await pg.screenshot(path=f"{OUT}/india-telugu-text-first.png")
        check("Text-first: zero story-image downloads, cards still complete", not imgreq and await pg.locator("#card .p").count() == 1, f"{len(imgreq)} image requests")
        await ctx.close()

        # 6 WhatsApp link opens exact story in the right edition (fresh phone, no saved settings)
        for sid, ed, lang in (("ng-h2b-visas", "ng", "en"), ("in-oman-ship", "in", "te"), ("in-aler-dogs", "in", "en")):
            ctx, pg, log = await newpage(b); await pg.goto(f"{BASE}?s={sid}&ed={ed}&lang={lang}"); await ready(pg)
            got = await pg.evaluate("[__s2n.current.id, __s2n.st.ed, __s2n.st.lang]")
            check(f"Deep link {sid} opens that story in {ed}/{lang}", got == [sid, ed, lang], str(got)); await ctx.close()
        # link shared from inside the app round-trips
        ctx, pg, log = await newpage(b); await pg.goto(BASE + "?ed=ng&lang=en"); await ready(pg); await pg.click("[data-tab=world]"); await pg.click("#wa")
        share = await pg.evaluate("window.__lastShare"); await ctx.close()
        ctx, pg, log = await newpage(b); await pg.goto(share); await ready(pg)
        got = await pg.evaluate("[__s2n.current.id, __s2n.st.ed]"); check("Shared WhatsApp link round-trips to same story + edition", got == ["ng-h2b-visas", "ng"], share); await ctx.close()

        # 7 existing live app still loads its own navigation (preview did not touch it)
        ctx, pg, log = await newpage(b, scale=1); await pg.goto("http://localhost:8766/index.html?build=1&admin=both")
        await pg.wait_for_function("typeof window.cardImage==='function'", timeout=60000)
        check("Live app index.html still loads (unchanged)", True); await ctx.close()
        await b.close()

    ok = sum(r[1] for r in results); print(f"\n{ok}/{len(results)} checks passed")
    json.dump([{"check": n, "pass": o, "detail": d} for n, o, d in results], open(f"{OUT}/results.json", "w"), ensure_ascii=False, indent=1)

if __name__ == '__main__':
    asyncio.run(main())
