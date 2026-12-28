/* ashtakavarga.js — the prastara tables, against their fixed totals. */
load('js/ephem.js'); load('js/surya.js'); load('js/astro.js');
load('js/ashtakavarga.js');
var A = window.Astro, AV = window.Ashtakavarga;

/* BPHS's own totals for each bhinnashtakavarga.  These do not
   depend on the chart at all -- they are a property of the
   tables -- so they catch any mistyped row at once.            */
var WANT = { Sun:48, Moon:49, Mars:39, Mercury:54, Jupiter:56, Venus:52, Saturn:39 };

head('Each table holds the number of bindu BPHS says it does');
var sum = 0;
AV.OWNERS.forEach(function (o) {
  var n = 0;
  AV.CONTRIB.forEach(function (c) { n += AV.BENEFIC[o][c].length; });
  sum += n;
  ok(o, n === WANT[o], 'got ' + n + '  want ' + WANT[o]);
});
ok('the seven together make 337', sum === 337, 'got ' + sum);

head('Every row names legal houses, and names none twice');
var bad = [];
AV.OWNERS.forEach(function (o) {
  AV.CONTRIB.forEach(function (c) {
    var hs = AV.BENEFIC[o][c], seen = {};
    hs.forEach(function (h) {
      if (h < 1 || h > 12) bad.push(o + '/' + c + ' house ' + h);
      if (seen[h]) bad.push(o + '/' + c + ' repeats ' + h);
      seen[h] = 1;
    });
  });
  ok(o + ': eight contributors', AV.CONTRIB.every(function (c) {
    return AV.BENEFIC[o][c] !== undefined; }), '');
});
ok('no illegal or repeated house', bad.length === 0, bad.join(', '));

head('On a real chart the totals come out the same');
var chart = A.computeChart({
  year: 1990, month: 5, day: 15, hour: 9, minute: 30,
  tzOffset: 5.75, lat: 27.7172, lon: 85.3240, method: 'drik'
});
var av = AV.compute(chart);
AV.OWNERS.forEach(function (o) {
  ok(o + ' bhinna total', av.bhinna[o].total === WANT[o],
     'got ' + av.bhinna[o].total + '  want ' + WANT[o]);
});
ok('sarvashtakavarga totals 337', av.sarvaTotal === 337, 'got ' + av.sarvaTotal);

head('Sarva by sign, and the same read as houses');
var line = '   ';
for (var s = 0; s < 12; s++) { line += lpad(av.sarva[s], 4); }
console.log('   sign  ' + line);
line = '   ';
for (s = 0; s < 12; s++) { line += lpad(av.sarvaByHouse[s], 4); }
console.log('   house ' + line);
ok('houses are the signs rotated to the lagna',
   av.sarvaByHouse[0] === av.sarva[chart.lagnaSign], '');
ok('every sign holds 0..56 bindu',
   av.sarva.every(function (v) { return v >= 0 && v <= 56; }), '');

head('A second chart gives different bindu but the same totals');
var c2 = A.computeChart({
  year: 1975, month: 11, day: 2, hour: 23, minute: 5,
  tzOffset: 5.5, lat: 19.0760, lon: 72.8777, method: 'drik'
});
var av2 = AV.compute(c2);
ok('still 337', av2.sarvaTotal === 337, 'got ' + av2.sarvaTotal);
var differs = false;
for (s = 0; s < 12; s++) { if (av.sarva[s] !== av2.sarva[s]) differs = true; }
ok('the distribution is not the same chart to chart', differs, '');

head('A planet\'s bindu in its own sign');
AV.OWNERS.forEach(function (o) {
  var p = chart.planets.filter(function (x) { return x.key === o; })[0];
  ok(o + ' in ' + p.signEn, av.inOwnSign[o] >= 0 && av.inOwnSign[o] <= 8,
     av.inOwnSign[o] + ' bindu');
});
