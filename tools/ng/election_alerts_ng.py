#!/usr/bin/env python3
"""Swipe2News Nigeria – Election 2027 results alerts (OneSignal). Only readers who tapped "Results alerts" (tags edition=ng
AND elec=1). After each change to editions/ng/election.json: one alert for newly declared states (several in one update =
one alert), and one alert when INEC declares the winner. Never for test data, never during counting. Usage: [--dry]"""
import json, os, sys, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
APP_ID = '4f354e28-c33a-4836-8a3a-f25d58b2ba49'
SITE = 'https://swipe2news.com/'
DATA = os.path.join(ROOT, 'editions', 'ng', 'election.json')
STATE = os.path.join(ROOT, 'push', 'election-ng-state.json')


def send(key, dry, title, text):
    body = {'app_id': APP_ID, 'target_channel': 'push',
            'filters': [{'field': 'tag', 'key': 'edition', 'relation': '=', 'value': 'ng'}, {'operator': 'AND'},
                        {'field': 'tag', 'key': 'elec', 'relation': '=', 'value': '1'}],
            'headings': {'en': title}, 'contents': {'en': text}, 'url': SITE + 'ng/?tab=elec',
            'chrome_web_icon': SITE + 'icon-192.png', 'chrome_web_badge': SITE + 'icon-192.png', 'web_push_topic': 'ng-elec', 'ttl': 6 * 3600}
    if dry or not key:
        print(f'[{"dry" if dry else "no key"}] {title} | {text}'); return True
    req = urllib.request.Request('https://api.onesignal.com/notifications', data=json.dumps(body).encode(),
                                 headers={'Content-Type': 'application/json', 'Authorization': 'Key ' + key})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            res = json.loads(r.read().decode() or '{}')
        print('sent', title, res.get('id'), res.get('errors') or ''); return bool(res.get('id'))
    except Exception as e:
        print('FAILED', title, e); return False


def main():
    dry = '--dry' in sys.argv
    key = os.environ.get('ONESIGNAL_REST_KEY', '').strip()
    d = json.load(open(DATA, encoding='utf-8'))
    if d.get('test') or d.get('mode') not in ('live', 'final'):
        print('no live results – nothing to send'); return
    try: st = json.load(open(STATE, encoding='utf-8'))
    except Exception: st = {}
    race = d.get('race', 'presidential'); seen = set(st.get(race, {}).get('states', [])); won = st.get(race, {}).get('winner')
    dec = [x['st'] for x in d.get('states', []) if x.get('declared')]
    new = [s for s in dec if s not in seen]
    label = 'presidential' if race == 'presidential' else 'governorship'
    if new:
        names = ', '.join(new[:4]) + (f' and {len(new) - 4} more' if len(new) > 4 else '')
        if send(key, dry, f'🗳️ INEC declares {names} {label} results',
                f'{len(dec)} of {d.get("states_total", 37)} states declared so far. Tap to see the votes, as declared by INEC.'):
            seen.update(new)
    w = d.get('winner') or {}
    if w.get('id') and won != w['id']:
        c = next((c for c in d.get('candidates', []) if c['id'] == w['id']), None)
        if c and send(key, dry, f'🗳️ INEC declares {c["name"]} ({c["party"]}) winner',
                      f'INEC has announced the result of the {label} election. Tap for the full results by state.'):
            won = w['id']
    st[race] = {'states': sorted(seen), 'winner': won}
    os.makedirs(os.path.dirname(STATE), exist_ok=True)
    json.dump(st, open(STATE, 'w', encoding='utf-8'), indent=1)


if __name__ == '__main__':
    main()
