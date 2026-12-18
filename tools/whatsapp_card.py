#!/usr/bin/env python3
"""WhatsApp news card (1080x1920 JPG) for published stories, drawn by the app's own cardImage() in index.html.

Usage: python3 tools/whatsapp_card.py <sid> [<sid> ...] --out DIR
Writes DIR/<sid>-whatsapp.jpg. Only draws pictures: nothing in the repo is changed and nothing is posted.
"""
import argparse, base64, functools, http.server, json, os, re, sys, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS = [('Noto Sans Telugu', 'NotoSansTelugu.ttf', '100 900'), ('Noto Sans Devanagari', 'NotoSansDevanagari.ttf', '100 900'),
         ('Inter', 'Inter.ttf', '100 900'), ('Outfit', 'Outfit-SemiBold.ttf', '100 600'), ('Outfit', 'Outfit-ExtraBold.ttf', '700 900')]


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('sids', nargs='+')
    ap.add_argument('--out', required=True)
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{srv.server_port}'
    css = ''.join(f"@font-face{{font-family:'{n}';src:url({base}/tools/fonts/{f});font-weight:{w}}}" for n, f, w in FONTS)
    bad = 0
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(timezone_id='Asia/Kolkata', locale='te-IN', viewport={'width': 412, 'height': 915}, service_workers='block',
                            user_agent='Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36')
        # the app's own fonts come from tools/fonts; no other outside request is needed
        ctx.route(re.compile(r'^https?://(?!127\.0\.0\.1)'), lambda r: r.abort())
        pg = ctx.new_page()
        pg.goto(base + '/index.html?admin=both', wait_until='domcontentloaded')
        pg.wait_for_function('typeof cardImage==="function" && typeof sid==="function"', timeout=30000)
        pg.add_style_tag(content=css)
        pg.evaluate("""async()=>{for(const f of ['Noto Sans Telugu','Noto Sans Devanagari','Inter','Outfit'])for(const w of [400,600,700,800])await document.fonts.load(`${w} 30px '${f}'`,'అ क a');}""")
        for s in a.sids:
            r = pg.evaluate("""async id=>{
              const j=await (await fetch('news.json',{cache:'no-store'})).json(); let l=j.stories;
              let s=l.find(x=>sid(x)===id);
              if(!s){ const ix=await (await fetch('archive/index.json')).json();
                for(const d of ix.dates.slice(0,3)){ const k=await (await fetch('archive/'+d.iso+'.json')).json(); s=k.stories.find(x=>sid(x)===id); if(s) break; } }
              if(!s) return null;
              const b=await cardImage(s); if(!b) return null;
              const c=await createImageBitmap(b), v=document.createElement('canvas'); g=v.getContext('2d'); v.width=1080; v.height=Math.round(c.height*1080/c.width); g.imageSmoothingQuality='high'; g.drawImage(c,0,0,v.width,v.height);
              return {w:v.width,h:v.height,d:v.toDataURL('image/jpeg',.92).split(',')[1]}; }""", s)
            if not r:
                print(s, 'FAILED: story not found or card not drawn'); bad = 1; continue
            f = os.path.join(a.out, f'{s}-whatsapp.jpg')
            open(f, 'wb').write(base64.b64decode(r['d']))
            print(f, f"{r['w']}x{r['h']}")
        b.close()
    srv.shutdown()
    return bad


if __name__ == '__main__':
    sys.exit(main())
