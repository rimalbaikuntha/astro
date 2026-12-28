/* astro.js — the chart engine, both ganitas. */
load('js/ephem.js');
load('js/surya.js');
load('js/astro.js');
var A = window.Astro;

head('Lahiri ayanamsa against published values');
function ayanAt(y, m, d) {
  return A.ayanamsa(A.dayNumber(y, m, d, 0));
}
function dmsStr(x) {
  var dd = Math.floor(x), mm = (x - dd) * 60;
  return dd + '\u00b0' + mm.toFixed(2) + "'";
}
/* Lahiri's published ayanamsa: 23d51'11" at 2000 Jan 1, rising
   about 50.27" a year. */
near('2000 Jan 1', ayanAt(2000, 1, 1), 23 + 51 / 60 + 11 / 3600, 20);
near('1950 Jan 1', ayanAt(1950, 1, 1), 23 + 09 / 60 + 29 / 3600, 40);
near('2026 Jan 1', ayanAt(2026, 1, 1), 24 + 12 / 60 + 58 / 3600, 40);
console.log('        2026 reads ' + dmsStr(ayanAt(2026, 1, 1)));

head('A chart casts, both ways (Kathmandu, 1990-05-15 09:30)');
function cast(method) {
  return A.computeChart({
    year: 1990, month: 5, day: 15, hour: 9, minute: 30,
    tzOffset: 5.75, lat: 27.7172, lon: 85.3240, method: method
  });
}
var cd = cast('drik'), cs = cast('surya');
ok('drik method tag',  cd.method === 'drik',  cd.method);
ok('surya method tag', cs.method === 'surya', cs.method);
ok('nine planets + lagna', cd.planets.length === 9, cd.planets.length + ' planets');
ok('twelve bhava midpoints', cd.bhavaMadhya.length === 12, '');

console.log('');
console.log('   body        drik sign/deg          surya sign/deg        gap');
for (var i = 0; i < cd.planets.length; i++) {
  var a = cd.planets[i], b = cs.planets[i];
  var g = a.lon - b.lon; while (g > 180) g -= 360; while (g < -180) g += 360;
  console.log('   ' + pad(a.nameEn, 10) +
    pad(a.signEn + ' ' + a.degInSign.toFixed(2), 22) +
    pad(b.signEn + ' ' + b.degInSign.toFixed(2), 22) +
    lpad(g.toFixed(2), 7) + '\u00b0' + (a.retro ? '  R' : ''));
}
console.log('   ' + pad('Lagna', 10) + pad(cd.ascendant.signEn + ' ' + cd.ascendant.degInSign.toFixed(2), 22) +
            pad(cs.ascendant.signEn + ' ' + cs.ascendant.degInSign.toFixed(2), 22));

head('The two ganitas agree where they should');
/* The Surya Siddhanta is a 7th-century model: the Sun agrees
   closely, the Moon within a couple of degrees, Saturn worst. */
function gap(key) {
  var a = cd.planets.filter(function (p) { return p.key === key; })[0];
  var b = cs.planets.filter(function (p) { return p.key === key; })[0];
  var g = a.lon - b.lon; while (g > 180) g -= 360; while (g < -180) g += 360;
  return Math.abs(g);
}
ok('Sun within 0.3 deg',    gap('Sun') < 0.3,    gap('Sun').toFixed(3) + '\u00b0');
ok('Moon within 3 deg',     gap('Moon') < 3,     gap('Moon').toFixed(3) + '\u00b0');
ok('Jupiter within 5 deg',  gap('Jupiter') < 5,  gap('Jupiter').toFixed(3) + '\u00b0');
ok('Saturn within 8 deg',   gap('Saturn') < 8,   gap('Saturn').toFixed(3) + '\u00b0');

head('Daily motion is sane');
var sp = {};
cd.planets.forEach(function (p) { sp[p.key] = p.speed; });
ok('Sun about 1 deg/day',   Math.abs(sp.Sun - 0.9856) < 0.05,  sp.Sun.toFixed(4));
ok('Moon 11 to 15 deg/day', sp.Moon > 11 && sp.Moon < 15.5,    sp.Moon.toFixed(4));
ok('Rahu retrograde',       sp.Rahu < 0,                        sp.Rahu.toFixed(4));
ok('Ketu retrograde',       sp.Ketu < 0,                        sp.Ketu.toFixed(4));
ok('Saturn under 0.14/day', Math.abs(sp.Saturn) < 0.14,         sp.Saturn.toFixed(4));
ok('retro flag matches sign of motion',
   cd.planets.every(function (p) {
     if (p.key === 'Rahu' || p.key === 'Ketu') return p.retro;
     if (p.key === 'Sun' || p.key === 'Moon') return !p.retro;
     return p.retro === (p.speed < 0);
   }), '');

head('The ascendant moves through all twelve signs in a day');
var seen = {};
for (var h = 0; h < 24; h++) {
  var c = A.computeChart({ year: 1990, month: 5, day: 15, hour: h, minute: 0,
    tzOffset: 5.75, lat: 27.7172, lon: 85.3240, method: 'drik' });
  seen[c.lagnaSign] = (seen[c.lagnaSign] || 0) + 1;
}
ok('every sign rises', Object.keys(seen).length === 12,
   Object.keys(seen).length + ' distinct lagnas across 24 hours');

head('Panchanga is self-consistent');
ok('tithi in 1..30', cd.panchanga.tithiNum >= 1 && cd.panchanga.tithiNum <= 30, 'tithi ' + cd.panchanga.tithiNum);
ok('vara named',     !!cd.panchanga.varaEn, cd.panchanga.varaEn);
ok('1990-05-15 was a Tuesday', cd.panchanga.varaEn === 'Tuesday', cd.panchanga.varaEn);

head('Vimshottari balance');
ok('balance under the lord\'s full term',
   cd.dasha.balanceYears <= A.DASHA_YEARS[cd.dasha.birthLord],
   cd.dasha.birthLord + ' ' + cd.dasha.balanceYears.toFixed(3) + ' of ' + A.DASHA_YEARS[cd.dasha.birthLord]);
ok('nine mahadashas', cd.dasha.list.length === 9, '');
var span = (cd.dasha.list[8].end - cd.dasha.list[0].start) / (365.2425 * 86400000);
ok('the nine span 120 years less the elapsed part',
   Math.abs(span - (120 - (A.DASHA_YEARS[cd.dasha.birthLord] - cd.dasha.balanceYears))) < 0.01,
   span.toFixed(3) + ' years');
