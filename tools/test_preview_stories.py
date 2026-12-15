#!/usr/bin/env python3
"""Stories-on-the-logo preview checks + screenshots (needs http.server :8766 in repo root)."""
import asyncio, sys
sys.path.insert(0, "tools")
from test_preview_global import newpage, ready, BASE, OUT, check, results
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        ctx, pg, log = await newpage(b); await pg.goto(BASE); await ready(pg)
        n = await pg.inner_text("#ringN"); seen = await pg.evaluate("document.querySelector('#ringBtn').classList.contains('seen')")
        await pg.evaluate("document.querySelectorAll('.ring,.ring-in').forEach(e=>e.style.animation='none')")
        await pg.screenshot(path=f"{OUT}/stories-ring-home.png")
        check("Logo shows a coloured story ring with unseen count", not seen and n.strip() == "4", f"count {n}")
        await pg.click("#ringBtn", force=True); await pg.wait_for_timeout(1500); await pg.evaluate("__sv.paused=true")
        await pg.screenshot(path=f"{OUT}/stories-slide-1.png")
        check("Tap logo opens full-screen story viewer at newest story", await pg.evaluate("__sv.list[__sv.i].id") == "in-oman-ship")
        await pg.evaluate("__sv.paused=false"); await pg.click("#svR"); await pg.wait_for_timeout(1500); await pg.evaluate("__sv.paused=true")
        await pg.screenshot(path=f"{OUT}/stories-slide-2.png")
        i = await pg.evaluate("__sv.i"); await pg.evaluate("__sv.paused=false"); await pg.click("#svL"); j = await pg.evaluate("__sv.i")
        check("Tap right = next slide, tap left = previous", (i, j) == (1, 0), f"{i},{j}")
        await pg.wait_for_timeout(6600); k = await pg.evaluate("__sv.i")
        check("Slide auto-advances after ~6 s", k == 1, f"idx {k}")
        await pg.click("#svRead"); await pg.wait_for_timeout(300)
        got = await pg.evaluate("[document.querySelector('#sv').classList.contains('on'), __s2n.current.id]")
        check("'Read full story' closes viewer and opens that exact card", got == [False, "in-modi-pichai"], str(got))
        await pg.click("#ringBtn", force=True); 
        for _ in range(6):
            if not await pg.evaluate("document.querySelector('#sv').classList.contains('on')"): break
            await pg.click("#svR"); await pg.wait_for_timeout(150)
        seen = await pg.evaluate("document.querySelector('#ringBtn').classList.contains('seen')")
        await pg.screenshot(path=f"{OUT}/stories-ring-seen.png")
        check("After all stories are viewed the ring turns grey", seen)
        await ctx.close()
        # Nigeria edition stories
        ctx, pg, log = await newpage(b); await pg.goto(BASE + "?ed=ng&lang=en"); await ready(pg)
        await pg.click("#ringBtn", force=True); await pg.wait_for_timeout(1200); await pg.evaluate("__sv.paused=true")
        await pg.screenshot(path=f"{OUT}/stories-slide-nigeria.png")
        check("Nigeria edition shows Nigeria stories in the ring", (await pg.evaluate("__sv.list.map(s=>s.id)"))[0].startswith("ng-"))
        await ctx.close(); await b.close()
    print(f"{sum(r[1] for r in results)}/{len(results)} checks passed")
asyncio.run(main())
