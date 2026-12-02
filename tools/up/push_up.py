#!/usr/bin/env python3
"""Swipe2News Uttar Pradesh – phone alerts (OneSignal). Runs after each Uttar Pradesh news update
(.github/workflows/push-up.yml). Only readers of /up/ who turned alerts on get these (tag edition=up); Telangana/AP
(India) readers never get them, and Uttar Pradesh readers never get the Telugu alerts (tools/push_news.py sends India
alerts only to readers with no edition tag or edition=in).

One top story per time slot, at most 4 a day (IST), in the reader's language (tag lang = hi or en):
  morning 06–10 · afternoon 12–15 · evening 17–19 · night 20–21. No alerts 22:00–06:00. A story is never alerted twice.
The reader's own district's newest story is not targeted yet (one statewide top story) – the dist tag is ready for it.
Usage: python3 tools/up/push_up.py [--dry]
"""
import datetime, json, os, sys, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
APP_ID = '4f354e28-c33a-4836-8a3a-f25d58b2ba49'
FEED = os.path.join(ROOT, 'editions', 'up', 'news.json')
STATE = os.path.join(ROOT, 'push', 'state-up.json')
IST = datetime.timezone(datetime.timedelta(hours=5, minutes=30))
SITE = 'https://swipe2news.com/'
SLOTS = [((6, 7, 8, 9, 10), 'morning', {'hi': '☀️ सुप्रभात, उत्तर प्रदेश!', 'en': '☀️ Good morning, Uttar Pradesh!'}),
         ((12, 13, 14, 15), 'afternoon', {'hi': '🌤️ दोपहर की बड़ी खबर', 'en': "🌤️ This afternoon's top story"}),
         ((17, 18, 19), 'evening', {'hi': '🌆 शाम की अहम खबर', 'en': "🌆 This evening's top story"}),
         ((20, 21), 'night', {'hi': '🌙 शुभ रात्रि – आज की अहम खबर', 'en': "🌙 Good night – today's top story"})]


def sid(s):  # same id as /ng/ (and index.html)
    h = 5381
    for ch in (s.get('url') or '') + '|' + (s.get('h') or ''):
        c = ord(ch)
        for u in ([c] if c < 0x10000 else [0xD800 + ((c - 0x10000) >> 10), 0xDC00 + ((c - 0x10000) & 0x3FF)]):
            h = ((h << 5) + h + u) & 0xFFFFFFFF
    out = ''
    while True:
        h, r = divmod(h, 36); out = '0123456789abcdefghijklmnopqrstuvwxyz'[r] + out
        if not h: return out


def short(p, n=120):
    p = ' '.join(str(p).split())
    return p if len(p) <= n else p[:n].rsplit(' ', 1)[0] + '…'


def main():
    dry = '--dry' in sys.argv
    key = os.environ.get('ONESIGNAL_REST_KEY', '').strip()
    now = datetime.datetime.now(IST)
    slot = next(((name, greet) for hours, name, greet in SLOTS if now.hour in hours), None)
    if not slot:
        print(f'{now:%H:%M} IST: no alert slot now (quiet or between slots)'); return
    try: st = json.load(open(STATE, encoding='utf-8'))
    except Exception: st = {'sent': [], 'days': {}}
    today = now.strftime('%Y-%m-%d')
    done = st.setdefault('days', {}).get(today, [])
    if slot[0] in done:
        print(f'{slot[0]} alert already sent today'); return
    stories = json.load(open(FEED, encoding='utf-8')).get('stories', [])
    fresh = []
    for s in stories:
        try: age = now - datetime.datetime.fromisoformat(s.get('pub'))
        except Exception: continue
        if sid(s) not in st['sent'] and age < datetime.timedelta(hours=8) and s.get('st', 'UP') == 'UP' and not s.get('wd'):
            fresh.append(s)
    top = next((s for s in fresh if s.get('lbl') == 'fact'), fresh[0] if fresh else None)
    if not top:
        print('no new story to alert'); return
    sent_any = False
    for lang in ('hi', 'en'):
        t = top if lang == 'hi' else dict(top, **(top.get('en') or {}))
        body = {'app_id': APP_ID, 'target_channel': 'push',
                'filters': [{'field': 'tag', 'key': 'edition', 'relation': '=', 'value': 'up'}, {'operator': 'AND'}]
                           + ([{'field': 'tag', 'key': 'lang', 'relation': '=', 'value': 'en'}] if lang == 'en'
                              else [{'field': 'tag', 'key': 'lang', 'relation': '!=', 'value': 'en'}]),
                'headings': {'en': slot[1][lang]}, 'contents': {'en': short(t['h'] + ' – ' + (t.get('p') or ''), 150)},
                'url': SITE + 'up/?s=' + sid(top) + '&lang=' + lang, 'chrome_web_icon': SITE + 'icon-192.png', 'chrome_web_badge': SITE + 'icon-192.png',
                'web_push_topic': 'up-top-' + lang, 'ttl': 6 * 3600}
        if dry or not key:
            print(f'[{"dry" if dry else "no key"}] {slot[0]}/{lang}: {body["headings"]["en"]} | {body["contents"]["en"][:80]} | {body["url"]}'); continue
        req = urllib.request.Request('https://api.onesignal.com/notifications', data=json.dumps(body).encode(),
                                     headers={'Content-Type': 'application/json', 'Authorization': 'Key ' + key})
        try:
            with urllib.request.urlopen(req, timeout=20) as r:
                res = json.loads(r.read().decode() or '{}')
            print(f'sent {slot[0]}/{lang}: {res.get("id")} {res.get("errors") or ""} – {t["h"]}'); sent_any = True
        except Exception as e:
            print(f'FAILED {slot[0]}/{lang}: {e}')
    if dry or not key or not sent_any:
        return
    st['sent'] = (st['sent'] + [sid(top)])[-300:]
    st['days'] = {d: v for d, v in st['days'].items() if d >= (now - datetime.timedelta(days=7)).strftime('%Y-%m-%d')}
    st['days'][today] = done + [slot[0]]
    os.makedirs(os.path.dirname(STATE), exist_ok=True)
    json.dump(st, open(STATE, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
