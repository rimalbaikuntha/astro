/* ============================================================
   surya.js — सूर्यसिद्धान्त ग्रहगणित
   Mean and true sidereal (निरयन) longitudes computed strictly by
   the Surya Siddhanta, as translated by Rev. Ebenezer Burgess
   (1860; Gangooly ed.).  Everything here is traditional: the
   mahayuga revolution counts, the 24-entry जया (sine) table of
   radius 3438, the manda and shighra epicycles, and the four-step
   correction order of II.43-45.  No modern ephemeris is used.

   Verified against Burgess's own worked example for midnight,
   1 January 1860, at Washington — mean places, the intermediate
   shighra-kendra of Mercury, and all seven true places — to
   within one arc-minute, the precision at which he printed them.

   References (chapter.verse of the Surya Siddhanta):
     I.29-34   revolutions in a mahayuga
     I.41-44   revolutions of the apsides and nodes in a kalpa
     I.53      civil days in a mahayuga; the Kali epoch
     I.60-61   देशान्तर, the correction for difference of meridian
     II.15-27  the table of sines
     II.34-37  dimensions of the epicycles
     II.38     interpolating the epicycle between the quadrants
     II.39     the manda equation
     II.40-42  the shighra equation
     II.43-45  the four-step order, and the sign of each equation
   ============================================================ */
