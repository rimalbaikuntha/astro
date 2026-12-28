/* ============================================================
   js/pdf.js — the report as a paginated PDF.

   The old export photographed the report into one tall canvas
   and sliced it every 281 mm.  Nothing in the page knows where
   281 mm falls, so the knife came down through the middle of
   table rows, through chart frames and through the Devanagari
   matras themselves.  It also photographed only what was on the
   screen, which is a small part of the report: fifteen of the
   sixteen वर्ग charts are not drawn until their tab is clicked,
   three of the four दशा panes are hidden, and 773 of the 782
   विंशोत्तरी rows are collapsed.  Those never reached the file.

   What this module does instead:

   It builds a detached copy of the report at a fixed width with
   every pane open, every row expanded and every वर्ग drawn, so
   that what is photographed is the whole reading rather than the
   current view of it.

   Then it decides where the pages end — by looking at the
   picture.  The obvious way would be to measure the copy in the
   browser and cut between its boxes, and that was tried first.
   It does not work: html2canvas does not use the browser's
   layout.  It reads computed styles and places the boxes itself,
   it has no CSS grid and no flexbox, and its text metrics are
   its own — over a full reading its idea of the report comes out
   about a third shorter than the browser's.  Every break planned
   against the browser's layout therefore landed somewhere else
   in the file.

   So the pages are planned against the rendered pixels.  A band
   of the report is photographed, the ink in each row of it is
   counted, and the page is ended on a row that has none: a gap
   the picture really has, rather than one the DOM implies.  A
   row crossed only by a table's side rule still counts as a gap,
   since cutting a vertical line hurts nothing.  Two things that
   pass for a gap and are not — the fringe of descenders and
   glyph tops at either end of one, and the thin middle of a
   short line of type — are what settle() and isGap() are for;
   each was a visible fault in a rendered page before it was a
   rule here.

   Everything decorative lives in js/pdfart.js and is laid over
   the page only after it has been cut, never before: a
   decorated background has ink in every row, and planning
   pages against one would mean no gap is ever found and every
   page is cut through the text.

   It photographs in bands rather than in one piece.  A full
   reading is some 30,000 rendered pixels tall; in one canvas
   that would be a third of a gigabyte of RGBA, which a phone
   will refuse to allocate.  Each band is drawn, cut into pages
   and released before the next is taken.

   planFromInk is deliberately free of the DOM and of jsPDF,
   because that is where the arithmetic lives and arithmetic is
   what tests can hold on to.  See test/t-pdf.js, and
   test/pdf-probe.html, which checks the rule that matters — that
   no page boundary in the finished file falls on a row that has
   ink in it.
   ============================================================ */
