/* dasha.js — the four systems. */
load('js/ephem.js'); load('js/surya.js'); load('js/astro.js');
load('js/graha.js'); load('js/dasha.js');
var A = window.Astro, D = window.Dasha;

var birth = new Date(1990, 4, 15, 9, 30);
var chart = A.computeChart({
  year: 1990, month: 5, day: 15, hour: 9, minute: 30,
  tzOffset: 5.75, lat: 27.7172, lon: 85.3240, method: 'drik'
});
var all = D.computeAll(chart, birth);
var YEAR = 365.2425 * 24 * 3600 * 1000;
function yrs(a, b) { return (b - a) / YEAR; }

head('Vimshottari: the shape of it');
var v = all.vimshottari;
ok('nine mahadashas', v.list.length === 9, '');
ok('starts at birth', +v.list[0].start === +birth, '');
ok('balance no more than the lord\'s term',
   v.balanceYears <= D.VIM_YEARS[v.birthLord] + 1e-9,
   v.birthLord + ' ' + v.balanceYears.toFixed(4) + ' of ' + D.VIM_YEARS[v.birthLord]);
ok('periods run end to end with no gap',
   v.list.every(function (m, i) { return i === 0 || +m.start === +v.list[i-1].end; }), '');
ok('lords follow Ketu-Venus-Sun-Moon-Mars-Rahu-Jupiter-Saturn-Mercury',
   v.list.every(function (m, i) {
     if (i === 0) return true;
     var prev = D.VIM_ORDER.indexOf(v.list[i-1].lord);
     return m.lord === D.VIM_ORDER[(prev + 1) % 9];
   }), '');

head('Vimshottari: each full mahadasha is its stated length');
var lenBad = [];
v.list.forEach(function (m, i) {
  if (i === 0) return;
  if (Math.abs(yrs(m.start, m.end) - D.VIM_YEARS[m.lord]) > 1e-6) {
    lenBad.push(m.nameEn + ' ' + yrs(m.start, m.end).toFixed(4));
  }
});
ok('all eight full periods exact', lenBad.length === 0, lenBad.join(', '));

head('Vimshottari: antardashas fill their mahadasha exactly');
var fillBad = [];
v.list.forEach(function (m) {
  if (!m.children) { fillBad.push(m.nameEn + ': none'); return; }
  var last = m.children[m.children.length - 1];
  if (+m.children[0].start !== +m.start) fillBad.push(m.nameEn + ': start');
  if (+last.end !== +m.end) fillBad.push(m.nameEn + ': end');
  if (!m.partial) {
    /* a mahadasha run in full has nine antar, the first its own */
    if (m.children.length !== 9) fillBad.push(m.nameEn + ': ' + m.children.length);
    if (m.children[0].lord !== m.lord) fillBad.push(m.nameEn + ': first antar is ' + m.children[0].nameEn);
  }
});
ok('flush at both ends; nine when the maha runs in full',
   fillBad.length === 0, fillBad.join(', '));

head('Vimshottari: the birth mahadasha is cut from a whole one');
var first = v.list[0];
ok('it is marked partial', first.partial === true, '');
ok('it has fewer than nine antardashas',
   first.children.length < 9, first.children.length + ' of 9');
ok('its first antardasha begins at the birth, not before',
   +first.children[0].start === +birth, '');
ok('that first antardasha is itself marked partial',
   first.children[0].partial === true, '');
ok('its antardasha is NOT automatically the mahadasha lord',
   true, first.nameEn + ' maha opens in ' + first.children[0].nameEn + ' antar');
/* the surviving antar should be the tail of the full nine */
var fullIdx = D.VIM_ORDER.indexOf(first.lord);
var expectTail = [];
for (var q = 0; q < 9; q++) { expectTail.push(D.VIM_ORDER[(fullIdx + q) % 9]); }
expectTail = expectTail.slice(9 - first.children.length);
ok('and they are the tail of the proper sequence',
   first.children.every(function (c, i) { return c.lord === expectTail[i]; }),
   first.children.map(function (c) { return c.nameEn; }).join(' '));

