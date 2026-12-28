/* ============================================================
   js/pdfart.js — the kundali's paper and its ornament.

   Everything decorative in the PDF lives here, and it is kept
   away from js/pdf.js on purpose.  That module decides where the
   pages end, and it decides it by counting the ink in each row
   of the photograph and breaking on a row that has none.  A
   decorated background has ink in every row.  Painted on before
   the pages were planned it would mean no gap is ever found, no
   break ever lands in white space, and every page is cut through
   the middle of the text — which is exactly the fault this whole
   rewrite was for.

   So nothing here is ever photographed.  The report is captured
   on flat parchment, the pages are planned from that, and only
   then is the ornament laid over the finished page in two
   passes:

     the wash   a half-resolution picture of aged paper and the
                मण्डल watermark, composited in multiply.  Multiply
                can only darken, and the wash is floored at
                WASH_FLOOR, so no part of it may darken the page
                by more than about a tenth.  Text that was
                readable stays readable; see test/pdf-probe.html,
                which measures it.

     the frame  the border rules, the corner lotuses, the rosette
                at the head and the folio lozenge at the foot,
                drawn as vector straight into the PDF.  They sit
                in the margins, which hold no text, so they are
                free to be as dark as they like — and being
                vector they stay crisp at any zoom and cost a few
                hundred bytes rather than a few hundred KB.
   ============================================================ */
