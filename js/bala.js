/* ============================================================
   bala.js — षड्बल, भावबल, विंशोपक बल / Planetary strength
   ------------------------------------------------------------
   Parashara's six sources of strength (BPHS ch. 27), the
   strength of the twelve भाव, and the विंशोपक bala drawn from
   the divisional charts.

   Strength is counted in षष्ट्यंश (shashtiamsa), sixtieths of a
   रूप: 60 षष्ट्यंश make one रूप.  A graha is reckoned strong if
   it clears the minimum laid down for it, which differs graha by
   graha — the Sun needs 5 रूप, Saturn only 5 as well, but the
   Moon 6 and Venus 5.5.  The ratio of what a graha has to what
   it needs is the number actually worth reading, and is what
   `ratio` holds below.

   Two honest notes on what is and is not done here:

   चेष्टा बल properly wants the planet's शीघ्रोच्च — its distance
   from the point of its own fastest motion — which the Surya
   Siddhanta gives directly and modern elements do not.  It is
   computed here from the planet's actual motion against its mean
   motion, which is the same quantity by a different road and
   agrees closely; for the Sun and the Moon, which have no
   retrogression, Parashara substitutes अयन बल and so does this.

   भाव बल uses भाव मध्य taken equally from the लग्न degree.  The
   chart itself stays whole-sign, as every Nepali पात्रो draws it;
   the cusps exist only to give भाव बल a midpoint to measure from.
   ============================================================ */
