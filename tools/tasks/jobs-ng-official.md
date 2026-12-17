# Nigeria – verified jobs with deadlines (editions/ng/official-jobs.json)

PREVIEW (owner, 17 Dec 2026: "Preview first always"). Not read by the live app until the owner approves.

## When to add an item
- Only after opening the organisation's OWN page (e.g. observergroups.inecnigeria.org, recruitment.cdcfib.gov.ng, npfapplication.psc.gov.ng, recruitment.army.mil.ng, policycentre.org/careers).
- A news or job-board story is a lead, never the source. If the official page and the news differ, use the official page and write the difference in `history`.
- `gov: true` only for public bodies whose link is an official government site (.gov.ng, inecnigeria.org, *.mil.ng …). Think tanks, NGOs and companies are `gov: false`, even when they work with government.

## Fields
`id` (stable, never changed when dates move) · `kind` job | registration · `org` · `gov` · `title` · `who` (who can apply, if limited) · `location`
· `opens` {date, time|null, tz} · `closes` {date, time|null, tz:"WAT"} · `url` · `official_domains` · `verified_at` · `history` [{on, note}] · `cancelled` (true if withdrawn).
- `time` is null when the notice gives only a date. Never type 23:59 or midnight unless the notice says so.
- Do not type a status: the app and the checker work it out (upcoming · open · closing_soon ≤3 days · closed · cancelled).
- An extension or cancellation: keep the same `id`, change the dates (or set `cancelled`), add a `history` line with the official notice.

## Check before saving
`python3 tools/ng/check_official_jobs.py` must show 0 problems. Re-check open items at least weekly (the checker warns after 7 days).
Never collect applicants' documents or personal details. Recruitment is free – say so on every card.
