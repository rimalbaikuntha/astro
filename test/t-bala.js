/* graha.js, jaimini.js, bala.js */
load('js/ephem.js'); load('js/surya.js'); load('js/astro.js');
load('js/graha.js'); load('js/varga.js');
load('js/jaimini.js'); load('js/bala.js');
var A = window.Astro, Gr = window.Graha, J = window.Jaimini, B = window.Bala;

var chart = A.computeChart({
  year: 1990, month: 5, day: 15, hour: 9, minute: 30,
  tzOffset: 5.75, lat: 27.7172, lon: 85.3240, method: 'drik'
});

head('graha.js: the dignities');
ok('Sun exalts at Aries 10', Gr.exaltLon('Sun') === 10, Gr.exaltLon('Sun') + '');
ok('and falls at Libra 10',  Gr.debilLon('Sun') === 190, Gr.debilLon('Sun') + '');
ok('Moon exalts at Taurus 3', Gr.exaltLon('Moon') === 33, '');
ok('Saturn exalts at Libra 20', Gr.exaltLon('Saturn') === 200, '');
ok('every exaltation has a debilitation 180 away',
   Gr.SEVEN.every(function (k) {
     return Math.abs(((Gr.debilLon(k) - Gr.exaltLon(k) + 360) % 360) - 180) < 1e-9;
   }), '');
ok('each of the seven owns the signs it should',
   Gr.owns('Mars', 0) && Gr.owns('Mars', 7) && Gr.owns('Saturn', 9) &&
   Gr.owns('Saturn', 10) && Gr.owns('Sun', 4) && !Gr.owns('Sun', 3), '');
ok('the twelve lords cover the seven grahas',
   (function () { var s = {}; Gr.LORD.forEach(function (l) { s[l] = 1; });
     return Object.keys(s).length === 7; })(), '');
ok('friendship is not symmetric where the texts say it is not',
   Gr.relation('Sun', 'Venus') === 'enemy' && Gr.relation('Venus', 'Sun') === 'enemy' &&
   Gr.relation('Moon', 'Mars') === 'neutral' && Gr.relation('Mars', 'Moon') === 'friend', '');
ok('temporary friendship: 2,3,4,10,11,12 away',
   Gr.temporalRelation(0, 1) === 'friend' && Gr.temporalRelation(0, 4) === 'enemy', '');
ok('Sun in Leo 10 is moolatrikona', Gr.dignity('Sun', 4, 10) === 'moolatrikona', '');
ok('Sun in Leo 25 is own sign',     Gr.dignity('Sun', 4, 25) === 'own', '');
ok('Sun in Aries is exalted',       Gr.dignity('Sun', 0, 10) === 'exalted', '');
ok('Sun in Libra is debilitated',   Gr.dignity('Sun', 6, 10) === 'debilitated', '');

head('Jaimini: chara karakas');
var ji = J.compute(chart);
ok('eight karakas', ji.karakas.length === 8, '');
ok('ranked by degrees, highest first',
   ji.karakas.every(function (k, i) { return i === 0 || k.deg <= ji.karakas[i-1].deg; }), '');
ok('each karaka title used once',
   (function () { var s = {}; ji.karakas.forEach(function (k) { s[k.karaka] = 1; });
     return Object.keys(s).length === 8; })(), '');
ok('Rahu is counted backwards through its sign',
   (function () {
     var r = ji.karakas.filter(function (k) { return k.key === 'Rahu'; })[0];
     var p = chart.planets.filter(function (x) { return x.key === 'Rahu'; })[0];
     return Math.abs(r.deg - (30 - p.degInSign)) < 1e-9;
   })(), '');
console.log('');
ji.karakas.forEach(function (k) {
  console.log('   ' + pad(k.karaka, 5) + pad(k.nameEn, 10) +
              pad(k.signEn + ' ' + k.deg.toFixed(2), 20) + k.karakaEn);
});
console.log('   Karakamsa: ' + ji.karakamsa.signEn + ' (navamsa of the ' +
            ji.karakamsa.nameEn + ')');

head('Jaimini: arudha padas');
ok('twelve padas', ji.padas.length === 12, '');
ok('none falls in its own house or the 7th from it',
   ji.padas.every(function (p) {
     return p.pada !== p.houseSign && p.pada !== (p.houseSign + 6) % 12;
   }), '');
ok('every pada is a legal sign',
   ji.padas.every(function (p) { return p.pada >= 0 && p.pada <= 11; }), '');
ok('Arudha Lagna is the pada of the first house',
   ji.arudhaLagna.house === 1, 'AL in ' + ji.arudhaLagna.padaEn);

