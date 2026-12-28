/* varga.js — the sixteen divisions against worked rules. */
load('js/varga.js');
var V = window.Varga;
var R = ['Ar','Ta','Ge','Cn','Le','Vi','Li','Sc','Sg','Cp','Aq','Pi'];

function at(key, signIdx, deg) { return V.sign(key, signIdx * 30 + deg); }
function sname(i) { return R[i]; }
function vcheck(key, signIdx, deg, wantSign) {
  var got = at(key, signIdx, deg);
  ok(key + '  ' + sname(signIdx) + ' ' + deg + '\u00b0',
     got === wantSign, 'got ' + sname(got) + '  want ' + sname(wantSign));
}

head('D-2 Hora: odd sign Leo then Cancer, even sign the reverse');
vcheck('D2', 0, 5, 4);     /* Aries odd, 1st half -> Leo    */
vcheck('D2', 0, 20, 3);    /* Aries odd, 2nd half -> Cancer */
vcheck('D2', 1, 5, 3);     /* Taurus even, 1st half -> Cancer */
vcheck('D2', 1, 20, 4);    /* Taurus even, 2nd half -> Leo  */

head('D-3 Drekkana: the sign, the 5th, the 9th');
vcheck('D3', 0, 5, 0);     /* Aries 1st third  -> Aries       */
vcheck('D3', 0, 15, 4);    /* Aries 2nd third  -> Leo (5th)   */
vcheck('D3', 0, 25, 8);    /* Aries 3rd third  -> Sag (9th)   */
vcheck('D3', 7, 25, 3);    /* Scorpio 3rd -> 9th from Sco = Cancer */

head('D-4 Chaturthamsa: the sign, the 4th, the 7th, the 10th');
vcheck('D4', 0, 3, 0);
vcheck('D4', 0, 10, 3);
vcheck('D4', 0, 20, 6);
vcheck('D4', 0, 28, 9);

head('D-7 Saptamsa: odd from itself, even from the 7th');
vcheck('D7', 0, 1, 0);                 /* Aries odd, 1st -> Aries  */
vcheck('D7', 0, 29, 6);                /* Aries odd, 7th -> Libra  */
vcheck('D7', 1, 1, 7);                 /* Taurus even, 1st -> 7th from Ta = Scorpio */
vcheck('D7', 1, 29, 1);                /* Taurus even, 7th -> Taurus */

head('D-9 Navamsa: movable from itself, fixed from the 9th, dual from the 5th');
vcheck('D9', 0, 1, 0);                 /* Aries movable -> Aries   */
vcheck('D9', 0, 29, 8);                /* Aries 9th navamsa -> Sag */
vcheck('D9', 1, 1, 9);                 /* Taurus fixed -> 9th = Capricorn */
vcheck('D9', 2, 1, 6);                 /* Gemini dual -> 5th = Libra */
vcheck('D9', 3, 1, 3);                 /* Cancer movable -> Cancer */
/* the whole thing should also equal the straight-through count */
var okRun = true;
for (var L = 0; L < 360; L += 0.37) {
  if (V.sign('D9', L) !== Math.floor(L / (30 / 9)) % 12) { okRun = false; break; }
}
ok('D9 equals the continuous count from Aries', okRun, '');

head('D-10 Dasamsa: odd from itself, even from the 9th');
vcheck('D10', 0, 1, 0);
vcheck('D10', 1, 1, 9);                /* 9th from Taurus = Capricorn */

head('D-12 Dwadasamsa: always from the sign itself');
vcheck('D12', 0, 1, 0);
vcheck('D12', 0, 29, 11);
vcheck('D12', 5, 1, 5);

head('D-16 / D-45: movable Aries, fixed Leo, dual Sagittarius');
vcheck('D16', 0, 1, 0);                /* Aries movable  */
vcheck('D16', 1, 1, 4);                /* Taurus fixed   */
vcheck('D16', 2, 1, 8);                /* Gemini dual    */
/* D45's parts are only 40' wide, so the first one ends at 0d40' */
vcheck('D45', 0, 0.3, 0);              /* Aries movable  */
vcheck('D45', 1, 0.3, 4);              /* Taurus fixed   */
vcheck('D45', 2, 0.3, 8);              /* Gemini dual    */
vcheck('D45', 1, 1.0, 5);              /* second part of Taurus */

