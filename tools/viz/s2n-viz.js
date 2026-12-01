/* Swipe2News infographic engine (preview build, not live).
   S2NViz.chart(viz, themeKey, {width, scale, cat}) -> {svg, height}
   S2NViz.card(story, themeKey, {width, scale}) -> HTML string of a full news card
   Charts are drawn as SVG from the story's "viz" JSON. No numbers are made up here:
   the engine only draws values present in the JSON. */
(function (root) {
  'use strict';

  // ---------- themes ----------
  var CAT = {
    politics:  { c: '#3949AB', t: '#EEF0FA', d: '#9AA3D9' },
    elections: { c: '#00796B', t: '#E7F3F1', d: '#8CC5BD' },
    prices:    { c: '#9A5A06', t: '#FBF2E6', d: '#E2B77A' },
    economy:   { c: '#2E7D32', t: '#EAF4EA', d: '#9CCB9E' },
    health:    { c: '#0270AD', t: '#E8F2F9', d: '#8EC0E0' },
    education: { c: '#6A3FB5', t: '#F1ECF9', d: '#B9A3E0' },
    jobs:      { c: '#00838F', t: '#E6F4F5', d: '#86C7CD' }
  };
  var THEMES = {
    A: { name: 'Soft Ivory', page: '#EFE9E1', card: '#FAF7F2', panel: '#FFFFFF', line: '#E9E1D8', ink: '#2A2328', muted: '#6A6069',
         head: '#4A0E3F', s1: '#4A0E3F', s2: '#F5A23A', s3: '#C9BEC6', grid: '#EFE8EE', tint: '#F5EEF3', strip: false },
    B: { name: 'Editorial White', page: '#F2F2F0', card: '#FFFFFF', panel: '#FFFFFF', line: '#1F1A1E', ink: '#1A1619', muted: '#5C565A',
         head: '#1A1619', s1: '#2A2328', s2: '#F5A23A', s3: '#C8C3C6', grid: '#ECEAEB', tint: '#F6F5F4', strip: false, rule: true },
    C: { name: 'Signature Plum', page: '#ECE4EA', card: '#FFFFFF', panel: '#F7F1F5', line: '#EADDE6', ink: '#2A2328', muted: '#675C66',
         head: '#4A0E3F', s1: '#4A0E3F', s2: '#F5A23A', s3: '#CDB8C7', grid: '#E8DCE4', tint: '#EFE4EC', strip: true },
    D: { name: 'Adaptive Category Colours', page: '#F1EFEC', card: '#FFFFFF', panel: null, line: null, ink: '#24212A', muted: '#5F5A63',
         head: '#4A0E3F', s1: null, s2: '#F5A23A', s3: null, grid: null, tint: null, strip: false, adaptive: true }
  };
  function theme(key, cat) {
    var t = Object.assign({}, THEMES[key] || THEMES.A);
    if (t.adaptive) {
      var c = CAT[cat] || CAT.economy;
      t.panel = c.t; t.line = c.d; t.s1 = c.c; t.s3 = c.d; t.grid = '#FFFFFF'; t.tint = '#FFFFFF'; t.catc = c.c;
    }
    return t;
  }

  // data status: confirmed / estimate / projection / provisional
  var STATUS = {
    confirmed:   { te: 'నిర్ధారిత సమాచారం', en: 'CONFIRMED', bg: '#E5F3EA', fg: '#0B6634' },
    estimate:    { te: 'అంచనా', en: 'ESTIMATE', bg: '#FDEBD2', fg: '#7A4300' },
    projection:  { te: 'ప్రొజెక్షన్', en: 'PROJECTION', bg: '#E3EBFC', fg: '#1E40AF' },
    provisional: { te: 'తాత్కాలిక గణాంకాలు', en: 'PROVISIONAL', bg: '#ECECEE', fg: '#45454D' }
  };

  // ---------- helpers ----------
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  var FONT = "Inter, 'Noto Sans Telugu', system-ui, sans-serif";
  var cv = null;
  function tw(text, size, weight) {               // text width in px
    text = String(text);
    try {
      if (!cv && typeof document !== 'undefined') cv = document.createElement('canvas').getContext('2d');
      if (cv) { cv.font = (weight || 400) + ' ' + size + 'px ' + FONT; return cv.measureText(text).width; }
    } catch (e) {}
    var w = 0; for (var i = 0; i < text.length; i++) { var c = text.charCodeAt(i); w += (c >= 0x0C00 && c <= 0x0C7F) ? 0.62 : (c < 128 ? 0.56 : 0.6); }
    return w * size;
  }
  function wrap(text, size, weight, maxW) {
    var words = String(text).split(/\s+/), lines = [], cur = '';
    words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (cur && tw(t, size, weight) > maxW) { lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur); return lines;
  }
  function T(x, y, s, o) {                         // svg text
    o = o || {};
    return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" font-size="' + o.size.toFixed(1) + '" font-weight="' + (o.w || 400) +
      '" fill="' + (o.fill || '#222') + '"' + (o.anchor ? ' text-anchor="' + o.anchor + '"' : '') + (o.op ? ' opacity="' + o.op + '"' : '') + '>' + esc(s) + '</text>';
  }
  function R(x, y, w, h, fill, r, extra) { return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + Math.max(0, w).toFixed(1) + '" height="' + h.toFixed(1) + '" rx="' + (r || 0) + '" fill="' + fill + '"' + (extra || '') + '/>'; }
  var uid = 0;
  function hatchDef(id, color) {
    return '<pattern id="' + id + '" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="' + color + '" opacity=".28"/><rect width="3.2" height="7" fill="' + color + '"/></pattern>';
  }
  function inr(n) {                                // Indian grouping 126000 -> 1,26,000
    var neg = n < 0; n = Math.abs(n); var p = String(n).split('.'); var x = p[0];
    var last = x.slice(-3), rest = x.slice(0, -3);
    if (rest) last = ',' + last; rest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    return (neg ? '−' : '') + rest + last + (p[1] ? '.' + p[1] : '');
  }
  function fmt(v, item) { return item && item.text != null ? item.text : (typeof v === 'number' ? inr(v) : String(v)); }

  // ---------- templates (each returns {body, h}) ----------
  var TPL = {};

  // 1 Big number
  TPL.big_number = function (v, t, W, k) {
    var y = 0, o = '';
    var big = 46 * k; y += big;
    o += T(0, y, v.value, { size: big, w: 700, fill: t.s1 });
    var vw = tw(v.value, big, 700);
    if (v.delta) {
      var up = v.delta.dir === 'up', txt = (up ? '▲ ' : v.delta.dir === 'down' ? '▼ ' : '') + v.delta.text;
      var fs = 15 * k, pw = tw(txt, fs, 600) + 18 * k, px = vw + 12 * k;
      if (px + pw > W) { px = 0; y += 10 * k + 28 * k; } else { px = px; }
      var py = y - (px === 0 ? 22 * k : big * 0.72);
      o += R(px, py, pw, 28 * k, t.s2, 14 * k) + T(px + pw / 2, py + 19.5 * k, txt, { size: fs, w: 600, fill: '#3A1A00', anchor: 'middle' });
    }
    if (v.label) { wrap(v.label, 15 * k, 400, W).forEach(function (l) { y += 22 * k; o += T(0, y, l, { size: 15 * k, fill: t.ink }); }); }
    if (v.delta && v.delta.note) { y += 20 * k; o += T(0, y, v.delta.note, { size: 13 * k, fill: t.muted }); }
    (v.rows || []).forEach(function (r) {
      y += 14 * k; o += R(0, y, W, 1, t.line); y += 26 * k;
      o += T(0, y, r.label, { size: 14 * k, fill: t.ink }) + T(W, y, r.value, { size: 15 * k, w: 600, fill: t.s1, anchor: 'end' });
    });
    return { body: o, h: y + 6 * k };
  };

  // 2 Before and after
  TPL.before_after = function (v, t, W, k) {
    var y = 0, o = '', id = 'h' + (++uid), defs = hatchDef(id, t.s2);
    var bh = 11 * k;
    (v.groups || [{ items: v.items }]).forEach(function (g, gi) {
      if (g.title) { y += (gi ? 16 : 0) * k + 15 * k; o += T(0, y, g.title, { size: 13 * k, w: 600, fill: t.muted }); }
      var max = g.max || Math.max.apply(null, g.items.map(function (i) { return Math.max(i.before, i.after); }));
      g.items.forEach(function (it) {
        y += 26 * k;
        var nums = inr(it.before) + '  →  ' + (it.est ? '~' : '') + inr(it.after);
        o += T(0, y, it.label, { size: 15 * k, w: 500, fill: t.ink }) + T(W, y, nums, { size: 15 * k, w: 600, fill: t.s1, anchor: 'end' });
        y += 8 * k;
        o += R(0, y, W, bh, t.grid, bh / 2);
        o += R(0, y, W * it.after / max, bh, it.est ? 'url(#' + id + ')' : t.s2, bh / 2);
        o += R(0, y, W * it.before / max, bh, t.s1, bh / 2);
        y += bh;
      });
    });
    y += 22 * k;
    var lx = 0, ls = 13 * k;
    [[t.s1, v.beforeLabel || 'ముందు', ''], [v.est ? 'url(#' + id + ')' : t.s2, v.afterLabel || 'తర్వాత', '']].forEach(function (L) {
      o += R(lx, y - 10 * k, 16 * k, 10 * k, L[0], 5 * k) + T(lx + 22 * k, y, L[1], { size: ls, fill: t.ink });
      lx += 22 * k + tw(L[1], ls, 400) + 18 * k;
    });
    return { body: o, h: y + 6 * k, defs: defs };
  };

  // 3 Horizontal bar (single or paired series)
  TPL.hbar = function (v, t, W, k) {
    var y = 0, o = '', ser = v.series || [{ name: '' }];
    var cols = [t.s1, t.s3, t.s2];
    var labW = Math.min(W * 0.34, Math.max.apply(null, (v.series || []).map(function (s) { return tw(s.name, 14 * k, 500); }).concat([0])) + 10 * k);
    var max = v.max || Math.max.apply(null, v.items.map(function (i) { return Math.max.apply(null, i.values ? i.values.map(function (x) { return x.v; }) : [i.value]); }));
    var valW = 64 * k, bh = 14 * k;
    v.items.forEach(function (it, ii) {
      y += (ii ? 18 : 0) * k + 16 * k;
      o += T(0, y, it.label, { size: 15 * k, w: 600, fill: t.ink });
      var vals = it.values || [{ v: it.value, text: it.text }];
      vals.forEach(function (x, si) {
        y += 10 * k; var bw = (W - labW - valW) * x.v / max;
        if (ser[si] && ser[si].name) o += T(0, y + bh - 2 * k, ser[si].name, { size: 14 * k, fill: t.muted });
        o += R(labW, y, W - labW - valW, bh, t.grid, bh / 2) + R(labW, y, bw, bh, it.highlight === si || (si === 0 && !it.values && it.highlight) ? t.s2 : cols[si] || t.s1, bh / 2);
        o += T(W, y + bh - 2 * k, x.text != null ? x.text : inr(x.v), { size: 15 * k, w: 600, fill: si === 0 ? t.s1 : t.muted, anchor: 'end' });
        y += bh;
      });
    });
    return { body: o, h: y + 8 * k };
  };

  // 4 Vertical bar
  TPL.vbar = function (v, t, W, k) {
    var o = '', n = v.items.length, gap = 18 * k, ch = 150 * k, top = 26 * k, foot = 40 * k;
    var bw = Math.min(84 * k, (W - gap * (n - 1)) / n), x0 = (W - (bw * n + gap * (n - 1))) / 2;
    var max = v.max || Math.max.apply(null, v.items.map(function (i) { return i.value; }));
    o += R(0, top + ch, W, 1, t.line);
    v.items.forEach(function (it, i) {
      var h = ch * it.value / max, x = x0 + i * (bw + gap), hi = it.highlight;
      o += R(x, top + ch - h, bw, h, hi ? t.s2 : t.s3, 6 * k);
      o += T(x + bw / 2, top + ch - h - 8 * k, fmt(it.value, it), { size: 15 * k, w: 700, fill: hi ? t.s1 : t.ink, anchor: 'middle' });
      o += T(x + bw / 2, top + ch + 22 * k, it.label, { size: 13 * k, w: hi ? 600 : 400, fill: t.ink, anchor: 'middle' });
    });
    return { body: o, h: top + ch + foot };
  };

  // 5 Trend (line)
  TPL.trend = function (v, t, W, k) {
    var o = '', p = v.points, top = 30 * k, ch = 120 * k, pad = Math.max.apply(null, p.map(function (x) { return Math.max(tw(x.label, 13 * k, 400), tw(fmt(x.value, x), 13 * k, 700)) / 2; })) + 2 * k;
    var vs = p.map(function (x) { return x.value; }), mn = Math.min.apply(null, vs), mx = Math.max.apply(null, vs), r = (mx - mn) || 1;
    mn -= r * 0.25; mx += r * 0.25;
    var X = function (i) { return pad + (W - 2 * pad) * i / (p.length - 1); }, Y = function (val) { return top + ch - ch * (val - mn) / (mx - mn); };
    [0, 0.5, 1].forEach(function (f) { o += R(0, top + ch * f, W, 1, t.grid); });
    var d = p.map(function (x, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(x.value).toFixed(1); }).join(' ');
    o += '<path d="' + d + '" fill="none" stroke="' + t.s1 + '" stroke-width="' + (2.5 * k) + '" stroke-linejoin="round" stroke-linecap="round"/>';
    p.forEach(function (x, i) {
      var last = i === p.length - 1, cx = X(i), cy = Y(x.value);
      o += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + ((last ? 6 : 4) * k) + '" fill="' + (last ? t.s2 : t.s1) + '" stroke="' + (t.panel || '#fff') + '" stroke-width="' + (2 * k) + '"/>';
      var nb = [p[i - 1], p[i + 1]].filter(Boolean).map(function (q) { return q.value; }), below = nb.length && x.value < Math.min.apply(null, nb);
      o += T(cx, below ? cy + 22 * k : cy - 12 * k, fmt(x.value, x), { size: 13 * k, w: last ? 700 : 500, fill: last ? t.s1 : t.ink, anchor: 'middle' });
      o += T(cx, top + ch + 30 * k, x.label, { size: 13 * k, fill: t.muted, anchor: 'middle' });
    });
    var y = top + ch + 30 * k;
    if (v.axisNote) { y += 22 * k; o += T(0, y, v.axisNote, { size: 12.5 * k, fill: t.muted }); }
    return { body: o, h: y + 6 * k };
  };

  // 6 Election seat matrix
  TPL.seat_matrix = function (v, t, W, k) {
    var o = '', y = 0, cols = [t.s1, t.s2, t.s3, t.muted];
    var per = v.perRow || 10, gap = 7 * k, cell = Math.min(26 * k, (W - gap * (per - 1)) / per);
    var seats = []; v.parties.forEach(function (p, i) { for (var j = 0; j < p.value; j++) seats.push(cols[i]); });
    seats.forEach(function (c, i) {
      var cx = (i % per) * (cell + gap), cy = Math.floor(i / per) * (cell + gap);
      o += R(cx, cy, cell, cell, c, 6 * k);
    });
    y = Math.ceil(seats.length / per) * (cell + gap) + 12 * k;
    var lx = 0, ly = y + 6 * k;
    v.parties.forEach(function (p, i) {
      var lab = p.name + ' ' + p.value, w = 20 * k + tw(lab, 14 * k, 600) + 18 * k;
      if (lx + w > W) { lx = 0; ly += 26 * k; }
      o += R(lx, ly, 13 * k, 13 * k, cols[i], 3 * k) + T(lx + 19 * k, ly + 12 * k, lab, { size: 14 * k, w: 600, fill: t.ink });
      lx += w;
    });
    y = ly + 13 * k;
    if (v.groupNote) { y += 24 * k; o += T(0, y, v.groupNote, { size: 14 * k, w: 500, fill: t.s1 }); }
    if (v.second) {
      y += 30 * k; o += T(0, y, v.second.title, { size: 13 * k, w: 600, fill: t.muted });
      var mx = Math.max.apply(null, v.second.items.map(function (i) { return i.value; })), lw = 96 * k, vw = 44 * k;
      v.second.items.forEach(function (it, i) {
        y += 12 * k; o += T(0, y + 11 * k, it.label, { size: 14 * k, fill: t.ink });
        o += R(lw, y, W - lw - vw, 12 * k, t.grid, 6 * k) + R(lw, y, (W - lw - vw) * it.value / mx, 12 * k, cols[i], 6 * k);
        o += T(W, y + 11 * k, inr(it.value), { size: 14 * k, w: 600, fill: t.ink, anchor: 'end' }); y += 12 * k;
      });
    }
    return { body: o, h: y + 8 * k };
  };

  // 7 Ranking
  TPL.ranking = function (v, t, W, k) {
    var o = '', y = 0, max = v.max || Math.max.apply(null, v.items.map(function (i) { return i.value; }));
    var rr = 15 * k, lx = rr * 2 + 12 * k;
    v.items.forEach(function (it, i) {
      y += (i ? 14 : 2) * k; var cy = y + rr, hi = it.highlight;
      o += '<circle cx="' + rr + '" cy="' + cy.toFixed(1) + '" r="' + rr + '" fill="' + (hi ? t.s2 : t.grid) + '"/>' + T(rr, cy + 5.5 * k, it.rank || i + 1, { size: 15 * k, w: 700, fill: hi ? '#3A1A00' : t.ink, anchor: 'middle' });
      o += T(lx, y + 13 * k, it.label, { size: 15 * k, w: hi ? 700 : 500, fill: hi ? t.s1 : t.ink }) + T(W, y + 13 * k, fmt(it.value, it), { size: 15 * k, w: 600, fill: hi ? t.s1 : t.ink, anchor: 'end' });
      o += R(lx, y + 21 * k, W - lx, 9 * k, t.grid, 4.5 * k) + R(lx, y + 21 * k, (W - lx) * it.value / max, 9 * k, hi ? t.s2 : t.s3, 4.5 * k);
      y += rr * 2 + 2 * k;
    });
    if (v.context) { y += 30 * k; wrap(v.context, 14 * k, 500, W).forEach(function (l, i) { y += i ? 20 * k : 0; o += T(0, y, l, { size: 14 * k, w: 500, fill: t.s1 }); }); }
    return { body: o, h: y + 8 * k };
  };

  // 8 Price comparison
  TPL.price = function (v, t, W, k) {
    var o = '', g = 10 * k, cols = W < 230 * k ? 1 : 2, cw = (W - g * (cols - 1)) / cols, chh = 84 * k;
    v.items.forEach(function (it, i) {
      var x = (i % cols) * (cw + g), y = Math.floor(i / cols) * (chh + g);
      o += R(x, y, cw, chh, t.tint, 12 * k, ' stroke="' + t.line + '" stroke-width="1"');
      o += T(x + 12 * k, y + 22 * k, it.label, { size: 13 * k, w: 500, fill: t.muted });
      o += T(x + 12 * k, y + 50 * k, it.value, { size: 22 * k, w: 700, fill: t.s1 });
      var ch = it.change, ct = ch ? ((ch.dir === 'down' ? '▼ ' : ch.dir === 'up' ? '▲ ' : '') + ch.text) : '';
      var cc = ch && ch.dir === 'down' ? '#B3261E' : ch && ch.dir === 'up' ? '#0B6634' : t.muted;
      if (ct) o += T(x + 12 * k, y + 72 * k, ct, { size: 13.5 * k, w: 600, fill: cc });
    });
    return { body: o, h: Math.ceil(v.items.length / cols) * (chh + g) - g + 4 * k };
  };

  // 9 Timeline
  TPL.timeline = function (v, t, W, k) {
    var o = '', y = 4 * k, x0 = 10 * k, tx = 34 * k, pts = [];
    v.events.forEach(function (e) {
      var st = e.state || 'done', lines = wrap(e.text, 15 * k, st === 'now' ? 600 : 400, W - tx);
      pts.push({ y: y + 8 * k, st: st });
      o += T(tx, y + 13 * k, e.date, { size: 13 * k, w: 600, fill: st === 'next' ? t.muted : t.s1 });
      lines.forEach(function (l, i) { o += T(tx, y + 35 * k + i * 21 * k, l, { size: 15 * k, w: st === 'now' ? 600 : 400, fill: st === 'next' ? t.muted : t.ink }); });
      y += 35 * k + (lines.length - 1) * 21 * k + 22 * k;
    });
    var line = '<line x1="' + x0 + '" y1="' + pts[0].y + '" x2="' + x0 + '" y2="' + pts[pts.length - 1].y + '" stroke="' + t.s3 + '" stroke-width="' + 2 * k + '"/>';
    var nx = pts.findIndex(function (p) { return p.st === 'next'; });
    if (nx > 0) line = '<line x1="' + x0 + '" y1="' + pts[0].y + '" x2="' + x0 + '" y2="' + pts[nx - 1].y + '" stroke="' + t.s1 + '" stroke-width="' + 2 * k + '"/><line x1="' + x0 + '" y1="' + pts[nx - 1].y + '" x2="' + x0 + '" y2="' + pts[pts.length - 1].y + '" stroke="' + t.s3 + '" stroke-width="' + 2 * k + '" stroke-dasharray="' + 4 * k + ' ' + 4 * k + '"/>';
    pts.forEach(function (p) {
      var f = p.st === 'now' ? t.s2 : p.st === 'next' ? (t.panel || '#fff') : t.s1;
      line += '<circle cx="' + x0 + '" cy="' + p.y + '" r="' + (p.st === 'now' ? 8 : 6) * k + '" fill="' + f + '" stroke="' + (p.st === 'next' ? t.s3 : (t.panel || '#fff')) + '" stroke-width="' + 2 * k + '"/>';
    });
    return { body: line + o, h: y - 14 * k };
  };

  // 10 Government scheme explainer
  TPL.scheme = function (v, t, W, k) {
    var o = '', y = 0, ic = 34 * k, tx = ic + 12 * k;
    v.rows.forEach(function (r, i) {
      if (i) { y += 12 * k; o += R(tx, y, W - tx, 1, t.line); y += 12 * k; }
      o += R(0, y, ic, ic, t.tint, ic / 2) + T(ic / 2, y + ic * 0.66, r.mark || (i + 1), { size: 15 * k, w: 700, fill: t.s1, anchor: 'middle' });
      o += T(tx, y + 14 * k, r.q, { size: 13 * k, w: 600, fill: t.muted });
      var lines = wrap(r.a, 15 * k, 500, W - tx);
      lines.forEach(function (l, j) { o += T(tx, y + 36 * k + j * 21 * k, l, { size: 15 * k, w: 500, fill: t.ink }); });
      y += Math.max(ic, 36 * k + (lines.length - 1) * 21 * k + 4 * k);
    });
    return { body: o, h: y + 6 * k };
  };

  // 11 Calendar
  var MON = ['జన', 'ఫిబ్ర', 'మార్చి', 'ఏప్రి', 'మే', 'జూన్', 'జులై', 'ఆగ', 'సెప్టెం', 'అక్టో', 'నవం', 'డిసెం'];
  var DAY = ['ఆది', 'సోమ', 'మంగళ', 'బుధ', 'గురు', 'శుక్ర', 'శని'];
  TPL.calendar = function (v, t, W, k) {
    var o = '', g = 8 * k, cols = W < 262 * k ? 3 : 4, cw = (W - g * (cols - 1)) / cols, chh = 96 * k;
    v.events.forEach(function (e, i) {
      var d = new Date(e.date + 'T00:00:00'), x = (i % cols) * (cw + g), y = Math.floor(i / cols) * (chh + g), hi = i === 0;
      o += R(x, y, cw, chh, hi ? t.s1 : t.tint, 10 * k, hi ? '' : ' stroke="' + t.line + '" stroke-width="1"');
      var fg = hi ? '#FFFFFF' : t.ink;
      o += T(x + cw / 2, y + 18 * k, MON[d.getMonth()] + ' · ' + DAY[d.getDay()], { size: 11.5 * k, w: 600, fill: hi ? '#F5D7A8' : t.muted, anchor: 'middle' });
      o += T(x + cw / 2, y + 48 * k, e.day || d.getDate(), { size: 26 * k, w: 700, fill: hi ? '#FFFFFF' : t.s1, anchor: 'middle' });
      wrap(e.label, 12 * k, 500, cw - 8 * k).slice(0, 2).forEach(function (l, j) { o += T(x + cw / 2, y + 70 * k + j * 15 * k, l, { size: 12 * k, w: 500, fill: fg, anchor: 'middle' }); });
    });
    return { body: o, h: Math.ceil(v.events.length / cols) * (chh + g) - g + 4 * k };
  };

  // 12 Personal impact
  TPL.personal_impact = function (v, t, W, k) {
    var o = '', y = 0;
    wrap(v.question, 16 * k, 600, W).forEach(function (l, i) { y += i ? 22 * k : 18 * k; o += T(0, y, l, { size: 16 * k, w: 600, fill: t.ink }); });
    y += 14 * k;
    v.rows.forEach(function (r) {
      y += 30 * k; var tot = r.total;
      if (tot) { o += R(0, y - 22 * k, W, 1.5 * k, t.s1); y += 8 * k; }
      o += T(0, y, r.label, { size: (tot ? 16 : 15) * k, w: tot ? 700 : 400, fill: t.ink }) + T(W, y, r.value, { size: (tot ? 20 : 15) * k, w: tot ? 700 : 600, fill: tot ? t.s1 : t.ink, anchor: 'end' });
    });
    if (v.answer) {
      y += 18 * k; var lines = wrap(v.answer, 14.5 * k, 600, W - 24 * k), bh = 18 * k + lines.length * 21 * k;
      o += R(0, y, W, bh, t.s2, 10 * k, ' opacity=".18"');
      lines.forEach(function (l, i) { o += T(12 * k, y + 24 * k + i * 21 * k, l, { size: 14.5 * k, w: 600, fill: t.s1 }); });
      y += bh;
    }
    return { body: o, h: y + 6 * k };
  };


  // ---------- gold price card (owner's layout, 1 Dec 2026) ----------
  // d: {cat, h, sub, main:{label, unit, prev, now}, others:[{label, v}], date, src, tip, note, pic, icon, wordmark, qr}
  // mode 'app' (action bar) or 'share' (plum footer + QR). Width in px; layout drawn on a 540 px base.
  function goldCard(d, opts) {
    opts = opts || {}; var W = opts.width || 390, f = opts.f || Math.min(W / 420, 2), mode = opts.mode || 'app', H = opts.height || null;
    var px = function (n) { return (n * f).toFixed(1) + 'px'; };
    var P = '#4A0E3F', A = '#F5A23A', G = '#1E8E3E', INK = '#2A2328', MU = '#6A6069';
    var narrow = W < 480, chg = d.main.prev - d.main.now, dn = chg > 0, pct = Math.abs(chg) / d.main.prev * 100;
    var arrow = '<svg width="' + 22 * f + '" height="' + 26 * f + '" viewBox="0 0 22 26" aria-hidden="true"><path d="M11 2v20M3 15l8 8 8-8" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var barsIc = '<svg width="' + 22 * f + '" height="' + 18 * f + '" viewBox="0 0 22 18" aria-hidden="true"><rect x="0" y="12" width="4" height="6" rx="1" fill="' + A + '"/><rect x="6" y="8" width="4" height="10" rx="1" fill="' + A + '"/><rect x="12" y="4" width="4" height="14" rx="1" fill="' + A + '"/><rect x="18" y="0" width="4" height="18" rx="1" fill="' + A + '"/></svg>';
    var max = Math.max.apply(null, d.others.map(function (o) { return o.v; }).concat([d.main.now]));
    var barC = [P, A, '#F2C46B', '#C9BEC6'];
    var rows = d.others.map(function (o, i) {
      return '<div style="display:flex;align-items:center;gap:' + px(12) + '">' +
        '<span style="flex:none;width:' + px(104) + ';text-align:center;background:#FCEBD5;border-radius:' + px(14) + ';padding:' + px(4) + ' 0;font-weight:700;font-size:' + px(16) + ';color:' + P + '">' + esc(o.label) + '</span>' +
        '<span style="flex:none;width:' + px(108) + ';font-family:Inter,sans-serif;font-weight:700;font-size:' + px(20) + ';color:' + INK + '">₹' + inr(o.v) + '</span>' +
        '<span style="flex:1;height:' + px(12) + ';background:#E8E2E6;border-radius:' + px(6) + ';overflow:hidden"><span style="display:block;height:100%;width:' + (o.v / max * 100).toFixed(1) + '%;background:' + barC[i] + ';border-radius:' + px(6) + '"></span></span></div>';
    }).join('');
    var action = mode === 'app'
      ? '<nav style="display:grid;grid-template-columns:1fr 1fr 1fr 1.5fr;align-items:center;background:#fff;border-radius:' + px(18) + ';box-shadow:0 2px 10px rgba(74,14,63,.08);padding:' + px(6) + ';margin-top:' + px(4) + '">' +
        [['listen', 'వినండి', 'Listen'], ['save', 'సేవ్', 'Save'], ['share', 'షేర్', 'Share']].map(function (b, i) {
          return '<button type="button" style="all:unset;cursor:pointer;min-height:48px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:' + P + ';font-size:' + px(14) + ';line-height:1.25;' + (i ? 'border-left:1px solid #F0E4EA;' : '') + '">' + icon(b[0]) + '<b style="font-weight:600">' + b[1] + '</b><span style="font-family:Inter;font-size:.85em;opacity:.8">' + b[2] + '</span></button>';
        }).join('') +
        '<button type="button" style="all:unset;cursor:pointer;min-height:48px;margin-left:' + px(6) + ';background:' + G + ';color:#fff;border-radius:' + px(14) + ';display:flex;align-items:center;justify-content:center;gap:' + px(8) + ';padding:' + px(8) + ';font-weight:700;font-size:' + px(14) + ';line-height:1.25">' + icon('wa') + '<span>WhatsApp<br>లో పంచండి</span></button></nav>'
      : '<div style="margin:' + px(4) + ' ' + px(-20) + ' ' + px(-20) + ';background:' + P + ';color:#FFFDF5;display:flex;align-items:center;gap:' + px(14) + ';padding:' + px(16) + ' ' + px(22) + '">' +
        '<div style="flex:1"><div style="font-size:' + px(19) + ';font-weight:700">మీ ఊరి వార్తలు మీ చేతిలో!</div><div style="font-family:Inter;font-size:' + px(13) + ';opacity:.9;margin-top:' + px(4) + '">Know More. Scroll Less. · swipe2news.com · @swipe2newsapp</div></div>' +
        '<img src="' + (d.qr || '') + '" alt="QR code to swipe2news.com" style="width:' + px(86) + ';height:' + px(86) + ';background:#fff;border-radius:' + px(10) + ';padding:' + px(6) + '"></div>';
    return '<article style="width:' + W + 'px;' + (H ? 'height:' + H + 'px;' : '') + 'box-sizing:border-box;display:flex;flex-direction:column;' + (H ? 'justify-content:space-between;' : '') + 'gap:' + px(14) + ';padding:' + px(20) + ' ' + px(20) + ' ' + (mode === 'app' ? px(16) : px(20)) + ';border-radius:' + (mode === 'app' ? px(26) : '0') + ';overflow:hidden;font-family:\'Noto Sans Telugu\',Inter,sans-serif;color:' + INK + ';background:radial-gradient(120% 60% at 100% 10%,#FFF3DF 0%,rgba(255,243,223,0) 60%),linear-gradient(#FFFBF6,#FBF3EC)">' +
      // header
      '<div style="display:flex;align-items:center;gap:' + px(10) + '"><img src="' + (d.icon || '') + '" alt="" style="width:' + px(58) + ';height:' + px(58) + ';border-radius:' + px(14) + '"><img src="' + (d.wordmark || '') + '" alt="swipe2news. Know More. Scroll Less." style="height:' + px(narrow ? 42 : 50) + ';width:auto">' +
      '<span style="margin-left:auto;white-space:nowrap;display:flex;align-items:center;gap:' + px(6) + ';background:#FCEBD8;border-radius:999px;padding:' + px(7) + ' ' + px(narrow ? 10 : 14) + ';font-weight:700;font-size:' + px(narrow ? 14 : 16) + ';color:' + P + '">' + barsIc + 'ధరల అప్‌డేట్</span></div>' +
      // title block with picture
      '<div style="display:grid;grid-template-columns:minmax(0,1fr) ' + px(150) + ';align-items:center;gap:' + px(6) + '"><div style="display:flex;flex-direction:column;gap:' + px(10) + '">' +
      '<span style="align-self:flex-start;background:' + P + ';color:#fff;border-radius:' + px(10) + ';padding:' + px(5) + ' ' + px(16) + ';font-weight:700;font-size:' + px(16) + ';box-shadow:' + px(5) + ' 0 0 ' + A + '">' + esc(d.cat) + '</span>' +
      '<h2 style="margin:0;font-size:' + px(40) + ';line-height:1.22;font-weight:800;color:' + P + ';text-wrap:balance">' + esc(d.h) + '</h2>' +
      '<div style="font-size:' + px(18) + ';font-weight:500;color:' + INK + '">' + esc(d.sub) + '</div></div>' +
      '<img src="' + (d.pic || '') + '" alt="" style="width:' + px(160) + ';height:auto;margin-right:' + px(-20) + '"></div>' +
      // main price
      '<div style="display:flex;flex-wrap:' + (narrow ? 'wrap' : 'nowrap') + ';align-items:center;gap:' + px(10) + ';background:linear-gradient(90deg,#FFF6EA,#FFF);border-radius:' + px(18) + ';padding:' + px(12) + ';box-shadow:0 1px 6px rgba(154,90,6,.08)">' +
      (narrow ? '<div style="flex-basis:100%;font-size:' + px(17) + ';font-weight:800;color:' + P + '">' + esc(d.main.label) + ' <span style="font-weight:500;font-size:.85em;color:' + MU + '">(' + esc(d.main.unit) + ')</span></div>' : '<div style="flex:none;padding-right:' + px(10) + ';border-right:1px solid #9A5A06;line-height:1.3"><div style="font-size:' + px(19) + ';font-weight:800;color:' + P + '">' + esc(d.main.label) + '</div><div style="font-size:' + px(14) + ';color:' + MU + '">(' + esc(d.main.unit) + ')</div></div>') +
      '<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:' + px(2) + '"><span style="font-family:Inter;font-weight:600;font-size:' + px(15) + ';color:' + MU + ';text-decoration:line-through;text-decoration-color:#C62828">₹' + inr(d.main.prev) + '</span>' +
      '<span style="font-family:Inter;font-weight:800;font-size:' + px(30) + ';color:' + INK + ';background:#FDE7C4;border-radius:' + px(12) + ';padding:' + px(2) + ' ' + px(10) + '">₹' + inr(d.main.now) + '</span></div>' +
      '<div style="flex:none;display:flex;align-items:center;gap:' + px(6) + ';background:' + (dn ? G : '#B3261E') + ';color:#fff;border-radius:' + px(12) + ';padding:' + px(8) + ' ' + px(10) + '">' + (dn ? arrow : arrow.replace('M11 2v20M3 15l8 8 8-8', 'M11 24V4M3 11l8-8 8 8')) +
      '<div style="font-family:Inter;line-height:1.2;text-align:center"><div style="font-weight:800;font-size:' + px(17) + '">₹' + inr(Math.abs(chg)) + '</div><div style="font-size:' + px(13) + ';font-weight:600">(' + (dn ? '−' : '+') + pct.toFixed(2) + '%)</div></div></div></div>' +
      // other karats
      '<div style="background:#F7E8EF;border-radius:' + px(12) + ';padding:' + px(7) + ' ' + px(14) + ';font-weight:700;font-size:' + px(17) + ';color:' + P + '">ఇతర క్యారెట్ల ధరలు <span style="font-weight:500;font-size:.85em;color:' + MU + '">(' + esc(d.main.unit) + ')</span></div>' +
      '<div style="display:flex;flex-direction:column;gap:' + px(10) + ';padding:0 ' + px(4) + '">' + rows + '</div>' +
      // date + source
      '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:' + px(6) + ' ' + px(16) + ';background:#FBF0E4;border-radius:' + px(12) + ';padding:' + px(9) + ' ' + px(14) + ';font-size:' + px(14) + '">' +
      '<span><b style="color:' + P + '">తేదీ:</b> ' + esc(d.date) + '</span><span><b style="color:' + P + '">మూలం:</b> ' + esc(d.src) + '</span>' +
      '<span style="flex-basis:100%;font-size:.9em;color:' + MU + '">' + esc(d.note) + '</span></div>' +
      // tip
      '<div style="display:flex;gap:' + px(12) + ';align-items:flex-start;background:#FDF1E3;border-radius:' + px(14) + ';padding:' + px(12) + ' ' + px(14) + ';font-size:' + px(15) + ';line-height:1.55">' +
      '<span style="flex:none;width:' + px(26) + ';height:' + px(26) + ';border-radius:50%;border:2px solid #9A5A06;color:#9A5A06;display:grid;place-items:center;font-family:Inter;font-weight:700;font-size:' + px(14) + '">i</span><span>' + esc(d.tip) + '</span></div>' +
      action + '</article>';
  }
  // ---------- public: chart ----------
  function chart(v, themeKey, opts) {
    opts = opts || {}; var k = opts.scale || 1, W = Math.max(220, opts.width || 320), t = theme(themeKey, opts.cat);
    var fn = TPL[v.type]; if (!fn) return { svg: '', height: 0 };
    var r = fn(v, t, W, k), h = Math.ceil(r.h);
    var label = esc((v.title || '') + '. ' + (v.alt || ''));
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + h + '" viewBox="0 0 ' + W + ' ' + h + '" role="img" aria-label="' + label +
      '" style="display:block;overflow:visible" font-family="' + esc(FONT) + '">' + (r.defs ? '<defs>' + r.defs + '</defs>' : '') + r.body + '</svg>';
    return { svg: svg, height: h };
  }

  function statusChip(st, k) {
    var s = STATUS[st] || STATUS.confirmed;
    return '<span class="s2n-st" style="background:' + s.bg + ';color:' + s.fg + ';font-size:' + 12 * k + 'px">' + esc(s.te) + '<i> · ' + s.en + '</i></span>';
  }
  function meta(v, t, k) {
    return '<div class="s2n-meta" style="color:' + t.muted + ';font-size:' + 12.5 * k + 'px">' +
      '<span>కాలం: ' + esc(v.period) + '</span><span>యూనిట్: ' + esc(v.unit) + '</span><span>ఆధారం: ' + esc(v.source) + '</span>' +
      (v.note ? '<span class="s2n-note">' + esc(v.note) + '</span>' : '') + '</div>';
  }
  function icon(n) {
    var P = {
      listen: '<path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2"/>',
      save: '<path d="M6 3h12v18l-6-4-6 4z"/>',
      share: '<circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.3 13.4l7.4 4.2M15.7 6.4l-7.4 4.2"/>',
      wa: '<path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.4z"/><path d="M9 8.6c.3 2.8 2.6 5.2 5.6 5.8l1.1-1.4-1.9-1-0.9.8c-1-.4-1.9-1.3-2.3-2.3l.8-.9-1-1.9z" fill="currentColor" stroke="none"/>'
    };
    return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[n] + '</svg>';
  }

  // ---------- public: card ----------
  function card(s, themeKey, opts) {
    opts = opts || {}; var k = opts.scale || 1, v = s.viz, t = theme(themeKey, v.cat), W = opts.width || 360;
    var inner = W - 2 * 16 - 2 * 16;                      // card padding + panel padding
    var c = chart(v, themeKey, { width: inner, scale: k, cat: v.cat });
    var catTag = t.adaptive ? '<span class="s2n-dot" style="background:' + t.catc + '"></span>' : '';
    var panelStyle = 'background:' + t.panel + ';' + (t.rule ? 'border-top:1.5px solid ' + t.line + ';border-bottom:1px solid ' + t.line + ';border-radius:0;' : 'border:1px solid ' + t.line + ';');
    return '<article class="s2n-card" style="background:' + t.card + ';color:' + t.ink + ';--k:' + k + '">' +
      (t.strip ? '<div class="s2n-strip"><img src="' + (opts.wordmarkLight || '') + '" alt="swipe2news. Know More. Scroll Less."></div>' : '') +
      '<div class="s2n-in">' +
      '<div class="s2n-top" style="font-size:' + 13 * k + 'px;color:' + t.muted + '">' + catTag + '<span class="s2n-cat" style="color:' + (t.adaptive ? t.catc : t.head) + '">' + esc(s.cat) + '</span><span>' + esc(s.time) + '</span></div>' +
      '<h2 class="s2n-h" style="color:' + t.head + ';font-size:' + 22 * k + 'px">' + esc(s.h) + '</h2>' +
      '<figure class="s2n-fig" style="' + panelStyle + '">' +
      '<figcaption style="font-size:' + 14.5 * k + 'px;color:' + t.ink + '"><span>' + esc(v.title) + '</span>' + statusChip(v.status, k) + '</figcaption>' +
      c.svg + meta(v, t, k) + '</figure>' +
      '<p class="s2n-p" style="font-size:' + 16 * k + 'px">' + esc(s.summary) + '</p>' +
      '<div class="s2n-src" style="font-size:' + 13.5 * k + 'px;color:' + t.muted + '"><span>మూలం: <b>' + esc(s.src) + '</b></span><a href="' + esc(s.url) + '" style="color:' + t.head + '">పూర్తి వార్త ›</a></div>' +
      '</div>' +
      '<nav class="s2n-act" style="border-color:' + (t.rule ? '#E4E2E3' : t.line) + ';color:' + t.head + ';font-size:' + 13 * k + 'px">' +
      '<button type="button">' + icon('listen') + 'వినండి</button><button type="button">' + icon('save') + 'సేవ్</button><button type="button">' + icon('share') + 'షేర్</button>' +
      '<button type="button" class="s2n-wa">' + icon('wa') + 'WhatsApp</button></nav></article>';
  }

  var CSS = '.s2n-card{border-radius:20px;overflow:hidden;box-shadow:0 1px 2px rgba(40,20,35,.06),0 6px 20px rgba(40,20,35,.06);font-family:\'Noto Sans Telugu\',Inter,sans-serif;display:flex;flex-direction:column}' +
    '.s2n-strip{background:#4A0E3F;padding:10px 16px;display:flex}.s2n-strip img{height:30px;width:auto}' +
    '.s2n-in{padding:16px 16px 4px;display:flex;flex-direction:column;gap:12px}' +
    '.s2n-top{display:flex;align-items:center;gap:10px;font-weight:500}.s2n-cat{font-weight:600}.s2n-dot{width:10px;height:10px;border-radius:50%}' +
    '.s2n-h{margin:0;line-height:1.38;font-weight:700;text-wrap:balance}' +
    '.s2n-fig{margin:0;padding:14px 16px 12px;border-radius:14px;display:flex;flex-direction:column;gap:12px}' +
    '.s2n-fig figcaption{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 10px;font-weight:600;line-height:1.4}' +
    '.s2n-st{padding:2px 9px;border-radius:999px;font-weight:600;white-space:nowrap}.s2n-st i{font-style:normal;font-family:Inter,sans-serif;font-size:.85em;letter-spacing:.02em;opacity:.85}' +
    '.s2n-meta{display:flex;flex-wrap:wrap;gap:2px 12px;line-height:1.5}.s2n-meta .s2n-note{flex-basis:100%}' +
    '.s2n-p{margin:0;line-height:1.65;font-weight:400}' +
    '.s2n-src{display:flex;justify-content:space-between;gap:10px;align-items:center}.s2n-src b{font-weight:600}.s2n-src a{font-weight:600;text-decoration:none;min-height:44px;display:flex;align-items:center}' +
    '.s2n-act{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-top:1px solid;padding:4px 8px 8px}' +
    '.s2n-act button{all:unset;cursor:pointer;min-height:48px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-weight:500;border-radius:12px}' +
    '.s2n-act button:focus-visible{outline:2px solid #F5A23A;outline-offset:2px}.s2n-act .s2n-wa{color:#0B7A3B}';

  var api = { chart: chart, card: card, goldCard: goldCard, CSS: CSS, THEMES: THEMES, CAT: CAT, STATUS: STATUS, TEMPLATES: Object.keys(TPL), inr: inr, theme: theme, icon: icon, statusChip: statusChip };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.S2NViz = api;
})(typeof window !== 'undefined' ? window : this);
