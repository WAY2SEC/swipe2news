#!/usr/bin/env python3
"""Swipe2News Nigeria – one-off owner announcements as phone alerts (OneSignal, tag edition=ng only; India never gets them).
Reads tools/ng/announce-ng.json, sends each item once (ids kept in push/announce-ng-state.json), never 22:00–06:00 WAT.
Usage: python3 tools/ng/announce_ng.py [--dry]"""
import datetime, json, os, sys, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
APP_ID = '4f354e28-c33a-4836-8a3a-f25d58b2ba49'
SITE = 'https://swipe2news.com/'
SRC = os.path.join(ROOT, 'tools', 'ng', 'announce-ng.json')
STATE = os.path.join(ROOT, 'push', 'announce-ng-state.json')
WAT = datetime.timezone(datetime.timedelta(hours=1))


def main():
    dry = '--dry' in sys.argv
    key = os.environ.get('ONESIGNAL_REST_KEY', '').strip()
    h = datetime.datetime.now(WAT).hour
    if h >= 22 or h < 6:
        print('quiet hours in Nigeria – not sending now'); return
    items = json.load(open(SRC, encoding='utf-8')).get('items', [])
    try: sent = json.load(open(STATE, encoding='utf-8'))
    except Exception: sent = {}
    for it in items:
        if it['id'] in sent: continue
        body = {'app_id': APP_ID, 'target_channel': 'push', 'filters': [{'field': 'tag', 'key': 'edition', 'relation': '=', 'value': 'ng'}],
                'headings': {'en': it['title']}, 'contents': {'en': it['text']}, 'url': SITE + it['url'],
                'chrome_web_icon': SITE + 'icon-192.png', 'chrome_web_badge': SITE + 'icon-192.png', 'ttl': 12 * 3600, 'web_push_topic': 'ng-news'}
        if it.get('image'): body['chrome_web_image'] = SITE + it['image']
        if dry or not key:
            print(f'[{"dry" if dry else "no key"}] {it["id"]}: {it["title"]} | {it["text"]} | {body["url"]}'); continue
        req = urllib.request.Request('https://api.onesignal.com/notifications', data=json.dumps(body).encode(),
                                     headers={'Content-Type': 'application/json', 'Authorization': 'Key ' + key})
        try:
            with urllib.request.urlopen(req, timeout=20) as r:
                res = json.loads(r.read().decode() or '{}')
        except Exception as e:
            print(f'FAILED {it["id"]}: {e}'); continue
        print(f'sent {it["id"]}: {res.get("id")} recipients={res.get("recipients")} {res.get("errors") or ""}')
        if res.get('id'):
            sent[it['id']] = datetime.datetime.now(WAT).isoformat(timespec='minutes')
    os.makedirs(os.path.dirname(STATE), exist_ok=True)
    json.dump(sent, open(STATE, 'w', encoding='utf-8'), indent=1)


if __name__ == '__main__':
    main()
