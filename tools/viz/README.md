# Swipe2News infographic engine (preview, not live)

- `s2n-viz.js`: draws a story's `viz` block as SVG (12 templates) and a full card (4 looks A–D). Works in the browser (`window.S2NViz`) and Node (`require`).
- `viz-preview-data.json`: the 1 Dec 2026 stories used for the preview, with their `viz` blocks.
- `build_preview.py`: builds the self-contained preview page with the official logo files.

Templates: big_number, before_after, hbar, vbar, trend, seat_matrix, ranking, price, timeline, scheme, calendar, personal_impact.
Every `viz` needs `type, title, status (confirmed|estimate|projection|provisional), period, unit, source`; `note` for any worked-out figure.
A story without `viz` keeps the normal picture card. Nothing here is loaded by index.html yet.