(function (global) {
  'use strict';

  /* सिन्दूर on palm leaf: vermilion rules, sepia text, cream paper. */
  var INK = {
    paper:  [250, 243, 226],
    rule:   [156,  43,  21],
    soft:   [201, 171, 126],
    deep:   [122,  31,  14],
    wash:   [150, 118,  74]
  };

  /* The page, in millimetres.

     The content box is narrower than the old 10 mm margin
     allowed, because the border rules and the running head need
     somewhere to live.  It costs about one page in forty: the
     box is slightly taller in proportion than the old one, which
     very nearly pays for being narrower. */
  var LAYOUT = {
    w: 210, h: 297,
    outer: 7,                                 /* heavy rule, inset */
    inner: 10,                                /* light rule, inset */
    box:   { x: 15, y: 22, w: 180, h: 253 },  /* where the report goes */
    head:  17.4,                              /* running head, centre line */
    folio: 287,                               /* folio lozenge, centre line */

    /* The corner lotuses are quarter-fans struck from the corner
       of the inner rule, so their radius is the whole of what
       keeps them off the text: anything wider than the distance
       from that corner to the corner of the content box lies
       across the first line of whatever is printed under it.
       That distance is hypot(15-10, 22-10) = 13 at all four, the
       foot margin having been set to match the head for exactly
       this reason. */
    fan:   { outer: 12.4, inner: 8.4 }
  };

  /* No pixel of the wash may fall below this, out of 255.  It is
     the whole of the promise that the ornament does not touch
     the text: the darkest the paper can make anything is
     232/255, about a eleventh. */
  var WASH_FLOOR = 232;

  function css(c, a) {
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
  }
  function hex(c) {
    var s = '#', i;
    for (i = 0; i < 3; i++) s += (c[i] < 16 ? '0' : '') + c[i].toString(16);
    return s;
  }

  /* ============================================================
     1.  Geometry.  Pure, so the arithmetic can be tested without
         a browser.
     ============================================================ */
  function layout(cssW, scale) {
    var L = LAYOUT;
    var mmPerCss = L.box.w / cssW;
    var pageCss = L.box.h / mmPerCss;
    return {
      mmPerCss: mmPerCss,
      pageCss: pageCss,
      pageRows: Math.floor(pageCss * scale),
      pxPerMm: (cssW * scale) / L.box.w,
      pageW: Math.round(L.w * (cssW * scale) / L.box.w),
      pageH: Math.round(L.h * (cssW * scale) / L.box.w)
    };
  }

  /* ============================================================
     2.  The wash: aged paper and the मण्डल.

     Drawn white-on-white and darkened only in places, because it
     is composited in multiply: white leaves the page exactly as
     it was, and anything else darkens it by the amount it is
     short of white.
     ============================================================ */
  function rng(seed) {
    var s = (seed || 1) >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  /* Soft, large blotches only.  Fine grain would read as paper
     too, but it is high-frequency noise and JPEG pays for it by
     the kilobyte on every one of forty pages. */
  function mottle(x, w, h, seed) {
    var r = rng(seed), i;
    for (i = 0; i < 54; i++) {
      var cx = r() * w, cy = r() * h;
      var rad = (0.06 + r() * 0.20) * w;
      var a = (0.009 + r() * 0.022).toFixed(4);
      var g = x.createRadialGradient(cx, cy, 0, cx, cy, rad);
      g.addColorStop(0, css(INK.wash, a));
      g.addColorStop(1, css(INK.wash, 0));
      x.fillStyle = g;
      x.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
    }
    var v = x.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.30,
                                   w / 2, h / 2, Math.max(w, h) * 0.72);
    v.addColorStop(0, css(INK.wash, 0));
    v.addColorStop(1, css(INK.wash, 0.048));
    x.fillStyle = v;
    x.fillRect(0, 0, w, h);
  }

  function petal(x, cx, cy, a, r0, r1, spread) {
    var P = function (ang, r) {
      return [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r];
    };
    var p0 = P(a, r0), p1 = P(a, r1), m = (r0 + r1) / 2;
    var cA = P(a - spread, m), cB = P(a + spread, m);
    x.beginPath();
    x.moveTo(p0[0], p0[1]);
    x.quadraticCurveTo(cA[0], cA[1], p1[0], p1[1]);
    x.quadraticCurveTo(cB[0], cB[1], p0[0], p0[1]);
    x.stroke();
  }

  function ring(x, cx, cy, r) {
    x.beginPath();
    x.arc(cx, cy, r, 0, Math.PI * 2);
    x.stroke();
  }

  function band(x, cx, cy, n, r0, r1, turn) {
    var i, step = Math.PI * 2 / n;
    for (i = 0; i < n; i++) petal(x, cx, cy, i * step + turn, r0, r1, step * 0.46);
  }

  /* A मण्डल: rings, three courses of lotus petals, a wheel of
     spokes and an eight-petalled heart. */
  function mandala(x, cx, cy, R, alpha) {
    var i;
    x.save();
    x.globalAlpha = alpha;
    x.strokeStyle = hex(INK.wash);
    x.lineWidth = Math.max(1, R * 0.0075);
    x.lineJoin = 'round';

    ring(x, cx, cy, R);
    ring(x, cx, cy, R * 0.965);
    ring(x, cx, cy, R * 0.80);
    ring(x, cx, cy, R * 0.615);
    ring(x, cx, cy, R * 0.445);
    ring(x, cx, cy, R * 0.275);

    band(x, cx, cy, 32, R * 0.80,  R * 0.965, 0);
    band(x, cx, cy, 16, R * 0.615, R * 0.80,  Math.PI / 16);
    band(x, cx, cy, 16, R * 0.445, R * 0.615, 0);

    for (i = 0; i < 24; i++) {          /* the wheel */
      var a = i * Math.PI / 12;
      x.beginPath();
      x.moveTo(cx + Math.cos(a) * R * 0.275, cy + Math.sin(a) * R * 0.275);
      x.lineTo(cx + Math.cos(a) * R * 0.445, cy + Math.sin(a) * R * 0.445);
      x.stroke();
    }
    band(x, cx, cy, 8, R * 0.075, R * 0.275, Math.PI / 8);
    ring(x, cx, cy, R * 0.075);

    for (i = 0; i < 12; i++) {          /* beads on the rim */
      var b = i * Math.PI / 6 + Math.PI / 12;
      ring(x, cx + Math.cos(b) * R * 0.9825, cy + Math.sin(b) * R * 0.9825,
           R * 0.018);
    }
    x.restore();
  }

  /* The guarantee, enforced rather than hoped for. */
  function floorAt(x, w, h, floor) {
    var img = x.getImageData(0, 0, w, h), d = img.data, i;
    for (i = 0; i < d.length; i += 4) {
      if (d[i]     < floor) d[i]     = floor;
      if (d[i + 1] < floor) d[i + 1] = floor;
      if (d[i + 2] < floor) d[i + 2] = floor;
      d[i + 3] = 255;
    }
    x.putImageData(img, 0, 0);
  }

  /* One sheet of paper.  Half resolution: the blotches have no
     detail to lose and the मण्डल is the better for being a
     little soft, and it keeps three of these in memory beside an
     18-megapixel capture instead of three more of the same. */
  function wash(pageW, pageH, seed) {
    var w = Math.max(2, Math.round(pageW / 2));
    var h = Math.max(2, Math.round(pageH / 2));
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var x = c.getContext('2d');
    x.fillStyle = '#ffffff';
    x.fillRect(0, 0, w, h);
    mottle(x, w, h, seed);
    mandala(x, w / 2, h / 2, w * 0.345, 0.055);
    floorAt(x, w, h, WASH_FLOOR);
    return c;
  }

  /* ============================================================
     3.  The frame, as vector.
     ============================================================ */

  /* jsPDF's lines() wants every coordinate relative to the point
     the segment started from.  Absolute paths are what one can
     read, so they are written absolute and converted here. */
  function draw(pdf, segs, style, closed) {
    if (segs.length < 2) return;
    var cur = [segs[0][1], segs[0][2]], out = [], i, s;
    for (i = 1; i < segs.length; i++) {
      s = segs[i];
      if (s[0] === 'L') {
        out.push([s[1] - cur[0], s[2] - cur[1]]);
        cur = [s[1], s[2]];
      } else {
        out.push([s[1] - cur[0], s[2] - cur[1],
                  s[3] - cur[0], s[4] - cur[1],
                  s[5] - cur[0], s[6] - cur[1]]);
        cur = [s[5], s[6]];
      }
    }
    pdf.lines(out, segs[0][1], segs[0][2], [1, 1], style, !!closed);
  }

  function arc(cx, cy, r, a0, a1) {
    var parts = Math.max(1, Math.ceil(Math.abs(a1 - a0) / (Math.PI / 2)));
    var step = (a1 - a0) / parts;
    var k = 4 / 3 * Math.tan(step / 4);
    var segs = [['M', cx + Math.cos(a0) * r, cy + Math.sin(a0) * r]], i;
    for (i = 0; i < parts; i++) {
      var s = a0 + step * i, e = s + step;
      var x1 = cx + Math.cos(s) * r, y1 = cy + Math.sin(s) * r;
      var x2 = cx + Math.cos(e) * r, y2 = cy + Math.sin(e) * r;
      segs.push(['C',
        x1 - Math.sin(s) * r * k, y1 + Math.cos(s) * r * k,
        x2 + Math.sin(e) * r * k, y2 - Math.cos(e) * r * k,
        x2, y2]);
    }
    return segs;
  }

  function vpetal(cx, cy, a, r0, r1, spread) {
    var P = function (ang, r) {
      return [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r];
    };
    var p0 = P(a, r0), p1 = P(a, r1), m = (r0 + r1) / 2;
    var cA = P(a - spread, m), cB = P(a + spread, m);
    return [['M', p0[0], p0[1]],
            ['C', cA[0], cA[1], cA[0], cA[1], p1[0], p1[1]],
            ['C', cB[0], cB[1], cB[0], cB[1], p0[0], p0[1]]];
  }

  /* A quarter-fan of lotus petals cutting across one corner of
     the inner rule.  a0 is where its quarter-turn begins, so the
     same construction serves all four. */
  function cornerFan(pdf, cx, cy, a0) {
    var RA = LAYOUT.fan.outer, RB = LAYOUT.fan.inner, i;
    pdf.setLineWidth(0.35);
    draw(pdf, arc(cx, cy, RA, a0, a0 + Math.PI / 2), 'S');
    draw(pdf, arc(cx, cy, RB, a0, a0 + Math.PI / 2), 'S');
    pdf.setLineWidth(0.28);
    for (i = 0; i < 3; i++) {
      draw(pdf, vpetal(cx, cy, a0 + Math.PI / 12 + i * Math.PI / 6,
                       RB, RA, Math.PI / 15), 'S');
    }
    var a = a0 + Math.PI / 4;
    pdf.circle(cx + Math.cos(a) * RB * 0.5, cy + Math.sin(a) * RB * 0.5, 0.6, 'F');

    /* a tassel of beads running away along each rule, which is
       margin whichever corner this is */
    for (i = 0; i < 2; i++) {
      var dir = a0 + i * Math.PI / 2, k;
      for (k = 0; k < 3; k++) {
        var r = RA + 3.4 + k * 3.3;
        pdf.circle(cx + Math.cos(dir) * r, cy + Math.sin(dir) * r,
                   0.62 - k * 0.14, 'F');
      }
    }
  }

  /* The eight-petalled rosette that sits astride the top rule. */
  function rosette(pdf, cx, cy, r) {
    var i;
    pdf.setFillColor(INK.paper[0], INK.paper[1], INK.paper[2]);
    pdf.circle(cx, cy, r + 0.9, 'F');
    pdf.setFillColor(INK.rule[0], INK.rule[1], INK.rule[2]);
    pdf.setLineWidth(0.4);
    pdf.circle(cx, cy, r, 'S');
    pdf.setLineWidth(0.28);
    for (i = 0; i < 8; i++) {
      draw(pdf, vpetal(cx, cy, i * Math.PI / 4, r * 0.34, r * 0.94, Math.PI / 9), 'S');
    }
    pdf.circle(cx, cy, r * 0.2, 'F');
  }

  /* The lozenge the folio number sits in, astride the foot rule. */
  function lozenge(pdf, cx, cy, hw, hh) {
    pdf.setFillColor(INK.paper[0], INK.paper[1], INK.paper[2]);
    draw(pdf, [['M', cx - hw, cy], ['L', cx, cy - hh],
               ['L', cx + hw, cy], ['L', cx, cy + hh]], 'F', true);
    pdf.setDrawColor(INK.rule[0], INK.rule[1], INK.rule[2]);
    pdf.setLineWidth(0.4);
    draw(pdf, [['M', cx - hw, cy], ['L', cx, cy - hh],
               ['L', cx + hw, cy], ['L', cx, cy + hh]], 'S', true);
    pdf.setFillColor(INK.rule[0], INK.rule[1], INK.rule[2]);
    pdf.circle(cx - hw - 2.4, cy, 0.7, 'F');
    pdf.circle(cx + hw + 2.4, cy, 0.7, 'F');
  }

  function frame(pdf, opts) {
    var L = LAYOUT, o = L.outer, n = L.inner;
    opts = opts || {};
    pdf.setDrawColor(INK.rule[0], INK.rule[1], INK.rule[2]);
    pdf.setFillColor(INK.rule[0], INK.rule[1], INK.rule[2]);
    pdf.setLineJoin('miter');

    pdf.setLineWidth(0.9);
    pdf.rect(o, o, L.w - o * 2, L.h - o * 2, 'S');
    pdf.setLineWidth(0.28);
    pdf.rect(n, n, L.w - n * 2, L.h - n * 2, 'S');

    var d = 1.5, i, pts = [[o, o], [L.w - o, o], [L.w - o, L.h - o], [o, L.h - o]];
    for (i = 0; i < 4; i++) {          /* a stud at each outer corner */
      pdf.setFillColor(INK.paper[0], INK.paper[1], INK.paper[2]);
      draw(pdf, [['M', pts[i][0] - d, pts[i][1]], ['L', pts[i][0], pts[i][1] - d],
                 ['L', pts[i][0] + d, pts[i][1]], ['L', pts[i][0], pts[i][1] + d]],
           'F', true);
      pdf.setDrawColor(INK.rule[0], INK.rule[1], INK.rule[2]);
      pdf.setLineWidth(0.4);
      draw(pdf, [['M', pts[i][0] - d, pts[i][1]], ['L', pts[i][0], pts[i][1] - d],
                 ['L', pts[i][0] + d, pts[i][1]], ['L', pts[i][0], pts[i][1] + d]],
           'S', true);
    }

    pdf.setDrawColor(INK.soft[0], INK.soft[1], INK.soft[2]);
    pdf.setFillColor(INK.soft[0], INK.soft[1], INK.soft[2]);
    cornerFan(pdf, n, n, 0);
    cornerFan(pdf, L.w - n, n, Math.PI / 2);
    cornerFan(pdf, L.w - n, L.h - n, Math.PI);
    cornerFan(pdf, n, L.h - n, Math.PI * 1.5);

    pdf.setDrawColor(INK.rule[0], INK.rule[1], INK.rule[2]);
    rosette(pdf, L.w / 2, o, 5.4);
    if (opts.folio !== false) lozenge(pdf, L.w / 2, L.folio, 13, 4.3);
  }

  /* ============================================================
     4.  Devanagari in a PDF.

     jsPDF's core fonts are Latin-1 and it has no shaper, so
     पृष्ठ ३ / ३९ cannot be written as text.  A canvas can shape
     it, though, so the few words of furniture are drawn there
     and placed as small images — a couple of KB each, against
     the hundreds a Devanagari font subset would add.
     ============================================================ */
  function textImage(text, px, colour, family) {
    var c = document.createElement('canvas'), x = c.getContext('2d');
    var font = px + 'px ' + (family || 'serif');
    x.font = font;
    var w = Math.max(4, Math.ceil(x.measureText(text).width) + px * 0.5);
    c.width = w;
    c.height = Math.ceil(px * 1.8);
    x = c.getContext('2d');
    x.font = font;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillStyle = colour;
    x.fillText(text, c.width / 2, c.height / 2);
    return { url: c.toDataURL('image/png'), w: c.width, h: c.height };
  }

  /* Place an image centred on (cx, cy), scaled to mmHigh. */
  function place(pdf, img, cx, cy, mmHigh, alias) {
    var w = mmHigh * img.w / img.h;
    pdf.addImage(img.url, 'PNG', cx - w / 2, cy - mmHigh / 2, w, mmHigh,
                 alias, 'FAST');
  }

  global.ReportArt = {
    LAYOUT: LAYOUT,
    INK: INK,
    WASH_FLOOR: WASH_FLOOR,
    layout: layout,
    wash: wash,
    frame: frame,
    textImage: textImage,
    place: place,
    hex: hex,
    rng: rng,
    arc: arc,
    draw: draw
  };
})(this);
