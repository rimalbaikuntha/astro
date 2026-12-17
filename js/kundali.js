/* ============================================================
   kundali.js — कुण्डली फारम, चक्र र PDF प्रतिवेदन
   Builds the birth-chart form, draws North-Indian D1/D9 charts,
   renders the planet and dasha tables, and exports a PDF.
   ============================================================ */
(function (global) {
  'use strict';

  var T = function (k) { return global.I18N.t(k); };
  var L = function () { return global.I18N.lang(); };
  var N = function (v) { return global.Nep.num(v, L()); };
  var lastChart = null, lastInput = null;

  /* house centroids in a 320x320 viewBox */
  var HOUSE_XY = [
    null,
    [160,  85], [ 85,  40], [ 40,  85], [ 85, 160],
    [ 40, 235], [ 85, 280], [160, 235], [235, 280],
    [280, 235], [235, 160], [280,  85], [235,  40]
  ];

  /* ---------- गणित पद्धति / which ganita ----------
     The visitor's choice is remembered between visits; the site-wide
     default in config.js applies until they pick for themselves. */
  var METHOD_KEY = 'jdg.calcMethod';

  function savedMethod() {
    var m = null;
    try { m = localStorage.getItem(METHOD_KEY); } catch (e) {}
    return global.Astro.resolveMethod(m);
  }
  function rememberMethod(m) {
    try { localStorage.setItem(METHOD_KEY, m); } catch (e) {}
  }
  function currentMethod() {
    var sel = document.getElementById('k-method');
    return global.Astro.resolveMethod(sel ? sel.value : null);
  }
  function methodLabel(m) { return T(m === 'drik' ? 'k.mDrik' : 'k.mSurya'); }

  function showMethodHint() {
    var el = document.getElementById('k-method-hint');
    if (el) { el.textContent = T(currentMethod() === 'drik' ? 'k.hDrik' : 'k.hSurya'); }
  }

  /* ---------- form ---------- */
  function buildForm() {
    var placeSel = document.getElementById('k-place');
    if (!placeSel) return;

    /* 123 entries, so they go in <optgroup>s: the big towns first, then
       all 77 districts province by province, then places abroad. */
    function fillPlaces() {
      var keep = placeSel.value;
      placeSel.innerHTML = '';

      var bucket = {}, order = [];
      global.Nep.PLACES.forEach(function (p, i) {
        var g = p.g || 'other';
        if (!bucket[g]) { bucket[g] = []; order.push(g); }
        bucket[g].push([p, i]);
      });

      order.forEach(function (g) {
        var meta = global.Nep.PLACE_GROUPS && global.Nep.PLACE_GROUPS[g];
        var parent = placeSel;
        if (meta) {
          parent = document.createElement('optgroup');
          parent.label = (L() === 'ne' ? meta.ne : meta.en);
          placeSel.appendChild(parent);
        }
        bucket[g].forEach(function (pair) {
          var o = document.createElement('option');
          o.value = String(pair[1]);
          o.textContent = (L() === 'ne' ? pair[0].ne : pair[0].en);
          parent.appendChild(o);
        });
      });

      var other = document.createElement('option');
      other.value = 'other';
      other.textContent = T('k.placeOther');
      placeSel.appendChild(other);
      placeSel.value = keep || '0';
      if (!placeSel.value) placeSel.value = '0';
    }

    function fillBs() {
      var ys = document.getElementById('k-bs-y'), ms = document.getElementById('k-bs-m'), ds = document.getElementById('k-bs-d');
      if (!ys) return;
      var keepY = ys.value, keepM = ms.value, keepD = ds.value;
      ys.innerHTML = ''; ms.innerHTML = '';
      var r = global.Nep.BS_RANGE;
      for (var y = r[0]; y <= r[1]; y++) {
        var o = document.createElement('option'); o.value = String(y); o.textContent = N(y); ys.appendChild(o);
      }
      global.Nep.MONTH_NE.forEach(function (mn, i) {
        var o = document.createElement('option');
        o.value = String(i + 1);
        o.textContent = (L() === 'ne' ? mn : global.Nep.MONTH_EN[i]);
        ms.appendChild(o);
      });
      ys.value = keepY || '2040';
      ms.value = keepM || '1';
      fillBsDays(keepD);
    }
    function fillBsDays(keep) {
      var ys = document.getElementById('k-bs-y'), ms = document.getElementById('k-bs-m'), ds = document.getElementById('k-bs-d');
      if (!ds) return;
      var max = global.Nep.daysInBsMonth(+ys.value, +ms.value);
      var cur = keep || ds.value || '1';
      ds.innerHTML = '';
      for (var d = 1; d <= max; d++) {
        var o = document.createElement('option'); o.value = String(d); o.textContent = N(d); ds.appendChild(o);
      }
      ds.value = (+cur <= max) ? cur : '1';
    }

    var methodSel = document.getElementById('k-method');
    if (methodSel) {
      methodSel.value = savedMethod();
      showMethodHint();
      methodSel.addEventListener('change', function () {
        rememberMethod(currentMethod());
        showMethodHint();
        if (lastChart) { run(); }     // recast at once, so the two can be compared
      });
    }

    fillPlaces();
    fillBs();
    document.addEventListener('langchange', function () {
      fillPlaces(); fillBs(); showMethodHint();
      if (lastChart) renderResult(lastChart, lastInput);
    });

    placeSel.addEventListener('change', function () {
      document.getElementById('k-coords').hidden = (placeSel.value !== 'other');
    });
    var calSel = document.getElementById('k-cal');
    calSel.addEventListener('change', function () {
      var bs = calSel.value === 'bs';
      document.getElementById('k-ad-wrap').hidden = bs;
      document.getElementById('k-bs-wrap').hidden = !bs;
      syncBsEcho();
    });
    ['k-bs-y','k-bs-m'].forEach(function (id) {
      document.getElementById(id).addEventListener('change', function () { fillBsDays(); syncBsEcho(); });
    });
    document.getElementById('k-bs-d').addEventListener('change', syncBsEcho);
    document.getElementById('k-dob').addEventListener('change', syncBsEcho);
    syncBsEcho();

    document.getElementById('k-form').addEventListener('submit', function (e) {
      e.preventDefault();
      run();
    });
    document.getElementById('k-clear').addEventListener('click', function () {
      document.getElementById('k-form').reset();
      var ms = document.getElementById('k-method');
      if (ms) { ms.value = savedMethod(); showMethodHint(); }
      document.getElementById('k-coords').hidden = true;
      document.getElementById('k-ad-wrap').hidden = false;
      document.getElementById('k-bs-wrap').hidden = true;
      document.getElementById('k-result').hidden = true;
      lastChart = null;
      syncBsEcho();
    });
  }

  /* shows the other calendar's equivalent under the date field */
  function syncBsEcho() {
    var echo = document.getElementById('k-date-echo');
    if (!echo) return;
    var d = readDate();
    if (!d) { echo.textContent = ''; return; }
    echo.textContent = global.Util.longDate(d, L());
  }

  function readDate() {
    var cal = document.getElementById('k-cal').value;
    if (cal === 'bs') {
      var y = +document.getElementById('k-bs-y').value,
          m = +document.getElementById('k-bs-m').value,
          dd = +document.getElementById('k-bs-d').value;
      return global.Nep.bsToAd(y, m, dd);
    }
    return global.Util.parseIso(document.getElementById('k-dob').value);
  }

  /* ---------- run the calculation ---------- */
  function run() {
    var date = readDate();
    var timeStr = document.getElementById('k-tob').value;
    var tm = /^(\d{1,2}):(\d{2})/.exec(timeStr || '');
    if (!date || !tm) { global.Util.toast(T('msg.kundaliBad'), true); return; }

    var placeSel = document.getElementById('k-place');
    var lat, lon, tz, placeName;
    if (placeSel.value === 'other') {
      lat = parseFloat(document.getElementById('k-lat').value);
      lon = parseFloat(document.getElementById('k-lon').value);
      tz  = parseFloat(document.getElementById('k-tz').value);
      if (!isFinite(lat) || !isFinite(lon) || !isFinite(tz) ||
          Math.abs(lat) > 90 || Math.abs(lon) > 180 || Math.abs(tz) > 14) {
        global.Util.toast(T('msg.kundaliBad'), true); return;
      }
      placeName = (L() === 'ne' ? 'अन्य स्थान' : 'Custom location');
    } else {
      var p = global.Nep.PLACES[+placeSel.value] || global.Nep.PLACES[0];
      lat = p.lat; lon = p.lon; tz = p.tz;
      placeName = (L() === 'ne' ? p.ne : p.en);
    }

    var method = currentMethod();
    var input = {
      name: (document.getElementById('k-name').value || '').trim(),
      gender: document.getElementById('k-gender').value,
      date: date, hour: +tm[1], minute: +tm[2],
      lat: lat, lon: lon, tz: tz, placeName: placeName, method: method
    };
    var chart = global.Astro.computeChart({
      year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate(),
      hour: input.hour, minute: input.minute, tzOffset: tz, lat: lat, lon: lon,
      method: method
    });
    lastChart = chart; lastInput = input;
    renderResult(chart, input);
    document.getElementById('k-result').hidden = false;
    document.getElementById('k-result').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- North Indian chart ---------- */
  function drawChart(ascSign, placements) {
    var byHouse = {};
    placements.forEach(function (p) {
      var h = ((p.sign - ascSign) + 12) % 12 + 1;
      (byHouse[h] = byHouse[h] || []).push(p);
    });

    var s = [];
    s.push('<svg class="kundali-svg" viewBox="0 0 320 320" role="img" aria-label="' +
           global.Util.esc(L() === 'ne' ? 'कुण्डली चक्र' : 'Birth chart diagram') + '">');
    s.push('<rect class="frame" x="10" y="10" width="300" height="300"/>');
    s.push('<path class="divline" d="M10 10 L310 310 M310 10 L10 310"/>');
    s.push('<path class="divline" d="M160 10 L310 160 L160 310 L10 160 Z"/>');

    for (var h = 1; h <= 12; h++) {
      var xy = HOUSE_XY[h];
      var sign = ((ascSign + h - 1) % 12);
      var list = byHouse[h] || [];

      /* chunk planets: 1 per line up to 3, then 2 per line */
      var lines = [];
      if (list.length <= 3) {
        list.forEach(function (p) { lines.push([p]); });
      } else {
        for (var i = 0; i < list.length; i += 2) lines.push(list.slice(i, i + 2));
      }
      var all = [{ sign: true }].concat(lines);
      var lh = 13;
      var top = xy[1] - ((all.length - 1) * lh) / 2;

      s.push('<text class="hn" x="' + xy[0] + '" y="' + (top + 4) + '" text-anchor="middle">' +
             global.Util.esc(N(sign + 1)) + '</text>');
      lines.forEach(function (ln, idx) {
        var y = top + (idx + 1) * lh + 4;
        var txt = ln.map(function (p) {
          return (L() === 'ne' ? p.shortNe : p.shortEn) + (p.retro ? 'ᴿ' : '');
        }).join(' ');
        var cls = 'pl' + (ln.some(function (p) { return p.key === 'Asc'; }) ? ' asc' : '');
        s.push('<text class="' + cls + '" x="' + xy[0] + '" y="' + y + '" text-anchor="middle">' +
               global.Util.esc(txt) + '</text>');
      });
    }
    s.push('</svg>');
    return s.join('');
  }

  /* ---------- result ---------- */
  function renderResult(chart, input) {
    var lang = L();
    var asc = chart.ascendant;
    var moon = chart.planets.filter(function (p) { return p.key === 'Moon'; })[0];

    /* header */
    var head = document.getElementById('k-head');
    var who = input.name || (lang === 'ne' ? 'कुण्डली' : 'Birth chart');
    head.innerHTML =
      '<h3>' + global.Util.esc(T('k.reportFor') + ' ' + who) + '</h3>' +
      '<p class="hint">' + global.Util.esc(
        global.Util.longDate(input.date, lang) + ' · ' +
        global.Util.time12(input.hour, input.minute, lang) + ' · ' + input.placeName
      ) + '</p>' +
      '<p class="hint">' + global.Util.esc(
        T('k.method') + ': ' + methodLabel(chart.method)
      ) + '</p>';

    /* summary tiles */
    var cells = [
      [T('k.lagna'), lang === 'ne' ? asc.signNe : asc.signEn],
      [T('k.rashi'), lang === 'ne' ? moon.signNe : moon.signEn],
      [T('k.nak'),   lang === 'ne' ? moon.nakNe : moon.nakEn],
      [T('k.pada'),  N(moon.pada)],
      [T('pan.tithi'), lang === 'ne' ? chart.panchanga.tithiNe : chart.panchanga.tithiEn],
      [T('pan.vara'),  lang === 'ne' ? chart.panchanga.varaNe : chart.panchanga.varaEn]
    ];
    document.getElementById('k-sum').innerHTML = cells.map(function (c) {
      return '<div class="k-cell"><div class="l">' + global.Util.esc(c[0]) + '</div>' +
             '<div class="v">' + global.Util.esc(c[1]) + '</div></div>';
    }).join('');

    /* charts */
    var d1 = chart.planets.concat([asc]);
    document.getElementById('k-d1').innerHTML = drawChart(chart.lagnaSign, d1);

    var navAsc = chart.navamsaAsc;
    var d9 = chart.planets.map(function (p, i) {
      return { key: p.key, shortNe: p.shortNe, shortEn: p.shortEn, retro: p.retro, sign: chart.navamsa[i] };
    }).concat([{ key: 'Asc', shortNe: asc.shortNe, shortEn: asc.shortEn, retro: false, sign: navAsc }]);
    document.getElementById('k-d9').innerHTML = drawChart(navAsc, d9);

    /* planet table */
    var rows = chart.planets.map(function (p) {
      return '<tr><td>' + global.Util.esc(lang === 'ne' ? p.nameNe : p.nameEn) +
             (p.retro ? ' <span class="retro">' + global.Util.esc(T('k.retro')) + '</span>' : '') + '</td>' +
             '<td>' + global.Util.esc(lang === 'ne' ? p.signNe : p.signEn) + '</td>' +
             '<td class="num">' + global.Util.esc(N(p.dms)) + '</td>' +
             '<td>' + global.Util.esc(lang === 'ne' ? p.nakNe : p.nakEn) + '</td>' +
             '<td class="num">' + global.Util.esc(N(p.pada)) + '</td>' +
             '<td class="num">' + global.Util.esc(N(p.house)) + '</td></tr>';
    });
    rows.unshift('<tr><td>' + global.Util.esc(lang === 'ne' ? asc.nameNe : asc.nameEn) + '</td>' +
      '<td>' + global.Util.esc(lang === 'ne' ? asc.signNe : asc.signEn) + '</td>' +
      '<td class="num">' + global.Util.esc(N(asc.dms)) + '</td>' +
      '<td>' + global.Util.esc(lang === 'ne' ? asc.nakNe : asc.nakEn) + '</td>' +
      '<td class="num">' + global.Util.esc(N(asc.pada)) + '</td>' +
      '<td class="num">' + global.Util.esc(N(1)) + '</td></tr>');
    document.getElementById('k-planets').innerHTML = rows.join('');

    /* dasha table */
    var now = new Date();
    var dRows = chart.dasha.list.map(function (m) {
      var isNow = now >= m.start && now < m.end;
      return '<tr' + (isNow ? ' class="row-now"' : '') + '>' +
        '<td>' + global.Util.esc(lang === 'ne' ? m.nameNe : m.nameEn) + '</td>' +
        '<td class="num">' + global.Util.esc(global.Util.shortDate(m.start, lang)) + '</td>' +
        '<td class="num">' + global.Util.esc(global.Util.shortDate(m.end, lang)) + '</td>' +
        '<td class="num">' + global.Util.esc(N(m.years.toFixed(1))) + '</td></tr>';
    });
    document.getElementById('k-dasha').innerHTML = dRows.join('');
    document.getElementById('k-balance').textContent =
      T('k.balance') + ': ' + (lang === 'ne' ? global.Astro.PLANET_NE[chart.dasha.birthLord] : global.Astro.PLANET_EN[chart.dasha.birthLord]) +
      ' · ' + N(chart.dasha.balanceYears.toFixed(2)) + ' ' + T('k.years');

    /* antardasha of the running mahadasha */
    var running = chart.dasha.list.filter(function (m) { return now >= m.start && now < m.end; })[0];
    var antarWrap = document.getElementById('k-antar-wrap');
    if (running) {
      var ad = global.Astro.antardasha(running);
      document.getElementById('k-antar-title').textContent =
        T('k.antar') + ' — ' + (lang === 'ne' ? running.nameNe : running.nameEn);
      document.getElementById('k-antar').innerHTML = ad.map(function (a) {
        var on = now >= a.start && now < a.end;
        return '<tr' + (on ? ' class="row-now"' : '') + '><td>' +
          global.Util.esc(lang === 'ne' ? a.nameNe : a.nameEn) + '</td>' +
          '<td class="num">' + global.Util.esc(global.Util.shortDate(a.start, lang)) + '</td>' +
          '<td class="num">' + global.Util.esc(global.Util.shortDate(a.end, lang)) + '</td></tr>';
      }).join('');
      antarWrap.hidden = false;
    } else {
      antarWrap.hidden = true;
    }

    renderPhala(chart, input, lang);

    document.getElementById('k-gen').textContent =
      T('k.generated') + ': ' + global.Util.longDate(new Date(), lang);

    var disc = document.getElementById('k-disclaimer');
    if (disc) { disc.textContent = T(chart.method === 'drik' ? 'k.discDrik' : 'k.discSurya'); }
  }

  /* ---------- ग्रहफल र भविष्यफल ---------- */
  function renderPhala(chart, input, lang) {
    var wrap = document.getElementById('k-phala-wrap');
    if (!wrap || !global.Phala) { return; }
    var E = global.Util.esc;
    var para = function (lines) {
      return lines.map(function (x) { return '<p>' + E(x) + '</p>'; }).join('');
    };

    document.getElementById('k-phala-sum').innerHTML =
      para(global.Phala.summary(chart, lang));

    var yg = global.Phala.yogas(chart, lang);
    document.getElementById('k-yoga-wrap').hidden = !yg.length;
    document.getElementById('k-yoga').innerHTML =
      yg.map(function (y) { return '<li>' + E(y) + '</li>'; }).join('');

    var ne = lang === 'ne';
    var DIG = {
      exalted:     [ne ? 'उच्च' : 'exalted', 'up'],
      own:         [ne ? 'स्वगृही' : 'own sign', 'up'],
      friend:      [ne ? 'मित्र' : 'friendly', ''],
      neutral:     [ne ? 'सम' : 'neutral', ''],
      enemy:       [ne ? 'शत्रु' : 'inimical', 'down'],
      debilitated: [ne ? 'नीच' : 'debilitated', 'down'],
      none:        [null, '']
    };
    document.getElementById('k-graha').innerHTML =
      global.Phala.grahaPhala(chart, lang).map(function (g) {
        var d = DIG[g.dignity] || DIG.none;
        return '<div class="phala-card"><div class="pg">' +
               '<span class="pn">' + E(g.name) + '</span>' +
               (d[0] ? '<span class="pd ' + d[1] + '">' + E(d[0]) + '</span>' : '') +
               '</div><p>' + E(g.text) + '</p></div>';
      }).join('');

    document.getElementById('k-forecast').innerHTML =
      para(global.Phala.forecast(chart, input, lang, new Date()));

    wrap.hidden = false;
  }

  /* ---------- PDF ---------- */
  var libsPromise = null;
  function loadLibs() {
    if (libsPromise) return libsPromise;
    var one = function (src) {
      return new Promise(function (res, rej) {
        var s = document.createElement('script');
        s.src = src; s.async = true;
        s.onload = res; s.onerror = function () { rej(new Error('load failed: ' + src)); };
        document.head.appendChild(s);
      });
    };
    libsPromise = Promise.all([
      one('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'),
      one('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js')
    ]);
    return libsPromise;
  }

  function exportPdf() {
    if (!lastChart) return;
    var btn = document.getElementById('k-pdf');
    btn.disabled = true;
    global.Util.toast(T('msg.pdfWait'));
    loadLibs().then(function () {
      var el = document.getElementById('k-report');
      var bg = getComputedStyle(document.body).backgroundColor || '#ffffff';
      return global.html2canvas(el, { scale: 2, backgroundColor: bg, logging: false, windowWidth: el.scrollWidth });
    }).then(function (canvas) {
      var jsPDF = global.jspdf.jsPDF;
      var pdf = new jsPDF('p', 'mm', 'a4');
      var pw = 210, ph = 297, margin = 8;
      var iw = pw - margin * 2;
      var ih = canvas.height * iw / canvas.width;
      var img = canvas.toDataURL('image/jpeg', 0.92);
      var usable = ph - margin * 2;
      pdf.addImage(img, 'JPEG', margin, margin, iw, ih);
      var left = ih - usable;
      while (left > 0) {
        pdf.addPage();
        pdf.addImage(img, 'JPEG', margin, margin - (ih - left), iw, ih);
        left -= usable;
      }
      var who = (lastInput.name || 'kundali').replace(/[^\wऀ-ॿ -]/g, '').trim() || 'kundali';
      return global.Util.saveBlob(pdf.output('blob'), who + '-kundali.pdf');
    }).catch(function () {
      global.Util.toast(T('msg.pdfFail'), true);
    }).then(function () { btn.disabled = false; });
  }

  function printReport() {
    try {
      if (typeof global.print !== 'function') throw new Error('no print');
      global.print();
    } catch (e) {
      global.Util.toast(T('msg.printBlocked'), true);
    }
  }

  function shareWa() {
    if (!lastChart) return;
    var lang = L(), c = lastChart, i = lastInput;
    var moon = c.planets.filter(function (p) { return p.key === 'Moon'; })[0];
    var lines = [
      (lang === 'ne' ? 'जन्मकुण्डली विवरण' : 'Birth chart details'),
      (i.name ? (lang === 'ne' ? 'नाम: ' : 'Name: ') + i.name : ''),
      (lang === 'ne' ? 'जन्म: ' : 'Born: ') + global.Util.longDate(i.date, lang) + ', ' +
        global.Util.time12(i.hour, i.minute, lang) + ', ' + i.placeName,
      T('k.lagna') + ': ' + (lang === 'ne' ? c.ascendant.signNe : c.ascendant.signEn),
      T('k.rashi') + ': ' + (lang === 'ne' ? moon.signNe : moon.signEn),
      T('k.nak') + ': ' + (lang === 'ne' ? moon.nakNe : moon.nakEn) + ' (' + T('k.pada') + ' ' + moon.pada + ')',
      T('k.method') + ': ' + methodLabel(c.method),
      '',
      (lang === 'ne' ? 'विस्तृत फलादेशका लागि सम्पर्क गर्न चाहन्छु।' : 'I would like a full reading.')
    ].filter(Boolean);
    var a = document.createElement('a');
    a.href = global.Util.waLink(lines.join('\n'));
    a.target = '_blank'; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
  }

  function init() {
    if (!document.getElementById('k-form')) return;
    buildForm();
    document.getElementById('k-pdf').addEventListener('click', exportPdf);
    document.getElementById('k-print').addEventListener('click', printReport);
    document.getElementById('k-wa').addEventListener('click', shareWa);
  }

  global.Kundali = { init: init, drawChart: drawChart };
})(window);
