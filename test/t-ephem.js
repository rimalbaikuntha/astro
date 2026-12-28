/* ephem.js against Meeus's own printed worked examples, and
   against two total solar eclipses as a physical cross-check. */
load('js/ephem.js');
var E = window.Ephem;

function T_of(jd) { return (jd - 2451545.0) / 36525; }

head('Meeus 47.a  Moon, 1992 April 12.0 TD');
var m = E.moon(T_of(2448724.5));
near('longitude', m.lon, 133.162655, 2);
near('latitude',  m.lat,  -3.229126, 2);
ok('distance', Math.abs(m.dist - 368409.7) < 1.0,
   'got ' + m.dist.toFixed(1) + ' km  want 368409.7 km  diff ' +
   Math.abs(m.dist - 368409.7).toFixed(2) + ' km');

head('Meeus 25.a  Sun, 1992 October 13.0 TD (the abridged method)');
var s = E.sun(T_of(2448908.5));
near('geometric longitude', s.lon, 199.90988, 1);
near('apparent longitude',  s.apparent, 199.90895, 1);
ok('radius vector', Math.abs(s.r - 0.99766) < 1e-5,
   'got ' + s.r.toFixed(8) + '  want 0.99766');
console.log('        (25.b, full VSOP87, prints 199.905989 and 0.99760853:');
console.log('         the 11" and 5e-5 AU gaps are the abridged method itself)');

head('Meeus 22.a  Nutation, 1987 April 10.0 TD');
var n = E.nutation(T_of(2446895.5));
near('nutation in longitude', n.dPsi, -3.788 / 3600, 0.3);
near('nutation in obliquity', n.dEps,  9.443 / 3600, 0.3);
near('mean obliquity', n.eps0, 23 + 26 / 60 + 27.407 / 3600, 0.3);

head('Mean ascending node (Meeus 47.7)');
near('at J2000.0, by definition', E.moon(0).node, 125.0445479, 0.1);

/* ---------- New moon, solved for ----------
   Astronomical new moon is the instant the Sun and the Moon share
   an ecliptic longitude.  Published times are good to the minute,
   so solving for the instant and comparing tests the Sun series,
   the Moon series and DeltaT together, end to end, to about a
   tenth of an arcminute of lunar motion.

   (Note for anyone extending this: at a *total* eclipse the Moon's
   geocentric latitude is NOT near zero -- it runs to 20-30', because
   the observer stands an Earth-radius off centre and lunar parallax
   is about 0.95 deg.  Only the longitude is a usable check.)       */

function jdFromUTC(y, mo, d, h) {
  if (mo <= 2) { y -= 1; mo += 12; }
  var A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (mo + 1))
       + d + B - 1524.5 + h / 24;
}

function elong(jdUT, year) {
  var T = T_of(jdUT + E.deltaT(year) / 86400);   /* civil UT -> dynamical */
  var sep = E.moon(T).lon - E.sun(T).apparent;
  while (sep > 180) sep -= 360; while (sep < -180) sep += 360;
  return sep;
}

/* find the new moon near a guess, by bisection on the elongation */
function newMoon(year, mo, d, guessH) {
  var lo = jdFromUTC(year, mo, d, guessH - 6),
      hi = jdFromUTC(year, mo, d, guessH + 6), mid;
  for (var i = 0; i < 60; i++) {
    mid = (lo + hi) / 2;
    if (elong(lo, year) * elong(mid, year) <= 0) hi = mid; else lo = mid;
  }
  return (lo + hi) / 2;
}

function checkNewMoon(label, y, mo, d, wantH, wantM) {
  var jd = newMoon(y, mo, d, wantH + wantM / 60);
  var wantJd = jdFromUTC(y, mo, d, wantH + wantM / 60);
  var diffMin = (jd - wantJd) * 24 * 60;
  var h = (jd - jdFromUTC(y, mo, d, 0)) * 24;
  var hh = Math.floor(h), mm = (h - hh) * 60;
  head(label);
  ok('instant of conjunction', Math.abs(diffMin) <= 1.5,
     'computed ' + (hh < 10 ? '0' : '') + hh + ':' +
     (mm < 10 ? '0' : '') + mm.toFixed(1) + ' UT   published ' +
     wantH + ':' + (wantM < 10 ? '0' : '') + wantM +
     '   diff ' + diffMin.toFixed(2) + ' min  (tol 1.5)');
}

/* published new-moon times, each the eclipse named */
checkNewMoon('New moon of 2017 Aug 21 (the American total eclipse)', 2017, 8, 21, 18, 30);
checkNewMoon('New moon of 2024 Apr 8 (the American total eclipse)',  2024, 4, 8, 18, 21);
checkNewMoon('New moon of 1999 Aug 11 (the European total eclipse)', 1999, 8, 11, 11, 9);
checkNewMoon('New moon of 1995 Oct 24 (the Indian total eclipse)',   1995, 10, 24, 4, 36);

head('Delta T, against the measured record');
ok('1900', Math.abs(E.deltaT(1900) - (-2.8)) < 2, 'got ' + E.deltaT(1900).toFixed(1) + 's  want about -2.8s');
ok('1950', Math.abs(E.deltaT(1950) - 29.1) < 2,   'got ' + E.deltaT(1950).toFixed(1) + 's  want about 29.1s');
ok('1980', Math.abs(E.deltaT(1980) - 50.5) < 1,   'got ' + E.deltaT(1980).toFixed(1) + 's  want 50.5s');
ok('2000', Math.abs(E.deltaT(2000) - 63.8) < 1,   'got ' + E.deltaT(2000).toFixed(1) + 's  want 63.8s');
ok('2026', Math.abs(E.deltaT(2026) - 69.2) < 1,   'got ' + E.deltaT(2026).toFixed(1) + 's  want about 69.2s');