head('D-20: movable Aries, fixed Sagittarius, dual Leo');
vcheck('D20', 0, 1, 0);
vcheck('D20', 1, 1, 8);
vcheck('D20', 2, 1, 4);

head('D-24: odd from Leo, even from Cancer');
vcheck('D24', 0, 1, 4);
vcheck('D24', 1, 1, 3);

head('D-27: fiery Aries, earthy Cancer, airy Libra, watery Capricorn');
vcheck('D27', 0, 1, 0);                /* Aries fiery   */
vcheck('D27', 1, 1, 3);                /* Taurus earthy */
vcheck('D27', 2, 1, 6);                /* Gemini airy   */
vcheck('D27', 3, 1, 9);                /* Cancer watery */

head('D-30 Trimsamsa: five unequal stretches, reversed in even signs');
vcheck('D30', 0, 2,  0);               /* Aries 0-5   Mars    -> Aries     */
vcheck('D30', 0, 7, 10);               /* Aries 5-10  Saturn  -> Aquarius  */
vcheck('D30', 0, 14, 8);               /* Aries 10-18 Jupiter -> Sagittarius*/
vcheck('D30', 0, 21, 2);               /* Aries 18-25 Mercury -> Gemini    */
vcheck('D30', 0, 28, 6);               /* Aries 25-30 Venus   -> Libra     */
vcheck('D30', 1, 2,  1);               /* Taurus 0-5   Venus   -> Taurus   */
vcheck('D30', 1, 8,  5);               /* Taurus 5-12  Mercury -> Virgo    */
vcheck('D30', 1, 16, 11);              /* Taurus 12-20 Jupiter -> Pisces   */
vcheck('D30', 1, 22, 9);               /* Taurus 20-25 Saturn  -> Capricorn*/
vcheck('D30', 1, 28, 7);               /* Taurus 25-30 Mars    -> Scorpio  */

head('D-40: odd from Aries, even from Libra');
vcheck('D40', 0, 0.1, 0);
vcheck('D40', 1, 0.1, 6);

head('D-60: twice the degrees, counted on from the sign');
vcheck('D60', 0, 0.2, 0);              /* floor(0.4)=0  -> Aries    */
vcheck('D60', 0, 1.0, 2);              /* floor(2.0)=2  -> Gemini   */
vcheck('D60', 0, 29.9, 11);            /* floor(59.8)=59, 59%12=11  */

head('Every rule returns a legal sign, right across the zodiac');
var bad = [];
V.LIST.forEach(function (v) {
  for (var L = 0; L < 360; L += 0.13) {
    var s = V.sign(v.k, L);
    if (!(s >= 0 && s <= 11 && s === Math.floor(s))) { bad.push(v.k + ' at ' + L.toFixed(2)); break; }
  }
});
ok('all sixteen stay inside 0..11', bad.length === 0, bad.join(', '));

head('The exact end of a sign does not fall out of its division');
var edge = [];
V.LIST.forEach(function (v) {
  for (var s = 0; s < 12; s++) {
    var r = V.sign(v.k, s * 30 + 29.9999999);
    if (!(r >= 0 && r <= 11)) edge.push(v.k + '/' + s);
  }
});
ok('29.9999999 deg is safe in all sixteen', edge.length === 0, edge.join(', '));

head('Sixteen divisions are defined, and the groups name real ones');
ok('sixteen in the list', V.LIST.length === 16, V.LIST.length + '');
var missing = [];
for (var g in V.GROUPS) {
  V.GROUPS[g].forEach(function (k) { if (!V.RULES[k]) missing.push(g + ':' + k); });
}
ok('every group member has a rule', missing.length === 0, missing.join(', '));
ok('shodasavarga has all sixteen', V.GROUPS.shodasavarga.length === 16, '');
