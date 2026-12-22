# Swipe2News™ News Card Design System — V1.0 (LOCKED)

**Status:** locked. The owner reviewed the V1.0 preview on 2 Dec 2026 and approved building it, on branch `design/news-card-system-v1`. It goes live only after the owner approves the screenshots from the real app.
**Lock:** no feature, bug fix, language, category or UI update may change any value below without the owner's explicit approval of a separate preview.

## Where it lives

| What | Where |
|---|---|
| All news-card typography, spacing, colour and picture rules (single source of truth) | `index.html` → `<style id="news-card-design-system">` (CSS variables `--nc-*`) |
| Which cards it applies to | every news story card: `<article class="story s2n nc">` from `cardHTML()` |
| Card fitting (no resizing, no cutting) | `ncFit()`, `ncMore()` and `ncTx()` in `index.html` |
| Automated style check + lock | `tools/check_card_style.py`, `tools/card_design.lock` |
| Visual regression + layout check | `tools/card_visual_check.py` |

Categories, countries, districts and stories never get their own typography rules. Every news card uses the variables above.

## 1. English

| Element | Value |
|---|---|
| Font | Inter, then system-ui / -apple-system / Segoe UI / Roboto / Noto Sans |
| Headline | 21px (1.3125rem) · weight 600 · line height 1.35 |
| Body | 17px (1.0625rem) · weight 400 · line height 1.55 |
| Source and time | 12px (0.75rem) |
| Letter spacing | normal |
| Alignment | left |

## 2. Telugu (default)

| Element | Value |
|---|---|
| Font | Noto Sans Telugu, then Nirmala UI / Gautami |
| Headline | 22px (1.375rem) · weight 600 · line height 1.5 |
| Body | 18px (1.125rem) · weight 400 · line height 1.65 |
| Source and time | 13px (0.8125rem) |
| Letter spacing | normal |
| Alignment | left |

Telugu line heights leave room for vowel signs and conjuncts above and below the line, so nothing is clipped.

**Hindi, Tamil, Kannada and later languages** use the Telugu sizes with their own Noto Sans script font. The fonts already set are Noto Sans Devanagari, Noto Sans Tamil and Noto Sans Kannada (`:root[lang=…]`). To add a language, add one `--nc-font` line for it. Sizes and spacing stay the same.

## 3. Alignment rules (permanent)

- Headlines and body text are left-aligned for left-to-right languages.
- No justified text and no centred news text.
- No extra spaces between words, no manual line breaks, no stretched or compressed text, and no letter-spacing tricks.
- The app never shrinks the font to make a longer story fit. Longer stories scroll inside the reading area. A soft fade at the bottom shows that more text follows.
- No bold, italic or coloured words inside a news summary.
- Unicode line wrapping is left as it is.
- Text from the feed is cleaned to plain text before it is shown (`ncTx()`). This removes HTML tags, inline styles, non-breaking or odd spaces and manual line breaks.
- The reader's text size is respected:
  - aA small = 90%, normal = 100%, large = 115%.
  - Sizes are in rem, so the phone or browser text-size setting also applies.

## 4. Spacing

| Space | Value |
|---|---|
| Left and right padding | 18px |
| Picture to content | 14px |
| Top row (read time · place · aA · Listen) to headline | 8px |
| Headline block (headline + date line) to body | 12px |
| Body to source | 12px |
| Source to actions ("Spotted a mistake?") | 12px |

The top row, headline, body and source line share the same left edge. No extra empty space or decorative elements are added.

## 5. Pictures

- The picture box is always **3:2**, full card width. Its space is reserved before the image loads, so nothing jumps.
- The library pictures (`art/…`, 720×480 / 960×640) are 3:2 already, so nothing is cropped. Other pictures keep their proportions: they are cropped around the focal point, never stretched.
- The existing picture rules stay:
  - picture choice order
  - sensitive-news pictures
  - no politician photos or party logos
  - logo card when there is no picture
  - the "AI-made picture" label wherever an AI picture is shown
  - app name + logo bottom-right on the picture: a small plum pill with the logo and "swipe2news." (owner approved Option A, 22 Dec 2026, so every screenshot carries Swipe2News). The picture label wraps before the pill, never under it. Same pill in the Nigeria app.

