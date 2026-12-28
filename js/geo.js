/* ============================================================
   geo.js — स्थान खोज / Birth-place lookup by name
   ------------------------------------------------------------
   One box: type a place, pick it from the list that drops down.

   Two sources answer at once.

     The 123 places already in nepali.js answer instantly, from
     memory, with no network at all.  For a chart cast in Nepal —
     which is most of them — that is the whole of it, and the box
     works with the aeroplane mode on.

     Everything else is looked up at Open-Meteo's geocoding API,
     which serves the GeoNames gazetteer, needs no key, and is
     meant for exactly this kind of as-you-type search.  (The
     obvious alternative, Nominatim, forbids autocomplete in its
     usage policy; this one invites it.)

   Why the time zone matters more than the coordinates.  A degree
   of longitude moves the लग्न by four minutes of time.  An hour
   of clock error moves it by fifteen degrees — half a sign, and
   often a whole one.  So the thing worth getting right is not
   the town but the offset from UTC *on the day of the birth*,
   with whatever daylight saving and whatever historical shift
   was in force then.  Nepal, for instance, kept +5:30 until
   1986 and +5:45 since; India ran daylight saving in the war
   years.  The gazetteer gives an IANA zone name, and the browser
   already carries the whole tz database, so the offset is asked
   for at the birth instant rather than assumed from today.

   What leaves the browser: the letters typed in the box, and
   nothing else.  No name, no date, no time of birth.  The chart
   itself is computed here, on the device.
   ============================================================ */
