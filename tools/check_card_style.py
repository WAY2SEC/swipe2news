#!/usr/bin/env python3
"""Swipe2News News Card Design System V1.0 – automated style check.

Fails (exit 1) when the locked news-card typography, alignment, spacing or
picture rules in index.html change without the owner's approval.

    python3 tools/check_card_style.py            # check
    python3 tools/check_card_style.py --relock   # ONLY after the owner approved a preview

The lock file tools/card_design.lock holds the SHA-256 of the
<style id="news-card-design-system"> block. See NEWS_CARD_DESIGN_SYSTEM.md.
"""
import hashlib
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
INDEX = ROOT / "index.html"
LOCK = ROOT / "tools" / "card_design.lock"

# Approved values (owner, V1.0). Keep in step with NEWS_CARD_DESIGN_SYSTEM.md.
REQUIRED = [
    # Telugu (default)
    "--nc-h:1.375rem", "--nc-hw:600", "--nc-hl:1.5",
    "--nc-b:1.125rem", "--nc-bl:1.65", "--nc-m:.8125rem",
    # English
    "--nc-font:'Inter'", "--nc-h:1.3125rem", "--nc-hl:1.35",
    "--nc-b:1.0625rem", "--nc-bl:1.55", "--nc-m:.75rem",
    # spacing
    "--nc-pad:18px", "--nc-img-gap:14px", "--nc-cat-gap:8px",
    "--nc-h-gap:12px", "--nc-b-gap:12px", "--nc-src-gap:12px",
    # reader text size
    ':root[data-fsz="s"]{--nc-k:.9}', ':root[data-fsz="l"]{--nc-k:1.15}',
    # picture + alignment
    "aspect-ratio:3/2", "text-align:left!important", "letter-spacing:normal!important",
    # source + full-story link never hidden (owner, 2 Dec 2026)
    ".story.nc>.text>.srow{position:sticky;bottom:-12px", ".story.nc>.text>.srow .srcb>small{display:inline!important}",
    ".story.nc>.text>.srow .srcb .fn{display:inline-flex!important",
]

NEWS_SEL = re.compile(r"\.story\.nc|\.story\.s2n:not\(\.promo2\):not\(\.house\):not\(\.locq\):not\(\.mandi\)")


def block(src):
    m = re.search(r'<style id="news-card-design-system">(.*?)</style>', src, re.S)
    return m.group(1) if m else None


def main():
    src = INDEX.read_text(encoding="utf-8")
    errs = []
    b = block(src)
    if b is None:
        print("FAIL: <style id=\"news-card-design-system\"> is missing from index.html")
        return 1
    flat = re.sub(r"\s+", "", b)
    for tok in REQUIRED:
        if re.sub(r"\s+", "", tok) not in flat:
            errs.append(f"locked value missing or changed: {tok}")

    # no news-card rule anywhere may justify, stretch or clamp text
    css = "\n".join(re.findall(r"<style[^>]*>(.*?)</style>", src, re.S))
    for sel, body in re.findall(r"([^{}]+)\{([^{}]*)\}", css):
        if not NEWS_SEL.search(sel):
            continue
        if re.search(r"text-align\s*:\s*justify", body):
            errs.append(f"justified news text: {sel.strip()[:90]}")
        if re.search(r"font-stretch|text-justify\s*:\s*inter-(word|character)", body):
            errs.append(f"stretched news text: {sel.strip()[:90]}")

    # renderer and fitting code
    if 'class="story s2n nc' not in src:
        errs.append("news cards no longer carry the .nc design-system class (cardHTML)")
    if "if(c.classList.contains('nc')){ ncFit(c); return; }" not in src:
        errs.append("fit() no longer routes news cards to ncFit()")
    m = re.search(r"function ncFit\(c\)\{(.*?)\n\s*if\(c===cards\[cur\]", src, re.S)
    if not m:
        errs.append("ncFit() not found")
    elif re.search(r"setProperty\('(font-size|letter-spacing|line-height)'|webkitLineClamp=String", m.group(1)):
        errs.append("ncFit() resizes, letter-spaces or clamps the news text")
    if "esc(ncTx(s.p))" not in src or "esc(ncTx(s.h))" not in src:
        errs.append("news headline/summary are not cleaned with ncTx() (HTML / inline styles / manual breaks)")

    digest = hashlib.sha256(b.encode("utf-8")).hexdigest()
    if "--relock" in sys.argv:
        if errs:
            print("Not relocking – fix these first:\n  " + "\n  ".join(errs))
            return 1
        LOCK.write_text(digest + "\n", encoding="utf-8")
        print("Relocked:", digest)
        return 0
    locked = LOCK.read_text(encoding="utf-8").strip() if LOCK.exists() else ""
    if digest != locked:
        errs.append("the design-system block changed since the owner approved it "
                    "(tools/card_design.lock). Get owner approval of a preview, then run --relock.")

    if errs:
        print("FAIL – News Card Design System V1.0:\n  " + "\n  ".join(errs))
        return 1
    print("OK – News Card Design System V1.0 is intact.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
