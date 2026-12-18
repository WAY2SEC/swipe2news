#!/usr/bin/env python3
"""Swipe2News Nigeria – heavy-traffic alerts. Only readers who turned on traffic alerts for their city
(tags edition=ng AND traffic_lagos=1 / traffic_abuja=1). One alert per city per run, listing the worst roads that are
10+ minutes slower than normal; while traffic is heavy, one alert per city every 30 minutes (owner, 18 Dec 2026); none 22:00–06:00 WAT."""
import datetime as dt, json, os, sys, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
APP_ID = '4f354e28-c33a-4836-8a3a-f25d58b2ba49'
SITE = 'https://swipe2news.com/'
DATA = os.path.join(ROOT, 'editions', 'ng', 'traffic.json')
STATE = os.path.join(ROOT, 'push', 'traffic-ng.json')
WAT = dt.timezone(dt.timedelta(hours=1))


def main():
    dry = '--dry' in sys.argv
    key = os.environ.get('ONESIGNAL_REST_KEY', '').strip()
    now = dt.datetime.now(WAT)
    if now.hour >= 22 or now.hour < 6:
        print('quiet hours'); return
    d = json.load(open(DATA, encoding='utf-8'))
    heavy = d.get('heavy_min', 10)
    try: st = json.load(open(STATE, encoding='utf-8'))
    except Exception: st = {}
    st = {k: v for k, v in st.items() if (now - dt.datetime.fromisoformat(v)).total_seconds() < 6 * 3600}
    for city in sorted({r['city'] for r in d.get('routes', [])}):
        bad = [r for r in d['routes'] if r['city'] == city and r['delay_min'] >= heavy and
               (r['id'] not in st or (now - dt.datetime.fromisoformat(st[r['id']])).total_seconds() >= 1700)]
        if not bad: continue
        last = st.get('city_' + city)   # owner, 18 Dec 2026: while traffic is heavy, one alert per city every 30 minutes, until 10 pm
        if last and (now - dt.datetime.fromisoformat(last)).total_seconds() < 1700: continue
        top = bad[:3]
        eta = lambda r: (now + dt.timedelta(minutes=r['now_min'])).strftime('%I:%M %p').lstrip('0').lower()
        r0 = top[0]
        title = f'🚦 {r0["from"]} → {r0["to"]}: +{r0["delay_min"]} min traffic'
        text = (f'Leave now, arrive about {eta(r0)} ({r0["now_min"]} min, usually {r0["normal_min"]}).'
                + ''.join(f' Also slow: {r["from"]} → {r["to"]} +{r["delay_min"]} min.' for r in top[1:2])
                + ' Live traffic: TomTom.')
        body = {'app_id': APP_ID, 'target_channel': 'push',
                'filters': [{'field': 'tag', 'key': 'edition', 'relation': '=', 'value': 'ng'}, {'operator': 'AND'},
                            {'field': 'tag', 'key': 'traffic_' + city.lower(), 'relation': '=', 'value': '1'}],
                'headings': {'en': title}, 'contents': {'en': text[:180]}, 'url': SITE + 'ng/?traffic=1',
                'chrome_web_icon': SITE + 'icon-192.png', 'chrome_web_badge': SITE + 'icon-192.png',
                'web_push_topic': 'ng-traffic-' + city.lower(), 'ttl': 3600}
        ok = True
        if dry or not key:
            print(f'[{"dry" if dry else "no key"}] {title} | {text}')
        else:
            try:
                req = urllib.request.Request('https://api.onesignal.com/notifications', data=json.dumps(body).encode(),
                                             headers={'Content-Type': 'application/json', 'Authorization': 'Key ' + key})
                with urllib.request.urlopen(req, timeout=20) as r:
                    res = json.loads(r.read().decode() or '{}')
                print('sent', title, res.get('id'), res.get('errors') or ''); ok = bool(res.get('id'))
            except Exception as e:
                print('FAILED', e); ok = False
        if ok:
            for r in top: st[r['id']] = now.isoformat(timespec='minutes')
            st['city_' + city] = now.isoformat(timespec='minutes')
    os.makedirs(os.path.dirname(STATE), exist_ok=True)
    json.dump(st, open(STATE, 'w', encoding='utf-8'), indent=1)


if __name__ == '__main__':
    main()
