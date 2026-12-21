/* ============================================================
   main.js — साइट सञ्चालन
   Theme, language, navigation, services, live panchanga,
   contact links and the visit counter.
   ============================================================ */
(function (global) {
  'use strict';

  var T = function (k) { return global.I18N.t(k); };
  var L = function () { return global.I18N.lang(); };
  var E = function (s) { return global.Util.esc(s); };
  var C = global.SITE_CONFIG;

  /* ---------- theme ---------- */
  function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem('jdg.theme'); } catch (e) {}
    if (saved === 'dark' || saved === 'light') document.documentElement.setAttribute('data-theme', saved);
    var btn = document.getElementById('theme-btn');
    if (!btn) return;
    var paint = function () {
      var now = document.documentElement.getAttribute('data-theme');
      var dark = now === 'dark' || (!now && global.matchMedia('(prefers-color-scheme: dark)').matches);
      btn.textContent = dark ? '☀' : '☾';
      btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    };
    paint();
    btn.addEventListener('click', function () {
      var now = document.documentElement.getAttribute('data-theme');
      var dark = now === 'dark' || (!now && global.matchMedia('(prefers-color-scheme: dark)').matches);
      var next = dark ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('jdg.theme', next); } catch (e) {}
      paint();
    });
  }

  /* ---------- language ---------- */
  function initLang() {
    global.I18N.init();
    var btn = document.getElementById('lang-btn');
    var paint = function () {
      if (btn) btn.textContent = L() === 'ne' ? 'EN' : 'ने';
      var title = T('meta.title');
      if (document.body.dataset.page === 'admin') {
        document.title = (L() === 'ne' ? 'ग्राहक व्यवस्थापन' : 'Customer management') + ' — ' + C.astrologer.nameNe;
      } else {
        document.title = title;
      }
    };
    global.I18N.apply(document);
    paint();
    if (btn) btn.addEventListener('click', function () { global.I18N.set(L() === 'ne' ? 'en' : 'ne'); });
    document.addEventListener('langchange', function () { paint(); renderAll(); });
  }

  /* ---------- nav ---------- */
  /* The brand reloads the page rather than jumping to an anchor.
     location.replace is used, not reload: it drops any #hash, so a
     reader deep in the page lands back at the top on a fresh load. */
  function initBrand() {
    var brand = document.querySelector('.brand');
    if (!brand || document.body.dataset.page === 'admin') return;
    brand.addEventListener('click', function (e) {
      e.preventDefault();
      global.location.replace(global.location.pathname + global.location.search);
    });
  }

  function initNav() {
    var btn = document.getElementById('menu-btn');
    var drawer = document.getElementById('drawer');
    if (btn && drawer) {
      btn.addEventListener('click', function () {
        var open = drawer.classList.toggle('open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      drawer.addEventListener('click', function (e) {
        if (e.target.tagName === 'A') {
          drawer.classList.remove('open');
          btn.setAttribute('aria-expanded', 'false');
        }
      });
    }
    var links = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
    if (!links.length || !('IntersectionObserver' in global)) return;
    var map = {};
    links.forEach(function (a) {
      var el = document.querySelector(a.getAttribute('href'));
      if (el) map[el.id] = a;
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (a) { a.classList.remove('active'); });
          if (map[en.target.id]) map[en.target.id].classList.add('active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { io.observe(document.getElementById(id)); });
  }

  /* ---------- identity ---------- */
  function renderIdentity() {
    var lang = L(), a = C.astrologer;
    var name = lang === 'ne' ? a.nameNe : a.nameEn;
    document.querySelectorAll('[data-name]').forEach(function (el) { el.textContent = name; });
    document.querySelectorAll('[data-role]').forEach(function (el) { el.textContent = lang === 'ne' ? a.titleNe : a.titleEn; });
    document.querySelectorAll('[data-sigil]').forEach(function (el) { el.textContent = a.initials; });
    document.querySelectorAll('[data-nameboth]').forEach(function (el) { el.textContent = a.nameNe; });

    var f1 = document.getElementById('fact-1'), f2 = document.getElementById('fact-2'), f3 = document.getElementById('fact-3');
    if (f1) f1.textContent = global.Nep.num(a.experienceYears, lang) + '+';
    if (f2) f2.textContent = global.Nep.num(global.Nep.groupNpr(a.consultations), lang) + '+';
    if (f3) f3.textContent = global.Nep.num(C.services.length, lang);

    var cred = document.getElementById('cred-list');
    if (cred) {
      cred.innerHTML = (lang === 'ne' ? a.creditsNe : a.creditsEn)
        .map(function (c) { return '<li>' + E(c) + '</li>'; }).join('');
    }
    var tags = document.getElementById('spec-tags');
    if (tags) {
      tags.innerHTML = C.services.map(function (s) {
        return '<span class="tag">' + E(lang === 'ne' ? s.ne.name : s.en.name) + '</span>';
      }).join('');
    }
  }

  /* ---------- services ---------- */
  function renderServices() {
    var grid = document.getElementById('svc-grid');
    if (!grid) return;
    var lang = L();
    grid.innerHTML = C.services.map(function (s) {
      var t = lang === 'ne' ? s.ne : s.en;
      return '<article class="svc">' +
        '<div class="svc-head"><div><h3>' + E(t.name) + '</h3>' +
        '<div class="svc-meta">' + E(global.Nep.num(s.mins, lang) + ' ' + T('svc.mins')) + '</div></div></div>' +
        '<p>' + E(t.desc) + '</p>' +
        '<ul class="svc-incl">' + t.incl.map(function (i) { return '<li>' + E(i) + '</li>'; }).join('') + '</ul>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-book="' + E(s.id) + '">' + E(T('svc.book')) + '</button>' +
        '</article>';
    }).join('');
    grid.querySelectorAll('[data-book]').forEach(function (b) {
      b.addEventListener('click', function () { global.Booking.select(b.getAttribute('data-book')); });
    });

    var footSvc = document.getElementById('foot-svc');
    if (footSvc) {
      footSvc.innerHTML = C.services.slice(0, 5).map(function (s) {
        return '<li><a href="#services">' + E(lang === 'ne' ? s.ne.name : s.en.name) + '</a></li>';
      }).join('');
    }
  }

  /* ---------- today's panchanga ---------- */
  function renderPanchanga() {
    var body = document.getElementById('pan-body');
    if (!body) return;
    var lang = L();
    /* the Nepal day, not the reader's — a visitor in Dallas should
       see the same पञ्चाङ्ग as one in Kathmandu */
    var np = global.Rashifal ? global.Rashifal.nepalToday() : null;
    var today = np ? new Date(np.y, np.m - 1, np.d) : new Date();
    var c = global.Astro.panchangaFor(today, 27.7172, 85.3240, 5.75);
    var p = c.panchanga;
    var R = lang === 'ne' ? global.Astro.RASHI_NE : global.Astro.RASHI_EN;

    var rows = [
      [T('pan.vara'),  lang === 'ne' ? p.varaNe : p.varaEn],
      [T('pan.tithi'), lang === 'ne' ? p.tithiNe : p.tithiEn],
      [T('pan.nak'),   lang === 'ne' ? p.nakshatraNe : p.nakshatraEn],
      [T('pan.yoga'),  lang === 'ne' ? p.yogaNe : p.yogaEn],
      [T('pan.karana'),lang === 'ne' ? p.karanaNe : p.karanaEn],
      [T('pan.sun'),   R[p.sunSign]],
      [T('pan.moon'),  R[p.moonSign]]
    ];
    body.innerHTML = rows.map(function (r) {
      return '<div class="pr"><dt>' + E(r[0]) + '</dt><dd>' + E(r[1]) + '</dd></div>';
    }).join('');

    var dateEl = document.getElementById('pan-date');
    if (dateEl) dateEl.textContent = global.Util.longDate(today, lang);
  }

  /* ---------- contact ---------- */
  function renderContact() {
    var lang = L(), ct = C.contact;
    var tel = 'tel:' + ct.phoneDial;
    var wa = global.Util.waLink(lang === 'ne'
      ? 'नमस्ते! मैले वेबसाइट हेरेर सम्पर्क गरेको हुँ।'
      : 'Hello! I am contacting you from the website.');

    document.querySelectorAll('[data-tel]').forEach(function (el) { el.href = tel; });
    document.querySelectorAll('[data-telnum]').forEach(function (el) { el.textContent = ct.phone; });
    document.querySelectorAll('[data-wa]').forEach(function (el) { el.href = wa; });
    document.querySelectorAll('[data-wanum]').forEach(function (el) { el.textContent = '+' + global.Util.digits(ct.whatsapp); });
    document.querySelectorAll('[data-mail]').forEach(function (el) { el.href = 'mailto:' + ct.email; });
    document.querySelectorAll('[data-mailtxt]').forEach(function (el) { el.textContent = ct.email; });
    document.querySelectorAll('[data-addr]').forEach(function (el) { el.textContent = lang === 'ne' ? ct.addressNe : ct.addressEn; });
    document.querySelectorAll('[data-hours]').forEach(function (el) { el.textContent = lang === 'ne' ? ct.hoursNe : ct.hoursEn; });

    var ll = ct.lat + ',' + ct.lng;
    var viewUrl = 'https://www.google.com/maps/search/?api=1&query=' + ll;
    var navUrl = 'https://www.google.com/maps/dir/?api=1&destination=' + ll + '&travelmode=driving';
    document.querySelectorAll('[data-maps]').forEach(function (el) { el.href = viewUrl; });
    document.querySelectorAll('[data-nav]').forEach(function (el) { el.href = navUrl; });
    document.querySelectorAll('[data-coords]').forEach(function (el) {
      el.textContent = global.Nep.num(ct.lat.toFixed(5), lang) + '° N, '
                     + global.Nep.num(ct.lng.toFixed(5), lang) + '° E';
    });
  }

  /* ---------- visit counter ---------- */
  var visitDone = false;
  function renderVisits() {
    var el = document.getElementById('visit-n');
    if (!el) return;
    if (visitDone) { el.textContent = global.Nep.num(el.dataset.raw || '0', L()); return; }
    visitDone = true;
    global.Store.siteVisits().then(function (r) {
      el.dataset.raw = global.Nep.groupNpr(r.value);
      el.textContent = global.Nep.num(el.dataset.raw, L());
      var note = document.getElementById('visit-note');
      if (note && !r.shared) {
        note.title = L() === 'ne'
          ? 'यो गणना यही ब्राउजरको हो। साइटभरको गणनाका लागि README हेर्नुहोस्।'
          : 'Counted in this browser only. See README.md for a site-wide counter.';
      }
    });
  }

  /* ---------- footer year ---------- */
  function renderFooter() {
    var y = document.getElementById('foot-year');
    if (y) y.textContent = global.Nep.num(new Date().getFullYear(), L());
  }

  function renderAll() {
    renderIdentity();
    renderServices();
    renderPanchanga();
    if (global.Rashifal) global.Rashifal.render();
    renderContact();
    renderVisits();
    renderFooter();
  }

  function init() {
    initTheme();
    initLang();
    initBrand();
    initNav();
    renderAll();
    if (global.Rashifal) global.Rashifal.init();
    if (global.Kundali) global.Kundali.init();
    if (global.Booking) global.Booking.init();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window);
