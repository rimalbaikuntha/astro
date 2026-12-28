/* ============================================================
   astro.js — ज्योतिषीय गणना / Sidereal astrology engine
   ------------------------------------------------------------
   Pure functions. Two ganitas live here, chosen by `method`:

     'surya' — सूर्यसिद्धान्त, computed in surya.js.  निरयन by
               construction, so no ayanamsa is subtracted.  This
               is what a Nepali patro is cast by, and the default.

     'drik'  — दृक् सिद्धान्त.  The Sun and the Moon come from the
               series in ephem.js (Meeus ch. 25 and 47, verified
               against his worked examples and against four
               published new moons); Mercury through Saturn from
               Paul Schlyter's orbital elements, good to a couple
               of arcminutes.  Shifted to the sidereal zodiac by
               the mean Lahiri (चित्रपक्ष) ayanamsa, with राहु the
               mean node, as Lahiri's own tables have it.

   Neither is an ephemeris-grade library, and neither needs to be:
   a chart is read to the sign, the नक्षत्र and the पाद, the finest
   of which is 3°20′ wide.  What does matter, and is handled, is
   ΔT and the right UTC offset for the birth date — an hour of
   error there moves the लग्न by about fifteen degrees.
   ============================================================ */
(function (global) {
  'use strict';

  var D2R = Math.PI / 180, R2D = 180 / Math.PI;
  function rad(x){ return x * D2R; }
  function deg(x){ return x * R2D; }
  function rev(x){ x = x % 360; return x < 0 ? x + 360 : x; }
  function sind(x){ return Math.sin(rad(x)); }
  function cosd(x){ return Math.cos(rad(x)); }
  function tand(x){ return Math.tan(rad(x)); }

  /* ---------- Day number: days since 2000 Jan 0.0 TT ---------- */
  function dayNumber(y, m, D, utHours) {
    var d = 367 * y
          - Math.floor(7 * (y + Math.floor((m + 9) / 12)) / 4)
          + Math.floor(275 * m / 9) + D - 730530;
    return d + utHours / 24;
  }

  /* ---------- Orbital elements ---------- */
  function elements(body, d) {
    switch (body) {
      case 'Sun':     return { N:0, i:0, w:282.9404 + 4.70935e-5*d, a:1.000000, e:0.016709 - 1.151e-9*d, M:rev(356.0470 + 0.9856002585*d) };
      case 'Moon':    return { N:rev(125.1228 - 0.0529538083*d), i:5.1454, w:rev(318.0634 + 0.1643573223*d), a:60.2666, e:0.054900, M:rev(115.3654 + 13.0649929509*d) };
      case 'Mercury': return { N:rev(48.3313 + 3.24587e-5*d), i:7.0047 + 5.00e-8*d, w:rev(29.1241 + 1.01444e-5*d), a:0.387098, e:0.205635 + 5.59e-10*d, M:rev(168.6562 + 4.0923344368*d) };
      case 'Venus':   return { N:rev(76.6799 + 2.46590e-5*d), i:3.3946 + 2.75e-8*d, w:rev(54.8910 + 1.38374e-5*d), a:0.723330, e:0.006773 - 1.302e-9*d, M:rev(48.0052 + 1.6021302244*d) };
      case 'Mars':    return { N:rev(49.5574 + 2.11081e-5*d), i:1.8497 - 1.78e-8*d, w:rev(286.5016 + 2.92961e-5*d), a:1.523688, e:0.093405 + 2.516e-9*d, M:rev(18.6021 + 0.5240207766*d) };
      case 'Jupiter': return { N:rev(100.4542 + 2.76854e-5*d), i:1.3030 - 1.557e-7*d, w:rev(273.8777 + 1.64505e-5*d), a:5.20256, e:0.048498 + 4.469e-9*d, M:rev(19.8950 + 0.0830853001*d) };
      case 'Saturn':  return { N:rev(113.6634 + 2.38980e-5*d), i:2.4886 - 1.081e-7*d, w:rev(339.3939 + 2.97661e-5*d), a:9.55475, e:0.055546 - 9.499e-9*d, M:rev(316.9670 + 0.0334442282*d) };
    }
  }

  function eccAnomaly(M, e) {
    var E = M + deg(e) * sind(M) * (1 + e * cosd(M));
    for (var k = 0; k < 12; k++) {
      var dE = (E - deg(e) * sind(E) - M) / (1 - e * cosd(E));
      E -= dE;
      if (Math.abs(dE) < 1e-8) break;
    }
    return E;
  }

  /* Heliocentric rectangular coordinates (AU), ecliptic of date */
  function helio(el) {
    var E = eccAnomaly(el.M, el.e);
    var xv = el.a * (cosd(E) - el.e);
    var yv = el.a * Math.sqrt(1 - el.e * el.e) * sind(E);
    var v = deg(Math.atan2(yv, xv));
    var r = Math.sqrt(xv * xv + yv * yv);
    var vw = v + el.w;
    return {
      x: r * (cosd(el.N) * cosd(vw) - sind(el.N) * sind(vw) * cosd(el.i)),
      y: r * (sind(el.N) * cosd(vw) + cosd(el.N) * sind(vw) * cosd(el.i)),
      z: r * (sind(vw) * sind(el.i)),
      r: r, v: v
    };
  }

  function sunPos(d) {
    var el = elements('Sun', d);
    var E = eccAnomaly(el.M, el.e);
    var xv = cosd(E) - el.e, yv = Math.sqrt(1 - el.e * el.e) * sind(E);
    var v = deg(Math.atan2(yv, xv)), r = Math.sqrt(xv * xv + yv * yv);
    return { lon: rev(v + el.w), lat: 0, r: r, M: el.M, w: el.w };
  }

  function moonPos(d) {
    var el = elements('Moon', d), s = elements('Sun', d);
    var p = helio(el);                     // geocentric for the Moon
    var lon = rev(deg(Math.atan2(p.y, p.x)));
    var lat = deg(Math.atan2(p.z, Math.sqrt(p.x * p.x + p.y * p.y)));
    var Ms = s.M, Mm = el.M;
    var Lm = rev(el.N + el.w + el.M), Ls = rev(s.w + s.M);
    var Dd = rev(Lm - Ls), F = rev(Lm - el.N);
    lon += -1.274 * sind(Mm - 2*Dd) + 0.658 * sind(2*Dd) - 0.186 * sind(Ms)
         - 0.059 * sind(2*Mm - 2*Dd) - 0.057 * sind(Mm - 2*Dd + Ms)
         + 0.053 * sind(Mm + 2*Dd)   + 0.046 * sind(2*Dd - Ms)
         + 0.041 * sind(Mm - Ms)     - 0.035 * sind(Dd)
         - 0.031 * sind(Mm + Ms)     - 0.015 * sind(2*F - 2*Dd)
         + 0.011 * sind(Mm - 4*Dd);
    lat += -0.173 * sind(F - 2*Dd) - 0.055 * sind(Mm - F - 2*Dd)
         - 0.046 * sind(Mm + F - 2*Dd) + 0.033 * sind(F + 2*Dd)
         + 0.017 * sind(2*Mm + F);
    return { lon: rev(lon), lat: lat, r: p.r, node: rev(el.N) };
  }

  function planetPos(name, d) {
    var el = elements(name, d);
    var p = helio(el);
    var s = sunPos(d);
    var xs = s.r * cosd(s.lon), ys = s.r * sind(s.lon);
    var xg = p.x + xs, yg = p.y + ys, zg = p.z;
    var lon = rev(deg(Math.atan2(yg, xg)));
    var lat = deg(Math.atan2(zg, Math.sqrt(xg * xg + yg * yg)));

    if (name === 'Jupiter' || name === 'Saturn') {
      var Mj = elements('Jupiter', d).M, Msa = elements('Saturn', d).M;
      if (name === 'Jupiter') {
        lon += -0.332 * sind(2*Mj - 5*Msa - 67.6) - 0.056 * sind(2*Mj - 2*Msa + 21)
             + 0.042 * sind(3*Mj - 5*Msa + 21)    - 0.036 * sind(Mj - 2*Msa)
             + 0.022 * cosd(Mj - Msa)             + 0.023 * sind(2*Mj - 3*Msa + 52)
             - 0.016 * sind(Mj - 5*Msa - 69);
      } else {
        lon += 0.812 * sind(2*Mj - 5*Msa - 67.6) - 0.229 * cosd(2*Mj - 4*Msa - 2)
             + 0.119 * sind(Mj - 2*Msa - 3)      + 0.046 * sind(2*Mj - 6*Msa - 69)
             + 0.014 * sind(Mj - 3*Msa + 32);
        lat += -0.020 * cosd(2*Mj - 4*Msa - 2) + 0.018 * sind(2*Mj - 6*Msa - 49);
      }
      lon = rev(lon);
    }
    return { lon: lon, lat: lat, r: Math.sqrt(xg*xg + yg*yg + zg*zg) };
  }

  /* ---------- Lahiri (चित्रपक्ष) ayanamsa ----------
     The mean ayanamsa: 23°51′10.6″ at J2000.0, carried by the
     IAU general precession in longitude,
         p = 5029.0966″ T + 1.11113″ T² − 0.000006″ T³
     with T in Julian centuries from J2000.0.  No nutation is
     included, which is Lahiri's own definition.                */
  var AYAN_J2000 = 23 + 51 / 60 + 10.6 / 3600;     /* 23.852944° */

  function ayanamsa(d) {
    var T = (d - 1.5) / 36525;              /* d is from 2000 Jan 0.0 */
    var p = 5029.0966 * T + 1.11113 * T * T - 0.000006 * T * T * T;
    return AYAN_J2000 + p / 3600;
  }

  /* ---------- Ascendant ---------- */
  function ascendant(d, utHours, latDeg, lonDegEast) {
    var s = elements('Sun', d);
    var gmst0 = rev(s.w + s.M + 180);                   // degrees
    var lst = rev(gmst0 + utHours * 15.04107 + lonDegEast);
    var ecl = 23.4393 - 3.563e-7 * d;
    var x = cosd(lst);
    var y = -(sind(lst) * cosd(ecl) + tand(latDeg) * sind(ecl));
    return { tropical: rev(deg(Math.atan2(x, y))), lst: lst, ecl: ecl };
  }

  /* ---------- Zodiac names ---------- */
  var RASHI_NE = ['मेष','वृष','मिथुन','कर्कट','सिंह','कन्या','तुला','वृश्चिक','धनु','मकर','कुम्भ','मीन'];
  var RASHI_EN = ['Mesha','Vrisha','Mithuna','Karka','Simha','Kanya','Tula','Vrischika','Dhanu','Makara','Kumbha','Meena'];
  var RASHI_LAT = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];

  var NAK_NE = ['अश्विनी','भरणी','कृत्तिका','रोहिणी','मृगशिरा','आर्द्रा','पुनर्वसु','पुष्य','आश्लेषा','मघा','पूर्वाफाल्गुनी','उत्तराफाल्गुनी','हस्त','चित्रा','स्वाती','विशाखा','अनुराधा','ज्येष्ठा','मूल','पूर्वाषाढा','उत्तराषाढा','श्रवण','धनिष्ठा','शतभिषा','पूर्वाभाद्रपद','उत्तराभाद्रपद','रेवती'];
  var NAK_EN = ['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Mula','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishta','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'];

  var PLANET_NE = { Sun:'सूर्य', Moon:'चन्द्र', Mars:'मंगल', Mercury:'बुध', Jupiter:'बृहस्पति', Venus:'शुक्र', Saturn:'शनि', Rahu:'राहु', Ketu:'केतु', Asc:'लग्न' };
  var PLANET_EN = { Sun:'Sun', Moon:'Moon', Mars:'Mars', Mercury:'Mercury', Jupiter:'Jupiter', Venus:'Venus', Saturn:'Saturn', Rahu:'Rahu', Ketu:'Ketu', Asc:'Ascendant' };
  var PLANET_SHORT_NE = { Sun:'सू', Moon:'च', Mars:'मं', Mercury:'बु', Jupiter:'बृ', Venus:'शु', Saturn:'श', Rahu:'रा', Ketu:'के', Asc:'ल' };
  var PLANET_SHORT_EN = { Sun:'Su', Moon:'Mo', Mars:'Ma', Mercury:'Me', Jupiter:'Ju', Venus:'Ve', Saturn:'Sa', Rahu:'Ra', Ketu:'Ke', Asc:'As' };

  /* Vimshottari */
  var DASHA_ORDER = ['Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury'];
  var DASHA_YEARS = { Ketu:7, Venus:20, Sun:6, Moon:10, Mars:7, Rahu:18, Jupiter:16, Saturn:19, Mercury:17 };

  var TITHI_NE = ['प्रतिपदा','द्वितीया','तृतीया','चतुर्थी','पञ्चमी','षष्ठी','सप्तमी','अष्टमी','नवमी','दशमी','एकादशी','द्वादशी','त्रयोदशी','चतुर्दशी'];
  var TITHI_EN = ['Pratipada','Dwitiya','Tritiya','Chaturthi','Panchami','Shashthi','Saptami','Ashtami','Navami','Dashami','Ekadashi','Dwadashi','Trayodashi','Chaturdashi'];
  var YOGA_NE = ['विष्कम्भ','प्रीति','आयुष्मान','सौभाग्य','शोभन','अतिगण्ड','सुकर्मा','धृति','शूल','गण्ड','वृद्धि','ध्रुव','व्याघात','हर्षण','वज्र','सिद्धि','व्यतीपात','वरीयान','परिघ','शिव','सिद्ध','साध्य','शुभ','शुक्ल','ब्रह्म','ऐन्द्र','वैधृति'];
  var YOGA_EN = ['Vishkambha','Priti','Ayushman','Saubhagya','Shobhana','Atiganda','Sukarma','Dhriti','Shula','Ganda','Vriddhi','Dhruva','Vyaghata','Harshana','Vajra','Siddhi','Vyatipata','Variyan','Parigha','Shiva','Siddha','Sadhya','Shubha','Shukla','Brahma','Indra','Vaidhriti'];
  var KARANA_NE = ['बव','बालव','कौलव','तैतिल','गर','वणिज','विष्टि'];
  var KARANA_EN = ['Bava','Balava','Kaulava','Taitila','Gara','Vanija','Vishti'];
  var VARA_NE = ['आइतबार','सोमबार','मंगलबार','बुधबार','बिहीबार','शुक्रबार','शनिबार'];
  var VARA_EN = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

  /* ---------- Main chart computation ----------
     opts: { year, month, day, hour, minute, tzOffset (hours, e.g. 5.75),
             lat, lon, method ('surya' | 'drik') }                     */
  /* ---------- which ganita? ----------
     'surya'  — सूर्यसिद्धान्त, the method Nepali panchangas are cast by.
                Longitudes come out निरयन already, so nothing is subtracted;
                the ayanamsa reported is the one the siddhanta itself implies,
                and is used only to bring the lagna into the same frame.
     'drik'   — दृक् सिद्धान्त, the modern computation with the Lahiri ayanamsa.
     The caller names one; failing that, SITE_CONFIG.calc.method sets the
     default, and failing that the सूर्यसिद्धान्त is used. */
  var METHODS = ['surya', 'drik'];

  function resolveMethod(m) {
    if (METHODS.indexOf(m) >= 0) { return m; }
    var c = global.SITE_CONFIG && global.SITE_CONFIG.calc && global.SITE_CONFIG.calc.method;
    return METHODS.indexOf(c) >= 0 ? c : 'surya';
  }

  function sidereal(d, method) {
    method = resolveMethod(method);
    var sunTrop = sunPos(d).lon;
    var sid = {}, ay, retro, i;
    var keys = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];

    if (method === 'surya' && global.Surya) {
      var jd = d + 2451543.5;
      var S = global.Surya.longitudes(jd);
      for (i = 0; i < keys.length; i++) { sid[keys[i]] = S[keys[i]]; }
      retro = global.Surya.retrograde(jd);
      ay = rev(sunTrop - S.Sun);
      return { sid: sid, ay: ay, retro: retro, method: 'surya' };
    }

    /* ---- दृक् सिद्धान्त ----
       The Sun and the Moon come from the series in ephem.js, which
       are checked against Meeus's worked examples; Mercury through
       Saturn stay on Schlyter's elements, which hold a couple of
       arcminutes — far inside the tolerance of a sign, a नक्षत्र or
       a पाद.  The Moon gets the better treatment because it alone
       sets the नक्षत्र that the whole Vimshottari dasha hangs on. */
    ay = ayanamsa(d);
    var raw = trueTropical(d);
    for (i = 0; i < keys.length; i++) { sid[keys[i]] = rev(raw[keys[i]] - ay); }
    return { sid: sid, ay: ay, retro: retroFrom(raw, d), method: 'drik' };
  }

  /* Apparent tropical longitudes for the दृक् path, all in one
     frame: referred to the mean equinox of date with the nutation
     in longitude added, which is what sidereal software means by
     "apparent" before the ayanamsa is taken off. */
  function trueTropical(d) {
    if (!global.Ephem) {                       /* ephem.js absent: fall back */
      var mFall = moonPos(d);
      return {
        Sun: sunPos(d).lon, Moon: mFall.lon,
        Mercury: planetPos('Mercury', d).lon, Venus: planetPos('Venus', d).lon,
        Mars: planetPos('Mars', d).lon, Jupiter: planetPos('Jupiter', d).lon,
        Saturn: planetPos('Saturn', d).lon,
        Rahu: rev(mFall.node), Ketu: rev(mFall.node + 180)
      };
    }
    /* the series want dynamical time; a birth hour is civil time */
    var year = 2000 + (d - 1.5) / 365.25;
    var T = (d - 1.5 + global.Ephem.deltaT(year) / 86400) / 36525;
    var mo = global.Ephem.moon(T);
    var su = global.Ephem.sun(T);
    var dPsi = global.Ephem.nutation(T).dPsi;

    var out = {
      Sun:  su.apparent,
      Moon: rev(mo.lon + dPsi),
      Rahu: rev(mo.node + dPsi)              /* the mean node, as Lahiri uses */
    };
    out.Ketu = rev(out.Rahu + 180);
    ['Mercury','Venus','Mars','Jupiter','Saturn'].forEach(function (p) {
      out[p] = rev(planetPos(p, d).lon + dPsi);
    });
    return out;
  }

  /* Retrograde, and daily motion, by central difference over one
     day.  Doing it this way means चेष्टा बल and the ᴿ marks agree
     with each other and with whichever series produced the place. */
  function retroFrom(raw, d) {
    var back = trueTropical(d - 0.5), fwd = trueTropical(d + 0.5), r = {};
    Object.keys(raw).forEach(function (k) {
      var diff = ((fwd[k] - back[k] + 540) % 360) - 180;
      r[k] = diff < 0;
    });
    r.Rahu = true; r.Ketu = true;             /* the nodes always go backward */
    r.Sun = false; r.Moon = false;
    return r;
  }

  /* Sidereal daily motion in degrees, per body.  Needed by चेष्टा
     बल, and by anything that wants to know how fast a planet is
     moving rather than merely which way. */
  function speeds(d, method) {
    var a = sidereal(d - 0.5, method).sid, b = sidereal(d + 0.5, method).sid, out = {};
    Object.keys(b).forEach(function (k) {
      var diff = ((b[k] - a[k] + 540) % 360) - 180;
      out[k] = diff;
    });
    return out;
  }

  function computeChart(o) {
    var utHours = o.hour + o.minute / 60 - o.tzOffset;
    var dayAdj = 0, y = o.year, m = o.month, D = o.day;
    if (utHours < 0) { utHours += 24; dayAdj = -1; }
    else if (utHours >= 24) { utHours -= 24; dayAdj = 1; }
    var d = dayNumber(y, m, D, 0) + dayAdj + utHours / 24;

    var frame = sidereal(d, o.method);
    var ay = frame.ay, sid = frame.sid, retro = frame.retro;

    var asc = ascendant(d, utHours, o.lat, o.lon);
    var ascSid = rev(asc.tropical - ay);
    var lagnaSign = Math.floor(ascSid / 30);

    var spd = speeds(d, frame.method);
    var planets = [];
    ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'].forEach(function (key) {
      planets.push(makeBody(key, sid[key], lagnaSign, retro[key], spd[key]));
    });
    var ascBody = makeBody('Asc', ascSid, lagnaSign, false, 0);

    /* Panchanga */
    var sunSid = sid.Sun, moonSid = sid.Moon;
    var elong = rev(moonSid - sunSid);
    var tithiNum = Math.floor(elong / 12);                 // 0..29
    var paksha = tithiNum < 15 ? 'shukla' : 'krishna';
    var tithiIdx = tithiNum % 15;
    var yogaIdx = Math.floor(rev(sunSid + moonSid) / (360 / 27));
    var karanaSeq = Math.floor(elong / 6);
    var karanaIdx, karanaNameNe, karanaNameEn;
    if (karanaSeq === 0) { karanaNameNe = 'किंस्तुघ्न'; karanaNameEn = 'Kimstughna'; }
    else if (karanaSeq >= 57) {
      var fixed = ['शकुनि','चतुष्पाद','नाग']; var fixedEn = ['Shakuni','Chatushpada','Naga'];
      karanaNameNe = fixed[karanaSeq - 57]; karanaNameEn = fixedEn[karanaSeq - 57];
    } else { karanaIdx = (karanaSeq - 1) % 7; karanaNameNe = KARANA_NE[karanaIdx]; karanaNameEn = KARANA_EN[karanaIdx]; }

    var localJsDate = new Date(Date.UTC(y, m - 1, D));
    var vara = localJsDate.getUTCDay();

    var moonNak = Math.floor(moonSid / (360 / 27));
    var dasha = vimshottari(moonSid, { y:y, m:m, d:D, hour:o.hour, minute:o.minute });

    /* भाव मध्य — the midpoint of each house, equal from the लग्न
       degree.  The chart itself is whole-sign (राशि = भाव), as the
       Parashari tradition and every Nepali patro draw it; these
       cusps exist only so भाव बल has a midpoint to measure from. */
    var bhava = [];
    for (var bi = 0; bi < 12; bi++) { bhava.push(rev(ascSid + 30 * bi)); }

    return {
      julianDay: d + 2451543.5,
      method: frame.method,
      ayanamsa: ay,
      ascendant: ascBody,
      lagnaSign: lagnaSign,
      bhavaMadhya: bhava,
      sidTime: asc.lst,
      lat: o.lat, lon: o.lon, tzOffset: o.tzOffset,
      hour: o.hour, minute: o.minute,
      planets: planets,
      navamsa: planets.map(function (p) { return navamsaSign(p.lon); }),
      navamsaAsc: navamsaSign(ascSid),
      panchanga: {
        tithiNum: tithiNum + 1, paksha: paksha,
        tithiNe: (paksha === 'shukla' ? 'शुक्ल ' : 'कृष्ण ') + (tithiIdx === 14 ? (paksha === 'shukla' ? 'पूर्णिमा' : 'औंसी') : TITHI_NE[tithiIdx]),
        tithiEn: (paksha === 'shukla' ? 'Shukla ' : 'Krishna ') + (tithiIdx === 14 ? (paksha === 'shukla' ? 'Purnima' : 'Amavasya') : TITHI_EN[tithiIdx]),
        nakshatraNe: NAK_NE[moonNak], nakshatraEn: NAK_EN[moonNak],
        yogaNe: YOGA_NE[yogaIdx], yogaEn: YOGA_EN[yogaIdx],
        karanaNe: karanaNameNe, karanaEn: karanaNameEn,
        varaNe: VARA_NE[vara], varaEn: VARA_EN[vara],
        sunSign: Math.floor(sunSid / 30), moonSign: Math.floor(moonSid / 30)
      },
      dasha: dasha
    };
  }

  function makeBody(key, sid, lagnaSign, isRetro, speed) {
    var sign = Math.floor(sid / 30);
    var degInSign = sid - sign * 30;
    var nak = Math.floor(sid / (360 / 27));
    var pada = Math.floor((sid % (360 / 27)) / (360 / 108)) + 1;
    return {
      key: key,
      nameNe: PLANET_NE[key], nameEn: PLANET_EN[key],
      shortNe: PLANET_SHORT_NE[key], shortEn: PLANET_SHORT_EN[key],
      lon: sid, sign: sign, degInSign: degInSign,
      dms: toDMS(degInSign),
      signNe: RASHI_NE[sign], signEn: RASHI_EN[sign], signLat: RASHI_LAT[sign],
      nakIndex: nak, nakNe: NAK_NE[nak], nakEn: NAK_EN[nak], pada: pada,
      /* नवांश is wanted by name often enough to carry it here */
      navamsa: Math.floor(sid / (30 / 9)) % 12,
      house: ((sign - lagnaSign) + 12) % 12 + 1,
      retro: !!isRetro,
      speed: speed || 0                       /* sidereal degrees a day */
    };
  }

  function navamsaSign(sid) {
    return Math.floor(sid / (30 / 9)) % 12;
  }

  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function toDMS(x) {
    var d = Math.floor(x), mf = (x - d) * 60, m = Math.floor(mf), s = Math.round((mf - m) * 60);
    if (s === 60) { s = 0; m += 1; }
    if (m === 60) { m = 0; d += 1; }
    return d + '\u00b0 ' + pad2(m) + "' " + pad2(s) + '"';
  }

  /* ---------- Vimshottari mahadasha ---------- */
  function vimshottari(moonSid, birth) {
    var nakLen = 360 / 27;
    var nak = Math.floor(moonSid / nakLen);
    var lord = DASHA_ORDER[nak % 9];
    var elapsedFrac = (moonSid - nak * nakLen) / nakLen;
    var balance = DASHA_YEARS[lord] * (1 - elapsedFrac);

    var start = new Date(birth.y, birth.m - 1, birth.d, birth.hour, birth.minute);
    var list = [];
    var idx = DASHA_ORDER.indexOf(lord);
    var cursor = new Date(start.getTime());
    var first = addYears(cursor, balance);
    list.push({ lord: lord, nameNe: PLANET_NE[lord], nameEn: PLANET_EN[lord], start: new Date(cursor.getTime()), end: first, years: balance, partial: true });
    cursor = first;
    for (var k = 1; k < 9; k++) {
      var L = DASHA_ORDER[(idx + k) % 9];
      var end = addYears(cursor, DASHA_YEARS[L]);
      list.push({ lord: L, nameNe: PLANET_NE[L], nameEn: PLANET_EN[L], start: new Date(cursor.getTime()), end: end, years: DASHA_YEARS[L], partial: false });
      cursor = end;
    }
    return { birthLord: lord, balanceYears: balance, list: list };
  }

  function addYears(date, years) {
    var ms = years * 365.2425 * 24 * 3600 * 1000;
    return new Date(date.getTime() + ms);
  }

  /* ---------- Antardasha inside one mahadasha ---------- */
  function antardasha(maha) {
    var idx = DASHA_ORDER.indexOf(maha.lord), out = [], cursor = new Date(maha.start.getTime());
    var total = maha.end - maha.start;
    for (var k = 0; k < 9; k++) {
      var L = DASHA_ORDER[(idx + k) % 9];
      var span = total * (DASHA_YEARS[L] / 120);
      var end = new Date(cursor.getTime() + span);
      out.push({ lord: L, nameNe: PLANET_NE[L], nameEn: PLANET_EN[L], start: new Date(cursor.getTime()), end: end });
      cursor = end;
    }
    return out;
  }

  /* ---------- Panchanga for a plain calendar day (noon, Nepal) ---------- */
  function panchangaFor(dateObj, lat, lon, tz, method) {
    return computeChart({
      year: dateObj.getFullYear(), month: dateObj.getMonth() + 1, day: dateObj.getDate(),
      hour: 12, minute: 0, tzOffset: tz == null ? 5.75 : tz,
      lat: lat == null ? 27.7172 : lat, lon: lon == null ? 85.3240 : lon,
      method: method
    });
  }

  /* ---------- Ashtakoot (36 guna) marriage matching ---------- */
  var NAK_GANA = [0,1,2,1,0,2,0,0,2,2,1,1,0,1,0,2,0,2,2,1,1,0,2,2,1,1,0]; // 0 dev,1 manushya,2 rakshasa
  var NAK_YONI = [0,1,2,3,4,3,5,6,5,7,7,8,9,8,10,10,4,9,11,12,13,12,10,13,11,2,1];
  var YONI_FRIEND = { 0:[0], 1:[1], 2:[2], 3:[3], 4:[4], 5:[5], 6:[6], 7:[7], 8:[8], 9:[9], 10:[10], 11:[11], 12:[12], 13:[13] };
  var NAK_NADI = [0,1,2,0,1,2,2,1,0,0,1,2,2,1,0,0,1,2,2,1,0,0,1,2,2,1,0];
  var NAK_LORD = [6,3,0,1,2,4,5,7,8,6,3,0,1,2,4,5,7,8,6,3,0,1,2,4,5,7,8]; // planet idx
  var VASHYA_GROUP = [0,1,2,3,1,2,2,3,4,1,2,3];

  function ashtakoot(boyMoonLon, girlMoonLon) {
    var nakLen = 360 / 27;
    var bN = Math.floor(boyMoonLon / nakLen), gN = Math.floor(girlMoonLon / nakLen);
    var bR = Math.floor(boyMoonLon / 30), gR = Math.floor(girlMoonLon / 30);

    /* Varna (1) */
    var varna = [3,2,1,0]; // approximation by rashi group
    var bV = varna[bR % 4], gV = varna[gR % 4];
    var varnaScore = (bV >= gV) ? 1 : 0;

    /* Vashya (2) */
    var vashyaScore = (VASHYA_GROUP[bR] === VASHYA_GROUP[gR]) ? 2 : (Math.abs(VASHYA_GROUP[bR] - VASHYA_GROUP[gR]) === 1 ? 1 : 0.5);

    /* Tara (3) */
    var t1 = ((gN - bN + 27) % 27 + 1) % 9, t2 = ((bN - gN + 27) % 27 + 1) % 9;
    var taraScore = ((t1 !== 3 && t1 !== 5 && t1 !== 7 ? 1.5 : 0) + (t2 !== 3 && t2 !== 5 && t2 !== 7 ? 1.5 : 0));

    /* Yoni (4) */
    var yoniScore = NAK_YONI[bN] === NAK_YONI[gN] ? 4 : (Math.abs(NAK_YONI[bN] - NAK_YONI[gN]) <= 2 ? 3 : 2);

    /* Graha Maitri (5) */
    var lordFriend = [
      /*Sun*/[5,5,5,4,1,0,1,4,3],
      /*Moon*/[5,5,4,5,4,1,1,3,3],
      /*Mars*/[5,4,5,1,5,0,1,4,3],
      /*Merc*/[4,1,1,5,1,5,4,4,3],
      /*Jup*/[5,4,5,1,5,0,1,3,3],
      /*Ven*/[0,1,0,5,0,5,5,4,3],
      /*Sat*/[0,1,1,4,1,5,5,4,3],
      /*Rahu*/[1,1,1,4,1,5,5,5,4],
      /*Ketu*/[3,3,3,3,3,3,3,4,5]
    ];
    var maitriScore = lordFriend[NAK_LORD[bN]] ? lordFriend[NAK_LORD[bN]][NAK_LORD[gN]] : 2.5;

    /* Gana (6) */
    var bG = NAK_GANA[bN], gG = NAK_GANA[gN];
    var ganaScore = bG === gG ? 6 : ((bG === 0 && gG === 1) || (bG === 1 && gG === 0) ? 5 : (bG === 2 || gG === 2 ? 0 : 3));

    /* Bhakoot (7) */
    var diff = ((gR - bR + 12) % 12) + 1, diff2 = ((bR - gR + 12) % 12) + 1;
    var bad = [6, 8, 12, 2, 5, 9];
    var bhakootScore = (bad.indexOf(diff) >= 0 || bad.indexOf(diff2) >= 0) ? 0 : 7;

    /* Nadi (8) */
    var nadiScore = NAK_NADI[bN] === NAK_NADI[gN] ? 0 : 8;

    var rows = [
      { keyNe:'वर्ण',        keyEn:'Varna',        max:1, got:varnaScore },
      { keyNe:'वश्य',        keyEn:'Vashya',       max:2, got:vashyaScore },
      { keyNe:'तारा',        keyEn:'Tara',         max:3, got:taraScore },
      { keyNe:'योनि',        keyEn:'Yoni',         max:4, got:yoniScore },
      { keyNe:'ग्रह मैत्री',  keyEn:'Graha Maitri', max:5, got:maitriScore },
      { keyNe:'गण',          keyEn:'Gana',         max:6, got:ganaScore },
      { keyNe:'भकूट',        keyEn:'Bhakoot',      max:7, got:bhakootScore },
      { keyNe:'नाडी',        keyEn:'Nadi',         max:8, got:nadiScore }
    ];
    var total = rows.reduce(function (s, r) { return s + r.got; }, 0);
    return { rows: rows, total: Math.round(total * 10) / 10, max: 36 };
  }

  function mangalDosha(chart) {
    var mars = chart.planets.filter(function (p) { return p.key === 'Mars'; })[0];
    var houses = [1, 2, 4, 7, 8, 12];
    return { afflicted: houses.indexOf(mars.house) >= 0, house: mars.house };
  }

  global.Astro = {
    computeChart: computeChart,
    panchangaFor: panchangaFor,
    METHODS: METHODS,
    resolveMethod: resolveMethod,
    ayanamsa: ayanamsa,
    speeds: speeds,
    dayNumber: dayNumber,
    antardasha: antardasha,
    ashtakoot: ashtakoot,
    mangalDosha: mangalDosha,
    toDMS: toDMS,
    RASHI_NE: RASHI_NE, RASHI_EN: RASHI_EN, RASHI_LAT: RASHI_LAT,
    NAK_NE: NAK_NE, NAK_EN: NAK_EN,
    PLANET_NE: PLANET_NE, PLANET_EN: PLANET_EN,
    VARA_NE: VARA_NE, VARA_EN: VARA_EN,
    DASHA_YEARS: DASHA_YEARS
  };
})(window);
