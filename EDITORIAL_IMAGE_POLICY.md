# Swipe2News™ — Editorial Image Protection Policy

**OWNER RULE – 17 Dec 2026 (app is live on Google Play): when in ANY doubt about a picture, use our standard Swipe2News logo picture.** Set `pic: "logo"` and no `img`. Doubt includes: who owns it or whether we may use it, whether it really shows THIS event/person/place, a near-miss library scene, an AI picture that could look like a real event, people's faces, government seals, other outlets' logos or watermarks. Use `img` only for photos the owner or our reporter sent, or official government/company press photos you are sure about; use an e/ library picture only when it exactly matches the event. The logo card is always safe. **The standard logo picture (owner, 17 Dec 2026, all countries/editions) is the Swipe2News global banner `art/logo-card.jpg` (1536×1024, 3:2) + `art/logo-card.webp` (960×640); WhatsApp/link preview `art/logo-card-og.jpg` (1200×630). `pic: "logo"` shows it automatically (scenes.js for India, ng/index.html for Nigeria); never replace, crop off the ™, recolour or add text to it.**

**Status:** Permanent policy · adopted 2 Dec 2026 · applies to every edition (India/Telugu, English, Hindi, Nigeria, state editions), the app, the website, previews, the e-paper, daily cards and push images.

This policy governs **which picture a story may carry, how it is labelled, and what record we keep about it**. It does **not** change the approved news card design: the 3:2 editorial image area, layout, colours, fonts and label positions stay exactly as they are. Only the picture chosen, the label text and the stored metadata are in scope.

---

## 1. Image selection priority

For every story, choose the **first** level that has a suitable, verified image. Do not skip a level because a lower one looks nicer.

| # | Source | Allowed when | Card label |
|---|--------|--------------|------------|
| 1 | **Verified original photograph** (our reporter / staff / owner) | Documented publication rights (reporter rights checkbox + name on record) | `📷 Photo: <name>` / `📷 ఫోటో: <పేరు>` |
| 2 | **Official press photograph** (PIB, CMO, I&PR, ministry, police, party/leader official release) | Reuse permission verified — a press release or media kit meant for publication, or written permission. A social-media post is **not** permission by itself. | `📷 <Body> (press photo)` |
| 3 | **Licensed third-party editorial photograph** | We hold a paid or written licence covering this use | `📷 <Photographer> / <Agency>` |
| 4 | **Verified Creative Commons / public-domain photograph** | Licence checked on the source page (e.g. Wikimedia Commons file page); licence allows commercial reuse and modification for cropping | `📷 <Author> · <Licence>` (e.g. `CC BY-SA 4.0`) |
| 5 | **Existing Swipe2News AI editorial illustration** (`art/e/`, `art/c/`, `art/d/` … library) | Matches the main event; library reused before anything new is generated | `AI Illustration` / `AI చిత్రణ` / `AI चित्रण` |
| 6 | **Original category-specific infographic** (stat card, map, chart) | No suitable picture above, or the story is number-led | none needed (our own graphic) |
| 7 | **Branded fallback** (`"pic":"logo"`, Swipe2News ™ logo) | Only when nothing above fits | none |

A photograph at levels 1–4 that does **not** show the actual event, person or place of the story (e.g. a generic road photo on an accident story) must additionally carry **`Representative image` / `ప్రతీకాత్మక చిత్రం` / `प्रतीकात्मक चित्र`**.

---

## 2. Mandatory rules

1. **No copying without permission.** Never automatically or manually copy images from Google Images, Inshorts, Way2News, any news publisher, news agency, YouTube thumbnail or social-media repost.
2. **RSS and public access are not a licence.** An image in an RSS feed, `og:image`, `media:content`, `enclosure` or on a public web page grants no republication right. Feed collectors must never download or hotlink these images. (`storyPhoto()` already accepts only local `photos/…` files — keep it that way.)
3. **Never remove copyright notices or third-party watermarks.** A watermarked image is a rejected image; do not crop, blur, paint over or AI-erase marks.
4. **Keep the record.** Every non-AI image keeps source URL, photographer/author, licence, attribution text and verification status (see §4).
5. **Label every AI image** as `AI Illustration` / `AI చిత్రణ` / `AI चित्रण` — on the card, on shared/downloaded images, on WhatsApp/OG preview images, on the e-paper and on daily cards.
6. **Label unrelated stock photographs** as `Representative image` / `ప్రతీకాత్మక చిత్రం`.
7. **AI is never evidence.** Never present an AI-generated accident, crime, police action, political event, election, protest or disaster scene as an authentic photograph of the reported event. For these story types:
   - prefer levels 1–4 (real, licensed photos of the actual event);
   - otherwise prefer a **non-photorealistic** illustration, an infographic (level 6) or the branded fallback;
   - if a photorealistic library illustration is used, it must carry the stronger label `AI Illustration · not a photo of this incident` / `AI చిత్రణ · ఈ ఘటన ఫోటో కాదు` / `AI चित्रण · इस घटना की फ़ोटो नहीं` (automatic: `ART_INCIDENT` in `scenes.js`);
   - AI scenes must not show identifiable real people, real vehicle registration numbers, or a real organisation's livery/emblem as if involved in the incident.
