"""Builds the self-contained infographic preview page (not part of the live site)."""
import base64, json, pathlib, sys
R = pathlib.Path(__file__).resolve().parents[2]; V = R / 'tools/viz'
def uri(p, mime='image/png'): return f'data:{mime};base64,' + base64.b64encode(pathlib.Path(p).read_bytes()).decode()
from PIL import Image
im = Image.open(R/'brand/app-icon-glow-tm.png'); im.thumbnail((192, 192)); im.save('/tmp/s2n-icon192.png', optimize=True)
html = (V/'preview-template.html').read_text()
rep = {'__ENGINE__': (V/'s2n-viz.js').read_text(), '__DATA__': (V/'viz-preview-data.json').read_text(),
       '__ICON__': uri(R/'brand/app-icon-glow-tm-96.png'), '__WM__': uri(R/'brand/wordmark-tagline-88.png'),
       '__WML__': uri(R/'brand/wordmark-tagline-light-88.png'), '__WMX__': uri(R/'brand/wordmark-tagline.png'),
       '__ICONX__': uri('/tmp/s2n-icon192.png'), '__QR__': uri(R/'brand/qr-share.png')}
for k, v in rep.items(): html = html.replace(k, v)
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/home/claude/s2n-viz-preview/index.html'); out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(html); print(out, len(html)//1024, 'KB')