(function (global) {
  'use strict';

  /* A4, and where on it the report is set.  js/pdfart.js owns
     these numbers, because the border rules and the running head
     are what decide how much of the sheet is left over. */
  var ART = global.ReportArt;
  var PAGE = ART.LAYOUT;

  /* The report is re-laid out at this width before it is
     photographed, so the file has A4 proportions whatever the
     visitor's screen happens to be. */
  var CSS_W = 780;

  /* Two device pixels per css pixel: 1560 across 180 mm is about
     220 dpi, which keeps the 8.5px house numerals in the charts
     legible. */
  var SCALE = 2;

  /* The most pixels one capture may allocate.  18 million is
     72 MB of RGBA — about five A4 pages at a time. */
  var BAND_PX = 18e6;

  /* How hard each page is squeezed.  A full reading runs to some
     forty pages of mostly white, and the pages are pictures, so
     the file is large however this is set: 0.92 gives about
     10 MB, 0.82 about 8, and 0.70 about 6 but starts to show
     around the Devanagari.  Lowering SCALE instead would cost
     more — the house numerals in the charts are set at 8.5px and
     have little room to lose. */
  var QUALITY = 0.72;

  var CDN = {
    h2c: 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js',
    pdf: 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'
  };

  /* ============================================================
     1.  Where the pages end.

     ink[i] is how many samples of row i were not the background.
     A row at or under gutter is a gap the page may end on.

     Returns { pages, atEnd }: the pages are [top, bottom) in
     rows, and atEnd says the reading finished inside this band
     rather than running past it.
     ============================================================ */
  /* Is this row a gap, or the waist of a short line of type?

     The gutter is set wide enough that a row crossed only by a
     table's side rules still counts as a gap.  A short line puts
     very little on a row — the four letters of a heading like
     केतु cover perhaps thirty of the 780 samples, and the thin
     part of them fewer than the gutter — so by the gutter alone
     a heading is a place a page may end, and one did, cut
     through the middle of the word.

     What tells the two apart is the neighbourhood, in two ways.
     A real gap sits at the lowest ink for some way above and
     below it, where a glyph's waist has the rest of the glyph on
     both sides and the real gap, lower still, a line away.  And
     a real gap is several rows deep, where a waist is one or
     two: a letter narrows and widens again within a pixel or
     three.  WINDOW is about a line and a half. */
  var WINDOW = 48, MIN_RUN = 4;
  function isGap(ink, i) {
    var n = ink.length, lo = i - WINDOW, hi = i + WINDOW, fl, k, run;
    if (lo < 0) lo = 0;
    if (hi > n - 1) hi = n - 1;
    fl = ink[lo];
    for (k = lo; k <= hi; k++) { if (ink[k] < fl) fl = ink[k]; }
    if (ink[i] > fl + 1) return false;
    run = 1;
    for (k = i - 1; k >= 0 && run < MIN_RUN && ink[k] <= fl + 1; k--) run++;
    for (k = i + 1; k < n && run < MIN_RUN && ink[k] <= fl + 1; k++) run++;
    return run >= MIN_RUN;
  }

  /* Move a break into the quiet middle of the gap it landed in.

     A gap between two lines is not uniformly empty.  Its first
     rows still hold the descenders of the line above and its
     last rows already hold the tops of the line below — a few
     pixels each, far under the gutter, so both read as gap and a
     break may be placed among them.  Put it on the lowest such
     row, as the search above does, and the tops of the next line
     are left on the page that is ending: a row of faint marks
     under the last line of a table, which is what this looked
     like before.

     Whatever runs through the whole gap — a table's side rules —
     sets the floor.  Rows at the floor are the part that belongs
     to neither line, and the break goes in the middle of the
     longest run of them. */
  function settle(ink, top, cut, gutter) {
    var n = ink.length, lo = cut, hi = cut;
    var base, i, a = -1, qa = -1, qb = -1, quiet;

    /* the whole run, including any of it below where the search
       stopped — the search stops at the page's limit, which is
       no guide to where the white space is */
    while (lo > top + 1 && ink[lo - 1] <= gutter) lo--;
    while (hi + 1 < n && ink[hi + 1] <= gutter) hi++;
    if (hi <= lo) return cut;

    base = ink[lo];
    for (i = lo; i <= hi; i++) { if (ink[i] < base) base = ink[i]; }

    for (i = lo; i <= hi + 1; i++) {
      quiet = i <= hi && ink[i] <= base + 1;
      if (quiet && a < 0) a = i;
      if (!quiet && a >= 0) {
        if (qa < 0 || (i - a) > (qb - qa + 1)) { qa = a; qb = i - 1; }
        a = -1;
      }
    }
    if (qa < 0) return cut;

    /* Far enough in that the row above the break is quiet too,
       and not merely the break itself: the page ends at the row
       before it, and that is the row a shaved glyph top would be
       printed on. */
    var mid = qa + Math.floor((qb - qa + 1) / 2);
    if (mid > cut) mid = cut;          /* a page may not outgrow A4 */
    return mid > top ? mid : cut;
  }

  function planFromInk(ink, pageRows, opts) {
    opts = opts || {};
    var gutter = opts.gutter || 0;
    var minFill = opts.minFill == null ? 0.35 : opts.minFill;
    var n = ink.length;
    var first = -1, last = -1, i;

    if (!(pageRows > 0)) return { pages: [], atEnd: true, first: -1, last: -1 };

    /* Any ink at all here, not merely more than the gutter.  The
       gutter says what a page may be cut on; it does not say
       that nothing is there.  The first row of a line of
       Devanagari holds the tops of a few glyphs and nothing
       else, and a reading that started or ended on one of those
       rows would have the line shaved. */
    for (i = 0; i < n; i++) {
      if (ink[i] > 0) { if (first < 0) first = i; last = i; }
    }
    if (last < 0) return { pages: [], atEnd: true, first: -1, last: -1 };

    /* A long blank tail means the reading ended inside this
       band.  It has to be long: the gap between two table rows
       is only a few pixels, and if one of those happened to fall
       at the band's edge, a short tail would be read as the end
       of the report and everything below it would be lost.  Err
       the safe way — when in doubt the next band is taken, and
       if that one is blank the run stops there anyway. */
    var tailMin = opts.tailMin == null
      ? Math.max(8, Math.round(pageRows * 0.25)) : opts.tailMin;
    var atEnd = (n - 1 - last) >= tailMin;
    var pages = [], y = first, guard = 0;

    while (y <= last && guard++ < 10000) {
      if (y + pageRows > last) { pages.push({ top: y, bottom: last + 1 }); break; }

      var limit = Math.min(y + pageRows, n - 1);
      var floor = y + Math.round(pageRows * minFill);
      var cut = -1;

      /* the lowest real gap that still leaves the page decently full */
      for (i = limit; i > floor; i--) {
        if (ink[i] <= gutter && isGap(ink, i)) { cut = i; break; }
      }
      /* failing that, the lowest row that merely passes for one */
      if (cut < 0) { for (i = limit; i > floor; i--) { if (ink[i] <= gutter) { cut = i; break; } } }
      /* failing that, any gap at all */
      if (cut < 0) { for (i = limit; i > y; i--) { if (ink[i] <= gutter) { cut = i; break; } } }
      /* failing that, one thing is taller than a page and has to be cut */
      if (cut < 0) cut = limit;
      else cut = settle(ink, y, cut, gutter);

      pages.push({ top: y, bottom: cut });
      y = cut;
    }

    /* A reading ends where it ends, and a short last page is
       ordinary.  A last page holding two lines inside a full
       border is not: it reads as a fault in the document rather
       than as the end of one.  When the tail comes out that
       thin, the break before it is moved up to the gap nearest
       the middle, so the final two pages share the work.  The
       page may only be re-cut on a gap, like any other, and
       neither half may outgrow a page. */
    if (atEnd && pages.length >= 2 && opts.balance !== false) {
      var tail = pages[pages.length - 1];
      if (tail.bottom - tail.top < pageRows * minFill) {
        var prev = pages[pages.length - 2];
        var mid = Math.round((prev.top + tail.bottom) / 2);
        var from = prev.top + Math.round(pageRows * 0.25);
        var to = Math.min(prev.top + pageRows, tail.bottom - 1);
        var best = -1, near = pageRows * 2, loose = -1, looseNear = pageRows * 2;
        for (i = from; i <= to; i++) {
          if (ink[i] > gutter) continue;
          if (isGap(ink, i) && Math.abs(i - mid) < near) {
            near = Math.abs(i - mid); best = i;
          }
          if (Math.abs(i - mid) < looseNear) { looseNear = Math.abs(i - mid); loose = i; }
        }
        if (best < 0) best = loose;
        if (best > prev.top) best = settle(ink, prev.top, best, gutter);
        if (best > prev.top && best < tail.bottom &&
            tail.bottom - best <= pageRows) {
          pages[pages.length - 2] = { top: prev.top, bottom: best };
          pages[pages.length - 1] = { top: best, bottom: tail.bottom };
        }
      }
    }
    return { pages: pages, atEnd: atEnd, first: first, last: last };
  }

  /* How much ink is in each row of a canvas, sampling every
     second column.  Anything within tol of the background counts
     as blank. */
  function inkProfile(canvas, bg, step) {
    step = step || 2;
    var w = canvas.width, h = canvas.height;
    var data = canvas.getContext('2d').getImageData(0, 0, w, h).data;
    var out = global.Uint16Array ? new global.Uint16Array(h) : [];
    /* The canvas is not compressed, so the background is exactly
       the colour it was painted and the tolerance can be tight.
       It has to be: blocks that must not be split carry a faint
       tint (see .pdf-keep in the stylesheet), and a generous
       tolerance would read that tint as background and allow a
       break straight through them. */
    var r0 = bg[0], g0 = bg[1], b0 = bg[2], tol = 4;
    for (var y = 0; y < h; y++) {
      var row = y * w * 4, n = 0;
      for (var x = 0; x < w; x += step) {
        var i = row + x * 4;
        if (data[i] - r0 > tol || r0 - data[i] > tol ||
            data[i + 1] - g0 > tol || g0 - data[i + 1] > tol ||
            data[i + 2] - b0 > tol || b0 - data[i + 2] > tol) n++;
      }
      out[y] = n;
    }
    return out;
  }

  function rgb(css) {
    var m = /(\d+)\D+(\d+)\D+(\d+)/.exec(css || '');
    return m ? [+m[1], +m[2], +m[3]] : [255, 255, 255];
  }

  /* ============================================================
     2.  The detached copy.
     ============================================================ */
  function byKey(root, key) { return root.querySelector('[data-k="' + key + '"]'); }

  function strip(root, sel) {
    var n = root.querySelectorAll(sel);
    for (var i = 0; i < n.length; i++) {
      if (n[i].parentNode) n[i].parentNode.removeChild(n[i]);
    }
  }
  function unhide(root, sel) {
    var n = root.querySelectorAll(sel);
    for (var i = 0; i < n.length; i++) n[i].hidden = false;
  }

  /* Lay a box's children out so many to a row, as a real table.

     html2canvas renders a <table> from its own reading of the
     table's structure, but it ignores display:grid, display:flex
     and display:table set on an ordinary element and draws those
     as plain blocks — so a pair of charts meant to stand side by
     side ends up stacked, each at its intrinsic size.  Real table
     elements are what it understands. */
  function pairUp(box, perRow) {
    if (!box || perRow < 1) return;
    var kids = [], i, j;
    for (i = 0; i < box.children.length; i++) kids.push(box.children[i]);
    if (!kids.length) return;

    var tbl = document.createElement('table');
    tbl.className = 'pdf-grid';
    var body = document.createElement('tbody');
    for (i = 0; i < kids.length; i += perRow) {
      var tr = document.createElement('tr');
      for (j = i; j < i + perRow; j++) {
        var td = document.createElement('td');
        td.style.width = (100 / perRow).toFixed(4) + '%';
        if (kids[j]) td.appendChild(kids[j]);
        tr.appendChild(td);
      }
      body.appendChild(tr);
    }
    tbl.appendChild(body);
    while (box.firstChild) box.removeChild(box.firstChild);
    box.appendChild(tbl);
    /* The box itself is usually a CSS grid.  Left as one it
       would hold the new table in its first column, at half
       width, and freezeSvg would nail the charts down at half
       the size they should be. */
    box.style.display = 'block';
  }

  /* The chart SVGs carry a viewBox and take their size from the
     stylesheet.  html2canvas draws an SVG at whatever its width
     and height attributes say, and falls back to the intrinsic
     320x320 of the viewBox when there are none, so a chart laid
     out at 343px would come back at 320.  Nail the size down. */
  function freezeSvg(root) {
    var svgs = root.querySelectorAll('svg');
    for (var i = 0; i < svgs.length; i++) {
      var r = svgs[i].getBoundingClientRect();
      var w = Math.round(r.width), h = Math.round(r.height);
      if (!w || !h) continue;
      svgs[i].setAttribute('width', w);
      svgs[i].setAttribute('height', h);
      svgs[i].style.width = w + 'px';
      svgs[i].style.height = h + 'px';
    }
  }

  /* Pages are ended on rows of background colour, which knows
     nothing about what a heading is for: a break can fall in the
     white space between a heading and the thing it heads and
     strand it at the foot of a page.  Wrapping the two in a box
     that carries a faint tint closes that white space — the rows
     between them are no longer background, so no break can land
     there.  The tint is the surface colour the site uses for its
     own cards, and reads as a band rather than as a mark. */
  function keepTogether(root) {
    var heads = root.querySelectorAll('h4.sub-head, h5.phala-head');
    for (var i = 0; i < heads.length; i++) {
      var h = heads[i], next = h.nextElementSibling;
      if (!next || !h.parentNode) continue;
      var box = document.createElement('div');
      box.className = 'pdf-keep';
      h.parentNode.insertBefore(box, h);
      box.appendChild(h);
      box.appendChild(next);
    }
  }

  function buildCopy(report, decorate) {
    var host = document.createElement('div');
    host.className = 'pdf-host';
    host.setAttribute('aria-hidden', 'true');
    host.style.cssText = 'position:fixed;left:-20000px;top:0;z-index:-1;' +
      'width:' + CSS_W + 'px;overflow:hidden;pointer-events:none;';

    var slider = document.createElement('div');
    slider.style.cssText = 'position:relative;top:0;width:' + CSS_W + 'px;';

    var doc = report.cloneNode(true);
    doc.removeAttribute('hidden');
    doc.className = (doc.className ? doc.className + ' ' : '') + 'pdf-doc';
    doc.style.cssText = 'width:' + CSS_W + 'px;margin:0;padding:0;';

    slider.appendChild(doc);
    host.appendChild(slider);
    document.body.appendChild(host);

    /* The copy carries the live report's ids.  Two elements with
       one id is invalid and getElementById would be free to
       return either, so they become data-k before anything else
       looks at the tree. */
    var ided = doc.querySelectorAll('[id]');
    for (var i = 0; i < ided.length; i++) {
      ided[i].setAttribute('data-k', ided[i].id);
      ided[i].removeAttribute('id');
    }
    doc.removeAttribute('id');

    strip(doc, '.no-print');     /* tab strips steer nothing on paper */
    strip(doc, '.twist');        /* nor do the expand carets */
    unhide(doc, '.dasha-pane');  /* all four systems, not the open one */
    unhide(doc, 'tr');           /* every अन्तर and प्रत्यन्तर row */

    keepTogether(doc);
    if (decorate) decorate(doc, byKey);
    freezeSvg(doc);
    return { host: host, slider: slider, doc: doc };
  }

  /* ============================================================
     3.  Loading the two libraries, once.
     ============================================================ */
  var libs = null;
  function loadLibs() {
    if (libs) return libs;
    var one = function (src) {
      return new Promise(function (res, rej) {
        var s = document.createElement('script');
        s.src = src; s.async = true;
        s.onload = res;
        s.onerror = function () { rej(new Error('load failed: ' + src)); };
        document.head.appendChild(s);
      });
    };
    libs = Promise.all([one(CDN.h2c), one(CDN.pdf)]);
    return libs;
  }

  function fontsReady() {
    try {
      if (document.fonts && document.fonts.ready) {
        /* never let a slow webfont hold the export up for ever */
        return Promise.race([
          document.fonts.ready,
          new Promise(function (r) { setTimeout(r, 3000); })
        ]);
      }
    } catch (e) {}
    return Promise.resolve();
  }

  /* ============================================================
     4.  Drawing.
     ============================================================ */
  function release(c) { try { c.width = 1; c.height = 1; } catch (e) {} }

  /* One finished sheet: parchment, the slice of the report that
     belongs on it, and the wash over the top.

     The whole sheet is the image, margins included, so that the
     paper runs edge to edge with no seam where the text column
     ends.  The wash goes on last and in multiply — see
     js/pdfart.js for why that is the only order in which the
     ornament cannot touch the page plan or the text. */
  function drawPage(pdf, band, page, bgCss, G, wash, quality) {
    var h = Math.max(1, page.bottom - page.top);
    var c = document.createElement('canvas');
    c.width = G.pageW;
    c.height = G.pageH;
    var x = c.getContext('2d');
    x.fillStyle = bgCss;
    x.fillRect(0, 0, c.width, c.height);
    x.drawImage(band, 0, page.top, band.width, h,
                Math.round(PAGE.box.x * G.pxPerMm),
                Math.round(PAGE.box.y * G.pxPerMm),
                band.width, h);

    if (wash) {
      x.globalCompositeOperation = 'multiply';
      /* A browser that does not know the mode silently leaves it
         on source-over, which would paint the wash flat over the
         report.  Better a plain page than a hidden one. */
      if (x.globalCompositeOperation === 'multiply') {
        x.drawImage(wash, 0, 0, c.width, c.height);
      }
      x.globalCompositeOperation = 'source-over';
    }

    pdf.addImage(c.toDataURL('image/jpeg', quality || QUALITY), 'JPEG',
                 0, 0, PAGE.w, PAGE.h);
    release(c);
  }

  /* The border, the running head and the folio, over every page.

     This runs after the last band, because until then there is
     no total to count the folios against. */
  function stamp(pdf, opts) {
    var n = pdf.internal.getNumberOfPages(), i;
    var family = 'serif';
    try {
      family = global.getComputedStyle(opts.report).fontFamily || family;
    } catch (e) {}

    var head = opts.head
      ? ART.textImage(opts.head, 44, ART.hex(ART.INK.deep), family) : null;
    var folio = opts.folio || function (a, b) { return a + ' / ' + b; };
    var L = PAGE, hw = head ? (4.6 * head.w / head.h) / 2 : 0;

    for (i = 1; i <= n; i++) {
      pdf.setPage(i);
      ART.frame(pdf, { folio: n > 1 });
      if (head) {
        ART.place(pdf, head, L.w / 2, L.head, 4.6, 'pdf-head');
        pdf.setDrawColor(ART.INK.soft[0], ART.INK.soft[1], ART.INK.soft[2]);
        pdf.setLineWidth(0.25);
        pdf.line(L.inner + 22, L.head, L.w / 2 - hw - 3.5, L.head);
        pdf.line(L.w / 2 + hw + 3.5, L.head, L.w - L.inner - 22, L.head);
      }
      if (n > 1) {
        ART.place(pdf, ART.textImage(folio(i, n), 40,
                                     ART.hex(ART.INK.deep), family),
                  L.w / 2, L.folio, 3.9);
      }
    }
  }

  /* What colour the copy actually is, walking up from the copy
     until something paints an opaque background. */
  function pageColour(doc, fallback) {
    var el = doc;
    while (el && el.nodeType === 1) {
      var c;
      try { c = global.getComputedStyle(el).backgroundColor; } catch (e) { c = ''; }
      if (c && c !== 'transparent' && c.indexOf('rgba(0, 0, 0, 0)') !== 0) return c;
      el = el.parentNode;
    }
    return fallback || '#ffffff';
  }

  /* One throwaway capture before the real ones.

     html2canvas renders into a fresh iframe each time, and the
     first of those has to fetch the webfonts.  Until they
     arrive it measures with fallback metrics and lays the
     report out more tightly — over a full reading, by about a
     third.  Every band's position is worked out from the band
     before it, so metrics that changed part-way through would
     skip or repeat whole stretches of the report.  This one
     cheap capture puts the fonts in the cache, so that the
     first real band looks like all the others. */
  function warmUp(built, bgCss) {
    built.slider.style.top = '0px';
    built.host.style.height = '140px';
    return global.html2canvas(built.host, {
      scale: 1, backgroundColor: bgCss, logging: false,
      width: CSS_W, height: 140, scrollX: 0, scrollY: 0
    }).then(release, function () { /* a failed warm-up is not fatal */ });
  }

  /* ============================================================
     5.  The export.

     opts: { report, background, decorate, head, folio,
             onProgress, onBand }
     Resolves with { blob, pages }.
     ============================================================ */
  function geometry() {
    var L = ART.layout(CSS_W, SCALE);
    var width = CSS_W * SCALE;
    return {
      mmPerCss: L.mmPerCss,
      pageCss: L.pageCss,
      pageRows: L.pageRows,
      pxPerMm: L.pxPerMm,
      pageW: L.pageW,
      pageH: L.pageH,
      width: width,
      /* a band holds about five pages */
      bandCss: Math.max(Math.ceil(L.pageCss * 2),
                        Math.floor(BAND_PX / (CSS_W * SCALE * SCALE))),
      /* a row crossed only by a table's side rules is still a gap */
      gutter: Math.max(6, Math.round(width / 2 * 0.013))
    };
  }

  function save(opts) {
    var progress = opts.onProgress || function () {};
    var G = geometry();
    var built = null, bgCss = '#ffffff', bg = [255, 255, 255];
    /* Three sheets of paper, cycled, so that forty pages do not
       all carry the same blot in the same corner.  The मण्डल is
       the same on each: a watermark that wandered would read as
       a fault rather than as a design. */
    var sheets = [];

    var done = loadLibs().then(fontsReady).then(function () {
      built = buildCopy(opts.report, opts.decorate);
      /* Take the background from the copy itself rather than
         from the caller.  The pages are found by looking for
         rows of background colour in the photograph, so being
         told the wrong colour does not shift a break slightly —
         it means no row anywhere counts as background, no gap is
         ever found, and every page is cut straight through the
         text.  The copy knows what colour it is. */
      bgCss = pageColour(built.doc, opts.background);
      bg = rgb(bgCss);
      /* Three sheets of paper.  If the device will not give us
         the memory for them, the reading still has to come out:
         plain parchment is a lesser thing than no PDF at all. */
      try {
        for (var s = 1; s <= 3; s++) sheets.push(ART.wash(G.pageW, G.pageH, s * 7717));
      } catch (e) {
        for (var q = 0; q < sheets.length; q++) release(sheets[q]);
        sheets.length = 0;
      }
      return warmUp(built, bgCss);
    }).then(function () {
      var pdf = new global.jspdf.jsPDF('p', 'mm', 'a4');
      var y = 0, written = 0, finished = false, guard = 0;

      function band() {
        if (finished || guard++ > 400) return Promise.resolve();

        built.slider.style.top = (-y) + 'px';
        built.host.style.height = G.bandCss + 'px';

        return global.html2canvas(built.host, {
          scale: SCALE,
          backgroundColor: bgCss,
          logging: false,
          width: CSS_W,
          height: G.bandCss,
          scrollX: 0,
          scrollY: 0,
          useCORS: true
        }).then(function (canvas) {
          var ink = inkProfile(canvas, bg, 2);
          var plan = planFromInk(ink, G.pageRows, { gutter: G.gutter });
          var pages = plan.pages;
          if (!pages.length) { finished = true; release(canvas); return; }

          /* When the reading runs past this band, its last page
             was shaped by the band's edge rather than by the
             report, so leave it for the next band. */
          if (!plan.atEnd && pages.length > 1) pages = pages.slice(0, pages.length - 1);

          for (var i = 0; i < pages.length; i++) {
            if (written) pdf.addPage();
            drawPage(pdf, canvas, pages[i], bgCss, G,
                     sheets.length ? sheets[written % sheets.length] : null,
                     opts.quality);
            written++;
            progress(written, plan.atEnd ? written : 0);
          }
          var advanced = pages[pages.length - 1].bottom / SCALE;

          /* Let a caller watch the real decisions.  The page
             plan is the whole point of this module, and a test
             that re-derived it from its own captures would be
             checking a copy of the code rather than the code —
             which is how a disagreement between the two hid
             once already. */
          if (opts.onBand) {
            opts.onBand({ y: y, ink: ink, plan: plan, pages: pages,
                          written: written, bandCss: G.bandCss, geom: G,
                          bg: bg, bgCss: bgCss, canvas: canvas });
          }
          release(canvas);

          if (plan.atEnd) { finished = true; return; }
          y += (advanced >= 1) ? advanced : G.pageCss;   /* never stall */
        }).then(band);
      }

      return band().then(function () {
        stamp(pdf, opts);
        return { blob: pdf.output('blob'), pages: written };
      });
    });

    /* The copy comes out of the document whichever way this ends. */
    var clean = function () {
      if (built && built.host && built.host.parentNode) {
        built.host.parentNode.removeChild(built.host);
      }
      built = null;
      for (var i = 0; i < sheets.length; i++) release(sheets[i]);
      sheets.length = 0;
    };
    return done.then(
      function (r) { clean(); return r; },
      function (e) { clean(); throw e; }
    );
  }

  global.ReportPdf = {
    save: save,
    planFromInk: planFromInk,
    inkProfile: inkProfile,
    warmUp: warmUp,
    geometry: geometry,
    buildCopy: buildCopy,
    pairUp: pairUp,
    keepTogether: keepTogether,
    byKey: byKey,
    rgb: rgb,
    pageColour: pageColour,
    PAGE: PAGE,
    CSS_W: CSS_W,
    SCALE: SCALE,
    BAND_PX: BAND_PX
  };
})(this);
