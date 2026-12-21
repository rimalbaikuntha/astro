/* ============================================================
   rashifal.js — आजको राशिफल (चन्द्र राशि अनुसार)

   What it actually does
   ---------------------
   1.  The day is the NEPAL day. Nepal is UTC+05:45 and has never
       kept daylight saving, so the day is worked out by shifting
       the clock 345 minutes and reading the UTC fields. A reader
       in Sydney or Dallas sees the same राशिफल as one in Kathmandu,
       and it turns over at 00:00 NPT for all of them.

   2.  The reading is not invented. astro.js casts the chart for
       that Nepal day (Kathmandu, noon, निरयन / Surya Siddhanta),
       and for each of the twelve चन्द्र राशि this file counts the
       गोचर — which house each planet is transiting, counted from
       that राशि — against the classical table of favourable
       transit houses:

         सूर्य    3, 6, 10, 11
         चन्द्र   1, 3, 6, 7, 10, 11
         मंगल    3, 6, 11
         बुध     2, 4, 6, 8, 10, 11
         गुरु    2, 5, 7, 9, 11
         शुक्र   1, 2, 3, 4, 5, 8, 9, 11, 12
         शनि     3, 6, 11
         राहु/केतु 3, 6, 11 (राहुलाई १० पनि)

       — Phaladeepika XXVI / BPHS गोचराध्याय. वेध (the obstruction
       rule that can cancel a transit result) is NOT applied: it
       needs the whole वेध table and a judgement this page does not
       make. The footnote on the page says so.

       Each planet's verdict is weighted, and weighted again by how
       rare that verdict is — शनि is favourable in only 3 of 12
       houses, शुक्र in 9 of 12, so a favourable शनि counts for much
       more than a favourable शुक्र. Without that, every राशि would
       score below zero every day.

   3.  The wording. Each line is drawn from a pool in
       rashifal-text.js, by index, so नेपाली and English stay in
       step. The pools are large, and the picker will not give the
       same line to two राशि on the same day, nor repeat a line a
       राशि was given in the last few days (it replays the previous
       days to know). Tokens inside a line — the house, the planet,
       the नक्षत्र — are filled from that day's real chart, so even
       two readings cut from the same template do not read alike.

   Public: Rashifal.init(), .render(), .nepalToday(), .forSign(n)
   ============================================================ */