## 6. Screens

- The same type sizes are used on every phone. They were checked at 320, 360, 375, 390, 412 and 430 px wide.
- The reading area always ends above the bottom bar, so text never runs under the navigation or action buttons.
- **Swipe:**
  - A sideways swipe always turns the card.
  - A vertical drag on a long story scrolls its text first. At the top or bottom of the text, the same drag turns the card, as before.
- Nothing is cut silently. The summary always appears in full. Optional extras ("Why it matters", "What next", key points) are shown only when they fit.
- **The source and full-story link are never hidden** (owner, 2 Dec 2026):
  - The source row (AI chip · "మూలం / Source:" · source name · "పూర్తి వార్త / Full story") stays pinned at the bottom of the reading area while a long story scrolls. The fade showing more text sits just above it.
  - The "Source:" label, the source name and the full-story link are never dropped or cut with "…". On narrow screens the row wraps onto a second line.

## 7. Brand (unchanged by this system)

- Logo, wordmark, header, bottom bar and action buttons stay as they are: Listen, Save, Download, Share, WhatsApp, card counter, previous/next.
- Brand colours: deep plum #4A0E3F, apricot #F5A23A. News text uses neutral colours:
  - light: #202124 headline, #2E2E33 body, #5F5A62 source
  - dark (Midnight Pro, still switched off): #F1ECE2, #E4DCD0, #B9AAB3
- Tagline "Know More. Scroll Less." · campaign line "Village to World."

## 8. Writing (for the news pipeline, not the card renderer)

- English summaries: about 50–65 words. Telugu: about 40–60 words. Accuracy comes before the word count.
- Clear, honest headlines. No facts that aren't in the verified source. Simple, natural regional language. Source always named.
- Length targets apply when stories are written (`tools/tasks/news.md`, `tools/tasks/telugu_style.md`). The app never cuts text to meet them.

## Checks

```bash
python3 tools/check_card_style.py           # fails if a locked value, the fitting code or the CSS block changed
python3 tools/card_visual_check.py --dark   # screenshots + layout checks at 6 widths, te/en, aA s/m/l, light/dark
```

`check_card_style.py` compares the SHA-256 of the design-system CSS block with `tools/card_design.lock`. To change the system:
1. Show the owner a preview.
2. After the owner approves, change the values here and in `index.html`.
3. Run `python3 tools/check_card_style.py --relock` and commit the new lock file with the change.

## Not part of this change

GitHub Pages publishing, the `news.json` schema, feed schedules, GitHub Actions, news fetching, share-photo layouts and the website (`/web`, `/s/*.html`) are unchanged. No backend, paid API or new dependency was added: Inter is loaded through the existing Google Fonts request.

## Owner-approved change – 17 Dec 2026 ("go live")
India cards use the Nigeria look, in `<style id="card-white-v2">` (the locked block itself is unchanged):
- Header: app icon (logo story ring kept) + "swipe2news." wordmark + green "🇮🇳 INDIA" edition badge, like "🇳🇬 NIGERIA".
- Card body white (#fff) instead of cream.
- Source bar: thin top line, "మూలం: <source>" left, outlined plum "పూర్తి వార్త ↗" button right. The small "AI సారాంశం" chip is removed (AI pictures keep their own label).
- Campaign strip (`campStrip()`): one cream line under the report line, only when there is real free space above the dock and never on sad/sensitive stories; rotates WhatsApp channel / share with family / become a reporter (te/en/hi).
- New country editions use the same look.

## Change 18 Dec 2026 (owner-approved preview)
- Side padding `--nc-pad` 18px → 12px was tried and reverted the same day (owner: "text should not wider"). Side padding stays 18px.

## Change 18 Dec 2026 (owner-approved preview)
- Bottom bar removed (`<style id="dock-v3">`): only the MySwipe chip (left) and the WhatsApp button (right) stay; ‹ › / download / share are gone. Save moved to the date line (`.slsave`). Card typography, padding and the 3:2 image are unchanged.
