#!/usr/bin/env python3
"""Swipe2News Nigeria – traffic watch (TomTom Routing API, live traffic; free plan, 2,500 requests/day).
Checks each route in tools/ng/traffic_routes.json in both directions and writes editions/ng/traffic.json.
Delay = live travel time − free-flow travel time. Runs every 15 min, 06:00–23:00 WAT (traffic-ng.yml).
Needs the secret TOMTOM_KEY; without it, writes an empty file with error "not connected yet". Usage: [--dry]"""
import datetime as dt, json, os, sys, time, urllib.error, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CFG = json.load(open(os.path.join(ROOT, 'tools', 'ng', 'traffic_routes.json'), encoding='utf-8'))
OUT = os.path.join(ROOT, 'editions', 'ng', 'traffic.json')
WAT = dt.timezone(dt.timedelta(hours=1))


def one(key, r, rev):
    pts = [r['a']] + r.get('via', []) + [r['b']]
    if rev: pts = pts[::-1]
    locs = ':'.join(f'{p[0]},{p[1]}' for p in pts)
    try:   # classic Routing API (gives the free-flow time directly)
        url = (f'https://api.tomtom.com/routing/1/calculateRoute/{locs}/json?key={key}&traffic=true&travelMode=car'
               '&routeType=fastest&computeTravelTimeFor=all&departAt=now')
        with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Swipe2News/1.0'}), timeout=25) as f:
            s = json.load(f)['routes'][0]['summary']
        now = s['travelTimeInSeconds']; free = s.get('noTrafficTravelTimeInSeconds') or (now - s.get('trafficDelayInSeconds', 0))
    except urllib.error.HTTPError as e:
        if e.code not in (400, 401, 403, 404): raise
        # new MyTomTom keys: Orbis Routing API v2 (no free-flow field; delay = trafficDelayInSeconds)
        url = (f'https://api.tomtom.com/maps/orbis/routing/calculateRoute/{locs}/json?key={key}&apiVersion=2'
               '&traffic=live&travelMode=car&routeType=fast&departAt=now')
        with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Swipe2News/1.0'}), timeout=25) as f:
            s = json.load(f)['routes'][0]['summary']
        now = s.get('travelTimeInSeconds') or s.get('travelDurationInSeconds'); free = now - (s.get('trafficDelayInSeconds') or s.get('trafficDelayDurationInSeconds') or 0)
    return {'id': r['id'] + ('-r' if rev else ''), 'route': r['id'], 'city': r['city'], 'name': r['name'],
            'from': r['bn'] if rev else r['an'], 'to': r['an'] if rev else r['bn'],
            'km': round(s['lengthInMeters'] / 1000, 1), 'now_min': round(now / 60), 'normal_min': round(free / 60),
            'delay_min': max(0, round((now - free) / 60))}


def main():
    key = os.environ.get('TOMTOM_KEY', '').strip()
    out = {'updated': dt.datetime.now(WAT).isoformat(timespec='minutes'), 'source': 'TomTom', 'heavy_min': CFG['heavy_min'], 'error': '', 'routes': []}
    if not key:
        out['error'] = 'not connected yet'
    else:
        jobs = [(r, rev) for r in CFG['routes'] for rev in (False, True)]
        errs = []
        for j in jobs:   # one at a time: the free plan allows only a few requests per second (HTTP 429 when faster)
            res = _safe(key, *j)
            if isinstance(res, dict): out['routes'].append(res)
            else: errs.append(f'{j[0]["id"]}: {res}')
            time.sleep(0.6)
        if errs: out['error'] = '; '.join(errs)[:300]
        out['routes'].sort(key=lambda x: -x['delay_min'])
    print(f'{len(out["routes"])} directions checked; heavy: ' + ', '.join(f'{x["name"]} {x["from"]}→{x["to"]} +{x["delay_min"]}' for x in out['routes'] if x['delay_min'] >= CFG['heavy_min']) + (f' | error: {out["error"]}' if out['error'] else ''))
    if '--dry' not in sys.argv:
        json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


def _safe(key, r, rev):
    for wait in (0, 3, 8):   # retry when TomTom says "too many requests"
        time.sleep(wait)
        try: return one(key, r, rev)
        except urllib.error.HTTPError as e:
            if e.code != 429: return str(e)[:80].replace(key, '***')
            err = 'HTTP 429 too many requests'
        except Exception as e: return str(e)[:80].replace(key, '***')
    return err


if __name__ == '__main__':
    main()