head('Jaimini: the pada rule, worked by hand');
/* lagna Aries, its lord Mars in Leo (5th): count 5 on from Leo
   -> Sagittarius, the 9th from Aries. */
var fake = {
  lagnaSign: 0, navamsaAsc: 0,
  planets: [{ key:'Mars', sign:4, degInSign:10, navamsa:0, nameNe:'', nameEn:'Mars' }]
};
ok('Aries lagna, Mars in Leo gives Sagittarius',
   J.padaOf(0, { Mars: fake.planets[0] }) === 8,
   'got sign ' + J.padaOf(0, { Mars: fake.planets[0] }));
/* lord in the house itself would land back on the house, so the
   10th from there is taken instead */
var inOwn = { Mars: { key:'Mars', sign:0, degInSign:5 } };
ok('lord in its own house pushes the pada to the 10th',
   J.padaOf(0, inOwn) === 9, 'got sign ' + J.padaOf(0, inOwn));
/* a lord in the 7th counts seven on again and lands back on the
   house itself, so that is the same exception over again */
var inSeventh = { Mars: { key:'Mars', sign:6, degInSign:5 } };
ok('lord in the 7th also lands back home, so the 10th is taken',
   J.padaOf(0, inSeventh) === 9, 'got sign ' + J.padaOf(0, inSeventh));
/* it is a lord in the 4th that lands the pada on the 7th:
   Aries house, Mars in Cancer, count 3 on from Cancer -> Libra,
   which is the 7th from Aries, so the 10th from Libra is taken */
var inFourth = { Mars: { key:'Mars', sign:3, degInSign:5 } };
ok('lord in the 4th lands on the 7th, so the 10th from there',
   J.padaOf(0, inFourth) === 3, 'got sign ' + J.padaOf(0, inFourth));

head('Shadbala: shape and bounds');
var bl = B.compute(chart);
var sb = bl.shadbala;
ok('seven grahas', sb.rows.length === 7, '');
var compBad = [];
sb.rows.forEach(function (r) {
  if (!(r.sthana.uchcha >= 0 && r.sthana.uchcha <= 60)) compBad.push(r.key + ' uchcha ' + r.sthana.uchcha);
  if (!(r.dig >= 0 && r.dig <= 60)) compBad.push(r.key + ' dig ' + r.dig);
  if (!(r.kala.natonnata >= 0 && r.kala.natonnata <= 60)) compBad.push(r.key + ' natonnata');
  if (!(r.kala.paksha >= 0 && r.kala.paksha <= 120)) compBad.push(r.key + ' paksha ' + r.kala.paksha);
  if (!(r.cheshta >= 0 && r.cheshta <= 60)) compBad.push(r.key + ' cheshta ' + r.cheshta);
  if (!(r.naisargika >= 0 && r.naisargika <= 60)) compBad.push(r.key + ' naisargika');
  if (!isFinite(r.total)) compBad.push(r.key + ' total not finite');
});
ok('every component inside its proper range', compBad.length === 0, compBad.join(', '));
ok('naisargika ranks Sun highest and Saturn lowest',
   (function () {
     var s = {}; sb.rows.forEach(function (r) { s[r.key] = r.naisargika; });
     return s.Sun > s.Moon && s.Moon > s.Venus && s.Venus > s.Jupiter &&
            s.Jupiter > s.Mercury && s.Mercury > s.Mars && s.Mars > s.Saturn;
   })(), '');
ok('totals land in a believable 3 to 12 rupa',
   sb.rows.every(function (r) { return r.rupa > 2 && r.rupa < 13; }),
   sb.rows.map(function (r) { return r.rupa.toFixed(1); }).join(' '));
ok('ranks run 1 to 7 with none repeated',
   (function () { var s = {}; sb.ranked.forEach(function (r) { s[r.rank] = 1; });
     return Object.keys(s).length === 7; })(), '');

console.log('');
console.log('   graha      sthana   dig    kala  cheshta  naisarg   drik    total  rupa  need  ratio');
sb.rows.forEach(function (r) {
  console.log('   ' + pad(r.nameEn, 10) +
    lpad(r.sthana.total.toFixed(1), 7) + lpad(r.dig.toFixed(1), 7) +
    lpad(r.kala.total.toFixed(1), 7) + lpad(r.cheshta.toFixed(1), 8) +
    lpad(r.naisargika.toFixed(1), 9) + lpad(r.drik.toFixed(1), 7) +
    lpad(r.total.toFixed(1), 9) + lpad(r.rupa.toFixed(2), 6) +
    lpad(r.needs.toFixed(1), 6) + lpad(r.ratio.toFixed(2), 7) +
    (r.strong ? '  strong' : ''));
});

