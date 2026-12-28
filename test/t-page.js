/* The page hangs together: every module parses, every i18n key
   the markup and the scripts ask for exists in both languages,
   and every element id the scripts reach for is in the HTML. */

head('Every module parses and registers itself');
var MODULES = [
  ['js/ephem.js',        'Ephem'],
  ['js/surya.js',        'Surya'],
  ['js/astro.js',        'Astro'],
  ['js/graha.js',        'Graha'],
  ['js/varga.js',        'Varga'],
  ['js/ashtakavarga.js', 'Ashtakavarga'],
  ['js/dasha.js',        'Dasha'],
  ['js/jaimini.js',      'Jaimini'],
  ['js/bala.js',         'Bala'],
  ['js/chakra.js',       'Chakra'],
  ['js/nepali.js',       'Nep']
];
MODULES.forEach(function (m) {
  var okLoad = true, err = '';
  try { load(m[0]); } catch (e) { okLoad = false; err = e.message; }
  ok(m[0], okLoad && !!window[m[1]], okLoad ? ('window.' + m[1]) : err);
});

/* geo.js and kundali.js touch the document when they run, but
   not when they load; a stub lets them register. */
window.document = {
  addEventListener: function () {},
  getElementById: function () { return null; },
  querySelectorAll: function () { return []; },
  createElement: function () { return { style: {}, classList: { toggle: function () {} } }; }
};
window.localStorage = { getItem: function () { return null; }, setItem: function () {} };
['js/geo.js', 'js/i18n.js'].forEach(function (f) {
  var okLoad = true, err = '';
  try { load(f); } catch (e) { okLoad = false; err = e.message; }
  ok(f, okLoad, err);
});

/* ---------- the dictionaries ---------- */
var src = read('js/i18n.js');

function keysOf(section) {
  /* pull the quoted keys out of one half of the STR object */
  var start = src.indexOf('\n    ' + section + ': {');
  if (start < 0) return null;
  var rest = src.slice(start);
  var endMarker = (section === 'ne') ? '\n    en: {' : '\n  };';
  var end = rest.indexOf(endMarker);
  var body = end > 0 ? rest.slice(0, end) : rest;
  /* several keys share a line in places, so this must not anchor
     to the start of one: a key is a quoted string followed by a
     colon, preceded by a line start or by ", " */
  var out = {}, re = /(?:^|[\s{,])'([a-zA-Z][\w.]*)'\s*:/gm, m;
  while ((m = re.exec(body)) !== null) { out[m[1]] = true; }
  return out;
}

var NE = keysOf('ne'), EN = keysOf('en');

head('Nepali and English carry the same keys');
ok('both dictionaries found', !!NE && !!EN,
   (NE ? Object.keys(NE).length : 0) + ' ne, ' + (EN ? Object.keys(EN).length : 0) + ' en');

var missingEn = Object.keys(NE).filter(function (k) { return !EN[k]; });
var missingNe = Object.keys(EN).filter(function (k) { return !NE[k]; });
ok('nothing in Nepali is missing from English', missingEn.length === 0, missingEn.join(', '));
ok('nothing in English is missing from Nepali', missingNe.length === 0, missingNe.join(', '));

/* ---------- the markup ---------- */
var html = read('index.html');

head('Every data-i18n key in index.html is defined');
var used = {}, m2, re2 = /data-i18n(?:-html)?="([^"]+)"/g;
while ((m2 = re2.exec(html)) !== null) { used[m2[1]] = true; }
var undef = Object.keys(used).filter(function (k) { return !NE[k] || !EN[k]; });
ok(Object.keys(used).length + ' keys used in the markup', undef.length === 0, undef.join(', '));

head('Every data-i18n-attr key is defined too');
var usedAttr = {}, m3, re3 = /data-i18n-attr="([^"]+)"/g;
while ((m3 = re3.exec(html)) !== null) {
  m3[1].split(/[;,]/).forEach(function (pair) {
    var k = pair.split(':')[1];
    if (k) usedAttr[k.trim()] = true;
  });
}
var undefAttr = Object.keys(usedAttr).filter(function (k) { return !NE[k] || !EN[k]; });
ok(Object.keys(usedAttr).length + ' attribute keys', undefAttr.length === 0, undefAttr.join(', '));

head('Every T(...) key the scripts ask for is defined');
['js/kundali.js', 'js/rashifal.js', 'js/booking.js', 'js/main.js'].forEach(function (f) {
  var s = read(f);
  var keys = {}, m4, re4 = /\bT\('([^']+)'\)/g;
  while ((m4 = re4.exec(s)) !== null) { keys[m4[1]] = true; }
  var bad = Object.keys(keys).filter(function (k) { return !NE[k] || !EN[k]; });
  ok(f + ' (' + Object.keys(keys).length + ' keys)', bad.length === 0, bad.join(', '));
});

head('Every element id the scripts reach for is in the markup');
var ids = {}, m5, re5 = /id="([^"]+)"/g;
while ((m5 = re5.exec(html)) !== null) { ids[m5[1]] = true; }
/* ids the scripts build at run time, which cannot be matched literally */
var DYNAMIC = { 'k-pane-': 1 };
['js/kundali.js'].forEach(function (f) {
  var s = read(f);
  var want = {}, m6, re6 = /getElementById\('([^']+)'\)/g;
  while ((m6 = re6.exec(s)) !== null) { want[m6[1]] = true; }
  var bad = Object.keys(want).filter(function (k) { return !ids[k] && !DYNAMIC[k]; });
  ok(f + ' (' + Object.keys(want).length + ' ids)', bad.length === 0, bad.join(', '));
});
/* the four dasha panes are built from a prefix */
['vimshottari', 'yogini', 'chara', 'narayana'].forEach(function (k) {
  ok('pane k-pane-' + k + ' exists', !!ids['k-pane-' + k], '');
});

