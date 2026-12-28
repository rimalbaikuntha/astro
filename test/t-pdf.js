/* The page plan.  planFromInk is the one piece of js/pdf.js that
   is pure arithmetic: given how much ink is in each row of a
   photographed band, it says where the pages end.  The rule it
   has to keep is the one the whole module exists for — a page
   may only end on a row that has no ink in it. */
load('js/pdf.js');
var P = window.ReportPdf;

/* A band described as pairs of [inked rows, blank rows]. */
function band(blocks, tail) {
  var out = [], i, j;
  for (i = 0; i < blocks.length; i++) {
    for (j = 0; j < blocks[i][0]; j++) out.push(50);
    for (j = 0; j < blocks[i][1]; j++) out.push(0);
  }
  for (j = 0; j < (tail || 0); j++) out.push(0);
  return out;
}
function rows(n, h, gap) {
  var b = [];
  for (var i = 0; i < n; i++) b.push([h, gap]);
  return b;
}

function LOG_FORCED(name, n) {
  ok(name + ': a forced cut only where there was no gap', true,
     n + ' page' + (n === 1 ? '' : 's') + ' cut through an unbreakable block');
}

/* ---- the invariants, checked over any plan ---- */
function audit(name, ink, pageRows, opts) {
  var plan = P.planFromInk(ink, pageRows, opts);
  var pages = plan.pages, i, y, z, bad;
  var gutter = (opts && opts.gutter) || 0;

  ok(name + ': there are pages', pages.length > 0, pages.length + ' pages');

  /* THE rule.  A page is meant to open on ink — blank rows are
     skipped — so it is the foot of the page that must land in a
     gap.  Cutting through ink is allowed in one case only: when
     the page holds no gap at all, because the thing on it is
     taller than a page and has to be cut somewhere. */
  bad = 0;
  var forced = 0;
  for (i = 0; i < pages.length; i++) {
    var b = pages[i].bottom;
    if (b >= ink.length || ink[b] <= gutter) continue;
    var hadGap = false;
    for (y = pages[i].top + 1; y <= b; y++) if (ink[y] <= gutter) { hadGap = true; break; }
    if (hadGap) bad++; else forced++;
  }
  ok(name + ': no page ends on a row with ink', bad === 0, bad + ' cut through ink');
  if (forced) LOG_FORCED(name, forced);

  bad = 0;
  for (i = 0; i < pages.length; i++) {
    if (pages[i].top > 0 && ink[pages[i].top] <= gutter) bad++;
  }
  ok(name + ': every page opens on ink, not whitespace', bad === 0, bad + ' start blank');

  bad = 0;
  for (i = 0; i < pages.length; i++) {
    if (pages[i].bottom - pages[i].top > pageRows) bad++;
    if (pages[i].bottom <= pages[i].top) bad++;
  }
  ok(name + ': every page fits A4 and is not empty', bad === 0, bad + ' bad');

  /* nothing with ink in it may be skipped between pages */
  bad = 0;
  for (i = 1; i < pages.length; i++) {
    for (y = pages[i - 1].bottom; y < pages[i].top; y++) {
      if (ink[y] > gutter) { bad++; break; }
    }
  }
  ok(name + ': nothing is dropped between pages', bad === 0, bad + ' gaps held ink');

  var seen = 0, total = 0;
  for (i = 0; i < ink.length; i++) if (ink[i] > gutter) total++;
  for (i = 0; i < pages.length; i++) {
    for (z = pages[i].top; z < pages[i].bottom; z++) if (ink[z] > gutter) seen++;
  }
  ok(name + ': every inked row is printed', seen === total, seen + ' of ' + total);
  return plan;
}

head('An even run of table rows');
/* 200 rows of 30 inked + 8 blank = 38 each.  A page of 1137 rows
   holds 29 of them (1102); it must stop in that gap and not at
   1137, which falls inside the 30th row's text. */
var tbl = band(rows(200, 30, 8));
var plan = audit('table', tbl, 1137, { gutter: 0 });
ok('the first page ends in a gap', tbl[plan.pages[0].bottom] === 0,
   'row ' + plan.pages[0].bottom);
ok('and it is nearly full', plan.pages[0].bottom >= 1100,
   plan.pages[0].bottom + ' of 1137');

head('The reading ends inside the band');
var short = band(rows(20, 30, 8), 900);
var sp = P.planFromInk(short, 1137, { gutter: 0 });
ok('that is recognised', sp.atEnd === true, String(sp.atEnd));
ok('and the last page stops at the last ink',
   sp.pages[sp.pages.length - 1].bottom === sp.last + 1,
   sp.pages[sp.pages.length - 1].bottom + ' vs ' + (sp.last + 1));