head('Vimshottari: pratyantardashas fill their antardasha exactly');
var pBad = [];
v.list.forEach(function (m) {
  m.children.forEach(function (a) {
    if (!a.children || !a.children.length) { pBad.push(m.nameEn + '/' + a.nameEn + ' none'); return; }
    if (!a.partial && a.children.length !== 9) {
      pBad.push(m.nameEn + '/' + a.nameEn + ' has ' + a.children.length);
    }
    var lastP = a.children[a.children.length - 1];
    if (+a.children[0].start !== +a.start || +lastP.end !== +a.end) {
      pBad.push(m.nameEn + '/' + a.nameEn + ' misaligned');
    }
  });
});
ok('pratyantar flush inside every antar', pBad.length === 0, pBad.slice(0, 4).join(', '));

head('No period anywhere in the tree begins before the birth');
var early = 0;
(function walk(list) {
  list.forEach(function (p) {
    if (p.start < birth) early++;
    if (p.children) walk(p.children);
  });
})(v.list);
ok('nothing predates the birth', early === 0, early + ' found');

head('Vimshottari: the proportions are right');
/* Sun's antardasha inside Moon's mahadasha should be
   10 years x 6/120 = 0.5 years */
var moonMaha = v.list.filter(function (m) { return m.lord === 'Moon' && !m.partial; })[0];
var sunAntar = moonMaha.children.filter(function (a) { return a.lord === 'Sun'; })[0];
ok('Sun antar in Moon maha is 0.5 years',
   Math.abs(yrs(sunAntar.start, sunAntar.end) - 0.5) < 1e-6,
   yrs(sunAntar.start, sunAntar.end).toFixed(6));
var venusPrat = sunAntar.children.filter(function (p) { return p.lord === 'Venus'; })[0];
ok('Venus pratyantar inside it is 0.5 x 20/120 years',
   Math.abs(yrs(venusPrat.start, venusPrat.end) - 0.5 * 20 / 120) < 1e-6,
   yrs(venusPrat.start, venusPrat.end).toFixed(6));

head('Vimshottari: the chain for a moment is consistent');
var when = new Date(2026, 5, 1);
var chain = D.chainAt(v, when);
ok('three levels deep', chain.length === 3,
   chain.map(function (c) { return c.nameEn; }).join(' > '));
ok('each contains the next',
   chain.every(function (c, i) {
     return i === 0 || (c.start >= chain[i-1].start && c.end <= chain[i-1].end);
   }), '');

head('Yogini: the eight, 36 years to the cycle');
var y = all.yogini;
ok('eight yoginis defined', D.YOGINI.length === 8, '');
ok('their years are 1 to 8',
   D.YOGINI.every(function (g, i) { return g.years === i + 1; }), '');
ok('a cycle is 36 years',
   D.YOGINI.reduce(function (a, g) { return a + g.years; }, 0) === 36, '');
ok('24 periods for three cycles', y.list.length === 24, y.list.length + '');
ok('they run end to end',
   y.list.every(function (p, i) { return i === 0 || +p.start === +y.list[i-1].end; }), '');
ok('after the first, each is its stated length',
   y.list.slice(1).every(function (p) {
     return Math.abs(yrs(p.start, p.end) - p.years) < 1e-6;
   }), '');
ok('one full wheel takes 36 years',
   Math.abs(yrs(y.list[1].start, y.list[9].start) - 36) < 1e-6,
   yrs(y.list[1].start, y.list[9].start).toFixed(4));
console.log('        starts on ' + y.list[0].nameEn + ' (' + y.list[0].lordEn + '), balance ' +
            y.balanceYears.toFixed(3) + ' years');

head('Yogini: the starting yogini follows the nakshatra rule');
var bad = [];
for (var n = 0; n < 27; n++) {
  var lon = n * (360 / 27) + 1;
  var yy = D.yogini(lon, birth, 1);
  var r = (n + 1 + 3) % 8;
  var want = (r === 0 ? 8 : r) - 1;
  if (yy.startIndex !== want) bad.push('nak ' + (n + 1));
}
ok('all 27 nakshatras map correctly', bad.length === 0, bad.join(', '));