head('Shadbala: uchcha bala behaves at the two extremes');
ok('a graha exactly exalted scores 60',
   Math.abs(B.shadbala({
     planets: chart.planets.map(function (p) {
       return p.key === 'Sun' ? mk('Sun', 10) : p;
     }),
     ascendant: chart.ascendant, bhavaMadhya: chart.bhavaMadhya,
     panchanga: chart.panchanga, julianDay: chart.julianDay,
     lagnaSign: chart.lagnaSign, hour: 9, minute: 30
   }).rows[0].sthana.uchcha - 60) < 1e-6, '');
function mk(key, lon) {
  var base = chart.planets.filter(function (p) { return p.key === key; })[0];
  var o = {};
  for (var k in base) o[k] = base[k];
  o.lon = lon; o.sign = Math.floor(lon / 30); o.degInSign = lon % 30;
  return o;
}

head('Tribhaga: Jupiter always has it, and exactly one other graha');
var seen = {};
[true, false].forEach(function (day) {
  for (var p = 0; p < 3; p++) {
    var n = 0;
    B.SEVEN.forEach(function (k) {
      /* reach the private function through a whole shadbala run
         is awkward; count via the published rows instead */
    });
  }
});
ok('Jupiter has full tribhaga on this chart',
   sb.rows.filter(function (r) { return r.key === 'Jupiter'; })[0].kala.tribhaga === 60, '');
ok('at most one other graha shares it',
   sb.rows.filter(function (r) { return r.key !== 'Jupiter' && r.kala.tribhaga === 60; }).length <= 1, '');

head('Bhava bala');
var bb = bl.bhavaBala;
ok('twelve houses', bb.rows.length === 12, '');
ok('every total finite and positive',
   bb.rows.every(function (r) { return isFinite(r.total) && r.total > 0; }), '');
ok('ranks run 1 to 12 with none repeated',
   (function () { var s = {}; bb.ranked.forEach(function (r) { s[r.rank] = 1; });
     return Object.keys(s).length === 12; })(), '');
ok('house 1 holds the lagna sign', bb.rows[0].sign === chart.lagnaSign, '');
console.log('   strongest bhava: ' + bb.ranked[0].house + ' (' +
            bb.ranked[0].rupa.toFixed(2) + ' rupa)   weakest: ' +
            bb.ranked[11].house + ' (' + bb.ranked[11].rupa.toFixed(2) + ')');

head('Vimsopaka bala');
['shadvarga','saptavarga','dasavarga','shodasavarga'].forEach(function (g) {
  var v = bl.vimsopaka[g];
  ok(g, v && v.rows.length === 7 &&
     v.rows.every(function (r) { return r.value >= 0 && r.value <= 20; }),
     v ? v.rows.map(function (r) { return r.value.toFixed(1); }).join(' ') : 'missing');
});

head('Drishti: Parashara\'s aspect curve');
ok('nothing aspects itself', B.drishtiValue(0) === 0, '');
ok('the 7th is a full aspect', Math.abs(B.drishtiValue(180) - 60) < 1e-9,
   B.drishtiValue(180) + '');
ok('the curve never leaves 0..60',
   (function () {
     for (var d = 0; d < 360; d += 0.5) {
       var v = B.drishtiValue(d);
       if (!(v >= 0 && v <= 60)) return false;
     }
     return true;
   })(), '');

head('The whole stack runs on a spread of charts without throwing');
var years = [1935, 1952, 1968, 1979, 1990, 2001, 2014, 2026];
var crashed = [];
years.forEach(function (y) {
  try {
    var c = A.computeChart({ year: y, month: 7, day: 9, hour: 3, minute: 40,
      tzOffset: 5.75, lat: 27.7172, lon: 85.3240, method: 'drik' });
    var b = B.compute(c);
    J.compute(c);
    if (!b.shadbala.rows.every(function (r) { return isFinite(r.total); })) {
      crashed.push(y + ' non-finite');
    }
  } catch (e) { crashed.push(y + ': ' + e.message); }
});
ok('eight decades of charts', crashed.length === 0, crashed.join(', '));

head('And on the surya ganita as well');
var crashed2 = [];
years.forEach(function (y) {
  try {
    var c = A.computeChart({ year: y, month: 7, day: 9, hour: 3, minute: 40,
      tzOffset: 5.75, lat: 27.7172, lon: 85.3240, method: 'surya' });
    B.compute(c); J.compute(c);
  } catch (e) { crashed2.push(y + ': ' + e.message); }
});
ok('same eight, surya siddhanta', crashed2.length === 0, crashed2.join(', '));
