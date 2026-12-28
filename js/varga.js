/* ============================================================
   varga.js — वर्ग (विभाजन) कुण्डली / Divisional charts
   ------------------------------------------------------------
   The षोडशवर्ग, the sixteen divisions of Parashara (BPHS ch. 6),
   each by its own rule.  Most are "cut the sign into N parts and
   count from somewhere", but the somewhere differs division by
   division, and two of them — D30 and D60 — are not equal parts
   at all.  So each rule is written out rather than generalised.

   A varga takes a sidereal longitude and returns a sign, 0 = मेष.
   Nothing here needs the rest of the chart, which is why it is a
   file of its own and testable on its own.
   ============================================================ */
(function (global) {
  'use strict';

  /* movable (चर) 0, fixed (स्थिर) 1, dual (द्विस्वभाव) 2 */
  function quality(sign) { return sign % 3; }
  /* fiery 0, earthy 1, airy 2, watery 3 */
  function element(sign) { return sign % 4; }
  function odd(sign) { return sign % 2 === 0; }      /* मेष is the 1st: odd */

  /* cut the sign into n equal parts, count the part from `start` */
  function count(sign, degInSign, n, start) {
    var part = Math.floor(degInSign / (30 / n));
    if (part >= n) part = n - 1;                      /* guard the boundary */
    return (start + part) % 12;
  }

  var RULES = {

    /* D-1 राशि — the sign itself */
    D1: function (sign) { return sign; },

    /* D-2 होरा — two halves.  An odd sign gives the Sun's hora
       (सिंह) then the Moon's (कर्कट); an even sign, the reverse. */
    D2: function (sign, deg) {
      var firstHalf = deg < 15;
      if (odd(sign)) { return firstHalf ? 4 : 3; }
      return firstHalf ? 3 : 4;
    },

    /* D-3 द्रेष्काण — thirds: the sign, the 5th, the 9th */
    D3: function (sign, deg) {
      return (sign + [0, 4, 8][Math.min(2, Math.floor(deg / 10))]) % 12;
    },

    /* D-4 चतुर्थांश — quarters: the sign, the 4th, the 7th, the 10th */
    D4: function (sign, deg) {
      return (sign + [0, 3, 6, 9][Math.min(3, Math.floor(deg / 7.5))]) % 12;
    },

    /* D-7 सप्तांश — from the sign if odd, from the 7th if even */
    D7: function (sign, deg) {
      return count(sign, deg, 7, odd(sign) ? sign : (sign + 6) % 12);
    },

    /* D-9 नवांश — movable from itself, fixed from the 9th,
       dual from the 5th.  (That is the same as counting straight
       on from मेष through the whole zodiac, which is how it is
       written here.) */
    D9: function (sign, deg) {
      var start = [sign, (sign + 8) % 12, (sign + 4) % 12][quality(sign)];
      return count(sign, deg, 9, start);
    },

    /* D-10 दशांश — from the sign if odd, from the 9th if even */
    D10: function (sign, deg) {
      return count(sign, deg, 10, odd(sign) ? sign : (sign + 8) % 12);
    },

    /* D-12 द्वादशांश — always from the sign itself */
    D12: function (sign, deg) { return count(sign, deg, 12, sign); },

    /* D-16 षोडशांश — movable from मेष, fixed from सिंह,
       dual from धनु */
    D16: function (sign, deg) {
      return count(sign, deg, 16, [0, 4, 8][quality(sign)]);
    },

    /* D-20 विंशांश — movable from मेष, fixed from धनु,
       dual from सिंह */
    D20: function (sign, deg) {
      return count(sign, deg, 20, [0, 8, 4][quality(sign)]);
    },

    /* D-24 सिद्धांश — from सिंह if odd, from कर्कट if even */
    D24: function (sign, deg) {
      return count(sign, deg, 24, odd(sign) ? 4 : 3);
    },

    /* D-27 भांश — fiery from मेष, earthy from कर्कट,
       airy from तुला, watery from मकर */
    D27: function (sign, deg) {
      return count(sign, deg, 27, [0, 3, 6, 9][element(sign)]);
    },

    /* D-30 त्रिंशांश — not equal parts.  Five unequal stretches,
       ruled by the five non-luminaries; the odd-sign order runs
       मंगल शनि गुरु बुध शुक्र, the even-sign order reverses it.
       The sign given is the ruler's own, which is the convention
       every varga table prints.                                  */
    D30: function (sign, deg) {
      if (odd(sign)) {
        if (deg < 5)  return 0;    /* मंगल  — मेष      */
        if (deg < 10) return 10;   /* शनि   — कुम्भ    */
        if (deg < 18) return 8;    /* गुरु   — धनु     */
        if (deg < 25) return 2;    /* बुध   — मिथुन    */
        return 6;                  /* शुक्र  — तुला    */
      }
      if (deg < 5)  return 1;      /* शुक्र  — वृष     */
      if (deg < 12) return 5;      /* बुध   — कन्या    */
      if (deg < 20) return 11;     /* गुरु   — मीन     */
      if (deg < 25) return 9;      /* शनि   — मकर     */
      return 7;                    /* मंगल  — वृश्चिक  */
    },

    /* D-40 खवेदांश — from मेष if odd, from तुला if even */
    D40: function (sign, deg) {
      return count(sign, deg, 40, odd(sign) ? 0 : 6);
    },

    /* D-45 अक्षवेदांश — movable from मेष, fixed from सिंह,
       dual from धनु */
    D45: function (sign, deg) {
      return count(sign, deg, 45, [0, 4, 8][quality(sign)]);
    },

    /* D-60 षष्ट्यंश — twice the degrees, the whole number of them
       counted on from the sign itself */
    D60: function (sign, deg) {
      return (sign + Math.floor(deg * 2)) % 12;
    }
  };

  /* the sixteen, in Parashara's order, with what each is read for */
  var LIST = [
    { k:'D1',  n:1,  ne:'राशि',        en:'Rasi',          forNe:'शरीर, सर्वसामान्य जीवन',  forEn:'the body, life as a whole' },
    { k:'D2',  n:2,  ne:'होरा',        en:'Hora',          forNe:'धन-सम्पत्ति',            forEn:'wealth' },
    { k:'D3',  n:3,  ne:'द्रेष्काण',    en:'Drekkana',      forNe:'दाजुभाइ-दिदीबहिनी',       forEn:'brothers and sisters' },
    { k:'D4',  n:4,  ne:'चतुर्थांश',    en:'Chaturthamsa',  forNe:'घर, स्थावर सम्पत्ति',     forEn:'home and property' },
    { k:'D7',  n:7,  ne:'सप्तांश',      en:'Saptamsa',      forNe:'सन्तान',                forEn:'children' },
    { k:'D9',  n:9,  ne:'नवांश',        en:'Navamsa',       forNe:'दाम्पत्य, भाग्य',         forEn:'marriage, inner strength' },
    { k:'D10', n:10, ne:'दशांश',        en:'Dasamsa',       forNe:'कर्म, पेशा',             forEn:'career and action' },
    { k:'D12', n:12, ne:'द्वादशांश',    en:'Dwadasamsa',    forNe:'आमाबुबा',               forEn:'parents' },
    { k:'D16', n:16, ne:'षोडशांश',      en:'Shodasamsa',    forNe:'सवारी, सुख-सुविधा',      forEn:'vehicles and comforts' },
    { k:'D20', n:20, ne:'विंशांश',      en:'Vimsamsa',      forNe:'उपासना, आध्यात्म',        forEn:'worship and spiritual life' },
    { k:'D24', n:24, ne:'सिद्धांश',      en:'Siddhamsa',     forNe:'विद्या, ज्ञान',           forEn:'learning' },
    { k:'D27', n:27, ne:'भांश',         en:'Bhamsa',        forNe:'बल-दुर्बलता',            forEn:'strengths and weaknesses' },
    { k:'D30', n:30, ne:'त्रिंशांश',    en:'Trimsamsa',     forNe:'अरिष्ट, कष्ट',           forEn:'misfortune' },
    { k:'D40', n:40, ne:'खवेदांश',      en:'Khavedamsa',    forNe:'मातृकुलको शुभाशुभ',       forEn:'maternal legacy' },
    { k:'D45', n:45, ne:'अक्षवेदांश',    en:'Akshavedamsa',  forNe:'पितृकुलको शुभाशुभ',       forEn:'paternal legacy' },
    { k:'D60', n:60, ne:'षष्ट्यंश',      en:'Shashtiamsa',   forNe:'समग्र फल, पूर्वजन्म',     forEn:'the whole of it, past deeds' }
  ];

  /* the recognised groups, used by विंशोपक बल */
  var GROUPS = {
    shadvarga:    ['D1','D2','D3','D9','D12','D30'],
    saptavarga:   ['D1','D2','D3','D7','D9','D12','D30'],
    dasavarga:    ['D1','D2','D3','D7','D9','D10','D12','D16','D30','D60'],
    shodasavarga: ['D1','D2','D3','D4','D7','D9','D10','D12','D16','D20','D24','D27','D30','D40','D45','D60']
  };

  /* ---------- the one function everything else calls ---------- */
  function sign(key, lon) {
    var rule = RULES[key];
    if (!rule) { throw new Error('unknown varga: ' + key); }
    var s = Math.floor(lon / 30) % 12;
    return rule(s, lon - Math.floor(lon / 30) * 30);
  }

  /* Build a whole divisional chart: every planet and the lagna
     placed into its varga sign, ready for the same drawing code
     that draws the राशि chart. */
  function chart(key, natal) {
    var ascSign = sign(key, natal.ascendant.lon);
    var bodies = natal.planets.map(function (p) {
      return {
        key: p.key, nameNe: p.nameNe, nameEn: p.nameEn,
        shortNe: p.shortNe, shortEn: p.shortEn, retro: p.retro,
        sign: sign(key, p.lon)
      };
    });
    bodies.push({
      key: 'Asc', nameNe: natal.ascendant.nameNe, nameEn: natal.ascendant.nameEn,
      shortNe: natal.ascendant.shortNe, shortEn: natal.ascendant.shortEn,
      retro: false, sign: ascSign
    });
    return { key: key, ascSign: ascSign, bodies: bodies };
  }

  /* How many of a group's vargas put a planet in a good place for
     itself — own sign, exaltation or a friend's.  This is the
     count विंशोपक बल is built from. */
  function meta(key) {
    for (var i = 0; i < LIST.length; i++) { if (LIST[i].k === key) return LIST[i]; }
    return null;
  }

  global.Varga = {
    sign: sign, chart: chart, meta: meta,
    LIST: LIST, GROUPS: GROUPS, RULES: RULES
  };
})(typeof window !== 'undefined' ? window : globalThis);