(function (global) {
  'use strict';

  /* ---------- fundamental constants ---------- */
  var CIVIL  = 1577917828;            // civil days in a mahayuga (I.37)
  var KALPA  = CIVIL * 1000;          // a kalpa is 1000 mahayugas
  var EPOCH  = 588465.5;              // Julian Day of the Kali epoch:
                                      // midnight at Ujjayini, 17/18 Feb 3102 BCE
  var UJJAIN = 75 + 47 / 60;          // Ujjayini, 5h 3m 8s east of Greenwich
  var R      = 3438;                  // त्रिज्या — radius in minutes of arc

  /* revolutions in a mahayuga (I.29-34).  For Mercury and Venus the
     count belongs to the शीघ्रोच्च, not to the planet: in this system
     the two inferior planets take the Sun's mean motion as their own. */
  var REV = {
    Sun:     4320000,
    Moon:   57753336,
    Mars:    2296832,
    Mercury:17937060,                 // शीघ्रोच्च
    Jupiter:  364220,
    Venus:   7022376,                 // शीघ्रोच्च
    Saturn:   146568,
    apsis:    488203,                 // the Moon's apsis, direct
    node:     232238                  // the Moon's node, retrograde
  };

  /* The Moon's apsis stood at 90° and her node at 180° at the Kali
     epoch; every other body stood at the first point of Aries. */
  var MOON_APSIS_EPOCH = 90;
  var MOON_NODE_EPOCH  = 180;

  /* मन्दोच्च — the apsis of each planet at the Kali epoch, and its
     revolutions in a kalpa (I.41-42).  The motion is so slow that it
     amounts to less than half a degree in the five thousand years
     since; it is carried here only for exactness. */
  var UCCA  = {
    Sun:      77.13,                  //  2s 17° 7′48″
    Mercury: 220.32,                  //  7s 10°19′12″
    Venus:    79.65,                  //  2s 19°39′ 0″
    Mars:    129.96,                  //  4s  9°57′36″
    Jupiter: 171.00,                  //  5s 21° 0′ 0″
    Saturn:  236.61                   //  7s 26°36′36″
  };
  var UCCA_REV = { Sun:387, Mercury:368, Venus:535, Mars:204, Jupiter:900, Saturn:39 };

  /* epicycles, in degrees of the planet's own orbit (II.34-37):
     [at the end of the even quadrants, at the end of the odd] */
  var MANDA = {
    Sun:    [14, 13 + 40 / 60],
    Moon:   [32, 31 + 40 / 60],
    Mars:   [75, 72],
    Mercury:[30, 28],
    Jupiter:[33, 32],
    Venus:  [12, 11],
    Saturn: [49, 48]
  };
  var SHIGHRA = {
    Mars:   [235, 232],
    Mercury:[133, 132],
    Jupiter:[ 70,  72],
    Venus:  [262, 260],
    Saturn: [ 39,  40]
  };

  /* ---------- the table of sines (II.15-22) ----------
     Twenty-four जया, at intervals of 3°45′, to radius 3438′.
     SINE[i] is the sine of (i+1) × 3°45′. */
  var SINE = [
     225,  449,  671,  890, 1105, 1315, 1520, 1719,
    1910, 2093, 2267, 2431, 2585, 2728, 2859, 2978,
    3084, 3177, 3256, 3321, 3372, 3409, 3431, 3438
  ];

  function rev(x) { x = x % 360; return x < 0 ? x + 360 : x; }

  /* जया — the tabular sine, interpolated, signed over the whole circle */
  function jya(x) {
    x = rev(x);
    var sign = 1;
    if (x > 180) { x -= 180; sign = -1; }
    if (x > 90) { x = 180 - x; }
    var i = x / 3.75;
    var k = Math.floor(i);
    var f = i - k;
    var lo = k > 0 ? SINE[k - 1] : 0;
    var hi = k < 24 ? SINE[k] : R;
    return sign * (lo + f * (hi - lo));
  }

  /* कोटिज्या — the sine of the complement */
  function koti(x) { return jya(x + 90); }

  /* चाप — the arc answering to a given sine, in degrees */
  function arc(v) {
    var sign = v < 0 ? -1 : 1;
    v = Math.abs(v);
    if (v >= R) { return sign * 90; }
    var k = 0;
    while (k < 24 && SINE[k] <= v) { k++; }
    var lo = k > 0 ? SINE[k - 1] : 0;
    return sign * ((k + (v - lo) / (SINE[k] - lo)) * 3.75);
  }

  /* ---------- अहर्गण ----------
     Days elapsed since the Kali epoch, reckoned in mean solar time at
     Ujjayini.  Adding the meridian term to a Greenwich instant is the
     देशान्तर correction of I.60-61, carried in days rather than yojanas. */
  function ahargana(jdUT) { return (jdUT - EPOCH) + UJJAIN / 360; }

  function meanLon(body, t) { return rev(REV[body] * t / CIVIL * 360); }
  function mandocca(body, t) { return rev(UCCA[body] + UCCA_REV[body] * t / KALPA * 360); }

  /* ---------- मन्दफल — the equation of the apsis (II.38-39) ---------- */
  function mandaPhala(lon, ucca, even, odd) {
    var b = jya(ucca - lon);                       // केन्द्र runs from planet to apsis
    var c = even + (odd - even) * Math.abs(b) / R; // II.38
    return arc(b * c / 360);                       // II.39
  }

  /* ---------- शीघ्रफल — the equation of the conjunction (II.40-42) ---------- */
  function shighraPhala(lon, ucca, even, odd) {
    var kendra = rev(ucca - lon);
    var b = jya(kendra), k = koti(kendra);
    var c  = even + (odd - even) * Math.abs(b) / R;
    var bp = b * c / 360;                          // भुजफल
    var kp = k * c / 360;                          // कोटिफल
    var karna = Math.sqrt((R + kp) * (R + kp) + bp * bp);   // II.41
    return arc(R * bp / karna);                             // II.42
  }

  /* ---------- the four-step correction (II.43-44) ----------
     For Mars and the rest: half the shighra, then half the manda, then
     the whole manda applied to the mean place, then the whole shighra. */
  function truePlanet(mean, shighrocca, ucca, manda, shighra) {
    var L = mean + shighraPhala(mean, shighrocca, shighra[0], shighra[1]) / 2;
    L = L + mandaPhala(L, ucca, manda[0], manda[1]) / 2;
    L = mean + mandaPhala(L, ucca, manda[0], manda[1]);
    L = L + shighraPhala(L, shighrocca, shighra[0], shighra[1]);
    return rev(L);
  }

  /* ---------- the nine grahas, sidereal ----------
     jdUT is a Julian Day in universal time.  The longitudes returned are
     निरयन by construction: the Surya Siddhanta reckons from the fixed
     first point of Aries, so no ayanamsa is subtracted. */
  function longitudes(jdUT) {
    var t = ahargana(jdUT);
    var out = {}, i, p;

    /* the Sun and Moon take the manda correction only (II.43) */
    var ms = meanLon('Sun', t);
    out.Sun = rev(ms + mandaPhala(ms, mandocca('Sun', t), MANDA.Sun[0], MANDA.Sun[1]));

    var mm = meanLon('Moon', t);
    var apsis = rev(MOON_APSIS_EPOCH + meanLon('apsis', t));
    out.Moon = rev(mm + mandaPhala(mm, apsis, MANDA.Moon[0], MANDA.Moon[1]));

    /* राहु and केतु are the Moon's mean node, which moves backward */
    out.Rahu = rev(MOON_NODE_EPOCH - meanLon('node', t));
    out.Ketu = rev(out.Rahu + 180);

    var star = ['Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
    for (i = 0; i < star.length; i++) {
      p = star[i];
      var mean, sh;
      if (p === 'Mercury' || p === 'Venus') {
        mean = ms;                    // the Sun's mean place serves as theirs
        sh   = meanLon(p, t);         // and their own motion is the शीघ्रोच्च
      } else {
        mean = meanLon(p, t);
        sh   = ms;                    // for the superior planets the Sun is the शीघ्रोच्च
      }
      out[p] = truePlanet(mean, sh, mandocca(p, t), MANDA[p], SHIGHRA[p]);
    }

    out.meanSun = ms;
    out.meanMoon = mm;
    out.moonApsis = apsis;
    out.ahargana = t;
    return out;
  }

  /* वक्री — retrograde if the longitude two hours hence is smaller */
  function retrograde(jdUT) {
    var a = longitudes(jdUT), b = longitudes(jdUT + 2 / 24), r = {};
    var names = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];
    for (var i = 0; i < names.length; i++) {
      var d = ((b[names[i]] - a[names[i]] + 540) % 360) - 180;
      r[names[i]] = d < 0;
    }
    r.Sun = false; r.Moon = false; r.Rahu = true; r.Ketu = true;
    return r;
  }

  global.Surya = {
    longitudes: longitudes,
    retrograde: retrograde,
    ahargana: ahargana,
    jya: jya,
    arc: arc,
    EPOCH: EPOCH,
    UJJAIN: UJJAIN
  };
})(window);
