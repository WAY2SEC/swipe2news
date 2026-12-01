import base64,json,pathlib
from playwright.sync_api import sync_playwright
u=lambda p,m='image/png':f'data:{m};base64,'+base64.b64encode(pathlib.Path(p).read_bytes()).decode()
R=pathlib.Path('/home/claude/swipe2news')
d={'cat':'మార్కెట్ · బంగారం','h':'హైదరాబాద్‌లో బంగారం ధర తగ్గింది','sub':'24 క్యారెట్లు 10 గ్రాములకు ₹1,040 తగ్గుదల',
 'main':{'label':'24 క్యారెట్లు','unit':'10 గ్రాములు','prev':127040,'now':126000},
 'others':[{'label':'22 క్యారెట్లు','v':115500},{'label':'18 క్యారెట్లు','v':94500}],
 'date':'01 డిసెంబర్ 2026','src':'The Hans India','note':'పాత ధర = నేటి ధర + ₹1,040 తగ్గుదల. ధరలు పన్నులు కాకుండా.',
 'tip':'నగలు కొంటే 3% జీఎస్టీ, తయారీ ఛార్జీలు అదనం. కొనే ముందు ఆ రోజు ధర చూసుకోండి.',
 'pic':u(R/'tools/viz/gold-hero.webp','image/webp'),'icon':u('/tmp/s2n-icon192.png'),'wordmark':u(R/'brand/wordmark-tagline.png'),'qr':u(R/'brand/qr-share.png')}
json.dump({k:v for k,v in d.items() if k not in('pic','icon','wordmark','qr')},open(R/'tools/viz/gold-sample.json','w'),ensure_ascii=False,indent=1)
eng=(R/'tools/viz/s2n-viz.js').read_text()
html='<!doctype html><html><head><meta charset=utf-8><style>body{margin:0;background:#E9E4DF}</style></head><body><div id=x></div><script>'+eng+'</script></body></html>'
open('/tmp/gold.html','w').write(html)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');pg=b.new_page(viewport={'width':1080,'height':1920},device_scale_factor=1)
    pg.goto('file:///tmp/gold.html')
    out=[('app',360,None,3,'gold-app-card-360.png'),('app',390,None,3,'gold-app-card.png'),('share',1080,1440,1,'gold-1080x1440.png'),('share',1080,1920,1,'gold-1080x1920.png')]
    for mode,w,h,dsf,name in out:
        pg.set_viewport_size({'width':max(w,400),'height':h or 1000})
        pg.evaluate("""([d,o])=>{const x=document.getElementById('x');
          if(!o.height){x.innerHTML=S2NViz.goldCard(d,o);return}
          for(let f=2.6;f>=1.4;f-=0.05){o.f=f;x.innerHTML=S2NViz.goldCard(d,o);const a=x.firstChild;if(a.scrollHeight<=o.height)return f}}""",[d,{'mode':mode,'width':w,'height':h}])
        pg.wait_for_timeout(300)
        el=pg.query_selector('#x article')
        sh=pg.evaluate("()=>{const a=document.querySelector('#x article');return [a.scrollHeight,a.clientHeight]}");print(name,sh)
        el.screenshot(path='/home/claude/s2n-exports/'+name)
    b.close()