(function (global) {
  'use strict';

  var ENDPOINT = 'https://geocoding-api.open-meteo.com/v1/search';
  var MIN_CHARS = 2;
  var DEBOUNCE_MS = 350;
  var MAX_REMOTE = 8;

  var cache = {};          /* query -> results, for this page view */
  var inflight = null;     /* the AbortController of the live request */

  /* ---------- the offset from UTC, at a given moment ----------
     Built from Intl, which reads the browser's own copy of the
     tz database, so daylight saving and historical changes are
     already in it.                                             */
  function zoneOffsetAt(zone, date) {
    try {
      var dtf = new Intl.DateTimeFormat('en-US', {
        timeZone: zone, hour12: false,
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit'
      });
      var p = {};
      dtf.formatToParts(date).forEach(function (x) { p[x.type] = x.value; });
      var asUTC = Date.UTC(+p.year, +p.month - 1, +p.day,
                           (+p.hour) % 24, +p.minute, +p.second);
      return (asUTC - Math.floor(date.getTime() / 1000) * 1000) / 3600000;
    } catch (e) {
      return null;                 /* unknown zone, or no Intl */
    }
  }

  /* The offset in force for a wall-clock birth time.  Chicken and
     egg: the offset decides the instant and the instant decides
     the offset, so it is solved by iterating — which settles in
     one step except within the hour a clock change happens. */
  function offsetForLocalTime(zone, y, m, d, hh, mm) {
    if (!zone) return null;
    var guess = 0;
    for (var i = 0; i < 4; i++) {
      var instant = new Date(Date.UTC(y, m - 1, d, hh, mm) - guess * 3600000);
      var off = zoneOffsetAt(zone, instant);
      if (off === null) return null;
      if (off === guess) return off;
      guess = off;
    }
    return guess;
  }

  /* a readable +05:45 */
  function offsetLabel(h) {
    if (h === null || h === undefined || !isFinite(h)) return '';
    var sign = h < 0 ? '\u2212' : '+';
    var a = Math.abs(h);
    var hh = Math.floor(a), mm = Math.round((a - hh) * 60);
    return 'UTC' + sign + (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm;
  }

  /* ---------- the places already on board ---------- */
  function localMatches(q) {
    if (!global.Nep || !global.Nep.PLACES) return [];
    var needle = q.toLowerCase();
    var groups = global.Nep.PLACE_GROUPS || {};
    var lang = (global.I18N && global.I18N.lang && global.I18N.lang()) || 'ne';
    var out = [];

    global.Nep.PLACES.forEach(function (p, i) {
      var en = (p.en || '').toLowerCase();
      if (en.indexOf(needle) < 0 && (p.ne || '').indexOf(q) < 0) { return; }

      /* the province, where the entry belongs to one: the groups
         keyed p1..p7 are the seven provinces, while 'city' and
         'abroad' say nothing a reader needs here */
      var g = /^p[1-7]$/.test(p.g || '') ? groups[p.g] : null;

      out.push({
        source: 'local', index: i,
        ne: p.ne, en: p.en,
        lat: p.lat, lon: p.lon,
        tz: p.tz,                       /* a plain offset, already known */
        zone: 'Asia/Kathmandu',
        countryNe: 'नेपाल', countryEn: 'Nepal',
        admin: g ? (lang === 'ne' ? g.ne : g.en) : ''
      });
    });
    /* a name that starts with what was typed is the better match */
    out.sort(function (a, b) {
      var ai = a.en.toLowerCase().indexOf(needle), bi = b.en.toLowerCase().indexOf(needle);
      return ai - bi;
    });
    return out.slice(0, 6);
  }

  /* ---------- the gazetteer ---------- */
  function remoteSearch(q, lang) {
    var url = ENDPOINT + '?name=' + encodeURIComponent(q) +
              '&count=' + MAX_REMOTE + '&format=json' +
              '&language=' + (lang === 'ne' ? 'ne' : 'en');

    if (inflight) { try { inflight.abort(); } catch (e) {} }
    var ctl = (typeof AbortController === 'function') ? new AbortController() : null;
    inflight = ctl;

    return fetch(url, ctl ? { signal: ctl.signal } : undefined)
      .then(function (r) {
        if (!r.ok) throw new Error('geocoder ' + r.status);
        return r.json();
      })
      .then(function (j) {
        var rows = (j && j.results) || [];
        return rows.map(function (r) {
          /* smallest area first, the way an address is written:
             "Bhaktapur, Bagmati Province, Nepal" */
          var admin = [r.admin2, r.admin1].filter(Boolean).join(', ');
          return {
            source: 'remote',
            ne: r.name, en: r.name,
            lat: r.latitude, lon: r.longitude,
            zone: r.timezone,
            tz: null,                     /* resolved per birth date */
            countryNe: r.country || '', countryEn: r.country || '',
            countryCode: r.country_code || '',
            admin: admin,
            population: r.population || 0
          };
        });
      });
  }

  /* local first, then whatever the gazetteer adds that is new */
  function merge(local, remote) {
    var seen = {};
    local.forEach(function (p) { seen[p.en.toLowerCase()] = 1; });
    var extra = remote.filter(function (r) { return !seen[r.en.toLowerCase()]; });
    return local.concat(extra);
  }

  /* ---------- the control ----------
     opts: { input, list, status, lang(), onPick(place), birthDate() }  */
  function attach(opts) {
    var input = opts.input, list = opts.list, status = opts.status;
    var timer = null, items = [], cursor = -1, lastQuery = '';

    function say(msg, busy) {
      if (!status) return;
      status.textContent = msg || '';
      status.classList.toggle('busy', !!busy);
    }

    function close() {
      list.hidden = true; list.innerHTML = ''; items = []; cursor = -1;
    }

    function label(p) {
      var ne = opts.lang() === 'ne';
      var name = ne ? p.ne : p.en;
      var where = [p.admin, ne ? p.countryNe : p.countryEn].filter(Boolean).join(', ');
      return { name: name, where: where };
    }

    function render(rows, note) {
      items = rows;
      cursor = -1;
      if (!rows.length) {
        list.innerHTML = '<li class="geo-empty" role="status">' +
          esc(note || (opts.lang() === 'ne' ? 'कुनै स्थान भेटिएन' : 'No place found')) +
          '</li>';
        list.hidden = false;
        return;
      }
      list.innerHTML = rows.map(function (p, i) {
        var l = label(p);
        return '<li role="option" id="geo-opt-' + i + '" data-i="' + i + '"' +
               ' aria-selected="false">' +
               '<span class="geo-name">' + esc(l.name) + '</span>' +
               (l.where ? '<span class="geo-where">' + esc(l.where) + '</span>' : '') +
               (p.source === 'local'
                  ? '<span class="geo-tag">' + esc(opts.lang() === 'ne' ? 'नेपाल' : 'Nepal') + '</span>'
                  : '') +
               '</li>';
      }).join('');
      list.hidden = false;
    }

    function esc(s) {
      return String(s === undefined || s === null ? '' : s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;')
        .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function highlight(n) {
      var nodes = list.querySelectorAll('li[data-i]');
      for (var i = 0; i < nodes.length; i++) {
        var on = (i === n);
        nodes[i].classList.toggle('on', on);
        nodes[i].setAttribute('aria-selected', on ? 'true' : 'false');
      }
      input.setAttribute('aria-activedescendant', n >= 0 ? 'geo-opt-' + n : '');
      if (n >= 0 && nodes[n] && nodes[n].scrollIntoView) {
        nodes[n].scrollIntoView({ block: 'nearest' });
      }
    }

    function pick(i) {
      var p = items[i];
      if (!p) return;
      var l = label(p);
      input.value = l.name + (l.where ? ', ' + l.where : '');
      close();
      resolveZone(p);
      if (opts.onPick) opts.onPick(p);
    }

    /* work out the offset for the birth date now, so the caller
       never has to think about zones */
    function resolveZone(p) {
      var d = opts.birthDate ? opts.birthDate() : null;
      if (p.zone && d) {
        var off = offsetForLocalTime(p.zone, d.y, d.m, d.d, d.hh, d.mm);
        if (off !== null) { p.tz = off; p.tzResolved = true; }
      }
      if (p.tz === null || p.tz === undefined) {
        /* no Intl, or a zone the browser does not know: fall back
           to the longitude, which is right to the nearest hour */
        p.tz = Math.round(p.lon / 15 * 4) / 4;
        p.tzGuessed = true;
      }
      return p;
    }

    function run(q) {
      var local = localMatches(q);
      /* show what is already here straight away */
      if (local.length) { render(local); }

      if (cache[q]) {
        render(merge(local, cache[q]));
        say('');
        return;
      }

      say(opts.lang() === 'ne' ? 'खोज्दै…' : 'Searching…', true);
      /* the failure handler goes in as then()'s second argument
         rather than as .catch(), so that it sees only a failed
         lookup and not an error thrown while rendering a good
         one — and because `catch` as a property name is a
         reserved word older engines will not parse */
      remoteSearch(q, opts.lang()).then(function (rows) {
        if (q !== lastQuery) return;            /* a later keystroke won */
        cache[q] = rows;
        render(merge(local, rows));
        say('');
      }, function (err) {
        if (err && err.name === 'AbortError') return;
        if (q !== lastQuery) return;
        /* offline, or the service is down: the local list still works */
        if (local.length) {
          render(local);
          say(opts.lang() === 'ne'
            ? 'अनलाइन खोज चलेन — नेपालभित्रका स्थान मात्र देखिए।'
            : 'Online search unavailable — showing places inside Nepal only.');
        } else {
          render([], opts.lang() === 'ne'
            ? 'अनलाइन खोज चलेन। अक्षांश-देशान्तर आफैँ हाल्न सक्नुहुन्छ।'
            : 'Online search unavailable. You can enter coordinates by hand.');
          say('');
        }
      });
    }

    input.addEventListener('input', function () {
      var q = input.value.trim();
      lastQuery = q;
      if (timer) clearTimeout(timer);
      if (q.length < MIN_CHARS) { close(); say(''); return; }
      /* the local list is free, so it answers on every keystroke */
      var local = localMatches(q);
      if (local.length) render(local);
      timer = setTimeout(function () { run(q); }, DEBOUNCE_MS);
    });

    input.addEventListener('keydown', function (e) {
      if (list.hidden) {
        if (e.key === 'ArrowDown' && input.value.trim().length >= MIN_CHARS) {
          run(input.value.trim());
        }
        return;
      }
      if (e.key === 'ArrowDown') { e.preventDefault(); highlight(cursor = Math.min(cursor + 1, items.length - 1)); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); highlight(cursor = Math.max(cursor - 1, 0)); }
      else if (e.key === 'Enter') {
        if (cursor >= 0) { e.preventDefault(); pick(cursor); }
        else if (items.length === 1) { e.preventDefault(); pick(0); }
      } else if (e.key === 'Escape') { close(); }
    });

    list.addEventListener('mousedown', function (e) {
      var li = e.target.closest ? e.target.closest('li[data-i]') : null;
      if (!li) return;
      e.preventDefault();                       /* keep focus in the box */
      pick(+li.getAttribute('data-i'));
    });

    document.addEventListener('click', function (e) {
      if (e.target !== input && !list.contains(e.target)) close();
    });

    return { close: close, resolveZone: resolveZone };
  }

  global.Geo = {
    attach: attach,
    zoneOffsetAt: zoneOffsetAt,
    offsetForLocalTime: offsetForLocalTime,
    offsetLabel: offsetLabel,
    localMatches: localMatches,
    remoteSearch: remoteSearch,
    ENDPOINT: ENDPOINT
  };
})(window);
