# Swipe2News™ global preview (DEMO – not live)

Owner request 15 Dec 2026. Branch `preview/global-v1` only; never merged to `main` without the owner's approval.
Nothing in the live app, feeds, jobs, saved stories or publishing workflows is changed.

- `index.html` – one mobile layout for India and Nigeria: Local / National / World, swipe + Prev/Next,
  Listen · Save · WhatsApp, resume with "newer stories" pill, Story Context sheet, Discover (edition and
  language chosen separately, home district, Villages, Jobs → MyFuture, text size, text-first).
- `demo-stories.js` – 7 real published stories rewritten to the new length targets, labelled DEMO.
- `shots/` – screenshots at 360 px (2×) and `test-results.txt`.
- Tests: `python3 -m http.server 8766` in the repo root, then `python3 tools/test_preview_global.py`.

Open points before any of this can go live (need owner approval):
1. The News Card Design System is locked (one-line headlines, 36–44-word Telugu summaries). This preview uses
   the new targets (2-line headlines, 25–40 Telugu words, 35–50 English words), so the lock, `check_news.py`
   and TELUGU_EDITORIAL_STANDARD.md would all need updating.
2. Nigeria needs its own picture set; the India AI library shows Indian scenes.
3. Hindi text is not in the demo.