8. **Authentic first for real-world events.** When a properly licensed photo of the actual event exists, it beats any illustration.
9. **Keep 3:2.** Editorial images are 3:2 (cards 720×480 WebP; share 1536×1024 JPG). New images must be produced at 3:2; legacy non-3:2 files are centre-cropped by the existing card CSS and are not re-designed.
10. **Reuse before generating.** Search the existing library (`tools/pictures.md`, `art/e/`) before making a new illustration. New illustrations are added only for recurring story types listed in `tools/art_needed.json`.
11. **No new costs.** No paid image APIs, stock subscriptions, backend servers, databases or recurring services without the owner's written approval.
12. **Static-site compatible.** All image metadata lives in versioned JSON files in this repository and works with GitHub Pages and the existing GitHub Actions publishing flow.
13. **Leader / public-figure photos** (`e/photo-*`) follow levels 2–4 only, plus the existing rule: shown only when the person is the speaker/actor, never as the target, never on crime/death/accident stories.
14. **Logos and emblems** (`e/logo-*`) must be the organisation's official mark, used only to identify the organisation in its own news, never altered, never implying endorsement.
15. **No same picture twice in a day.** When two stories on the same day (two accidents, two crime stories, two job stories…) would get the same library picture, the second gets a similar one from its group (`ART_ROT_GROUPS` in `scenes.js`, `NG_ROT_GROUPS` in `ng/index.html`). The choice is saved on the story as `artv` by `tools/rotate_pics.py` (check-news workflow), so the app, website, previews and e-paper agree, and a story's picture never changes after it is published. For crime, accident, fire, disaster and death stories, when every similar picture is taken that day, the branded card (level 7) is used instead of a repeat; other story types reuse the least-used similar picture.
16. **Retired pictures.** `e/bus-accident` (AI crash with real TGSRTC livery) is never used; `e/bus-accident-2` replaces it.
17. **Check AI images for errors** (misspelt text, wrong script, wrong landmark/country) before they enter the library.

---

## 3. Verification status values

| Status | Meaning | Publishable? |
|--------|---------|--------------|
| `verified` | Rights checked and recorded by an editor | ✅ |
| `ai-owned` | Swipe2News AI illustration made by/for the owner | ✅ (with AI label) |
| `own-graphic` | Our infographic / brand asset | ✅ |
| `pending` | Source known, rights not yet checked | ❌ use a lower level |
| `rejected` | Watermark, no permission, wrong licence, or unclear origin | ❌ remove from use |

Unknown origin = `pending`. Pictures already in the library when this policy was adopted (2 Dec 2026) stay live while `pending` until the owner confirms or rejects them; they are listed on every run in `tools/reports/image-check.md`, never labelled as AI, and never given an invented credit. New pictures enter only as `verified`, `ai-owned` or `own-graphic`.

---

## 4. Required metadata

### 4a. Library pictures — `art/credits.json` (one entry per key)

```json
{
  "e/photo-revanth-reddy": {
    "type": "press",              // original | press | licensed | cc | public-domain | ai | infographic | logo | brand
    "source_url": "https://…",
    "author": "Telangana CMO",
    "licence": "Official press release – media use",
    "attribution": "Telangana CMO",
    "status": "verified",         // see §3
    "verified_by": "editor initials",
    "verified_on": "2026-12-02",
    "representative": false,      // true when the image does not show the story's actual event/person/place
    "photoreal_ai": false         // true for photorealistic AI scenes (triggers the rule 7 label)
  }
}
```

### 4b. Story photos (`photos/…`) — fields on the story in `news.json`

| Field | Meaning |
|-------|---------|
| `img` | `photos/<file>.jpg` (local only) |
| `imgcr` | attribution shown on the card (already used) |
| `imgsrc` | source URL or `reporter:<id>` |
| `imglic` | licence / permission basis |
| `imgver` | status from §3 |

Existing fields stay; new fields are optional for old stories and required for new ones.

---

## 5. Pre-publish checklist (editor / automated)

- [ ] Image level chosen per §1; no lower level used when a higher one is available.
- [ ] Not from Google Images / another publisher / RSS / social repost without permission.
- [ ] No watermark or credit line removed or hidden.
- [ ] Metadata complete (§4); status is `verified`, `ai-owned` or `own-graphic`.
- [ ] Label present and correct (Photo credit / AI Illustration / Representative image).
- [ ] Accident, crime, political, election, protest or disaster story → rule 7 respected.
- [ ] 3:2 dimensions; existing card design untouched.

---

## 6. Corrections

If a rights holder objects, or an image is found to break this policy, remove it from the card **immediately** (switch to the next level), log it in `corrections.json`, and mark the library entry `rejected`.

---

## 7. Related files

- `tools/pictures.md` — picture menu and matching rules (must follow this policy)
- `scenes.js` — automatic picture picker (`artPlan`), same-day rotation (`ART_ROT_GROUPS`, `artAssignDay`), AI labels (`ART_DISC`, `ART_DISC_GOV`, `ART_DISC_INC`), credits (`ART_CREDIT`)
- `art/credits.json` — rights registry for every real photo, logo and party symbol
- `tools/rotate_pics.py` — saves the same-day picture choice (`artv`)
- `tools/imagecheck.py` — policy check, report at `tools/reports/image-check.md`
- `ng/index.html` — Nigeria picture labels (`LIB_CR`, `LIB_AI`, `LIB_LOGO`)
- `tools/reporter_apps_script.gs` — reporter photo rights checkbox and official “Photos” sheet
- `editorial-policy.html` — public editorial policy page

**Update 18 Dec 2026 (owner):** when no exact picture exists, use our own line-art drawing for the topic (`art/l/`, labelled "చిత్రణ / Illustration"); about 1 in 4 such cards shows the swipe2news logo banner. See tools/pictures.md.
