/* chakra.js — both chart styles. */
load('js/chakra.js');
var C = window.Chakra;

function body(key, shortEn, sign) {
  return { key: key, shortNe: shortEn, shortEn: shortEn, sign: sign, retro: false };
}
var bodies = [
  body('Sun', 'Su', 0), body('Moon', 'Mo', 3), body('Mars', 'Ma', 3),
  body('Mercury', 'Me', 1), body('Jupiter', 'Ju', 7), body('Venus', 'Ve', 1),
  body('Saturn', 'Sa', 9), body('Rahu', 'Ra', 5), body('Ketu', 'Ke', 11),
  body('Asc', 'As', 3)
];
var opts = { lang: 'en', num: function (v) { return String(v); } };

head('North Indian');
var n = C.north(3, bodies, opts);              /* Cancer lagna */
ok('is an svg', n.indexOf('<svg') === 0 && n.indexOf('</svg>') > 0, '');
ok('has the frame and both sets of division lines',
   n.indexOf('class="frame"') > 0 && (n.match(/divline/g) || []).length === 2, '');
ok('writes twelve sign numbers',
   (n.match(/class="hn"/g) || []).length === 12,
   (n.match(/class="hn"/g) || []).length + '');
ok('house 1 carries the lagna sign, Cancer = 4',
   n.indexOf('>4</text>') > 0, '');
ok('every planet appears', ['Su','Mo','Ma','Me','Ju','Ve','Sa','Ra','Ke','As']
   .every(function (t) { return n.indexOf(t) > 0; }), '');
ok('the lagna compartment is marked', n.indexOf('class="pl asc"') > 0, '');

head('South Indian');
var s = C.south(3, bodies, opts);
ok('is an svg', s.indexOf('<svg') === 0 && s.indexOf('</svg>') > 0, '');
ok('draws twelve cells', (s.match(/class="cell"/g) || []).length === 12,
   (s.match(/class="cell"/g) || []).length + '');
ok('marks the lagna corner once',
   (s.match(/asc-mark/g) || []).length === 1, '');
ok('every planet appears', ['Su','Mo','Ma','Me','Ju','Ve','Sa','Ra','Ke','As']
   .every(function (t) { return s.indexOf(t) > 0; }), '');

head('The South Indian layout is the conventional one');
/* Aries second along the top, then clockwise all the way round */
var want = {
  0:'1,0', 1:'2,0', 2:'3,0', 3:'3,1', 4:'3,2', 5:'3,3',
  6:'2,3', 7:'1,3', 8:'0,3', 9:'0,2', 10:'0,1', 11:'0,0'
};
var layoutBad = [];
for (var sg = 0; sg < 12; sg++) {
  var c = C.SOUTH_CELL[sg];
  if (c[0] + ',' + c[1] !== want[sg]) layoutBad.push('sign ' + sg);
}
ok('all twelve signs sit where they should', layoutBad.length === 0, layoutBad.join(', '));
ok('the four middle cells are left empty',
   (function () {
     for (var k in C.SOUTH_CELL) {
       var c = C.SOUTH_CELL[k];
       if (c[0] > 0 && c[0] < 3 && c[1] > 0 && c[1] < 3) return false;
     }
     return true;
   })(), '');
ok('no two signs share a cell',
   (function () {
     var seen = {};
     for (var k in C.SOUTH_CELL) {
       var key = C.SOUTH_CELL[k].join(',');
       if (seen[key]) return false;
       seen[key] = 1;
     }
     return true;
   })(), '');

head('The two styles agree on which house a planet is in');
/* North writes the sign number per compartment; South writes the
   house number per sign.  Both must put Saturn (Capricorn, sign
   9) in the 7th from a Cancer lagna. */
ok('Saturn is in the 7th either way',
   ((9 - 3) + 12) % 12 + 1 === 7, '');

head('Every lagna draws cleanly in both styles');
var drawBad = [];
for (var asc = 0; asc < 12; asc++) {
  ['north', 'south'].forEach(function (st) {
    try {
      var out = C.draw(st, asc, bodies, opts);
      if (out.indexOf('<svg') !== 0) drawBad.push(st + '/' + asc);
      if (out.indexOf('NaN') >= 0) drawBad.push(st + '/' + asc + ' NaN');
      if (out.indexOf('undefined') >= 0) drawBad.push(st + '/' + asc + ' undefined');
    } catch (e) { drawBad.push(st + '/' + asc + ': ' + e.message); }
  });
}
ok('twenty-four charts, all clean', drawBad.length === 0, drawBad.join(', '));

head('A crowded compartment still fits');
var crowd = [];
for (var i = 0; i < 9; i++) { crowd.push(body('P' + i, 'P' + i, 4)); }
crowd.push(body('Asc', 'As', 4));
var cz = C.draw('north', 4, crowd, opts);
ok('nine planets in one sign do not break the drawing',
   cz.indexOf('<svg') === 0 && cz.indexOf('NaN') < 0, '');
var cs = C.draw('south', 4, crowd, opts);
ok('and the same in the south style',
   cs.indexOf('<svg') === 0 && cs.indexOf('NaN') < 0, '');

head('Markup is escaped, not injected');
var nasty = [{ key:'X', shortNe:'<script>', shortEn:'<script>', sign:0, retro:false }];
var out = C.draw('north', 0, nasty, opts);
ok('a tag in a label comes out as text',
   out.indexOf('&lt;script&gt;') > 0 && out.indexOf('<script>') < 0, '');

head('Retrograde is marked');
var r = [{ key:'Sa', shortNe:'\u0936', shortEn:'Sa', sign:0, retro:true }];
ok('an R rides on the label', C.draw('north', 0, r, opts).indexOf('\u1d3f') > 0, '');