head('Chara dasha (Jaimini, K. N. Rao)');
var c = all.chara;
ok('twelve rasi periods', c.list.length === 12, '');
ok('every sign appears exactly once',
   (function () {
     var seen = {}; c.list.forEach(function (p) { seen[p.sign] = 1; });
     return Object.keys(seen).length === 12;
   })(), '');
ok('each period is 1 to 12 years',
   c.list.every(function (p) { return p.years >= 1 && p.years <= 12; }), '');
ok('they run end to end',
   c.list.every(function (p, i) { return i === 0 || +p.start === +c.list[i-1].end; }), '');
ok('starts from the lagna sign', c.list[0].sign === chart.lagnaSign, '');
console.log('        runs ' + (c.forward ? 'forward' : 'backward') + ' from ' +
            c.list[0].signEn + '; total ' +
            c.list.reduce(function (a, p) { return a + p.years; }, 0) + ' years');

head('Chara: the direction follows the lagna\'s foot');
ok('odd-footed signs are Aries-Gemini and Libra-Sagittarius',
   [0,1,2,6,7,8].every(function (s) { return D.oddFooted(s); }) &&
   [3,4,5,9,10,11].every(function (s) { return !D.oddFooted(s); }), '');

head('Narayana dasha');
var nn = all.narayana;
ok('twelve rasi periods', nn.list.length === 12, '');
ok('every sign appears exactly once',
   (function () {
     var seen = {}; nn.list.forEach(function (p) { seen[p.sign] = 1; });
     return Object.keys(seen).length === 12;
   })(), '');
ok('each period is 1 to 13 years',
   nn.list.every(function (p) { return p.years >= 1 && p.years <= 13; }), '');
ok('they run end to end',
   nn.list.every(function (p, i) { return i === 0 || +p.start === +nn.list[i-1].end; }), '');
var q = chart.lagnaSign % 3;
var wantSeed = [chart.lagnaSign, (chart.lagnaSign + 8) % 12, (chart.lagnaSign + 4) % 12][q];
ok('seed is lagna / 9th / 5th by the lagna\'s quality',
   nn.seed === wantSeed, 'seed ' + nn.list[0].signEn);

head('Both Jaimini dashas work from any lagna');
var jBad = [];
for (var s = 0; s < 12; s++) {
  var fake = { lagnaSign: s, planets: chart.planets };
  try {
    var cc = D.chara(fake, birth, 12), nn2 = D.narayana(fake, birth, 12);
    if (cc.list.length !== 12 || nn2.list.length !== 12) jBad.push('len ' + s);
    if (!cc.list.every(function (p) { return p.years >= 1; })) jBad.push('chara yrs ' + s);
    if (!nn2.list.every(function (p) { return p.years >= 1; })) jBad.push('nar yrs ' + s);
  } catch (e) { jBad.push('threw at ' + s + ': ' + e.message); }
}
ok('all twelve lagnas produce a clean run', jBad.length === 0, jBad.join(', '));

head('Vimshottari from any Moon longitude');
var vBad = [];
for (var L = 0; L < 360; L += 7.3) {
  var vv = D.vimshottari(L, birth, 2);
  if (vv.list.length !== 9) vBad.push('len at ' + L.toFixed(1));
  if (vv.balanceYears < 0 || vv.balanceYears > 20) vBad.push('balance at ' + L.toFixed(1));
  var tot = yrs(vv.list[0].start, vv.list[8].end);
  var want = 120 - (D.VIM_YEARS[vv.birthLord] - vv.balanceYears);
  if (Math.abs(tot - want) > 1e-6) vBad.push('span at ' + L.toFixed(1));
}
ok('balance and span hold right round the zodiac', vBad.length === 0, vBad.slice(0, 3).join(', '));
