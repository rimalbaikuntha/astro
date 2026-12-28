/* ============================================================
   jaimini.js — जैमिनि: चर कारक र आरूढ पद
   ------------------------------------------------------------
   Jaimini's system reads a chart by राशि rather than by graha,
   and two of its tools are wanted often enough to stand on
   their own: the चर कारक, which say which planet carries which
   relationship in this particular chart, and the आरूढ पद, the
   image a house casts — what the world sees of it, as against
   what the house itself holds.

   Which scheme: the eight-karaka reckoning, राहु included,
   counted with 30° less its degree because राहु goes backward.
   Jaimini's own sutras can be read for seven, without राहु, and
   some teachers do; the eight are what K. N. Rao teaches and
   what most software prints, so the report names the scheme on
   its face rather than leaving a reader to guess.
   ============================================================ */
(function (global) {
  'use strict';

  var G = function () { return global.Graha; };

  var RASHI_NE = ['मेष','वृष','मिथुन','कर्कट','सिंह','कन्या','तुला','वृश्चिक','धनु','मकर','कुम्भ','मीन'];
  var RASHI_EN = ['Mesha','Vrisha','Mithuna','Karka','Simha','Kanya','Tula','Vrischika','Dhanu','Makara','Kumbha','Meena'];

  /* ---------- चर कारक ----------
     Rank the planets by how far through their sign they have
     gone.  The furthest is the आत्मकारक, and so on down.      */
  var KARAKAS = [
    { k:'AK',  ne:'आत्मकारक',    en:'Atmakaraka',    ofNe:'आत्मा, स्वयम्',        ofEn:'the self, the soul' },
    { k:'AmK', ne:'अमात्यकारक',  en:'Amatyakaraka',  ofNe:'पेशा, मन्त्री',        ofEn:'career, the counsellor' },
    { k:'BK',  ne:'भ्रातृकारक',   en:'Bhratrikaraka', ofNe:'दाजुभाइ, साहस',       ofEn:'siblings, courage' },
    { k:'MK',  ne:'मातृकारक',    en:'Matrikaraka',   ofNe:'आमा, विद्या',          ofEn:'mother, learning' },
    { k:'PiK', ne:'पितृकारक',    en:'Pitrikaraka',   ofNe:'बुबा',                ofEn:'father' },
    { k:'PK',  ne:'पुत्रकारक',    en:'Putrakaraka',   ofNe:'सन्तान, बुद्धि',       ofEn:'children, intellect' },
    { k:'GK',  ne:'ज्ञातिकारक',   en:'Gnatikaraka',   ofNe:'आफन्त, बाधा',         ofEn:'kinsmen, obstacles' },
    { k:'DK',  ne:'दारकारक',     en:'Darakaraka',    ofNe:'जीवनसाथी',            ofEn:'the spouse' }
  ];

  var KARAKA_BODIES = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu'];

  function charaKaraka(chart) {
    var rows = [];
    chart.planets.forEach(function (p) {
      if (KARAKA_BODIES.indexOf(p.key) < 0) { return; }
      /* राहु is reckoned from the far end of the sign, moving as
         it does against the order of the signs */
      var d = (p.key === 'Rahu') ? (30 - p.degInSign) : p.degInSign;
      rows.push({ key: p.key, nameNe: p.nameNe, nameEn: p.nameEn,
                  deg: d, sign: p.sign, house: p.house,
                  signNe: p.signNe, signEn: p.signEn });
    });

    rows.sort(function (a, b) { return b.deg - a.deg; });
    rows.forEach(function (r, i) {
      var k = KARAKAS[i];
      r.karaka = k.k; r.karakaNe = k.ne; r.karakaEn = k.en;
      r.ofNe = k.ofNe; r.ofEn = k.ofEn;
    });
    return rows;
  }

  /* ---------- आरूढ पद ----------
     Count from a house to its lord, then as far again from the
     lord: where you land is the house's पद.  Should that land
     back on the house itself or on the seventh from it — the two
     places with no distance in them — the tenth from there is
     taken instead (Jaimini I.1.19-21).                         */

  /* वृश्चिक and कुम्भ have two lords; the stronger is the one
     placed in its own sign, failing that the one further
     advanced through whatever sign it holds. */
  function lordOfSign(sign, placed) {
    var a = G().LORD[sign], b = G().CO_LORD[sign];
    if (!b || !placed[b] || !placed[a]) { return a; }
    if (placed[b].sign === sign && placed[a].sign !== sign) return b;
    if (placed[a].sign === sign && placed[b].sign !== sign) return a;
    return placed[b].degInSign > placed[a].degInSign ? b : a;
  }

  function padaOf(houseSign, placed) {
    var lord = lordOfSign(houseSign, placed);
    var p = placed[lord];
    if (!p) { return houseSign; }
    /* as far beyond the lord as the lord is beyond the house */
    var step = ((p.sign - houseSign) + 12) % 12;
    var pada = (p.sign + step) % 12;
    if (pada === houseSign || pada === (houseSign + 6) % 12) {
      pada = (pada + 9) % 12;                 /* the tenth from there */
    }
    return pada;
  }

  var PADA_NAME = [
    { ne:'आरूढ लग्न (AL)',  en:'Arudha Lagna (AL)',  ofNe:'संसारले देख्ने स्वरूप',  ofEn:'how the world sees you' },
    { ne:'धन पद (A2)',      en:'Dhana pada (A2)',    ofNe:'देखिने सम्पत्ति',        ofEn:'visible wealth' },
    { ne:'विक्रम पद (A3)',   en:'Vikrama pada (A3)',  ofNe:'पराक्रमको छवि',        ofEn:'reputation for effort' },
    { ne:'सुख पद (A4)',     en:'Sukha pada (A4)',    ofNe:'घर र सुखको छवि',       ofEn:'home and comfort as seen' },
    { ne:'मन्त्र पद (A5)',   en:'Mantra pada (A5)',   ofNe:'बुद्धि, सन्तानको छवि',  ofEn:'intellect and children' },
    { ne:'शत्रु पद (A6)',    en:'Shatru pada (A6)',   ofNe:'शत्रु, रोगको छवि',      ofEn:'enemies and illness' },
    { ne:'दार पद (A7)',     en:'Dara pada (A7)',     ofNe:'दाम्पत्यको छवि',        ofEn:'marriage as seen' },
    { ne:'मृत्यु पद (A8)',   en:'Mrityu pada (A8)',   ofNe:'संकटको छवि',           ofEn:'crisis and change' },
    { ne:'भाग्य पद (A9)',    en:'Bhagya pada (A9)',   ofNe:'भाग्य, धर्मको छवि',     ofEn:'fortune and dharma' },
    { ne:'कर्म पद (A10)',   en:'Karma pada (A10)',   ofNe:'कामको छवि',            ofEn:'standing in work' },
    { ne:'लाभ पद (A11)',    en:'Labha pada (A11)',   ofNe:'आम्दानीको छवि',        ofEn:'gains as seen' },
    { ne:'उपपद (UL)',       en:'Upapada (UL)',       ofNe:'विवाह, जीवनसाथी',      ofEn:'marriage, the partner' }
  ];

  function arudhaPadas(chart) {
    var placed = {};
    chart.planets.forEach(function (p) { placed[p.key] = p; });

    var out = [];
    for (var h = 0; h < 12; h++) {
      var houseSign = (chart.lagnaSign + h) % 12;
      var pada = padaOf(houseSign, placed);
      var nm = PADA_NAME[h];
      out.push({
        house: h + 1,
        houseSign: houseSign,
        pada: pada,
        padaNe: RASHI_NE[pada], padaEn: RASHI_EN[pada],
        fromLagna: ((pada - chart.lagnaSign) + 12) % 12 + 1,
        lord: lordOfSign(houseSign, placed),
        nameNe: nm.ne, nameEn: nm.en, ofNe: nm.ofNe, ofEn: nm.ofEn
      });
    }
    return out;
  }

  /* ---------- कारकांश ----------
     The नवांश sign of the आत्मकारक, read as a lagna of its own:
     the chart's spiritual signature.                           */
  function karakamsa(chart, karakas) {
    var ak = karakas[0];
    var p = chart.planets.filter(function (x) { return x.key === ak.key; })[0];
    var s = p.navamsa;
    return {
      planet: ak.key, nameNe: p.nameNe, nameEn: p.nameEn,
      sign: s, signNe: RASHI_NE[s], signEn: RASHI_EN[s],
      fromLagna: ((s - chart.navamsaAsc) + 12) % 12 + 1
    };
  }

  function compute(chart) {
    var k = charaKaraka(chart);
    return {
      scheme: 'eight',
      karakas: k,
      karakamsa: karakamsa(chart, k),
      padas: arudhaPadas(chart),
      arudhaLagna: arudhaPadas(chart)[0]
    };
  }

  global.Jaimini = {
    compute: compute,
    charaKaraka: charaKaraka,
    arudhaPadas: arudhaPadas,
    karakamsa: karakamsa,
    padaOf: padaOf,
    lordOfSign: lordOfSign,
    KARAKAS: KARAKAS
  };
})(typeof window !== 'undefined' ? window : globalThis);
