/* Does shadbala actually discriminate?  If every graha on every
   chart clears its minimum, the strong/weak verdict carries no
   information and the column may as well not be printed. */
load('js/ephem.js'); load('js/surya.js'); load('js/astro.js');
load('js/graha.js'); load('js/varga.js'); load('js/bala.js');
var A = window.Astro, B = window.Bala;

var charts = 0, strongCount = {}, total = {}, minR = {}, maxR = {};
B.SEVEN.forEach(function (k) {
  strongCount[k] = 0; total[k] = 0; minR[k] = 99; maxR[k] = 0;
});

/* a spread over the year, the clock and the globe */
var places = [[27.7172, 85.3240, 5.75], [19.0760, 72.8777, 5.5],
              [51.5074, -0.1278, 0], [40.7128, -74.0060, -5],
              [-33.8688, 151.2093, 10]];
for (var y = 1950; y <= 2020; y += 10) {
  for (var mo = 1; mo <= 12; mo += 3) {
    for (var h = 1; h < 24; h += 7) {
      var p = places[charts % places.length];
      var c = A.computeChart({ year: y, month: mo, day: 14, hour: h, minute: 20,
        tzOffset: p[2], lat: p[0], lon: p[1], method: 'drik' });
      var sb = B.shadbala(c);
      sb.rows.forEach(function (r) {
        if (r.strong) strongCount[r.key]++;
        total[r.key] += r.ratio;
        if (r.ratio < minR[r.key]) minR[r.key] = r.ratio;
        if (r.ratio > maxR[r.key]) maxR[r.key] = r.ratio;
      });
      charts++;
    }
  }
}

head('Shadbala over ' + charts + ' charts');
console.log('');
console.log('   graha        strong      mean ratio   lowest   highest');
B.SEVEN.forEach(function (k) {
  var pct = strongCount[k] / charts * 100;
  console.log('   ' + pad(k, 11) +
    lpad(pct.toFixed(0) + '%', 8) + lpad('(' + strongCount[k] + '/' + charts + ')', 10) +
    lpad((total[k] / charts).toFixed(2), 11) +
    lpad(minR[k].toFixed(2), 9) + lpad(maxR[k].toFixed(2), 10));
});

head('The verdict separates charts rather than passing everything');
var everStrong = 0, everWeak = 0;
B.SEVEN.forEach(function (k) {
  if (strongCount[k] > 0) everStrong++;
  if (strongCount[k] < charts) everWeak++;
});
ok('every graha is strong on some chart', everStrong === 7, everStrong + ' of 7');
ok('every graha is weak on some chart', everWeak === 7, everWeak + ' of 7');

var allStrong = 0;
for (var i = 0; i < 1; i++) { /* recount charts where nothing fell short */ }
/* recompute: how often does a whole chart come out all-strong? */
var allStrongCharts = 0, n = 0;
for (y = 1950; y <= 2020; y += 10) {
  for (mo = 1; mo <= 12; mo += 3) {
    for (h = 1; h < 24; h += 7) {
      var pp = places[n % places.length];
      var cc = A.computeChart({ year: y, month: mo, day: 14, hour: h, minute: 20,
        tzOffset: pp[2], lat: pp[0], lon: pp[1], method: 'drik' });
      if (B.shadbala(cc).rows.every(function (r) { return r.strong; })) allStrongCharts++;
      n++;
    }
  }
}
ok('not every chart comes out all-strong', allStrongCharts < charts,
   allStrongCharts + ' of ' + charts + ' charts had all seven above the minimum');

head('The ranking is always a clean 1..7');
var rankBad = 0;
for (y = 1960; y <= 2000; y += 20) {
  var c2 = A.computeChart({ year: y, month: 6, day: 1, hour: 6, minute: 0,
    tzOffset: 5.75, lat: 27.7172, lon: 85.3240, method: 'drik' });
  var seen = {};
  B.shadbala(c2).ranked.forEach(function (r) { seen[r.rank] = 1; });
  if (Object.keys(seen).length !== 7) rankBad++;
}
ok('no ties or gaps in the ranking', rankBad === 0, '');
