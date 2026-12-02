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
- No paid APIs, backends or recurring costs without owner approval; stay GitHub Pages compatible.

## News Card Design System (LOCKED)

The Swipe2News News Card Design System is locked. No future feature, bug fix, language addition, category addition or UI update may modify approved news card typography, font weights, alignment, line heights, padding or image proportions without explicit owner approval.

- The rules are in `NEWS_CARD_DESIGN_SYSTEM.md`. The code is `<style id="news-card-design-system">` plus `ncFit()` / `ncTx()` in `index.html`.
- Any proposed change to the design system must first be shown to the owner as a separate preview, and must get the owner's approval.
- Before committing any change to `index.html`, run `python3 tools/check_card_style.py`. It must print OK. Never run `--relock` without the owner's approval.
- Never deploy card-layout changes to production before the owner approves the previews.
