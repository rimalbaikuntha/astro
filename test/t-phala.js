/* phala.js — it now reads its constants from graha.js, so this
   checks the reading layer still produces sane prose for both
   languages and does not throw on an awkward chart. */
load('js/ephem.js'); load('js/surya.js'); load('js/astro.js');
load('js/graha.js'); load('js/phala.js');
var A = window.Astro, P = window.Phala;

/* phala.js formats one date through Util, which lives in
   store.js along with localStorage; a stub is enough here. */
window.Util = {
  shortDate: function (d) {
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
};

var chart = A.computeChart({
  year: 1990, month: 5, day: 15, hour: 9, minute: 30,
  tzOffset: 5.75, lat: 27.7172, lon: 85.3240, method: 'drik'
});
var input = { date: new Date(1990, 4, 15), hour: 9, minute: 30, name: 'Test' };

head('phala.js still loads and speaks both languages');
['ne', 'en'].forEach(function (lang) {
  var s = P.summary(chart, lang);
  ok(lang + ': summary is prose', s.length > 0 && s.every(function (x) {
    return typeof x === 'string' && x.length > 10; }), s.length + ' lines');

  var g = P.grahaPhala(chart, lang);
  ok(lang + ': nine grahas judged', g.length === 9,
     g.length + '');
  ok(lang + ': each has a name, a dignity and a sentence',
     g.every(function (x) { return x.name && x.dignity && x.text && x.text.length > 10; }), '');

  var y = P.yogas(chart, lang);
  ok(lang + ': yogas are strings', y.every(function (x) { return typeof x === 'string'; }),
     y.length + ' found');

  var f = P.forecast(chart, input, lang, new Date(2026, 0, 1));
  ok(lang + ': forecast is prose', f.length > 0 && f.every(function (x) {
    return typeof x === 'string'; }), f.length + ' lines');
});

head('The dignities it reports agree with graha.js');
var Gr = window.Graha;
var mismatched = [];
P.grahaPhala(chart, 'en').forEach(function (g, i) {
  var p = chart.planets[i];
  var want = Gr.dignity(p.key, p.sign, p.degInSign);
  /* phala.js does not distinguish moolatrikona from own sign */
  if (want === 'moolatrikona') want = 'own';
  if (g.dignity !== want && !(g.dignity === 'none' && want === 'none')) {
    mismatched.push(p.key + ': phala says ' + g.dignity + ', graha says ' + want);
  }
});
ok('no graha judged two different ways', mismatched.length === 0, mismatched.join('; '));

head('It survives a spread of charts in both ganitas');
var bad = [];
[1935, 1960, 1990, 2010, 2026].forEach(function (y) {
  ['drik', 'surya'].forEach(function (m) {
    try {
      var c = A.computeChart({ year: y, month: 2, day: 28, hour: 23, minute: 15,
        tzOffset: 5.75, lat: 27.7172, lon: 85.3240, method: m });
      P.summary(c, 'ne'); P.grahaPhala(c, 'ne'); P.yogas(c, 'ne');
      P.forecast(c, { date: new Date(y, 1, 28), hour: 23, minute: 15 }, 'ne', new Date());
    } catch (e) { bad.push(y + '/' + m + ': ' + e.message); }
  });
});
ok('ten charts, no throw', bad.length === 0, bad.join(', '));
