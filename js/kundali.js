/* ============================================================
   kundali.js — कुण्डली फारम र प्रतिवेदन
   ------------------------------------------------------------
   The form, and the report it produces.  This file does no
   astrology of its own: it collects the birth details, asks the
   modules for their answers, and lays the answers out.

     geo.js          the birth place, and the UTC offset in force
                     on the day of the birth
     astro.js        the chart
     varga.js        the sixteen divisional charts
     dasha.js        विंशोत्तरी, योगिनी, चर and नारायण
     ashtakavarga.js the बिन्दु tables
     bala.js         षड्बल, भाव बल, विंशोपक बल
     jaimini.js      चर कारक and आरूढ पद
     phala.js        the reading, in words
     chakra.js       drawing, North Indian or South Indian

   The PDF is produced at the end from whatever is on screen.
   ============================================================ */
(function (global) {
  'use strict';

  var T = function (k) { return global.I18N.t(k); };
  var L = function () { return global.I18N.lang(); };
  var N = function (v) { return global.Nep.num(v, L()); };
  var lastChart = null, lastInput = null;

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

  /* ---------- चक्र शैली / which chart style ----------
     Remembered the same way the ganita is: the visitor's own
     choice outlives the visit. */
  var STYLE_KEY = 'jdg.chartStyle';

  function savedStyle() {
    var s = null;
    try { s = localStorage.getItem(STYLE_KEY); } catch (e) {}
    return s === 'south' ? 'south' : 'north';
  }
  function rememberStyle(s) {
    try { localStorage.setItem(STYLE_KEY, s); } catch (e) {}
  }
  function currentStyle() {
    var sel = document.getElementById('k-style');
    return sel && sel.value === 'south' ? 'south' : 'north';
  }

  function showMethodHint() {
    var el = document.getElementById('k-method-hint');
    if (el) { el.textContent = T(currentMethod() === 'drik' ? 'k.hDrik' : 'k.hSurya'); }
  }

  /* ---------- the chosen birth place ----------
     Whatever geo.js hands back, plus whatever the visitor typed
     into the coordinate boxes if they opened them.  Kathmandu
     stands here until they choose otherwise, so the form is
     usable without touching the place box at all. */
  var place = null;

  function defaultPlace() {
    var p = global.Nep.PLACES[0];
    return {
      source: 'local', ne: p.ne, en: p.en,
      lat: p.lat, lon: p.lon, tz: p.tz,
      zone: 'Asia/Kathmandu',
      countryNe: 'नेपाल', countryEn: 'Nepal', admin: ''
    };
  }

  function placeName(p) {
    if (!p) return '';
    return L() === 'ne' ? (p.ne || p.en) : (p.en || p.ne);
  }

  /* an offset as +05:45, without needing geo.js to be present */
  function offsetLabel(h) {
    if (global.Geo) { return global.Geo.offsetLabel(h); }
    if (h === null || h === undefined || !isFinite(h)) { return ''; }
    var sign = h < 0 ? '\u2212' : '+', a = Math.abs(h);
    var hh = Math.floor(a), mm = Math.round((a - hh) * 60);
    return 'UTC' + sign + (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm;
  }

  /* show what was picked, with the offset actually used */
  function showPlace() {
    var wrap = document.getElementById('k-place-chosen');
    if (!wrap || !place) return;
    var nameEl = document.getElementById('k-place-name');
    var metaEl = document.getElementById('k-place-meta');

    nameEl.textContent = placeName(place);

    var bits = [];
    var where = [place.admin, L() === 'ne' ? place.countryNe : place.countryEn]
                  .filter(Boolean).join(', ');
    if (where) bits.push(where);
    bits.push(place.lat.toFixed(4) + '\u00b0, ' + place.lon.toFixed(4) + '\u00b0');
    bits.push(offsetLabel(place.tz) +
      (place.tzResolved ? ' \u2014 ' + T('k.tzHistoric')
       : place.tzGuessed ? ' \u2014 ' + T('k.tzGuessed') : ''));
    metaEl.textContent = bits.join(' \u00b7 ');
    wrap.hidden = false;
  }

  /* the birth moment as the zone lookup wants it */
  function birthParts() {
    var d = readDate();
    if (!d) return null;
    var tm = /^(\d{1,2}):(\d{2})/.exec(document.getElementById('k-tob').value || '');
    return {
      y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate(),
      hh: tm ? +tm[1] : 12, mm: tm ? +tm[2] : 0
    };
  }

  function setupPlaceSearch() {
    var input = document.getElementById('k-place-q');
    if (!input) return;

    place = defaultPlace();
    input.value = placeName(place);
    showPlace();
    wireCoordBoxes(input);

    /* geo.js is optional: without it the box simply does not
       search, the default place stands, and the coordinate
       fields still work.  Dropping the one <script> tag is
       therefore all it takes to make the site reach nothing
       outside itself. */
    if (!global.Geo) {
      var edit = document.getElementById('k-place-edit');
      if (edit) { edit.click(); }
      return;
    }

    var geo = global.Geo.attach({
      input: input,
      list: document.getElementById('k-place-list'),
      status: document.getElementById('k-place-status'),
      lang: L,
      birthDate: birthParts,
      onPick: function (p) {
        place = p;
        /* a fresh pick supersedes any hand-typed coordinates */
        document.getElementById('k-coords').hidden = true;
        document.getElementById('k-lat').value = '';
        document.getElementById('k-lon').value = '';
        document.getElementById('k-tz').value = '';
        showPlace();
      }
    });

    /* the offset depends on the birth date, so a change of date
       re-asks for it */
    ['k-dob', 'k-tob', 'k-bs-y', 'k-bs-m', 'k-bs-d'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('change', function () {
        if (place && place.zone) { geo.resolveZone(place); showPlace(); }
      });
    });

  }

  /* The coordinate fields, which work with or without geo.js:
     opening them fills them from whatever place is current, and
     typing in them replaces that place. */
  function wireCoordBoxes(input) {
    document.getElementById('k-place-edit').addEventListener('click', function () {
      var box = document.getElementById('k-coords');
      box.hidden = !box.hidden;
      if (!box.hidden && place) {
        document.getElementById('k-lat').value = place.lat;
        document.getElementById('k-lon').value = place.lon;
        document.getElementById('k-tz').value = place.tz;
        document.getElementById('k-lat').focus();
      }
    });

    ['k-lat', 'k-lon', 'k-tz'].forEach(function (id) {
      document.getElementById(id).addEventListener('input', function () {
        var lat = parseFloat(document.getElementById('k-lat').value);
        var lon = parseFloat(document.getElementById('k-lon').value);
        var tz  = parseFloat(document.getElementById('k-tz').value);
        if (isFinite(lat) && isFinite(lon) && isFinite(tz)) {
          place = {
            source: 'manual',
            ne: input.value.trim() || 'अन्य स्थान',
            en: input.value.trim() || 'Custom location',
            lat: lat, lon: lon, tz: tz, zone: null,
            countryNe: '', countryEn: '', admin: ''
          };
          showPlace();
        }
      });
    });
  }

  /* ---------- form ---------- */
  function buildForm() {
    if (!document.getElementById('k-place-q')) return;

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

    var styleSel = document.getElementById('k-style');
    if (styleSel) {
      styleSel.value = savedStyle();
      styleSel.addEventListener('change', function () {
        rememberStyle(styleSel.value);
        if (lastChart) renderResult(lastChart, lastInput);
      });
    }

    fillBs();
    setupPlaceSearch();

    document.addEventListener('langchange', function () {
      fillBs(); showMethodHint(); showPlace();
      var inp = document.getElementById('k-place-q');
      if (inp && place && document.activeElement !== inp) {
        inp.value = placeName(place);
      }
      if (lastChart) renderResult(lastChart, lastInput);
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

    if (!place) { place = defaultPlace(); }
    /* the offset is asked for again here, because the date may
       have changed since the place was picked */
    if (place.zone && global.Geo) {
      var bp = birthParts();
      if (bp) {
        var off = global.Geo.offsetForLocalTime(place.zone, bp.y, bp.m, bp.d, bp.hh, bp.mm);
        if (off !== null) { place.tz = off; place.tzResolved = true; }
      }
    }
    var lat = place.lat, lon = place.lon, tz = place.tz;
    if (!isFinite(lat) || !isFinite(lon) || !isFinite(tz) ||
        Math.abs(lat) > 90 || Math.abs(lon) > 180 || Math.abs(tz) > 14) {
      global.Util.toast(T('msg.kundaliBad'), true); return;
    }
    var placeLabel = placeName(place);
    showPlace();

    var method = currentMethod();
    var input = {
      name: (document.getElementById('k-name').value || '').trim(),
      gender: document.getElementById('k-gender').value,
      date: date, hour: +tm[1], minute: +tm[2],
      lat: lat, lon: lon, tz: tz, placeName: placeLabel, method: method,
      zone: place.zone || null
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

  /* ---------- the chart diagram ----------
     chakra.js draws both styles; this only says which one and
     hands it the language and the numeral function. */
  function drawChart(ascSign, placements, label) {
    return global.Chakra.draw(currentStyle(), ascSign, placements, {
      lang: L(),
      num: N,
      label: label || (L() === 'ne' ? 'कुण्डली चक्र' : 'Birth chart diagram')
    });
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

    renderVarga(chart, lang);
    renderDashas(chart, input, lang);
    renderAshtakavarga(chart, lang);
    renderBala(chart, lang);
    renderJaimini(chart, lang);
    renderPhala(chart, input, lang);

    document.getElementById('k-gen').textContent =
      T('k.generated') + ': ' + global.Util.longDate(new Date(), lang);

    var disc = document.getElementById('k-disclaimer');
    if (disc) { disc.textContent = T(chart.method === 'drik' ? 'k.discDrik' : 'k.discSurya'); }
  }

  /* ============================================================
     the new sections
     ============================================================ */
  var E = function (s) { return global.Util.esc(s); };
  function td(v, cls) { return '<td' + (cls ? ' class="' + cls + '"' : '') + '>' + E(v) + '</td>'; }
  function num(v) { return td(N(v), 'num'); }

  /* ---------- वर्ग चक्र ----------
     The tab strip is built once per report and then only has its
     selection moved.  Rebuilding it on every click would throw
     away the button the visitor is standing on, which loses
     keyboard focus mid-interaction. */
  var vargaKey = 'D9';

  function renderVarga(chart, lang) {
    var tabs = document.getElementById('k-varga-tabs');
    if (!tabs || !global.Varga) return;

    tabs.innerHTML = global.Varga.LIST.map(function (v) {
      return '<button type="button" class="varga-tab" role="tab"' +
             ' aria-selected="false" data-v="' + v.k + '">' +
             '<span class="vk">' + E(v.k.replace('D', 'D-')) + '</span>' +
             '<span class="vn">' + E(lang === 'ne' ? v.ne : v.en) + '</span></button>';
    }).join('');

    tabs.onclick = function (e) {
      var b = e.target.closest ? e.target.closest('button[data-v]') : null;
      if (!b) return;
      vargaKey = b.getAttribute('data-v');
      markVargaTab(tabs);
      showVarga(chart, L());
    };

    markVargaTab(tabs);
    showVarga(chart, lang);
  }

  function markVargaTab(tabs) {
    var bs = tabs.querySelectorAll('button[data-v]');
    for (var i = 0; i < bs.length; i++) {
      var on = bs[i].getAttribute('data-v') === vargaKey;
      bs[i].classList.toggle('on', on);
      bs[i].setAttribute('aria-selected', on ? 'true' : 'false');
    }
  }

  function showVarga(chart, lang) {
    var meta = global.Varga.meta(vargaKey);
    var vc = global.Varga.chart(vargaKey, chart);

    document.getElementById('k-varga-title').textContent =
      (lang === 'ne' ? meta.ne : meta.en) + '  (' + vargaKey.replace('D', 'D-') + ')';
    document.getElementById('k-varga-for').textContent =
      lang === 'ne' ? meta.forNe : meta.forEn;
    document.getElementById('k-varga-chart').innerHTML =
      drawChart(vc.ascSign, vc.bodies, (lang === 'ne' ? meta.ne : meta.en));

    var R = lang === 'ne' ? global.Astro.RASHI_NE : global.Astro.RASHI_EN;
    document.getElementById('k-varga-table').innerHTML = vc.bodies.map(function (b) {
      var h = ((b.sign - vc.ascSign) + 12) % 12 + 1;
      return '<tr' + (b.key === 'Asc' ? ' class="row-asc"' : '') + '>' +
        td(lang === 'ne' ? b.nameNe : b.nameEn) +
        td(R[b.sign]) + num(h) + '</tr>';
    }).join('');
  }

  /* ---------- दशा ---------- */
  var dashaTab = 'vimshottari';

  function renderDashas(chart, input, lang) {
    if (!global.Dasha) return;
    var birth = new Date(input.date.getFullYear(), input.date.getMonth(),
                         input.date.getDate(), input.hour, input.minute);
    var all = global.Dasha.computeAll(chart, birth);
    var now = new Date();

    /* The tables are built once, here.  Switching tabs only
       shows and hides the panes that already exist: recomputing
       four dasha systems — the विंशोत्तरी tree alone is some
       eight hundred rows — merely to change which one is visible
       would be slow, and would throw away both the opened rows
       of the tree and the keyboard focus. */
    var names = {
      vimshottari: lang === 'ne' ? 'विंशोत्तरी' : 'Vimshottari',
      yogini:      lang === 'ne' ? 'योगिनी' : 'Yogini',
      chara:       lang === 'ne' ? 'चर' : 'Chara',
      narayana:    lang === 'ne' ? 'नारायण' : 'Narayana'
    };
    var order = ['vimshottari', 'yogini', 'chara', 'narayana'];
    var tabs = document.getElementById('k-dasha-tabs');
    tabs.innerHTML = order.map(function (k) {
      return '<button type="button" class="dasha-tab" role="tab"' +
             ' aria-selected="false" data-d="' + k + '">' + E(names[k]) + '</button>';
    }).join('');

    function showPane() {
      var bs = tabs.querySelectorAll('button[data-d]');
      for (var i = 0; i < bs.length; i++) {
        var on = bs[i].getAttribute('data-d') === dashaTab;
        bs[i].classList.toggle('on', on);
        bs[i].setAttribute('aria-selected', on ? 'true' : 'false');
      }
      order.forEach(function (k) {
        document.getElementById('k-pane-' + k).hidden = (k !== dashaTab);
      });
    }

    tabs.onclick = function (e) {
      var b = e.target.closest ? e.target.closest('button[data-d]') : null;
      if (!b) return;
      dashaTab = b.getAttribute('data-d');
      showPane();
    };
    showPane();

    /* विंशोत्तरी, as a tree that opens */
    var v = all.vimshottari;
    document.getElementById('k-balance').textContent =
      T('k.balance') + ': ' +
      (lang === 'ne' ? global.Astro.PLANET_NE[v.birthLord] : global.Astro.PLANET_EN[v.birthLord]) +
      ' · ' + N(v.balanceYears.toFixed(2)) + ' ' + T('k.years');

    document.getElementById('k-dasha').innerHTML = vimRows(v.list, now, lang, 1, '');

    var chain = global.Dasha.chainAt(v, now);
    document.getElementById('k-dasha-now').textContent = chain.length
      ? (lang === 'ne' ? 'अहिले चलिरहेको: ' : 'Running now: ') +
        chain.map(function (c) { return lang === 'ne' ? c.nameNe : c.nameEn; }).join(' → ')
      : '';

    var tbody = document.getElementById('k-dasha');
    tbody.onclick = function (e) {
      var tr = e.target.closest ? e.target.closest('tr[data-path]') : null;
      if (!tr || !tr.classList.contains('has-kids')) return;
      var path = tr.getAttribute('data-path');
      var open = tr.classList.toggle('open');
      tr.setAttribute('aria-expanded', open ? 'true' : 'false');
      var kids = tbody.querySelectorAll('tr[data-parent="' + path + '"]');
      for (var i = 0; i < kids.length; i++) {
        kids[i].hidden = !open;
        if (!open) { collapse(tbody, kids[i]); }
      }
    };

    /* योगिनी */
    document.getElementById('k-yogini').innerHTML = all.yogini.list.map(function (p) {
      var on = now >= p.start && now < p.end;
      return '<tr' + (on ? ' class="row-now"' : '') + '>' +
        td(lang === 'ne' ? p.nameNe : p.nameEn) +
        td(lang === 'ne' ? p.lordNe : p.lordEn) +
        num(global.Util.shortDate(p.start, lang)) +
        num(global.Util.shortDate(p.end, lang)) +
        num(p.years.toFixed(1)) + '</tr>';
    }).join('');

    /* चर and नारायण */
    rasiDashaTable('k-chara', all.chara, now, lang);
    rasiDashaTable('k-narayana', all.narayana, now, lang);

    document.getElementById('k-chara-hint').textContent = lang === 'ne'
      ? 'लग्नबाट ' + (all.chara.forward ? 'अनुलोम' : 'विलोम') + ' क्रममा।'
      : 'Counted ' + (all.chara.forward ? 'forward' : 'backward') + ' from the lagna.';
    var seedName = (lang === 'ne' ? global.Astro.RASHI_NE : global.Astro.RASHI_EN)[all.narayana.seed];
    document.getElementById('k-narayana-hint').textContent = lang === 'ne'
      ? seedName + 'बाट ' + (all.narayana.forward ? 'अनुलोम' : 'विलोम') + ' क्रममा।'
      : 'Counted ' + (all.narayana.forward ? 'forward' : 'backward') + ' from ' + seedName + '.';
  }

  function collapse(tbody, tr) {
    tr.classList.remove('open');
    tr.setAttribute('aria-expanded', 'false');
    var kids = tbody.querySelectorAll('tr[data-parent="' + tr.getAttribute('data-path') + '"]');
    for (var i = 0; i < kids.length; i++) { kids[i].hidden = true; collapse(tbody, kids[i]); }
  }

  /* महा, अन्तर् and प्रत्यन्तर् as one table of nested rows */
  function vimRows(list, now, lang, depth, parentPath) {
    var out = [];
    list.forEach(function (m, i) {
      var path = parentPath + '/' + i;
      var on = now >= m.start && now < m.end;
      var kids = m.children && m.children.length;
      out.push('<tr class="lvl' + depth + (on ? ' row-now' : '') + (kids ? ' has-kids' : '') + '"' +
        ' data-path="' + path + '"' +
        (parentPath ? ' data-parent="' + parentPath + '" hidden' : '') +
        (kids ? ' aria-expanded="false" tabindex="0"' : '') + '>' +
        '<td class="dl">' +
          (kids ? '<span class="twist" aria-hidden="true"></span>' : '<span class="twist blank"></span>') +
          E(lang === 'ne' ? m.nameNe : m.nameEn) +
          (m.partial ? ' <span class="part">' + E(lang === 'ne' ? 'आंशिक' : 'part') + '</span>' : '') +
        '</td>' +
        num(global.Util.shortDate(m.start, lang)) +
        num(global.Util.shortDate(m.end, lang)) +
        num(m.years < 1 ? m.years.toFixed(2) : m.years.toFixed(1)) +
        '</tr>');
      if (kids) { out.push(vimRows(m.children, now, lang, depth + 1, path)); }
    });
    return out.join('');
  }

  function rasiDashaTable(id, d, now, lang) {
    document.getElementById(id).innerHTML = d.list.map(function (p) {
      var on = now >= p.start && now < p.end;
      return '<tr' + (on ? ' class="row-now"' : '') + '>' +
        td(lang === 'ne' ? p.signNe : p.signEn) +
        td(lang === 'ne' ? p.lordNe : p.lordEn) +
        num(global.Util.shortDate(p.start, lang)) +
        num(global.Util.shortDate(p.end, lang)) +
        num(p.years) + '</tr>';
    }).join('');
  }

  /* ---------- अष्टकवर्ग ---------- */
  function renderAshtakavarga(chart, lang) {
    if (!global.Ashtakavarga) return;
    var av = global.Ashtakavarga.compute(chart);
    var R = lang === 'ne' ? global.Astro.RASHI_NE : global.Astro.RASHI_EN;
    var PN = lang === 'ne' ? global.Astro.PLANET_NE : global.Astro.PLANET_EN;

    document.getElementById('k-av-head').innerHTML =
      '<th>' + E(lang === 'ne' ? 'ग्रह' : 'Graha') + '</th>' +
      R.map(function (r) { return '<th class="num">' + E(r) + '</th>'; }).join('') +
      '<th class="num">' + E(lang === 'ne' ? 'जम्मा' : 'Total') + '</th>';

    var rows = av.owners.map(function (o) {
      var b = av.bhinna[o];
      return '<tr>' + td(PN[o]) +
        b.bindu.map(function (v, s) {
          /* the graha's own sign is worth noticing */
          var own = chart.planets.filter(function (p) { return p.key === o; })[0].sign === s;
          return '<td class="num' + (own ? ' here' : '') + '">' + E(N(v)) + '</td>';
        }).join('') +
        '<td class="num strong">' + E(N(b.total)) + '</td></tr>';
    });

    rows.push('<tr class="row-sarva">' + td(T('k.avSarva')) +
      av.sarva.map(function (v) {
        return '<td class="num' + (v >= 30 ? ' good' : v <= 25 ? ' thin' : '') + '">' +
               E(N(v)) + '</td>';
      }).join('') +
      '<td class="num strong">' + E(N(av.sarvaTotal)) + '</td></tr>');

    document.getElementById('k-av').innerHTML = rows.join('');
  }

  /* ---------- षड्बल, भाव बल, विंशोपक ---------- */
  function renderBala(chart, lang) {
    if (!global.Bala) return;
    var b = global.Bala.compute(chart);

    document.getElementById('k-shadbala').innerHTML = b.shadbala.rows.map(function (r) {
      return '<tr' + (r.strong ? '' : ' class="row-weak"') + '>' +
        td(lang === 'ne' ? r.nameNe : r.nameEn) +
        num(r.sthana.total.toFixed(0)) + num(r.dig.toFixed(0)) +
        num(r.kala.total.toFixed(0)) + num(r.cheshta.toFixed(0)) +
        num(r.naisargika.toFixed(0)) + num(r.drik.toFixed(0)) +
        '<td class="num strong">' + E(N(r.total.toFixed(0))) + '</td>' +
        num(r.rupa.toFixed(2)) + num(r.needs.toFixed(1)) +
        '<td class="num"><span class="ratio' + (r.strong ? ' ok' : ' low') + '">' +
          E(N(r.ratio.toFixed(2))) + '</span></td></tr>';
    }).join('');

    var top = b.shadbala.ranked[0], bot = b.shadbala.ranked[6];
    document.getElementById('k-bala-rank').textContent = lang === 'ne'
      ? 'सबैभन्दा बलियो: ' + top.nameNe + ' · सबैभन्दा दुर्बल: ' + bot.nameNe
      : 'Strongest: ' + top.nameEn + ' · weakest: ' + bot.nameEn;

    var R = lang === 'ne' ? global.Astro.RASHI_NE : global.Astro.RASHI_EN;
    var PN = lang === 'ne' ? global.Astro.PLANET_NE : global.Astro.PLANET_EN;
    document.getElementById('k-bhava-bala').innerHTML = b.bhavaBala.rows.map(function (r) {
      return '<tr>' + num(r.house) + td(R[r.sign]) + td(PN[r.lord]) +
        num(r.total.toFixed(0)) + num(r.rupa.toFixed(2)) + num(r.rank) + '</tr>';
    }).join('');

    var vs = b.vimsopaka;
    document.getElementById('k-vimsopaka').innerHTML = vs.shadvarga.rows.map(function (r, i) {
      function cell(g) {
        var x = vs[g].rows[i];
        return '<td class="num"><span class="vim ' +
          (x.value >= 15 ? 'ok' : x.value >= 10 ? 'mid' : 'low') + '">' +
          E(N(x.value.toFixed(1))) + '</span></td>';
      }
      return '<tr>' + td(lang === 'ne' ? r.nameNe : r.nameEn) +
        cell('shadvarga') + cell('saptavarga') +
        cell('dasavarga') + cell('shodasavarga') + '</tr>';
    }).join('');
  }

  /* ---------- जैमिनि ---------- */
  function renderJaimini(chart, lang) {
    if (!global.Jaimini) return;
    var j = global.Jaimini.compute(chart);

    document.getElementById('k-karakamsa').textContent =
      T('k.karakamsa') + ': ' + (lang === 'ne' ? j.karakamsa.signNe : j.karakamsa.signEn) +
      ' · ' + T('k.karakaScheme');

    document.getElementById('k-karaka').innerHTML = j.karakas.map(function (k) {
      return '<tr>' +
        '<td><abbr title="' + E(lang === 'ne' ? k.karakaNe : k.karakaEn) + '">' +
          E(k.karaka) + '</abbr></td>' +
        td(lang === 'ne' ? k.nameNe : k.nameEn) +
        td(lang === 'ne' ? k.signNe : k.signEn) +
        num(k.deg.toFixed(2)) +
        td(lang === 'ne' ? k.ofNe : k.ofEn) + '</tr>';
    }).join('');

    document.getElementById('k-arudha').innerHTML = j.padas.map(function (p) {
      return '<tr' + (p.house === 1 ? ' class="row-asc"' : '') + '>' +
        td(lang === 'ne' ? p.nameNe : p.nameEn) +
        td(lang === 'ne' ? p.padaNe : p.padaEn) +
        num(p.fromLagna) +
        td(lang === 'ne' ? p.ofNe : p.ofEn) + '</tr>';
    }).join('');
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

  /* ---------- PDF ----------
     The file is paginated by js/pdf.js, which measures a
     detached copy of the report and ends every page on a
     boundary between blocks.  Two things are settled here,
     because they need the chart: the sixteen वर्ग charts, only
     one of which is ever drawn on screen, and the file name. */
  function expandForPdf(copy, byKey) {
    var P = global.ReportPdf;
    /* three summary tiles to a row, the two lagna charts side by
       side, and the sixteen वर्ग charts two to a row — each as a
       real table, which is the only side-by-side layout the
       photographer and the browser agree on. */
    P.pairUp(byKey(copy, 'k-sum'), 3);
    P.pairUp(copy.querySelector('.chart-pair'), 2);
    vargaCharts(copy, byKey, P);
  }

  function vargaCharts(copy, byKey, P) {
    if (!global.Varga || !lastChart) return;
    var view = byKey(copy, 'k-varga-view');
    if (!view) return;

    var lang = L();
    view.className = 'pdf-varga';
    view.innerHTML = global.Varga.LIST.map(function (v) {
      var vc = global.Varga.chart(v.k, lastChart);
      return '<div class="chart-card">' +
        '<h5>' + E(lang === 'ne' ? v.ne : v.en) + '  (' +
        E(v.k.replace('D', 'D-')) + ')</h5>' +
        drawChart(vc.ascSign, vc.bodies, lang === 'ne' ? v.ne : v.en) +
        '<p class="hint varga-for">' + E(lang === 'ne' ? v.forNe : v.forEn) +
        '</p></div>';
    }).join('');
    P.pairUp(view, 2);
  }

  function pdfName() {
    var who = (lastInput && lastInput.name || '').replace(/[^\wऀ-ॿ -]/g, '').trim();
    return (who || 'kundali') + '-kundali.pdf';
  }

  /* What runs along the head of every sheet: whose reading it
     is, or failing a name the kind of document it is. */
  function pdfHead() {
    var who = (lastInput && lastInput.name || '').trim();
    return who || T('pdf.head');
  }

  function exportPdf() {
    if (!lastChart || !global.ReportPdf) return;
    var btn = document.getElementById('k-pdf');
    var label = btn.textContent;
    btn.disabled = true;
    global.Util.toast(T('msg.pdfWait'));

    /* The total is not known until the last band, because how
       many pages a reading makes depends on where the gaps in
       it fall. */
    var say = function (count, total) {
      btn.textContent = total
        ? T('msg.pdfPage').replace('{done}', N(count)).replace('{total}', N(total))
        : T('msg.pdfPageN').replace('{done}', N(count));
    };

    global.ReportPdf.save({
      report: document.getElementById('k-report'),
      decorate: expandForPdf,
      head: pdfHead(),
      folio: function (i, n) {
        return T('pdf.folio').replace('{i}', N(i)).replace('{n}', N(n));
      },
      onProgress: say
    }).then(function (out) {
      return global.Util.saveBlob(out.blob, pdfName());
    }).then(null, function () {
      global.Util.toast(T('msg.pdfFail'), true);
    }).then(function () {
      btn.disabled = false;
      btn.textContent = label;
    });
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

  global.Kundali = { init: init, drawChart: drawChart, expandForPdf: expandForPdf };
})(window);
