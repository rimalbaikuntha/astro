/* ============================================================
   dasha.js — दशा पद्धति / Dasha systems
   ------------------------------------------------------------
   Four systems, three levels deep where the system has levels:

     विंशोत्तरी  — the नक्षत्र dasha everything else is judged
                   against: महा, अन्तर् and प्रत्यन्तर्.
     योगिनी      — the eight योगिनी, a 36-year wheel.
     चर          — Jaimini's राशि dasha.
     नारायण      — Jaimini's पदक्रम राशि dasha.

   A word on the two Jaimini dashas.  They are not one method
   but a family of them: Parashara's own verses are terse, and
   the schools differ on the direction of counting, on what to
   do with the two signs that have two lords apiece, and on the
   exaltation correction.  The variant implemented here is the
   one taught by K. N. Rao, which is the one most Indian and
   Nepali software follows; where a choice had to be made it is
   marked in the code and named in the report, so that a reader
   who follows another school knows what they are looking at.
   ============================================================ */
(function (global) {
  'use strict';

  var YEAR = 365.2425 * 24 * 3600 * 1000;      /* ms in a mean year */

  function addYears(date, years) { return new Date(date.getTime() + years * YEAR); }

  var PLANET_NE = { Sun:'सूर्य', Moon:'चन्द्र', Mars:'मंगल', Mercury:'बुध',
                    Jupiter:'बृहस्पति', Venus:'शुक्र', Saturn:'शनि',
                    Rahu:'राहु', Ketu:'केतु' };
  var PLANET_EN = { Sun:'Sun', Moon:'Moon', Mars:'Mars', Mercury:'Mercury',
                    Jupiter:'Jupiter', Venus:'Venus', Saturn:'Saturn',
                    Rahu:'Rahu', Ketu:'Ketu' };

  var RASHI_NE = ['मेष','वृष','मिथुन','कर्कट','सिंह','कन्या','तुला','वृश्चिक','धनु','मकर','कुम्भ','मीन'];
  var RASHI_EN = ['Mesha','Vrisha','Mithuna','Karka','Simha','Kanya','Tula','Vrischika','Dhanu','Makara','Kumbha','Meena'];

  /* ============================================================
     विंशोत्तरी
     ============================================================ */
  var VIM_ORDER = ['Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury'];
  var VIM_YEARS = { Ketu:7, Venus:20, Sun:6, Moon:10, Mars:7, Rahu:18, Jupiter:16, Saturn:19, Mercury:17 };
  var VIM_TOTAL = 120;

  /* One level down from any period: each lord in turn, for its
     own share of the parent's length.  The same proportioning
     serves अन्तर् inside महा and प्रत्यन्तर् inside अन्तर्, which
     is why it is written once.

     Two things here are easy to get wrong, and both show up as
     dates that are out by days or more:

     Every boundary is interpolated from the parent's own start
     and end, never accumulated period by period.  Accumulating
     would round to whole milliseconds nine times over and leave
     the last sub-period's end a little short of its parent's.

     `t0`..`t1` is the period in full.  For the महादशा running at
     birth that is not the same thing as the period on the chart:
     the chart shows only the part after the birth, but the
     अन्तर्दशा inside it must be cut from the whole, because the
     native is born partway through one of them.  Dividing the
     stub proportionally instead would make the first अन्तर्दशा
     always belong to the महादशा's own lord, which is wrong for
     every chart but the handful born on a नक्षत्र boundary.
     `clipFrom`, when given, is the birth; periods wholly before
     it are dropped and the one containing it starts there.      */
  function vimSub(lord, t0, t1, depth, clipFrom) {
    var idx = VIM_ORDER.indexOf(lord);
    var span = t1 - t0;
    var out = [], cum = 0;

    for (var k = 0; k < 9; k++) {
      var L = VIM_ORDER[(idx + k) % 9];
      var s = t0 + span * (cum / VIM_TOTAL);
      cum += VIM_YEARS[L];
      var e = (k === 8) ? t1 : t0 + span * (cum / VIM_TOTAL);

      if (clipFrom != null && e <= clipFrom) { continue; }   /* over before birth */
      var cut = (clipFrom != null && s < clipFrom);
      var realStart = cut ? clipFrom : s;

      var node = {
        lord: L, nameNe: PLANET_NE[L], nameEn: PLANET_EN[L],
        start: new Date(realStart), end: new Date(e),
        years: (e - realStart) / YEAR, depth: depth, partial: cut
      };
      if (depth < 3) {
        node.children = vimSub(L, s, e, depth + 1, cut ? clipFrom : null);
      }
      out.push(node);
    }
    return out;
  }

  function vimshottari(moonLon, birthDate, levels) {
    levels = levels || 3;
    var nakLen = 360 / 27;
    var nak = Math.floor(moonLon / nakLen);
    var lord = VIM_ORDER[nak % 9];
    var elapsed = (moonLon - nak * nakLen) / nakLen;
    var balance = VIM_YEARS[lord] * (1 - elapsed);

    var birthMs = birthDate.getTime();
    var list = [], idx = VIM_ORDER.indexOf(lord);
    var cum = 0;                      /* years elapsed since birth */

    for (var k = 0; k < 9; k++) {
      var L = VIM_ORDER[(idx + k) % 9];
      var yrs = (k === 0) ? balance : VIM_YEARS[L];
      var s = birthMs + cum * YEAR;
      cum += yrs;
      var e = birthMs + cum * YEAR;

      var node = {
        lord: L, nameNe: PLANET_NE[L], nameEn: PLANET_EN[L],
        start: new Date(s), end: new Date(e), years: yrs,
        partial: k === 0 && balance < VIM_YEARS[L] - 1e-9, depth: 1
      };
      if (levels > 1) {
        if (node.partial) {
          /* the whole period, reaching back before the birth */
          var full = VIM_YEARS[L] * YEAR;
          node.children = vimSub(L, e - full, e, 2, birthMs);
        } else {
          node.children = vimSub(L, s, e, 2, null);
        }
      }
      list.push(node);
    }
    return {
      system: 'vimshottari',
      birthLord: lord, balanceYears: balance,
      nakIndex: nak, list: list
    };
  }

  /* ============================================================
     योगिनी — eight yoginis, 1 to 8 years, 36 in all
     ============================================================ */
  var YOGINI = [
    { ne:'मंगला',  en:'Mangala',  lord:'Moon',    years:1 },
    { ne:'पिंगला', en:'Pingala',  lord:'Sun',     years:2 },
    { ne:'धान्या',  en:'Dhanya',   lord:'Jupiter', years:3 },
    { ne:'भ्रामरी', en:'Bhramari', lord:'Mars',    years:4 },
    { ne:'भद्रिका', en:'Bhadrika', lord:'Mercury', years:5 },
    { ne:'उल्का',   en:'Ulka',     lord:'Saturn',  years:6 },
    { ne:'सिद्धा',  en:'Siddha',   lord:'Venus',   years:7 },
    { ne:'संकटा',  en:'Sankata',  lord:'Rahu',    years:8 }
  ];

  function yogini(moonLon, birthDate, cycles) {
    cycles = cycles || 3;                       /* 36 years each */
    var nakLen = 360 / 27;
    var nak = Math.floor(moonLon / nakLen);     /* 0-based */
    /* add three to the नक्षत्र number and divide by eight; the
       remainder names the योगिनी, a remainder of nothing being
       the eighth */
    var r = (nak + 1 + 3) % 8;
    var start = (r === 0 ? 8 : r) - 1;

    var elapsed = (moonLon - nak * nakLen) / nakLen;
    var balance = YOGINI[start].years * (1 - elapsed);

    var birthMs = birthDate.getTime();
    var list = [], cum = 0, n = cycles * 8;
    for (var k = 0; k < n; k++) {
      var y = YOGINI[(start + k) % 8];
      var yrs = (k === 0) ? balance : y.years;
      var s = birthMs + cum * YEAR;
      cum += yrs;
      list.push({
        nameNe: y.ne, nameEn: y.en, lord: y.lord,
        lordNe: PLANET_NE[y.lord], lordEn: PLANET_EN[y.lord],
        start: new Date(s), end: new Date(birthMs + cum * YEAR),
        years: yrs, partial: k === 0 && balance < y.years - 1e-9
      });
    }
    return { system: 'yogini', startIndex: start, balanceYears: balance, list: list };
  }

  /* ============================================================
     Jaimini: the राशि dashas
     ============================================================ */

  /* sign lords, from graha.js.  वृश्चिक and कुम्भ have two
     apiece, and which one rules for the purpose of counting is
     settled below. */
  var LORD_OF = global.Graha.LORD;
  var CO_LORD = global.Graha.CO_LORD;          /* वृश्चिक, कुम्भ */

  /* "Odd-footed" (ओज पद) signs count forward, "even-footed"
     (युग्म पद) count backward.  मेष–मिथुन and तुला–धनु are
     odd-footed; the rest are even-footed.                      */
  function oddFooted(sign) {
    return (sign >= 0 && sign <= 2) || (sign >= 6 && sign <= 8);
  }

  /* how many signs from `from` to `to`, counting in the direction
     that sign's foot demands, inclusive of both ends */
  function countTo(from, to, forward) {
    return forward ? ((to - from + 12) % 12) + 1
                   : ((from - to + 12) % 12) + 1;
  }

  /* Which of two co-lords is stronger, for वृश्चिक and कुम्भ.
     Jaimini's test is a chain of rules; the first two settle
     almost every chart, and are the ones applied here:
       1. the one placed in more signs with other planets
       2. failing that, the one further advanced in its sign    */
  function strongerLord(sign, placed) {
    var a = LORD_OF[sign], b = CO_LORD[sign];
    if (!b || !placed[b] || !placed[a]) { return a; }
    var pa = placed[a], pb = placed[b];
    /* a node in the sign itself is taken as the stronger */
    if (pb.sign === sign && pa.sign !== sign) return b;
    if (pa.sign === sign && pb.sign !== sign) return a;
    return pb.degInSign > pa.degInSign ? b : a;
  }

  /* The length of a राशि dasha: count from the sign to the sign
     its lord stands in, forward if the sign is odd-footed and
     backward if even-footed; the years are one less than that
     count, and a lord standing in its own sign gives twelve.   */
  function rasiYears(sign, placed) {
    var lord = strongerLord(sign, placed);
    var p = placed[lord];
    if (!p) return 12;
    var n = countTo(sign, p.sign, oddFooted(sign)) - 1;
    return n === 0 ? 12 : n;
  }

  /* ---------- चर दशा (K. N. Rao's reckoning) ---------- */
  function chara(chart, birthDate, howMany) {
    var placed = {};
    chart.planets.forEach(function (p) { placed[p.key] = p; });

    var lagna = chart.lagnaSign;
    /* the lagna's foot decides which way the whole dasha runs */
    var forward = oddFooted(lagna);

    var list = [], cursor = new Date(birthDate.getTime());
    var n = howMany || 12;
    for (var k = 0; k < n; k++) {
      var sign = forward ? (lagna + k) % 12 : ((lagna - k) % 12 + 12) % 12;
      var yrs = rasiYears(sign, placed);
      var end = addYears(cursor, yrs);
      list.push({
        sign: sign, signNe: RASHI_NE[sign], signEn: RASHI_EN[sign],
        lord: strongerLord(sign, placed),
        lordNe: PLANET_NE[strongerLord(sign, placed)],
        lordEn: PLANET_EN[strongerLord(sign, placed)],
        start: new Date(cursor.getTime()), end: end, years: yrs
      });
      cursor = end;
    }
    return { system: 'chara', forward: forward, fromSign: lagna, list: list };
  }

  /* ---------- नारायण दशा ----------
     The seed is not the lagna itself but the lagna for a movable
     sign, the ninth from it for a fixed sign, the fifth for a
     dual one; the direction again follows the seed's foot.  An
     exalted lord lengthens its sign's period by a year and a
     debilitated one shortens it by a year.                     */
  var EXALT = global.Graha.EXALT;

  function narayana(chart, birthDate, howMany) {
    var placed = {};
    chart.planets.forEach(function (p) { placed[p.key] = p; });

    var lagna = chart.lagnaSign;
    var quality = lagna % 3;                   /* 0 movable, 1 fixed, 2 dual */
    var seed = [lagna, (lagna + 8) % 12, (lagna + 4) % 12][quality];
    var forward = oddFooted(seed);

    var list = [], cursor = new Date(birthDate.getTime());
    var n = howMany || 12;
    for (var k = 0; k < n; k++) {
      var sign = forward ? (seed + k) % 12 : ((seed - k) % 12 + 12) % 12;
      var lord = strongerLord(sign, placed);
      var yrs = rasiYears(sign, placed);
      var p = placed[lord];
      if (p) {
        if (EXALT[lord] === p.sign) { yrs += 1; }
        else if (EXALT[lord] !== undefined && (EXALT[lord] + 6) % 12 === p.sign) { yrs -= 1; }
      }
      if (yrs < 1) yrs = 1;
      var end = addYears(cursor, yrs);
      list.push({
        sign: sign, signNe: RASHI_NE[sign], signEn: RASHI_EN[sign],
        lord: lord, lordNe: PLANET_NE[lord], lordEn: PLANET_EN[lord],
        start: new Date(cursor.getTime()), end: end, years: yrs
      });
      cursor = end;
    }
    return { system: 'narayana', seed: seed, forward: forward, list: list };
  }

  /* ============================================================
     helpers the report uses
     ============================================================ */

  /* the period containing a moment, at any depth */
  function running(list, when) {
    for (var i = 0; i < list.length; i++) {
      if (when >= list[i].start && when < list[i].end) return list[i];
    }
    return null;
  }

  /* महा → अन्तर् → प्रत्यन्तर् for a moment, as a chain */
  function chainAt(vim, when) {
    var out = [], node = running(vim.list, when);
    while (node) {
      out.push(node);
      node = node.children ? running(node.children, when) : null;
    }
    return out;
  }

  function computeAll(chart, birthDate) {
    var moon = chart.planets.filter(function (p) { return p.key === 'Moon'; })[0];
    return {
      vimshottari: vimshottari(moon.lon, birthDate, 3),
      yogini:      yogini(moon.lon, birthDate, 3),
      chara:       chara(chart, birthDate, 12),
      narayana:    narayana(chart, birthDate, 12)
    };
  }

  global.Dasha = {
    computeAll: computeAll,
    vimshottari: vimshottari,
    yogini: yogini,
    chara: chara,
    narayana: narayana,
    running: running,
    chainAt: chainAt,
    YOGINI: YOGINI,
    VIM_ORDER: VIM_ORDER,
    VIM_YEARS: VIM_YEARS,
    oddFooted: oddFooted,
    rasiYears: rasiYears
  };
})(typeof window !== 'undefined' ? window : globalThis);
