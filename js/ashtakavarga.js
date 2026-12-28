/* ============================================================
   ashtakavarga.js — अष्टकवर्ग
   ------------------------------------------------------------
   भिन्नाष्टकवर्ग and सर्वाष्टकवर्ग, by the प्रस्तार tables of
   BPHS ch. 66 (Parashara's अष्टकवर्गाध्याय).

   The idea: for each of the seven graha in turn, ask of every
   other graha (and of the लग्न) "counting from where *you* stand,
   which houses does this graha do well in?"  Each yes drops a
   बिन्दु into that sign.  Eight contributors, twelve signs, so a
   planet's own भिन्नाष्टकवर्ग holds at most 96 बिन्दु and in
   practice runs 25 to 39.  Adding the seven tables sign by sign
   gives the सर्वाष्टकवर्ग, which totals exactly 337 — a fixed
   number, and the cheapest way to know the tables are right.

   The eight contributors, in the order the tables are written:
     सूर्य चन्द्र मंगल बुध गुरु शुक्र शनि लग्न
   ============================================================ */
(function (global) {
  'use strict';

  var CONTRIB = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Asc'];
  var OWNERS  = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'];

  /* ---------- the प्रस्तार tables ----------
     BENEFIC[owner][contributor] lists the houses, counted from
     the contributor's own sign, in which the owner gets a बिन्दु.
     Read straight from BPHS 66.2-66.44.                        */
  var BENEFIC = {
    Sun: {
      Sun:     [1,2,4,7,8,9,10,11],
      Moon:    [3,6,10,11],
      Mars:    [1,2,4,7,8,9,10,11],
      Mercury: [3,5,6,9,10,11,12],
      Jupiter: [5,6,9,11],
      Venus:   [6,7,12],
      Saturn:  [1,2,4,7,8,9,10,11],
      Asc:     [3,4,6,10,11,12]
    },
    Moon: {
      Sun:     [3,6,7,8,10,11],
      Moon:    [1,3,6,7,10,11],
      Mars:    [2,3,5,6,9,10,11],
      Mercury: [1,3,4,5,7,8,10,11],
      Jupiter: [1,4,7,8,10,11,12],
      Venus:   [3,4,5,7,9,10,11],
      Saturn:  [3,5,6,11],
      Asc:     [3,6,10,11]
    },
    Mars: {
      Sun:     [3,5,6,10,11],
      Moon:    [3,6,11],
      Mars:    [1,2,4,7,8,10,11],
      Mercury: [3,5,6,11],
      Jupiter: [6,10,11,12],
      Venus:   [6,8,11,12],
      Saturn:  [1,4,7,8,9,10,11],
      Asc:     [1,3,6,10,11]
    },
    Mercury: {
      Sun:     [5,6,9,11,12],
      Moon:    [2,4,6,8,10,11],
      Mars:    [1,2,4,7,8,9,10,11],
      Mercury: [1,3,5,6,9,10,11,12],
      Jupiter: [6,8,11,12],
      Venus:   [1,2,3,4,5,8,9,11],
      Saturn:  [1,2,4,7,8,9,10,11],
      Asc:     [1,2,4,6,8,10,11]
    },
    Jupiter: {
      Sun:     [1,2,3,4,7,8,9,10,11],
      Moon:    [2,5,7,9,11],
      Mars:    [1,2,4,7,8,10,11],
      Mercury: [1,2,4,5,6,9,10,11],
      Jupiter: [1,2,3,4,7,8,10,11],
      Venus:   [2,5,6,9,10,11],
      Saturn:  [3,5,6,12],
      Asc:     [1,2,4,5,6,7,9,10,11]
    },
    Venus: {
      Sun:     [8,11,12],
      Moon:    [1,2,3,4,5,8,9,11,12],
      Mars:    [3,5,6,9,11,12],
      Mercury: [3,5,6,9,11],
      Jupiter: [5,8,9,10,11],
      Venus:   [1,2,3,4,5,8,9,10,11],
      Saturn:  [3,4,5,8,9,10,11],
      Asc:     [1,2,3,4,5,8,9,11]
    },
    Saturn: {
      Sun:     [1,2,4,7,8,10,11],
      Moon:    [3,6,11],
      Mars:    [3,5,6,10,11,12],
      Mercury: [6,8,9,10,11,12],
      Jupiter: [5,6,11,12],
      Venus:   [6,11,12],
      Saturn:  [3,5,6,11],
      Asc:     [1,3,4,6,10,11]
    }
  };

  /* ---------- भिन्नाष्टकवर्ग for one graha ----------
     Returns twelve counts, indexed by sign (0 = मेष), together
     with the eight rows they were summed from.                */
  function bhinna(owner, signOf) {
    var table = BENEFIC[owner];
    var bindu = [0,0,0,0,0,0,0,0,0,0,0,0];
    var rows = [];

    CONTRIB.forEach(function (c) {
      var from = signOf[c];                 /* the contributor's sign */
      var houses = table[c] || [];
      var row = [0,0,0,0,0,0,0,0,0,0,0,0];
      houses.forEach(function (h) {
        var s = (from + h - 1) % 12;        /* the h-th house from it */
        row[s] = 1; bindu[s] += 1;
      });
      rows.push({ from: c, fromSign: from, houses: houses, row: row });
    });

    return { owner: owner, bindu: bindu, rows: rows,
             total: bindu.reduce(function (a, b) { return a + b; }, 0) };
  }

  /* ---------- the whole thing ---------- */
  function compute(chart) {
    var signOf = {};
    chart.planets.forEach(function (p) { signOf[p.key] = p.sign; });
    signOf.Asc = chart.ascendant.sign;

    var bhinnas = {}, sarva = [0,0,0,0,0,0,0,0,0,0,0,0];
    OWNERS.forEach(function (o) {
      var b = bhinna(o, signOf);
      bhinnas[o] = b;
      for (var s = 0; s < 12; s++) { sarva[s] += b.bindu[s]; }
    });

    /* the same totals read as houses rather than signs, which is
       how they are actually used in judgement */
    var lagna = chart.lagnaSign;
    var byHouse = [];
    for (var h = 0; h < 12; h++) { byHouse.push(sarva[(lagna + h) % 12]); }

    return {
      bhinna: bhinnas,
      sarva: sarva,
      sarvaByHouse: byHouse,
      sarvaTotal: sarva.reduce(function (a, b) { return a + b; }, 0),
      owners: OWNERS,
      contributors: CONTRIB,
      /* a planet's own बिन्दु in the sign it actually occupies —
         the single number most often quoted about a graha */
      inOwnSign: (function () {
        var o = {};
        OWNERS.forEach(function (k) { o[k] = bhinnas[k].bindu[signOf[k]]; });
        return o;
      })()
    };
  }

  global.Ashtakavarga = {
    compute: compute, bhinna: bhinna,
    BENEFIC: BENEFIC, OWNERS: OWNERS, CONTRIB: CONTRIB
  };
})(typeof window !== 'undefined' ? window : globalThis);