head('Every script the page loads is a file that exists');
var scripts = [], m7, re7 = /<script src="([^"]+)"><\/script>/g;
while ((m7 = re7.exec(html)) !== null) { scripts.push(m7[1]); }
var missing = scripts.filter(function (p) {
  try { read(p); return false; } catch (e) { return true; }
});
ok(scripts.length + ' scripts', missing.length === 0, missing.join(', '));

head('They are loaded in an order that satisfies their dependencies');
/* graha.js must precede the three that read its constants, and
   ephem/surya must precede astro */
function pos(p) { return scripts.indexOf(p); }
ok('ephem before astro', pos('js/ephem.js') < pos('js/astro.js'), '');
ok('surya before astro', pos('js/surya.js') < pos('js/astro.js'), '');
ok('graha before dasha', pos('js/graha.js') < pos('js/dasha.js'), '');
ok('graha before jaimini', pos('js/graha.js') < pos('js/jaimini.js'), '');
ok('graha before bala', pos('js/graha.js') < pos('js/bala.js'), '');
ok('graha before phala', pos('js/graha.js') < pos('js/phala.js'), '');
ok('varga before bala', pos('js/varga.js') < pos('js/bala.js'), '');
ok('nepali before geo', pos('js/nepali.js') < pos('js/geo.js'), '');
ok('chakra before kundali', pos('js/chakra.js') < pos('js/kundali.js'), '');
ok('pdfart before pdf', pos('js/pdfart.js') < pos('js/pdf.js'), '');
ok('every engine module before kundali',
   ['js/varga.js','js/dasha.js','js/bala.js','js/jaimini.js','js/ashtakavarga.js','js/geo.js']
     .every(function (p) { return pos(p) >= 0 && pos(p) < pos('js/kundali.js'); }), '');

head('The stylesheet defines the custom properties the new rules use');
var css = read('css/style.css');
var usedVars = {}, m8, re8 = /var\((--[a-z0-9-]+)/g;
while ((m8 = re8.exec(css)) !== null) { usedVars[m8[1]] = true; }
var declared = {}, m9, re9 = /\n\s*(--[a-z0-9-]+)\s*:/g;
while ((m9 = re9.exec(css)) !== null) { declared[m9[1]] = true; }
var undeclared = Object.keys(usedVars).filter(function (v) { return !declared[v]; });
ok(Object.keys(usedVars).length + ' custom properties used', undeclared.length === 0,
   undeclared.join(', '));

/* The PDF restates the whole palette rather than inheriting it,
   because a reader on the dark theme would otherwise be handed
   forty sheets of solid ink.  A colour added to :root and
   forgotten here is exactly that bug coming back, so the two
   lists are compared. */
head('The PDF palette covers every colour the site theme sets');
function paletteOf(sel) {
  var at = css.indexOf(sel);
  var end = css.indexOf('}', at);
  var names = {}, mm, re = /(--[a-z0-9-]+)\s*:/g;
  var body = css.slice(at, end);
  while ((mm = re.exec(body)) !== null) names[mm[1]] = true;
  return names;
}
var root = paletteOf(':root {'), pdfPal = paletteOf('.pdf-doc {');
var colourish = Object.keys(root).filter(function (v) {
  return !/^--(font|track|lead|shadow|radius|wrap)/.test(v);
});
var uncovered = colourish.filter(function (v) { return !pdfPal[v]; });
ok(colourish.length + ' theme colours, all restated for paper',
   uncovered.length === 0, uncovered.join(', '));

/* js/pdf.js finds the gaps between blocks by looking for rows
   of the page's own colour, and keeps a heading with what it
   heads by tinting the pair so there is no such row inside it.
   The tint therefore has to differ from the paper by more than
   inkProfile's tolerance of 4 on some channel — and by as
   little else as possible, since it is meant to be invisible. */
head('The keep-together tint is faint but not invisible to the page plan');
function chan(h) {
  return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16),
          parseInt(h.substr(5, 2), 16)];
}
var paperHex = /--surface:\s*(#[0-9a-f]{6})/i.exec(css.slice(css.indexOf('.pdf-doc {')));
var keepHex = /\.pdf-doc \.pdf-keep \{ background: (#[0-9a-f]{6})/i.exec(css);
ok('both colours are declared', !!paperHex && !!keepHex,
   (paperHex && paperHex[1]) + ' vs ' + (keepHex && keepHex[1]));
if (paperHex && keepHex) {
  var pc = chan(paperHex[1]), kc = chan(keepHex[1]);
  var widest = Math.max(Math.abs(pc[0] - kc[0]), Math.abs(pc[1] - kc[1]),
                        Math.abs(pc[2] - kc[2]));
  ok('the tint clears the ink tolerance of 4', widest > 4,
     'widest channel apart by ' + widest);
  ok('but stays faint enough not to read as a panel', widest <= 14,
     'widest ' + widest);
}