(function (global) {
  'use strict';

  var D2R = Math.PI / 180;
  function sind(x) { return Math.sin(x * D2R); }
  function cosd(x) { return Math.cos(x * D2R); }
  function rev(x) { x = x % 360; return x < 0 ? x + 360 : x; }
  function G() { return global.Graha; }

  var SEVEN = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'];

  /* the minimum षड्बल, in रूप, that each graha must reach
     (BPHS 27.95) */
  var NEEDS = { Sun:5, Moon:6, Mars:5, Mercury:7, Jupiter:6.5, Venus:5.5, Saturn:5 };

  /* mean daily motion, for चेष्टा बल */
  var MEAN_MOTION = { Sun:0.9856, Moon:13.1764, Mars:0.5240, Mercury:1.3833,
                      Jupiter:0.0831, Venus:1.6021, Saturn:0.0335 };

  /* ============================================================
     1. स्थान बल — positional strength (five parts)
     ============================================================ */

  /* उच्च बल: full 60 at the exact degree of exaltation, nothing
     at the exact degree of debilitation, straight line between */
  function uchchaBala(key, lon) {
    var deb = G().debilLon(key);
    if (deb === null) return 0;
    var d = Math.abs(rev(lon - deb));
    if (d > 180) d = 360 - d;
    return d / 3;                            /* 180 deg -> 60 shashtiamsa */
  }

  /* सप्तवर्गज बल: the graha's dignity in each of the seven
     divisions, scored and summed */
  var DIGNITY_POINTS = {
    moolatrikona: 45, exalted: 30, own: 30, 'great friend': 22.5,
    friend: 15, neutral: 7.5, enemy: 3.75, 'great enemy': 1.875,
    debilitated: 1.875, none: 7.5
  };

  function saptavargajaBala(key, lon, placedSigns) {
    if (!global.Varga) return 0;
    var keys = global.Varga.GROUPS.saptavarga, total = 0;
    keys.forEach(function (vk) {
      var s = global.Varga.sign(vk, lon);
      var dg;
      if (G().EXALT[key] === s) dg = 'exalted';
      else if ((G().EXALT[key] + 6) % 12 === s) dg = 'debilitated';
      else if (G().owns(key, s)) dg = 'own';
      else {
        /* against the lord of that varga sign, compounded with
           where the two actually stand in the राशि chart */
        var lord = G().LORD[s];
        dg = (placedSigns && placedSigns[lord] !== undefined && placedSigns[key] !== undefined)
           ? G().compoundRelation(key, lord, placedSigns[key], placedSigns[lord])
           : G().relation(key, lord);
      }
      total += (DIGNITY_POINTS[dg] || 7.5);
    });
    return total;
  }

  /* ओज-युग्म बल: a graha is at home in odd or in even signs.
     The Moon and Venus want even signs, the rest odd; counted in
     the राशि and again in the नवांश, 15 apiece.               */
  function ojaYugmaBala(key, lon) {
    var wantsEven = (key === 'Moon' || key === 'Venus');
    var rasi = Math.floor(lon / 30) % 12;
    var nav = global.Varga ? global.Varga.sign('D9', lon) : rasi;
    var v = 0;
    if ((rasi % 2 === 1) === wantsEven) v += 15;
    if ((nav % 2 === 1) === wantsEven) v += 15;
    return v;
  }

  /* केन्द्र बल: 60 in an angle, 30 in a succedent, 15 in a cadent */
  function kendraBala(house) {
    if ([1,4,7,10].indexOf(house) >= 0) return 60;
    if ([2,5,8,11].indexOf(house) >= 0) return 30;
    return 15;
  }

  /* द्रेष्काण बल: a male graha gains 15 in the first third of a
     sign, a neuter one in the second, a female one in the third */
  var GENDER = { Sun:'m', Mars:'m', Jupiter:'m', Moon:'f', Venus:'f',
                 Mercury:'n', Saturn:'n' };
  function drekkanaBala(key, degInSign) {
    var third = Math.floor(degInSign / 10);          /* 0,1,2 */
    var want = { m:0, n:1, f:2 }[GENDER[key]];
    return third === want ? 15 : 0;
  }

  /* ============================================================
     2. दिक् बल — directional strength
     ============================================================ */
  function digBala(key, lon, bhavaMadhya) {
    var h = G().DIG_HOUSE[key];
    if (!h) return 0;
    /* full strength at the midpoint of its own house, none at the
       midpoint of the seventh from it */
    var weakest = bhavaMadhya[(h + 5) % 12];
    var d = Math.abs(rev(lon - weakest));
    if (d > 180) d = 360 - d;
    return d / 3;
  }

  /* ============================================================
     3. काल बल — temporal strength (six parts)
     ============================================================ */

  /* नतोन्नत (BPHS 27.10-11): the Sun, Jupiter and Venus are
     strongest at noon and weakest at midnight; the Moon, Mars
     and Saturn the other way about.  Mercury is never weakened
     by the hour and always has the full sixty.

     `localHours` is the clock time of birth, 0 to 24.  The two
     strengths are a straight line from one extreme to the other
     and always add to sixty.                                   */
  var DIURNAL = ['Sun','Jupiter','Venus'];

  function natonnataBala(key, localHours) {
    if (key === 'Mercury') { return 60; }
    var fromNoon = Math.abs(localHours - 12);          /* 0 at noon, 12 at midnight */
    var dayStrength = 60 * (1 - fromNoon / 12);
    return DIURNAL.indexOf(key) >= 0 ? dayStrength : 60 - dayStrength;
  }

  /* पक्ष बल: benefics gain as the Moon waxes, malefics as it
     wanes.  The Moon's own पक्ष बल is doubled.                */
  function pakshaBala(key, sunLon, moonLon) {
    var elong = rev(moonLon - sunLon);
    var waxing = elong <= 180 ? elong : 360 - elong;      /* 0..180 */
    var benefic = !G().isMalefic(key);
    /* Mercury counts as benefic here unless with a malefic; the
       simple reading is taken */
    var v = benefic ? (waxing / 3) : (60 - waxing / 3);
    if (key === 'Moon') v *= 2;
    return v;
  }

  /* त्रिभाग बल: the day and the night are each cut in three, and
     a graha rules one part.  Jupiter always gets 60 besides.   */
  var TRIBHAGA_DAY   = ['Mercury','Sun','Saturn'];
  var TRIBHAGA_NIGHT = ['Moon','Venus','Mars'];
  function tribhagaBala(key, isDay, part) {
    if (key === 'Jupiter') return 60;
    var ruler = isDay ? TRIBHAGA_DAY[part] : TRIBHAGA_NIGHT[part];
    return key === ruler ? 60 : 0;
  }

  /* अब्द, मास, वार and होरा बल: the lords of the year, the month,
     the weekday and the hour.  15, 30, 45 and 60 respectively. */
  var WEEK_LORD = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'];
  function varaBala(key, weekday) { return WEEK_LORD[weekday] === key ? 45 : 0; }

  /* होरा बल: the hours run in the Chaldean order from sunrise,
     the first of them belonging to the lord of the weekday.
     Sunrise is taken at six o'clock, which is within about an
     hour of the truth anywhere in Nepal in any season; an exact
     sunrise would need the day's semi-diurnal arc, and would
     move this by at most one hora.                             */
  var CHALDEAN = ['Saturn','Jupiter','Mars','Sun','Venus','Mercury','Moon'];

  function horaBala(key, weekday, localHours) {
    var sinceSunrise = (localHours - 6 + 24) % 24;
    var startIdx = CHALDEAN.indexOf(WEEK_LORD[weekday]);
    var lord = CHALDEAN[(startIdx + Math.floor(sinceSunrise)) % 7];
    return lord === key ? 60 : 0;
  }
  function abdaMasaBala(key, jd) {
    /* the lord of the year and of the month, by the count of
       civil days from the Kali epoch (BPHS 27.24-26) */
    var ahar = Math.floor(jd - 588465.5);
    var abdaLord = WEEK_LORD[(Math.floor(ahar / 360) * 3 + 1) % 7];
    var masaLord = WEEK_LORD[(Math.floor(ahar / 30) * 2 + 1) % 7];
    return (abdaLord === key ? 15 : 0) + (masaLord === key ? 30 : 0);
  }

  /* अयन बल (BPHS 27.15-18): how far north or south of the
     celestial equator the graha stands, in the direction it
     gains by.  The Sun, Mars, Jupiter, Venus and Mercury gain by
     northern declination, the Moon and Saturn by southern;
     Mercury is counted as gaining either way.  The Sun's अयन बल
     is doubled.  The scale is 30 at the equator, running to 60
     at the full 24° of declination and to 0 at the other end. */
  var NORTH_GOOD = ['Sun','Mars','Jupiter','Venus','Mercury'];

  function ayanaBala(key, lon, obliquity, doubled) {
    var decl = Math.asin(sind(obliquity) * sind(lon)) / D2R;
    var v;
    if (key === 'Mercury') {
      v = 30 * (1 + Math.abs(decl) / 24);
    } else {
      var k = NORTH_GOOD.indexOf(key) >= 0 ? 1 : -1;
      v = 30 * (1 + k * decl / 24);
    }
    v = Math.max(0, Math.min(60, v));
    /* the Sun's अयन बल is doubled where it enters काल बल, but
       not where it stands in for चेष्टा बल */
    if (doubled && key === 'Sun') { v *= 2; }
    return v;
  }

  /* ============================================================
     4. चेष्टा बल — motional strength
     ============================================================ */
  function cheshtaBala(key, speed) {
    if (key === 'Sun' || key === 'Moon') { return null; }  /* ayana stands in */
    var mean = MEAN_MOTION[key];
    if (!mean) return 0;
    /* retrograde is the strongest state, stationary next, swift
       direct motion the weakest (BPHS 27.19-23) */
    if (speed < 0) {
      /* deep retrograde reaches the full 60 */
      return Math.min(60, 60 * Math.min(1, Math.abs(speed) / mean + 0.5));
    }
    var ratio = speed / mean;
    if (ratio < 0.25) return 45;                  /* nearly stationary */
    if (ratio < 0.75) return 30;
    if (ratio < 1.25) return 15;
    return 7.5;                                   /* very swift */
  }

  /* ============================================================
     5. नैसर्गिक बल, 6. दृक् बल
     ============================================================ */
  function naisargikaBala(key) { return (G().NAISARGIKA[key] || 0) * 60; }

  /* दृक् बल: the aspects a graha receives, benefics adding and
     malefics taking away.

     Parashara's दृष्टि is a piecewise line in the angular
     distance, and it is worth stating the anchors it has to hit,
     because they are what the shape is for:

         the 7th, 180°  — full aspect,      60 विरूप
         the 4th and 8th,  90° and 210° — three quarters, 45
         the 5th and 9th, 120° and 240° — one half,       30
         the 3rd and 10th, 60° and 270° — one quarter,    15
         nothing within 30°, nothing past 300°

     (BPHS 26.2-5.)                                           */
  function drishtiValue(d) {
    d = rev(d);
    if (d < 30)  return 0;
    if (d < 60)  return (d - 30) / 2;          /*  0 ->  15 */
    if (d < 90)  return (d - 60) + 15;         /* 15 ->  45 */
    if (d < 120) return (120 - d) / 2 + 30;    /* 45 ->  30 */
    if (d < 150) return 150 - d;               /* 30 ->   0 */
    if (d < 180) return (d - 150) * 2;         /*  0 ->  60 */
    if (d < 300) return 60 - (d - 180) / 2;    /* 60 ->   0 */
    return 0;
  }

  function drikBala(key, lon, planets) {
    var total = 0;
    planets.forEach(function (o) {
      if (o.key === key || o.key === 'Rahu' || o.key === 'Ketu') return;
      var v = drishtiValue(rev(lon - o.lon));
      total += G().isMalefic(o.key) ? -v / 4 : v / 4;
    });
    return total;
  }

  /* ============================================================
     the whole षड्बल
     ============================================================ */
  function shadbala(chart) {
    var sun  = chart.planets.filter(function (p) { return p.key === 'Sun'; })[0];
    var moon = chart.planets.filter(function (p) { return p.key === 'Moon'; })[0];
    var ascLon = chart.ascendant.lon;

    var placedSigns = {};
    chart.planets.forEach(function (p) { placedSigns[p.key] = p.sign; });

    /* the clock hour of the birth, which three of the six काल
       बल need; sunrise is taken at six */
    var localHours = (chart.hour == null ? 12 : chart.hour) +
                     (chart.minute == null ? 0 : chart.minute) / 60;
    var isDay = localHours >= 6 && localHours < 18;
    /* which third of the day, or of the night */
    var part = isDay ? Math.min(2, Math.floor((localHours - 6) / 4))
                     : Math.min(2, Math.floor((((localHours - 18) + 24) % 24) / 4));

    var weekday = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
                    .indexOf(chart.panchanga.varaEn);
    if (weekday < 0) weekday = 0;
    var obliquity = 23.44;

    var rows = SEVEN.map(function (key) {
      var p = chart.planets.filter(function (x) { return x.key === key; })[0];

      var sthana = {
        uchcha:       uchchaBala(key, p.lon),
        saptavargaja: saptavargajaBala(key, p.lon, placedSigns),
        ojaYugma:     ojaYugmaBala(key, p.lon),
        kendra:       kendraBala(p.house),
        drekkana:     drekkanaBala(key, p.degInSign)
      };
      sthana.total = sthana.uchcha + sthana.saptavargaja + sthana.ojaYugma +
                     sthana.kendra + sthana.drekkana;

      var ayana = ayanaBala(key, p.lon, obliquity, true);
      var kala = {
        natonnata: natonnataBala(key, localHours),
        paksha:    pakshaBala(key, sun.lon, moon.lon),
        tribhaga:  tribhagaBala(key, isDay, part),
        abdaMasa:  abdaMasaBala(key, chart.julianDay),
        vara:      varaBala(key, weekday),
        hora:      horaBala(key, weekday, localHours),
        ayana:     ayana
      };
      kala.total = kala.natonnata + kala.paksha + kala.tribhaga +
                   kala.abdaMasa + kala.vara + kala.hora + kala.ayana;

      /* the Sun and the Moon never turn back, so Parashara gives
         them their अयन बल in place of चेष्टा बल (27.23) — the
         plain one, not the Sun's doubled figure */
      var cheshta = cheshtaBala(key, p.speed);
      if (cheshta === null) { cheshta = ayanaBala(key, p.lon, obliquity, false); }

      var dig = digBala(key, p.lon, chart.bhavaMadhya);
      var nais = naisargikaBala(key);
      var drik = drikBala(key, p.lon, chart.planets);

      var total = sthana.total + dig + kala.total + cheshta + nais + drik;

      return {
        key: key, nameNe: p.nameNe, nameEn: p.nameEn,
        sthana: sthana, dig: dig, kala: kala,
        cheshta: cheshta, naisargika: nais, drik: drik,
        total: total,
        rupa: total / 60,
        needs: NEEDS[key],
        ratio: (total / 60) / NEEDS[key],
        strong: (total / 60) >= NEEDS[key]
      };
    });

    /* the ranking is what a reader actually wants from this */
    var ranked = rows.slice().sort(function (a, b) { return b.ratio - a.ratio; });
    ranked.forEach(function (r, i) { r.rank = i + 1; });

    return { rows: rows, ranked: ranked, isDay: isDay };
  }

  /* ============================================================
     भाव बल
     ============================================================ */
  var BHAVA_KARAKA = { 1:'Sun', 2:'Jupiter', 3:'Mars', 4:'Moon', 5:'Jupiter',
                       6:'Mars', 7:'Venus', 8:'Saturn', 9:'Jupiter',
                       10:'Mercury', 11:'Jupiter', 12:'Saturn' };

  function bhavaBala(chart, sb) {
    var byKey = {};
    sb.rows.forEach(function (r) { byKey[r.key] = r; });

    var out = [];
    for (var h = 1; h <= 12; h++) {
      var sign = (chart.lagnaSign + h - 1) % 12;
      var lord = G().LORD[sign];
      var mid = chart.bhavaMadhya[h - 1];

      /* भावाधिपति बल: the strength of the house's own lord */
      var adhipati = byKey[lord] ? byKey[lord].total : 0;

      /* भाव दिग् बल: by the nature of the house */
      var dig = 0;
      if ([1, 10].indexOf(h) >= 0) dig = 60;
      else if ([4, 7].indexOf(h) >= 0) dig = 50;
      else if ([2, 5, 9, 11].indexOf(h) >= 0) dig = 40;
      else dig = 20;

      /* भाव दृक् बल: what aspects the midpoint */
      var drik = 0;
      chart.planets.forEach(function (p) {
        if (p.key === 'Rahu' || p.key === 'Ketu') return;
        var v = drishtiValue(rev(mid - p.lon));
        drik += G().isMalefic(p.key) ? -v / 4 : v / 4;
      });

      /* कारक बल: the natural significator of the house */
      var kar = BHAVA_KARAKA[h];
      var karaka = byKey[kar] ? byKey[kar].total * 0.25 : 0;

      /* occupants lend their own strength */
      var occupants = chart.planets.filter(function (p) { return p.house === h; });
      var occ = occupants.reduce(function (a, p) {
        return a + (byKey[p.key] ? byKey[p.key].total * 0.25 : 0);
      }, 0);

      var total = adhipati + dig + drik + karaka + occ;
      out.push({
        house: h, sign: sign, lord: lord,
        adhipati: adhipati, dig: dig, drik: drik, karaka: karaka, occupant: occ,
        total: total, rupa: total / 60,
        occupants: occupants.map(function (p) { return p.key; })
      });
    }
    var ranked = out.slice().sort(function (a, b) { return b.total - a.total; });
    ranked.forEach(function (r, i) { r.rank = i + 1; });
    return { rows: out, ranked: ranked };
  }

  /* ============================================================
     विंशोपक बल — strength drawn from the divisional charts
     ============================================================ */
  var VIMSOPAKA_WEIGHTS = {
    shadvarga:    { D1:6, D2:2, D3:4, D9:5, D12:2, D30:1 },
    saptavarga:   { D1:5, D2:2, D3:3, D7:2.5, D9:4.5, D12:2, D30:1 },
    dasavarga:    { D1:3, D2:1.5, D3:1.5, D7:1.5, D9:1.5, D10:1.5, D12:1.5, D16:1.5, D30:1.5, D60:5 },
    shodasavarga: { D1:3.5, D2:1, D3:1, D4:0.5, D7:0.5, D9:3, D10:0.5, D12:0.5,
                    D16:2, D20:0.5, D24:0.5, D27:0.5, D30:1, D40:0.5, D45:0.5, D60:4 }
  };
  /* what a graha scores in one varga, out of 20 */
  var VIMSOPAKA_POINTS = {
    moolatrikona: 20, exalted: 20, own: 20, 'great friend': 18,
    friend: 15, neutral: 10, enemy: 7, 'great enemy': 5,
    debilitated: 5, none: 10
  };

  function vimsopaka(chart, groupName) {
    if (!global.Varga) return null;
    var weights = VIMSOPAKA_WEIGHTS[groupName];
    var placedSigns = {};
    chart.planets.forEach(function (p) { placedSigns[p.key] = p.sign; });

    var rows = SEVEN.map(function (key) {
      var p = chart.planets.filter(function (x) { return x.key === key; })[0];
      var score = 0, maxW = 0;
      for (var vk in weights) {
        var s = global.Varga.sign(vk, p.lon);
        var dg;
        if (G().EXALT[key] === s) dg = 'exalted';
        else if ((G().EXALT[key] + 6) % 12 === s) dg = 'debilitated';
        else if (G().owns(key, s)) dg = 'own';
        else {
          var lord = G().LORD[s];
          dg = G().compoundRelation(key, lord, placedSigns[key],
                 placedSigns[lord] === undefined ? placedSigns[key] : placedSigns[lord]);
        }
        score += (VIMSOPAKA_POINTS[dg] || 10) * weights[vk];
        maxW += weights[vk];
      }
      /* the weights are chosen so the sum is 20 when every varga
         is at its best; normalise so the figure is out of 20 */
      var value = score / (maxW * 20) * 20;
      return {
        key: key, nameNe: p.nameNe, nameEn: p.nameEn,
        value: value,
        verdictNe: value >= 15 ? 'पूर्ण बल' : value >= 10 ? 'मध्यम' : 'दुर्बल',
        verdictEn: value >= 15 ? 'strong' : value >= 10 ? 'middling' : 'weak'
      };
    });
    return { group: groupName, rows: rows };
  }

  function compute(chart) {
    var sb = shadbala(chart);
    return {
      shadbala: sb,
      bhavaBala: bhavaBala(chart, sb),
      vimsopaka: {
        shadvarga:    vimsopaka(chart, 'shadvarga'),
        saptavarga:   vimsopaka(chart, 'saptavarga'),
        dasavarga:    vimsopaka(chart, 'dasavarga'),
        shodasavarga: vimsopaka(chart, 'shodasavarga')
      }
    };
  }

  global.Bala = {
    compute: compute,
    shadbala: shadbala,
    bhavaBala: bhavaBala,
    vimsopaka: vimsopaka,
    drishtiValue: drishtiValue,
    NEEDS: NEEDS,
    SEVEN: SEVEN
  };
})(typeof window !== 'undefined' ? window : globalThis);
