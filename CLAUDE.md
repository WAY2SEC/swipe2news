# Swipe2News — notes for Claude

## Images (mandatory)

Every picture decision — choosing, adding, generating, labelling, cropping or crediting an image for any edition, card, preview, e-paper or push — must follow **[EDITORIAL_IMAGE_POLICY.md](EDITORIAL_IMAGE_POLICY.md)**. Read it before touching `scenes.js` picture logic, `tools/pictures.md`, `art/`, `photos/`, `ng/index.html` picture code, or any preview/e-paper renderer.

Key points:
- Priority: verified original → official press (verified reuse) → licensed → verified CC/public domain → existing AI library → infographic → branded logo.
- Never copy images from Google Images, Inshorts, Way2News, other publishers, RSS feeds or social reposts. Public ≠ licensed.
- Never remove watermarks or copyright notices.
- Label AI images “AI Illustration” / “AI చిత్రణ”; unrelated stock photos “Representative image” / “ప్రతీకాత్మక చిత్రం”.
- Never present AI accident/crime/political/disaster scenes as real event photos.
- Keep 3:2 images and the approved card design unchanged.
- **Owner rule (18 Dec 2026): NEVER a wrong photo for any news.** Use a real photo only when it is the exact person/place/event of that story. Any doubt → no photo: use our own topic line-art drawing (`art/l/`, label "చిత్రణ") or the swipe2news logo banner (about 1 in 4 no-photo cards). A wrong picture is worse than no picture.
- No paid APIs, backends or recurring costs without owner approval; stay GitHub Pages compatible.

## News Card Design System (LOCKED)

The Swipe2News News Card Design System is locked. No future feature, bug fix, language addition, category addition or UI update may modify approved news card typography, font weights, alignment, line heights, padding or image proportions without explicit owner approval.

- The rules are in `NEWS_CARD_DESIGN_SYSTEM.md`. The code is `<style id="news-card-design-system">` plus `ncFit()` / `ncTx()` in `index.html`.
- Any proposed change to the design system must first be shown to the owner as a separate preview, and must get the owner's approval.
- Before committing any change to `index.html`, run `python3 tools/check_card_style.py`. It must print OK. Never run `--relock` without the owner's approval.
- Never deploy card-layout changes to production before the owner approves the previews.

## Tours (mandatory – owner, 21 Dec 2026)

Owner rule: **whenever anyone newly installs the app, they see a tour of all options, one by one. Every new feature gets a tour step, and readers who already have the app are shown the new feature's step once.**

- The tour is in `country.js` (`STEPS`, `TTX`, `NEW_STEPS`), for India (`/`) and Nigeria (`/ng/`), in Telugu, English and Hindi.
- New installs (after the welcome) see every step of their edition, in order: swipe · read · listen · save · text size · (Nigeria: sections) · WhatsApp · My Swipe · Today · menu · What changed?
- **Every new reader-facing feature:**
  1. Add a step to `STEPS` (id + on-screen selector) and to `TTX` (te/en/hi; simple Telugu per TELUGU_EDITORIAL_STANDARD.md).
  2. Add its id to `NEW_STEPS`, so existing readers see that one step once (`s2n.tourSeen` remembers what each phone has seen).
- A step whose part is not on screen is skipped, or (`centre`) shows an example inside the bubble. Never invent news for a tour.
- To check: `?tour=all` shows the full tour again, `?tour=<id>` one step.
- The older tours in `index.html` (`TOURS_OFF`, owner 3 Dec) stay off; the logo-stories tour waits until this tour has finished.

## SwipeDelta – "What changed? / ఏం మారింది?" (live, owner 21 Dec 2026)

- Newsrooms record a real change in the story's `chg` (news.md §3c, news-ng.md §3e). Wording fixes never.
- `tools/delta.py` (workflow "SwipeDelta history") keeps the real earlier text in `delta/<ed>/`. Never reconstruct history.
- `delta.js` shows the label on the card's picture only for `"st": "verified"` entries. It never changes the locked card text design.
- Off switches: `delta/config.json` `{"on": false}` (everyone) or `?delta=0` (one phone).

## Telugu language (mandatory)

Every Telugu headline, summary or caption — news, reporter stories, daily cards, pushes — must follow **[TELUGU_EDITORIAL_STANDARD.md](TELUGU_EDITORIAL_STANDARD.md)** (owner, 3 Dec 2026).

Key points:
- Simple, natural, correctly spelled Telugu for ordinary readers; no word-for-word translation.
- Headline says who did what (about 5–10 words); no vague words, no clickbait, no unneeded English.
- Never change facts: a proposal stays a proposal, an allegation stays an allegation; keep attribution.
- Three passes before publishing (editor → proofreader → senior check against the source); unsure → don't publish, report it.
- `tools/check_news.py` blocks and repairs known misspellings from `tools/telugu_spell.py`; add new recurring mistakes there.
- Summary stays about 40 words (36–44) for the locked card design; do not change UI, fonts or alignment.


## After posting a story (mandatory)

Owner standard (18 Dec 2026): whenever a story the owner sends in chat, or a village reporter's story, is published, always send these three back in the chat:

1. **WhatsApp image:** `python3 tools/whatsapp_card.py <sid> --out <folder outside the repo>` (1080×1920, approved share-card design, never changed). Look at it before sending; do not commit it.
2. **WhatsApp text**, in a code block ready to copy:
   ```
   *<headline exactly as on the site>*

   <short Telugu line 1: the main fact>
   <short Telugu line 2: the next useful detail>

   👉 https://swipe2news.com/s/<sid>.html?v=1

   Swipe2News – Know More. Scroll Less.
   ```
3. **Link:** the one in the text, sent once the "Deploy website" run with the story has succeeded.

Only send them to the owner; never post to WhatsApp. Bulk web-news runs (`tools/tasks/news.md`) are not included.
