/* ============================================================
   chakra.js — चक्र / Drawing a chart
   ------------------------------------------------------------
   Two styles, one set of placements.

   उत्तर भारतीय — the houses stand still and the signs move.  The
   लग्न is always the diamond at the top; the number written in
   each compartment is the राशि that falls there.

   दक्षिण भारतीय — the signs stand still and the houses move.
   मेष is always the second cell along the top and the rest run
   clockwise; the लग्न is marked with a corner stroke, and the
   houses are counted from it.

   Both take the same list of bodies, each carrying `sign`, and
   both return an SVG string.  Neither knows anything about how
   a chart is computed.
   ============================================================ */
(function (global) {
  'use strict';

  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ---------- उत्तर भारतीय ----------
     The centre of each of the twelve compartments, in a 320 box.
     House 1 is the top diamond and they run anticlockwise.      */
  var NORTH_XY = [
    null,
    [160,  85], [ 85,  40], [ 40,  85], [ 85, 160],
    [ 40, 235], [ 85, 280], [160, 235], [235, 280],
    [280, 235], [235, 160], [280,  85], [235,  40]
  ];

  /* ---------- दक्षिण भारतीय ----------
     Which cell of the four-by-four each sign owns.  मेष sits
     second along the top and they run clockwise; the four cells
     in the middle are left empty.                               */
  var SOUTH_CELL = {
    0: [1, 0], 1: [2, 0],  2: [3, 0],  3: [3, 1],
    4: [3, 2], 5: [3, 3],  6: [2, 3],  7: [1, 3],
    8: [0, 3], 9: [0, 2], 10: [0, 1], 11: [0, 0]
  };

  /* group the bodies by the sign they stand in */
  function bySign(bodies) {
    var out = {};
    bodies.forEach(function (b) {
      (out[b.sign] = out[b.sign] || []).push(b);
    });
    return out;
  }

  /* one planet's label */
  function tag(b, lang) {
    return (lang === 'ne' ? b.shortNe : b.shortEn) + (b.retro ? '\u1d3f' : '');
  }

  /* Break a compartment's planets into lines that will fit:
     one to a line while there are few, two to a line after. */
  function lines(list) {
    var out = [];
    if (list.length <= 3) {
      list.forEach(function (b) { out.push([b]); });
    } else {
      for (var i = 0; i < list.length; i += 2) { out.push(list.slice(i, i + 2)); }
    }
    return out;
  }

  /* ---------- the North Indian chart ---------- */
  function north(ascSign, bodies, opts) {
    opts = opts || {};
    var lang = opts.lang || 'ne';
    var num = opts.num || function (v) { return String(v); };

    var byHouse = {};
    bodies.forEach(function (b) {
      var h = ((b.sign - ascSign) + 12) % 12 + 1;
      (byHouse[h] = byHouse[h] || []).push(b);
    });

    var s = [];
    s.push('<svg class="kundali-svg" viewBox="0 0 320 320" role="img" aria-label="' +
           esc(opts.label || (lang === 'ne' ? 'कुण्डली चक्र' : 'Birth chart')) + '">');
    s.push('<rect class="frame" x="10" y="10" width="300" height="300"/>');
    s.push('<path class="divline" d="M10 10 L310 310 M310 10 L10 310"/>');
    s.push('<path class="divline" d="M160 10 L310 160 L160 310 L10 160 Z"/>');

    for (var h = 1; h <= 12; h++) {
      var xy = NORTH_XY[h];
      var sign = (ascSign + h - 1) % 12;
      var ln = lines(byHouse[h] || []);
      var lh = 13;
      var top = xy[1] - (ln.length * lh) / 2;

      s.push('<text class="hn" x="' + xy[0] + '" y="' + (top + 4) +
             '" text-anchor="middle">' + esc(num(sign + 1)) + '</text>');

      ln.forEach(function (row, idx) {
        var y = top + (idx + 1) * lh + 4;
        var txt = row.map(function (b) { return tag(b, lang); }).join(' ');
        var cls = 'pl' + (row.some(function (b) { return b.key === 'Asc'; }) ? ' asc' : '');
        s.push('<text class="' + cls + '" x="' + xy[0] + '" y="' + y +
               '" text-anchor="middle">' + esc(txt) + '</text>');
      });
    }
    s.push('</svg>');
    return s.join('');
  }

  /* ---------- the South Indian chart ---------- */
  function south(ascSign, bodies, opts) {
    opts = opts || {};
    var lang = opts.lang || 'ne';
    var num = opts.num || function (v) { return String(v); };
    var groups = bySign(bodies);

    var P = 10, CELL = 75;          /* padding, and the side of a cell */
    var s = [];
    s.push('<svg class="kundali-svg south" viewBox="0 0 320 320" role="img" aria-label="' +
           esc(opts.label || (lang === 'ne' ? 'कुण्डली चक्र' : 'Birth chart')) + '">');
    s.push('<rect class="frame" x="' + P + '" y="' + P + '" width="' +
           (CELL * 4) + '" height="' + (CELL * 4) + '"/>');

    for (var sign = 0; sign < 12; sign++) {
      var cell = SOUTH_CELL[sign];
      var x = P + cell[0] * CELL, y = P + cell[1] * CELL;
      var house = ((sign - ascSign) + 12) % 12 + 1;

      s.push('<rect class="cell" x="' + x + '" y="' + y +
             '" width="' + CELL + '" height="' + CELL + '"/>');

      /* the लग्न is marked by a stroke across its corner */
      if (sign === ascSign) {
        s.push('<path class="asc-mark" d="M' + x + ' ' + (y + 16) +
               ' L' + (x + 16) + ' ' + y + '"/>');
      }

      /* the house number, small, in the corner */
      s.push('<text class="hn south-hn" x="' + (x + CELL - 5) + '" y="' + (y + 13) +
             '" text-anchor="end">' + esc(num(house)) + '</text>');

      var ln = lines(groups[sign] || []);
      var lh = 13;
      var top = y + CELL / 2 - (ln.length * lh) / 2 + 4;
      ln.forEach(function (row, idx) {
        var txt = row.map(function (b) { return tag(b, lang); }).join(' ');
        var cls = 'pl' + (row.some(function (b) { return b.key === 'Asc'; }) ? ' asc' : '');
        s.push('<text class="' + cls + '" x="' + (x + CELL / 2) + '" y="' +
               (top + idx * lh) + '" text-anchor="middle">' + esc(txt) + '</text>');
      });
    }
    s.push('</svg>');
    return s.join('');
  }

  /* ---------- the one entry point ---------- */
  function draw(style, ascSign, bodies, opts) {
    return (style === 'south' ? south : north)(ascSign, bodies, opts);
  }

  global.Chakra = {
    draw: draw, north: north, south: south,
    NORTH_XY: NORTH_XY, SOUTH_CELL: SOUTH_CELL
  };
})(typeof window !== 'undefined' ? window : globalThis);