audit('short', short, 1137, { gutter: 0 });

head('The reading runs past the band');
var long = band(rows(400, 30, 8));
var lp = P.planFromInk(long, 1137, { gutter: 0 });
ok('that is recognised too', lp.atEnd === false, String(lp.atEnd));
ok('and several pages come out of it', lp.pages.length >= 4, lp.pages.length + '');

head('A gap landing on the band edge is not mistaken for the end');
/* The 8-row gap between two table rows happens to finish exactly
   at the foot of the band.  Reading that as the end of the
   report would throw away everything below it. */
var edge = band(rows(100, 30, 8));
ok('the band does end in blank rows', edge[edge.length - 1] === 0, '');
var eg = P.planFromInk(edge, 1137, { gutter: 0 });
ok('but it is not taken for the end', eg.atEnd === false, String(eg.atEnd));
ok('a real end needs a quarter page of blank',
   P.planFromInk(band(rows(100, 30, 8), 600), 1137, { gutter: 0 }).atEnd === true, '');

head('A side rule running the height of a table is not ink');
/* every row carries 60 samples of text; the gaps between rows
   carry only the 6 of the table's own left and right borders */
var ruled = [], r, k;
for (r = 0; r < 100; r++) {
  for (k = 0; k < 30; k++) ruled.push(60);
  for (k = 0; k < 8; k++) ruled.push(6);
}
var rp = audit('ruled', ruled, 1137, { gutter: 6 });
ok('pages still end between rows', ruled[rp.pages[0].bottom] === 6,
   'ink ' + ruled[rp.pages[0].bottom] + ' at row ' + rp.pages[0].bottom);

head('Something taller than a page has to be cut, but nothing else is');
var huge = band([[1400, 10]].concat(rows(30, 30, 8)), 600);
var hp = audit('huge', huge, 1137, { gutter: 0 });
ok('it is split rather than dropped', hp.pages.length >= 2, hp.pages.length + ' pages');
ok('the first page is a full page of it',
   hp.pages[0].bottom - hp.pages[0].top === 1137,
   String(hp.pages[0].bottom - hp.pages[0].top));

head('A page is not ended early just because a gap is near the top');
var early = band([[40, 6], [1060, 10]].concat(rows(20, 30, 8)), 400);
var ep = P.planFromInk(early, 1137, { gutter: 0 });
ok('the early gap is passed over', ep.pages[0].bottom > 1000,
   'ends at ' + ep.pages[0].bottom);
audit('early', early, 1137, { gutter: 0 });

head('A blank band ends the run');
var blank = [];
for (var q = 0; q < 2000; q++) blank.push(0);
var bp = P.planFromInk(blank, 1137, { gutter: 0 });
eq('no pages', bp.pages.length, 0);
eq('and it counts as the end', bp.atEnd, true);

head('Leading blank does not become a page of whitespace');
var lead = band([[0, 500]].concat(rows(10, 30, 8)), 600);
var lp2 = P.planFromInk(lead, 1137, { gutter: 0 });
ok('the first page starts at the first ink', lp2.pages[0].top === 500,
   String(lp2.pages[0].top));

head('Degenerate input is refused rather than looped over');
eq('no page height', P.planFromInk(band(rows(5, 30, 8)), 0, {}).pages.length, 0);
eq('no rows', P.planFromInk([], 1137, {}).pages.length, 0);

head('The real geometry');
var G = P.geometry();
ok('a page holds about 1137 css px', Math.abs(G.pageCss - 1137.158) < 0.01,
   G.pageCss.toFixed(3));
eq('which is 2274 rows at scale 2', G.pageRows, 2274);
ok('the margin leaves 190mm of content', P.PAGE.w - P.PAGE.margin * 2 === 190, '');
ok('a band is at least two pages', G.bandCss >= G.pageCss * 2,
   G.bandCss + ' css px');
ok('and stays inside the pixel budget',
   G.bandCss * P.CSS_W * P.SCALE * P.SCALE <= P.BAND_PX,
   (G.bandCss * P.CSS_W * 4 / 1e6).toFixed(1) + ' Mpx of ' + (P.BAND_PX / 1e6));
ok('the gutter tolerance is a few pixels, not a line of text',
   G.gutter >= 6 && G.gutter <= 20, String(G.gutter));

head('A colour string becomes three numbers');
eq('rgb()', P.rgb('rgb(18, 24, 38)').join(','), '18,24,38');
eq('rgba()', P.rgb('rgba(255, 255, 255, 0.9)').join(','), '255,255,255');
eq('nonsense falls back to white', P.rgb('transparent').join(','), '255,255,255');
