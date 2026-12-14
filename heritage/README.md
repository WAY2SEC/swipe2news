# Village Heritage Lab V1.0 – మన ఊరు · Every Village Has a Story

A permanent, bilingual (Telugu + English) heritage library for every village, town and mandal in Telangana and Andhra Pradesh.
Heritage records are **never trimmed or rotated**, unlike `news.json`: every record stays, with its full version history.

## Folder structure

```
heritage/
├── villages.json            index: one short row per location (the app loads this first, ~0.4 KB per village)
├── telangana/<name>.json    full bilingual profile, loaded only when a reader opens it   (TS-000001 …)
├── nigeria/<name>.json      Nigeria edition profile, English only, state → LGA → community   (NG-000001 …)
├── andhra-pradesh/<name>.json                                                            (AP-000001 …)
├── photographs/             real, rights-cleared photos only
│   ├── credits.json         rights registry – same format as art/credits.json (EDITORIAL_IMAGE_POLICY.md §4a)
│   └── thumbs/              small WebP thumbnails for lists (HD loads only on the village screen)
├── infographics/            the daily posters: <name>-te.png and <name>-en.png
├── history/<ID>/v<N>.json   every earlier version of a record (written automatically)
├── _incoming/               drop zone for the daily Heritage Lab output (2 new locations a day)
├── schema/village.schema.json  field reference
└── coverage-register.csv    one row per location: status, version, checks, approvals
```

App screens: `villages/index.html` + `villages/app.js` (served at swipe2news.com/villages/).

## Rules (enforced by `tools/heritage/heritage.py`)

- Ids: `TS-000001` (Telangana), `AP-000001` (Andhra Pradesh), `NG-000001` (Nigeria). Never reused, never renumbered.
- Nigeria records: `admin.country` = `NG`, `admin.state.code` = a state code (`LA`, `OY`, `FC` for Abuja …), `admin.lga.en` = the Local Government Area, English only (no Telugu fields). Same evidence, photo and approval rules as India.
- Status: `draft → review → approved → published` (or `withdrawn`). **The app shows only `published`.** `?preview=1` shows drafts to editors, clearly labelled.
- Every documented fact, tradition or legend needs a source; legends sit only in `legends` and are labelled as legends.
- Population needs its census year; codes (LGD, Census) show "not yet verified" until checked – never guessed.
- Photographs: only `original | press | licensed | cc | public-domain`, with a `verified` entry in `photographs/credits.json`. **AI scenery is refused as a real photograph.**
- Approval needs: all editorial checks ticked (sources, Telugu review, English review, photos, posters) and nothing left in `awaiting_review`.
- Publishing needs: approval + both posters approved and present.
- Duplicates: same id, same LGD code, or the same name (spelling-tolerant: Aler = Alair = Aleru) in the same mandal is refused. The same name in another mandal is allowed with a warning.
- Daily updates change only the new/changed records and their index and register rows – never the whole archive.

## Daily workflow (2 new locations a day)

1. Heritage Lab saves each new profile as `heritage/_incoming/<name>.json` (status `draft` or `review`) and commits.
2. GitHub → Actions → **Heritage – add, approve or publish a village** → action `add`. The files are validated, filed under their state, added to the index and register, and removed from `_incoming/`.
3. Editors review in the app with `https://swipe2news.com/villages/?preview=1#TS-000002`, then tick the checks in the record.
4. Same workflow → `approve` → (posters added and marked approved) → `publish`.
5. Corrections: `python3 tools/heritage/heritage.py correct <ID> fixed.json --note "…"` – the old version is kept in `history/`, the record goes back to `review` for re-approval.

Local commands:

```
python3 tools/heritage/heritage.py validate
python3 tools/heritage/heritage.py add heritage/_incoming/*.json
python3 tools/heritage/heritage.py approve TS-000001 --by "Editor"
python3 tools/heritage/heritage.py publish TS-000001 --by "Editor"
python3 tools/heritage/heritage.py withdraw TS-000001 --by "Editor" --reason "…"
python3 tools/heritage/test_heritage.py
```

## Community contributions

The app's "Contribute your village history" form opens the reader's email to swipe2news@gmail.com with their consent confirmations. Nothing is posted publicly; editors review every item. Private submissions and contact details must never be committed to this public repository.

## Current records (14 Dec 2026)

| ID | Place | Status | Still needed before approval |
|---|---|---|---|
| TS-000001 | Aler (ఆలేరు) | draft | LGD + Census codes, PIN check, real photo, both posters, Telugu/English review, one claim awaiting review |
| AP-000001 | Lepakshi (లేపాక్షి) | draft | LGD code, official Census check, real photo, both posters, Telugu/English review, one claim awaiting review |

## In the apps

| App | Where | Opens |
|---|---|---|
| India (`/`) | More → below Farmers Calendar: “మన ఊరు · Village Heritage” | `/villages/?ed=in` (Telugu + English, TS/AP, district → mandal) |
| Nigeria (`/ng/`) | Menu → Community: “🏛️ Our Heritage – community stories” | `/villages/?ed=ng` (English, 36 states + FCT → LGA) |

Each link appears by itself once that edition has at least one **published** record. Before that, open the app once with `?villages=1` to see it on your phone (`?villages=0` hides it). A shared link (`#TS-…`, `#AP-…`, `#NG-…`) always opens the right edition.