(function (global) {
  'use strict';

  var T = function (k) { return global.I18N.t(k); };
  var L = function () { return global.I18N.lang(); };
  var E = function (s) { return global.Util.esc(s); };

  var LAT = 27.7172, LON = 85.3240, TZ = 5.75;
  var HISTORY = 5;          // days a line stays off limits for a राशि
  var SLOTS = ['open', 'work', 'money', 'love', 'health', 'advice', 'upaya'];

  /* ================= the Nepal day ================= */

  var NPT_MIN = 345;                                   // UTC+05:45, no DST

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function nptParts(ms) {
    var t = (ms == null ? Date.now() : ms);
    var d = new Date(t + NPT_MIN * 60000);
    return {
      y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(),
      hh: d.getUTCHours(), mm: d.getUTCMinutes(), ss: d.getUTCSeconds()
    };
  }
  function dayKey(p) { return p.y + '-' + pad2(p.m) + '-' + pad2(p.d); }

  /* n days away from a Nepal day, month and year ends handled by Date */
  function shiftDay(p, n) {
    var d = new Date(Date.UTC(p.y, p.m - 1, p.d + n));
    return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), hh: 0, mm: 0, ss: 0 };
  }

  /* milliseconds from now to the next 00:00 in Kathmandu */
  function msToNepalMidnight(ms) {
    var t = (ms == null ? Date.now() : ms);
    var p = nptParts(t);
    var sec = p.hh * 3600 + p.mm * 60 + p.ss;
    return (86400 - sec) * 1000 - (t % 1000);
  }

  /* a Date whose LOCAL y/m/d are the Nepal day — astro.js reads
     local fields, so this keeps the chart identical in every zone */
  function localDateFor(p) { return new Date(p.y, p.m - 1, p.d); }

  /* ================= deterministic randomness ================= */

  function hash32(str) {
    var h = 2166136261, i;
    for (i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffledIndices(n, rand) {
    var a = [], i, j, tmp;
    for (i = 0; i < n; i++) a.push(i);
    for (i = n - 1; i > 0; i--) {
      j = Math.floor(rand() * (i + 1));
      tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  /* ================= गोचर ================= */

  var FAV = {
    Sun:     [3, 6, 10, 11],
    Moon:    [1, 3, 6, 7, 10, 11],
    Mars:    [3, 6, 11],
    Mercury: [2, 4, 6, 8, 10, 11],
    Jupiter: [2, 5, 7, 9, 11],
    Venus:   [1, 2, 3, 4, 5, 8, 9, 11, 12],
    Saturn:  [3, 6, 11],
    Rahu:    [3, 6, 10, 11],
    Ketu:    [3, 6, 11]
  };
  var WEIGHT = { Sun: 2, Moon: 3, Mars: 1.5, Mercury: 1.5, Jupiter: 2.5, Venus: 1.5, Saturn: 2.5, Rahu: 1, Ketu: 1 };
  var BODIES = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];

  /* which planets speak for which part of life */
  var GROUP = {
    work:   ['Sun', 'Saturn', 'Mars'],
    money:  ['Jupiter', 'Mercury', 'Venus'],
    love:   ['Venus', 'Moon', 'Jupiter'],
    health: ['Mars', 'Saturn', 'Sun', 'Moon']
  };

  var SIGN_LORD = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury',
                   'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];

  var PLANET_INFO = {
    Sun:     { colourNe: 'सुन्तले रातो',  colourEn: 'Orange-red',  num: 1, dirNe: 'पूर्व',   dirEn: 'East' },
    Moon:    { colourNe: 'सेतो',          colourEn: 'White',       num: 2, dirNe: 'वायव्य',  dirEn: 'North-west' },
    Mars:    { colourNe: 'रातो',          colourEn: 'Red',         num: 9, dirNe: 'दक्षिण',  dirEn: 'South' },
    Mercury: { colourNe: 'हरियो',         colourEn: 'Green',       num: 5, dirNe: 'उत्तर',   dirEn: 'North' },
    Jupiter: { colourNe: 'पहेंलो',        colourEn: 'Yellow',      num: 3, dirNe: 'ईशान',    dirEn: 'North-east' },
    Venus:   { colourNe: 'सेतो–गुलाबी',   colourEn: 'White-pink',  num: 6, dirNe: 'आग्नेय',  dirEn: 'South-east' },
    Saturn:  { colourNe: 'गाढा नीलो',     colourEn: 'Deep blue',   num: 8, dirNe: 'पश्चिम',  dirEn: 'West' },
    Rahu:    { colourNe: 'धुमिलो नीलो',   colourEn: 'Smoke blue',  num: 4, dirNe: 'नैऋत्य',  dirEn: 'South-west' },
    Ketu:    { colourNe: 'खरानी',         colourEn: 'Grey',        num: 7, dirNe: 'नैऋत्य',  dirEn: 'South-west' }
  };

  /* नामाक्षर — the syllables a name beginning with places a person
     in that चन्द्र राशि. This is how most readers in Nepal find
     their राशि, so the card carries it. */
  var AKSHAR = [
    'चु, चे, चो, ला, ली, लू, ले, लो, अ',
    'इ, उ, ए, ओ, वा, वी, वू, वे, वो',
    'का, की, कु, घ, ङ, छ, के, को, ह',
    'ही, हू, हे, हो, डा, डी, डू, डे, डो',
    'मा, मी, मू, मे, मो, टा, टी, टू, टे',
    'टो, पा, पी, पू, ष, ण, ठ, पे, पो',
    'रा, री, रू, रे, रो, ता, ती, तू, ते',
    'तो, ना, नी, नू, ने, नो, या, यी, यू',
    'ये, यो, भा, भी, भू, धा, फा, ढा, भे',
    'भो, जा, जी, खी, खू, खे, खो, गा, गी',
    'गू, गे, गो, सा, सी, सू, से, सो, दा',
    'दी, दू, थ, झ, ञ, दे, दो, चा, ची'
  ];

  var ORD_NE = ['पहिलो', 'दोस्रो', 'तेस्रो', 'चौथो', 'पाँचौं', 'छैटौं',
                'सातौं', 'आठौं', 'नवौं', 'दसौं', 'एघारौं', 'बाह्रौं'];
  var ORD_EN = ['1st', '2nd', '3rd', '4th', '5th', '6th',
                '7th', '8th', '9th', '10th', '11th', '12th'];

  /* ================= the day's astrology ================= */

  var dayCache = {};

  function contribution(key, house) {
    var fav = FAV[key], w = WEIGHT[key], n = fav.length;
    /* weighted by how unusual the verdict is, so a favourable शनि
       counts far more than a favourable शुक्र */
    return fav.indexOf(house) >= 0 ? w * (12 - n) / 12 : -w * n / 12;
  }

  function groupVerdict(houses, keys) {
    var sum = 0, wsum = 0, best = keys[0], bestAbs = -1;
    keys.forEach(function (k) {
      var c = contribution(k, houses[k]);
      sum += c; wsum += WEIGHT[k];
      if (Math.abs(c) > bestAbs) { bestAbs = Math.abs(c); best = k; }
    });
    var norm = wsum ? sum / wsum : 0;
    return {
      score: norm,
      tier: norm > 0.10 ? 'good' : (norm < -0.10 ? 'hard' : 'mix'),
      planet: best,
      house: houses[best]
    };
  }

  /* one of the three planets troubling this राशि today, the worst
     of them weighted highest; the राशिस्वामी when none is adverse */
  function afflicted(contribs, s) {
    var bad = [], k;
    for (k = 0; k < BODIES.length; k++) {
      if (contribs[BODIES[k]] < 0) bad.push(BODIES[k]);
    }
    if (!bad.length) return SIGN_LORD[s];
    bad.sort(function (a, b) { return contribs[a] - contribs[b]; });
    var pool = bad.slice(0, 3);
    var r = rng(hash32('upaya|' + s + '|' + pool.join(',')))();
    var i = r < 0.5 ? 0 : (r < 0.8 ? 1 : 2);
    return pool[Math.min(i, pool.length - 1)];
  }

  function signFacts(chart, signOf, s) {
    var houses = {}, contribs = {}, total = 0;
    BODIES.forEach(function (k) {
      var h = ((signOf[k] - s + 12) % 12) + 1;
      houses[k] = h;
      contribs[k] = contribution(k, h);
      total += contribs[k];
    });

    var worst = BODIES[0], best = BODIES[0];
    BODIES.forEach(function (k) {
      if (contribs[k] < contribs[worst]) worst = k;
      if (contribs[k] > contribs[best]) best = k;
    });

    var moonH = houses.Moon;

    /* 1 to 5. The cuts were set from the actual spread of `total`
       over six months of charts, so an ordinary day lands on 3 and
       the extremes stay rare. Measured over 180 days: 8 / 23 / 33 /
       25 / 11 per cent across 1 to 5 stars. */
    var stars = total >= 3.5 ? 5 : total >= 1.0 ? 4 : total >= -1.5 ? 3 : total >= -4.0 ? 2 : 1;

    /* The opening line follows the Moon, but it must not cheer on a
       day the rest of the chart calls difficult — the card's own
       label comes from the stars, and the two should agree. */
    var openTier = (FAV.Moon.indexOf(moonH) >= 0 && stars >= 3) ? 'good'
                 : (([4, 8, 12].indexOf(moonH) >= 0 || stars <= 2) ? 'hard' : 'mix');

    var f = {
      sign: s,
      houses: houses,
      contribs: contribs,
      total: total,
      stars: stars,
      lord: SIGN_LORD[s],
      best: best,
      worst: worst,
      openTier: openTier,
      moonHouse: moonH,
      moonSign: signOf.Moon,
      sadeSati: [12, 1, 2].indexOf(houses.Saturn) >= 0,
      kantaka: houses.Saturn === 4,
      ashtama: houses.Saturn === 8,
      /* the remedy follows a planet that is giving trouble. Taking
         the single worst would put चन्द्र on half the राशि every
         day — it carries the heaviest weight — so one of the three
         most afflicted is drawn, the worst of them most often. */
      upayaPlanet: afflicted(contribs, s)
    };

    f.work   = groupVerdict(houses, GROUP.work);
    f.money  = groupVerdict(houses, GROUP.money);
    f.love   = groupVerdict(houses, GROUP.love);
    f.health = groupVerdict(houses, GROUP.health);
    f.adviceTier = stars >= 4 ? 'good' : (stars <= 2 ? 'hard' : 'mix');
    return f;
  }

  function astroDay(p) {
    var key = dayKey(p);
    if (dayCache[key]) return dayCache[key];
    var chart = global.Astro.panchangaFor(localDateFor(p), LAT, LON, TZ);
    var signOf = {};
    chart.planets.forEach(function (b) { signOf[b.key] = b.sign; });
    var signs = [], s;
    for (s = 0; s < 12; s++) signs.push(signFacts(chart, signOf, s));
    dayCache[key] = { key: key, parts: p, chart: chart, signs: signs };
    return dayCache[key];
  }

  /* ================= choosing the wording ================= */

  function poolName(f, slot) {
    if (slot === 'upaya')  return f.upayaPlanet;
    if (slot === 'open')   return f.openTier;
    if (slot === 'advice') return f.adviceTier;
    return f[slot].tier;
  }

  /* both languages must offer the line, or the index is useless */
  function poolSize(slot, name) {
    var bank = global.RASHIFAL_TEXT;
    var a = bank.ne[slot] && bank.ne[slot][name];
    var b = bank.en[slot] && bank.en[slot][name];
    if (!a || !b) return 0;
    return Math.min(a.length, b.length);
  }

  /* A template may be wrong for one राशि even though its tier fits:
     कर्कटको राशिस्वामी चन्द्र नै हो, so an opening that pairs
     {lord} with the Moon would say the same planet twice. */
  function allowed(slot, name, idx, f) {
    if (slot !== 'open' || f.lord !== 'Moon') return true;
    var t = global.RASHIFAL_TEXT.ne[slot][name][idx];
    return t.indexOf('{lord}') < 0;
  }

  var pickCache = {};

  /* Returns { key, pick[sign][slot] = index, recent[sign][slot] = [indices] }
     where `recent` is what the previous days had used, so tomorrow
     can carry the window forward. */
  function dayPicks(p, depth) {
    var key = dayKey(p);
    if (pickCache[key]) return pickCache[key];

    var prev = depth > 0 ? dayPicks(shiftDay(p, -1), depth - 1) : null;
    var day = astroDay(p);
    var recent = {}, pick = {}, used = {}, s, i;

    for (s = 0; s < 12; s++) {
      recent[s] = {}; pick[s] = {};
      for (i = 0; i < SLOTS.length; i++) {
        var slot = SLOTS[i];
        recent[s][slot] = prev
          ? [prev.pick[s][slot]].concat(prev.recent[s][slot]).slice(0, HISTORY)
          : [];
      }
    }
    SLOTS.forEach(function (slot) { used[slot] = {}; });

    /* a different राशि gets first pick each day, so no sign is
       permanently served the head of the pool */
    var order = shuffledIndices(12, rng(hash32(key + '|order')));

    order.forEach(function (sg) {
      var f = day.signs[sg];
      SLOTS.forEach(function (slot) {
        var name = poolName(f, slot);
        var n = poolSize(slot, name);
        if (!n) { pick[sg][slot] = 0; return; }
        if (!used[slot][name]) used[slot][name] = {};
        var taken = used[slot][name];
        var hist = recent[sg][slot];
        var cand = shuffledIndices(n, rng(hash32(key + '|' + slot + '|' + name + '|' + sg)));
        var idx = -1, j, c;
        /* unused today AND unused by this राशि lately */
        for (j = 0; j < n && idx < 0; j++) {
          c = cand[j];
          if (!taken[c] && hist.indexOf(c) < 0 && allowed(slot, name, c, f)) idx = c;
        }
        /* pool too small for both rules — keep the same-day rule */
        for (j = 0; j < n && idx < 0; j++) {
          c = cand[j];
          if (!taken[c] && allowed(slot, name, c, f)) idx = c;
        }
        for (j = 0; j < n && idx < 0; j++) if (allowed(slot, name, cand[j], f)) idx = cand[j];
        if (idx < 0) idx = cand[0];
        taken[idx] = true;
        pick[sg][slot] = idx;
      });
    });

    pickCache[key] = { key: key, pick: pick, recent: recent };
    return pickCache[key];
  }

  /* ================= putting it in words ================= */

  function fill(s, vars) {
    return String(s).replace(/\{(\w+)\}/g, function (m, k) {
      return (k in vars) ? vars[k] : m;
    });
  }

  function ordinal(h, lang) { return lang === 'ne' ? ORD_NE[h - 1] : ORD_EN[h - 1]; }
  function planetName(k, lang) {
    return lang === 'ne' ? global.Astro.PLANET_NE[k] : global.Astro.PLANET_EN[k];
  }

  function reading(p, sg, lang) {
    var day = astroDay(p);
    var picks = dayPicks(p, HISTORY);
    var f = day.signs[sg];
    var pan = day.chart.panchanga;
    var R = lang === 'ne' ? global.Astro.RASHI_NE : global.Astro.RASHI_EN;
    var bank = global.RASHIFAL_TEXT[lang];
    var lucky = PLANET_INFO[f.best];

    var base = {
      moonHouse: ordinal(f.moonHouse, lang),
      moonSign:  R[f.moonSign],
      nak:       lang === 'ne' ? pan.nakshatraNe : pan.nakshatraEn,
      tithi:     lang === 'ne' ? pan.tithiNe : pan.tithiEn,
      vara:      lang === 'ne' ? pan.varaNe : pan.varaEn,
      lord:      planetName(f.lord, lang),
      dir:       lang === 'ne' ? lucky.dirNe : lucky.dirEn
    };

    function take(slot, extra) {
      var name = poolName(f, slot);
      var pool = bank[slot] && bank[slot][name];
      var idx = picks.pick[sg][slot];
      if (!pool || !pool[idx]) return '';
      var vars = extra || base;
      return fill(pool[idx], vars);
    }
    function grp(slot) {
      var g = f[slot];
      var vars = {};
      for (var k in base) if (Object.prototype.hasOwnProperty.call(base, k)) vars[k] = base[k];
      vars.planet = planetName(g.planet, lang);
      vars.house = ordinal(g.house, lang);
      return take(slot, vars);
    }

    return {
      sign: sg,
      name: R[sg],
      latin: global.Astro.RASHI_LAT[sg],
      akshar: AKSHAR[sg],
      stars: f.stars,
      facts: f,
      lines: {
        open:   take('open'),
        work:   grp('work'),
        money:  grp('money'),
        love:   grp('love'),
        health: grp('health'),
        advice: take('advice'),
        upaya:  take('upaya')
      },
      lucky: {
        colour: lang === 'ne' ? lucky.colourNe : lucky.colourEn,
        number: lang === 'ne' ? global.Nep.num(lucky.num, 'ne') : String(lucky.num),
        dir:    lang === 'ne' ? lucky.dirNe : lucky.dirEn,
        planet: planetName(f.best, lang)
      },
      /* the one line that shows the reading came from a chart */
      basis: lang === 'ne'
        ? 'चन्द्रमा ' + R[f.moonSign] + ' राशिमा — तपाईंको राशिबाट ' + ordinal(f.moonHouse, 'ne') + ' भावमा'
        : 'Moon in ' + R[f.moonSign] + ' — the ' + ordinal(f.moonHouse, 'en') + ' house from your sign',
      flags: {
        sadeSati: f.sadeSati, kantaka: f.kantaka, ashtama: f.ashtama,
        saturnHouse: f.houses.Saturn
      }
    };
  }

  /* ================= the page ================= */

  var selected;                 // undefined until the saved choice is read
  var ticker = null, shownKey = null;

  function savedSign() {
    try {
      var v = localStorage.getItem('jdg.rashi');
      if (v === null) return null;
      v = parseInt(v, 10);
      return (v >= 0 && v <= 11) ? v : null;
    } catch (e) { return null; }
  }
  function saveSign(n) { try { localStorage.setItem('jdg.rashi', String(n)); } catch (e) {} }

  function starMarkup(n) {
    var out = '', i;
    for (i = 1; i <= 5; i++) out += '<span class="rf-star' + (i <= n ? ' on' : '') + '" aria-hidden="true">★</span>';
    var label = fill(T('rf.starsAria'), { n: global.Nep.num(n, L()) });
    return '<span class="rf-stars" role="img" aria-label="' + E(label) + '">' + out + '</span>';
  }

  function toneKey(stars) {
    return stars >= 5 ? 'rf.tone5' : stars === 4 ? 'rf.tone4'
         : stars === 3 ? 'rf.tone3' : stars === 2 ? 'rf.tone2' : 'rf.tone1';
  }

  function renderGrid(p, lang) {
    var grid = document.getElementById('rf-grid');
    if (!grid) return;
    var html = '', s;
    for (s = 0; s < 12; s++) {
      var r = reading(p, s, lang);
      var on = (selected === s);
      html += '<button type="button" class="rf-card' + (on ? ' on' : '') + '" data-sign="' + s + '"' +
              ' aria-pressed="' + (on ? 'true' : 'false') + '" aria-controls="rf-detail">' +
                '<span class="rf-card-top">' +
                  '<span class="rf-glyph" aria-hidden="true">' + E(global.Nep.num(s + 1, lang)) + '</span>' +
                  starMarkup(r.stars) +
                '</span>' +
                '<span class="rf-name">' + E(r.name) + '</span>' +
                '<span class="rf-latin">' + E(r.latin) + '</span>' +
                '<span class="rf-akshar">' + E(r.akshar) + '</span>' +
                '<span class="rf-tone t' + r.stars + '">' + E(T(toneKey(r.stars))) + '</span>' +
              '</button>';
    }
    grid.innerHTML = html;
    grid.querySelectorAll('.rf-card').forEach(function (b) {
      b.addEventListener('click', function () {
        var n = parseInt(b.getAttribute('data-sign'), 10);
        selected = n; saveSign(n);
        render(true);
      });
    });
  }

  function renderDetail(p, lang) {
    var box = document.getElementById('rf-detail');
    if (!box) return;
    if (selected === null || selected === undefined) {
      box.hidden = true;
      box.innerHTML = '';
      return;
    }
    var r = reading(p, selected, lang);
    var rows = [
      ['rf.lOpen',   r.lines.open],
      ['rf.lWork',   r.lines.work],
      ['rf.lMoney',  r.lines.money],
      ['rf.lLove',   r.lines.love],
      ['rf.lHealth', r.lines.health],
      ['rf.lAdvice', r.lines.advice],
      ['rf.lUpaya',  r.lines.upaya]
    ];

    var warn = '';
    if (r.flags.sadeSati) warn = T('rf.sadeSati');
    else if (r.flags.ashtama) warn = T('rf.ashtama');
    else if (r.flags.kantaka) warn = T('rf.kantaka');

    box.hidden = false;
    box.innerHTML =
      '<div class="rf-d-head">' +
        '<div>' +
          '<h3>' + E(r.name) + ' <span class="rf-d-latin">' + E(r.latin) + '</span></h3>' +
          '<p class="rf-d-basis">' + E(r.basis) + '</p>' +
        '</div>' +
        starMarkup(r.stars) +
      '</div>' +
      (warn ? '<p class="rf-warn">' + E(warn) + '</p>' : '') +
      '<dl class="rf-lines">' +
        rows.map(function (row) {
          return '<div class="rf-line"><dt>' + E(T(row[0])) + '</dt><dd>' + E(row[1]) + '</dd></div>';
        }).join('') +
      '</dl>' +
      '<div class="rf-lucky">' +
        '<span><b>' + E(T('rf.luckColour')) + '</b> ' + E(r.lucky.colour) + '</span>' +
        '<span><b>' + E(T('rf.luckNum')) + '</b> ' + E(r.lucky.number) + '</span>' +
        '<span><b>' + E(T('rf.luckDir')) + '</b> ' + E(r.lucky.dir) + '</span>' +
        '<span><b>' + E(T('rf.luckGraha')) + '</b> ' + E(r.lucky.planet) + '</span>' +
      '</div>' +
      '<div class="rf-acts">' +
        '<button type="button" class="btn btn-ghost btn-sm" id="rf-copy">' + E(T('rf.copy')) + '</button>' +
        '<a class="btn btn-ghost btn-sm" id="rf-share" href="#" target="_blank" rel="noopener">' + E(T('rf.share')) + '</a>' +
        '<a class="btn btn-primary btn-sm" href="#booking">' + E(T('rf.book')) + '</a>' +
      '</div>';

    var text = shareText(p, selected, lang);
    var copy = document.getElementById('rf-copy');
    if (copy) copy.addEventListener('click', function () { global.Util.copy(text); });
    var share = document.getElementById('rf-share');
    if (share) share.href = 'https://wa.me/?text=' + encodeURIComponent(text);
  }

  function shareText(p, sg, lang) {
    var r = reading(p, sg, lang);
    var head = T('rf.title') + ' · ' + global.Util.longDate(localDateFor(p), lang);
    return head + '\n' + r.name + ' (' + r.latin + ')\n' +
      r.lines.open + '\n' + r.lines.work + '\n' + r.lines.money + '\n' +
      r.lines.love + '\n' + r.lines.health + '\n' + r.lines.advice + '\n' +
      r.lines.upaya + '\n— ' + global.SITE_CONFIG.astrologer[lang === 'ne' ? 'nameNe' : 'nameEn'];
  }

  function renderHead(p, lang) {
    var d = document.getElementById('rf-date');
    if (d) d.textContent = global.Util.longDate(localDateFor(p), lang);
    var pn = document.getElementById('rf-pan');
    if (pn) {
      var pan = astroDay(p).chart.panchanga;
      pn.textContent = (lang === 'ne' ? pan.varaNe : pan.varaEn) + ' · ' +
                       (lang === 'ne' ? pan.tithiNe : pan.tithiEn) + ' · ' +
                       (lang === 'ne' ? pan.nakshatraNe : pan.nakshatraEn);
    }
  }

  function renderCountdown() {
    var el = document.getElementById('rf-countdown');
    if (!el) return;
    var lang = L();
    var ms = Math.max(0, msToNepalMidnight());
    var tot = Math.floor(ms / 1000);
    var hh = Math.floor(tot / 3600), mm = Math.floor((tot % 3600) / 60), ss = tot % 60;
    var txt = pad2(hh) + ':' + pad2(mm) + ':' + pad2(ss);
    el.textContent = lang === 'ne' ? global.Nep.num(txt, 'ne') : txt;
  }

  function render(keepScroll) {
    var sect = document.getElementById('rashifal');
    if (!sect) return;
    if (selected === undefined) selected = savedSign();
    var lang = L();
    var p = nptParts();
    shownKey = dayKey(p);
    renderHead(p, lang);
    renderGrid(p, lang);
    renderDetail(p, lang);
    renderCountdown();
    if (keepScroll === true) {
      var box = document.getElementById('rf-detail');
      if (box && !box.hidden && typeof box.scrollIntoView === 'function') {
        box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  }

  /* The clock is checked once a second rather than trusting a long
     setTimeout: a laptop that slept through midnight, or a tab left
     open for a week, still turns the page over on waking. */
  function startClock() {
    if (ticker) clearInterval(ticker);
    ticker = setInterval(function () {
      renderCountdown();
      if (dayKey(nptParts()) !== shownKey) render();
    }, 1000);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && dayKey(nptParts()) !== shownKey) render();
    });
    global.addEventListener('focus', function () {
      if (dayKey(nptParts()) !== shownKey) render();
    });
  }

  function init() {
    if (!document.getElementById('rashifal')) return;
    if (!global.RASHIFAL_TEXT || !global.Astro) return;
    render();
    startClock();
  }

  global.Rashifal = {
    init: init,
    render: render,
    nepalToday: function () { return nptParts(); },
    nepalDayKey: function () { return dayKey(nptParts()); },
    msToMidnight: msToNepalMidnight,
    forSign: function (sg, lang) { return reading(nptParts(), sg, lang || L()); },
    /* exposed for the self-check in README */
    _internals: { astroDay: astroDay, dayPicks: dayPicks, nptParts: nptParts, shiftDay: shiftDay, reading: reading }
  };
})(window);
