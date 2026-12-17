#!/usr/bin/env python3
"""Checks editions/ng/official-jobs.json (verified jobs with deadlines). Prints problems; exit 1 if any item must not be shown.
Rules: official https link on the organisation's own domain · real dates · a time only if the notice gives one (null = date only, never 23:59 guessed)
· government flag only for public bodies (official .gov.ng / listed domain) · no duplicates · status worked out from the dates, never typed in.
Usage: python3 tools/ng/check_official_jobs.py [FILE] [--now 2026-12-17T20:00+01:00]"""
import datetime as dt, json, re, sys, urllib.parse
_a = sys.argv[1:]
args = [a for k, a in enumerate(_a) if not a.startswith('--') and (k == 0 or _a[k-1] != '--now')]
F = args[0] if args else 'editions/ng/official-jobs.json'
WAT = dt.timezone(dt.timedelta(hours=1))
NOW = dt.datetime.fromisoformat(sys.argv[sys.argv.index('--now') + 1]) if '--now' in sys.argv else dt.datetime.now(WAT)
GOV_DOMAINS = ('.gov.ng', 'inecnigeria.org', 'cbn.gov.ng', 'nnpcgroup.com', 'army.mil.ng', 'navy.mil.ng', 'airforce.mil.ng', 'npf.gov.ng', 'psc.gov.ng')

def end(c):   # closing moment: the given time, or the end of that day for date-only notices
    d = dt.date.fromisoformat(c['date']); t = dt.time.fromisoformat(c['time']) if c.get('time') else dt.time(23, 59, 59)
    return dt.datetime.combine(d, t, WAT)

def status(it, now=None):
    now = now or NOW
    if it.get('cancelled'): return 'cancelled'
    if it.get('opens') and now < dt.datetime.combine(dt.date.fromisoformat(it['opens']['date']), dt.time.fromisoformat(it['opens'].get('time') or '00:00'), WAT): return 'upcoming'
    e = end(it['closes'])
    if now > e: return 'closed'
    return 'closing_soon' if e - now <= dt.timedelta(days=3) else 'open'

def check(d):
    bad, warn, seen = [], [], set()
    for it in d.get('items', []):
        i = it.get('id', '?'); u = urllib.parse.urlparse(it.get('url', ''))
        for k in ('id', 'org', 'title', 'url', 'closes', 'verified_at'):
            if not it.get(k): bad.append(f'{i}: missing {k}')
        if u.scheme != 'https' or not u.netloc: bad.append(f'{i}: link is not a full https address')
        host = u.netloc.lower()
        if it.get('official_domains') and not any(host == x or host.endswith('.' + x) for x in it['official_domains']):
            bad.append(f'{i}: link {host} is not on the organisation\'s own site {it["official_domains"]}')
        if it.get('gov') and not any(host.endswith(x) for x in GOV_DOMAINS):
            bad.append(f'{i}: marked government but the link is not an official government site ({host})')
        try:
            c = it['closes']; dt.date.fromisoformat(c['date'])
            if c.get('time') and not re.fullmatch(r'\d\d:\d\d', c['time']): bad.append(f'{i}: time must be HH:MM or null')
            if c.get('tz') != 'WAT': warn.append(f'{i}: timezone is {c.get("tz")} – show it next to the date')
        except Exception as e:
            bad.append(f'{i}: bad closing date ({e})'); continue
        key = (it.get('url'), re.sub(r'\W', '', it.get('title', '').lower()))
        if it.get('id') in seen or key in seen: bad.append(f'{i}: duplicate')
        seen.update([it.get('id'), key])
        if 'status' in it: warn.append(f'{i}: "status" is typed in – it is ignored; the app works it out from the dates')
        try:
            if (NOW.date() - dt.date.fromisoformat(it['verified_at'])).days > 7 and status(it) in ('open', 'closing_soon'):
                warn.append(f'{i}: last checked {it["verified_at"]} – re-check the official page')
        except Exception: pass
    return bad, warn

if __name__ == '__main__':
    d = json.load(open(F, encoding='utf-8')); bad, warn = check(d)
    for it in d.get('items', []):
        try: print(f'{status(it):13} {it["id"]}')
        except Exception: pass
    for w in warn: print('WARN', w)
    for b in bad: print('FAIL', b)
    print(f'{len(d.get("items", []))} items · {len(bad)} problems · {len(warn)} warnings'); sys.exit(1 if bad else 0)
