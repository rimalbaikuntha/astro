/* ============================================================
   store.js — डेटा भण्डारण र साझा उपकरण
   Bookings, settings and visit counts live in this browser's
   localStorage. There is no server: see README.md for how to
   move this to a real backend.
   ============================================================ */
(function (global) {
  'use strict';

  var K = {
    bookings: 'jdg.bookings',
    settings: 'jdg.settings',
    visits:   'jdg.visits',
    seq:      'jdg.seq',
    session:  'jdg.admin.session'
  };

  /* ---------- safe localStorage ---------- */
  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var v = JSON.parse(raw);
      return (v === null || v === undefined) ? fallback : v;
    } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { return false; }
  }

  /* ---------- utilities ---------- */
  var Util = {
    esc: function (s) {
      return String(s === null || s === undefined ? '' : s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    },
    digits: function (s) { return String(s || '').replace(/\D/g, ''); },
    pad: function (n, w) {
      var s = String(n); w = w || 2;
      while (s.length < w) { s = '0' + s; }
      return s;
    },

    /* 2026-12-09 */
    isoDate: function (d) {
      return d.getFullYear() + '-' + Util.pad(d.getMonth() + 1) + '-' + Util.pad(d.getDate());
    },
    parseIso: function (s) {
      var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
      if (!m) return null;
      var d = new Date(+m[1], +m[2] - 1, +m[3]);
      return (d.getFullYear() === +m[1] && d.getMonth() === +m[2] - 1 && d.getDate() === +m[3]) ? d : null;
    },
    /* "९ मंसिर २०८३ (९ डिसेम्बर २०२६)" or "9 Dec 2026 (23 Mangsir 2083)" */
    longDate: function (d, lang) {
      var bs = global.Nep ? global.Nep.adToBs(d) : null;
      var n = function (v) { return global.Nep ? global.Nep.num(v, lang) : String(v); };
      if (lang === 'ne') {
        var adNe = n(d.getDate()) + ' ' + global.Nep.AD_MONTH_NE[d.getMonth()] + ' ' + n(d.getFullYear());
        return bs ? (n(bs.d) + ' ' + bs.monthNe + ' ' + n(bs.y) + ' (' + adNe + ')') : adNe;
      }
      var adEn = d.getDate() + ' ' + ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()] + ' ' + d.getFullYear();
      return bs ? (adEn + ' (' + bs.d + ' ' + bs.monthEn + ' ' + bs.y + ' BS)') : adEn;
    },
    shortDate: function (d, lang) {
      if (!(d instanceof Date) || isNaN(d)) return '—';
      var s = Util.pad(d.getDate()) + '/' + Util.pad(d.getMonth() + 1) + '/' + d.getFullYear();
      return lang === 'ne' ? global.Nep.toNeDigits(s) : s;
    },
    /* "02:35 PM" */
    time12: function (h, m, lang) {
      var ap = h >= 12 ? 'PM' : 'AM', hh = h % 12; if (hh === 0) hh = 12;
      var s = Util.pad(hh) + ':' + Util.pad(m);
      return (lang === 'ne' ? global.Nep.toNeDigits(s) : s) + ' ' + ap;
    },

    toast: function (text, bad) {
      var wrap = document.querySelector('.toast-wrap');
      if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toast-wrap'; document.body.appendChild(wrap); }
      var el = document.createElement('div');
      el.className = 'toast' + (bad ? ' bad' : '');
      el.setAttribute('role', 'status');
      el.textContent = text;
      wrap.appendChild(el);
      setTimeout(function () { el.remove(); }, 3600);
    },

    copy: function (text) {
      var ok = function () { Util.toast(global.I18N.t('msg.copyOk')); };
      var bad = function () { Util.toast(global.I18N.t('msg.copyFail'), true); };
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(ok, bad);
          return;
        }
      } catch (e) {}
      try {
        var ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        var done = document.execCommand('copy');
        ta.remove();
        done ? ok() : bad();
      } catch (e2) { bad(); }
    },

    /* Save a Blob. Uses the host download capability when the page
       runs inside a sandboxed viewer; falls back to <a download>. */
    saveBlob: function (blob, filename) {
      var anchorSave = function () {
        try {
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url; a.download = filename;
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
          return true;
        } catch (e) { return false; }
      };
      if (global.__claudeDownloads) {
        return global.__claudeDownloads.save({ filename: filename, data: blob })
          .catch(function () { if (!anchorSave()) Util.toast(global.I18N.t('msg.noDownload'), true); });
      }
      if (!anchorSave()) Util.toast(global.I18N.t('msg.noDownload'), true);
      return Promise.resolve();
    },

    waLink: function (text) {
      var num = Util.digits((global.SITE_CONFIG.contact.whatsapp) || '');
      return 'https://wa.me/' + num + (text ? '?text=' + encodeURIComponent(text) : '');
    }
  };

  /* ---------- settings ---------- */
  var defaultSettings = function () {
    var p = global.SITE_CONFIG.payment;
    return {
      qrDataUrl: '',
      esewaId: p.esewaId, esewaName: p.esewaName, khaltiId: p.khaltiId,
      bankName: p.bankName, bankAccount: p.bankAccount, bankBranch: p.bankBranch,
      passcode: global.SITE_CONFIG.adminPasscode
    };
  };
  function getSettings() {
    var d = defaultSettings(), s = read(K.settings, {});
    Object.keys(d).forEach(function (k) { if (s[k] === undefined || s[k] === '') s[k] = d[k]; });
    return s;
  }
  function saveSettings(patch) {
    var s = getSettings();
    Object.keys(patch).forEach(function (k) { s[k] = patch[k]; });
    write(K.settings, s);
    return s;
  }

  /* ---------- bookings ---------- */
  function getBookings() {
    var list = read(K.bookings, []);
    return Array.isArray(list) ? list : [];
  }
  function nextId() {
    var now = new Date();
    var seq = read(K.seq, 0) + 1;
    write(K.seq, seq);
    return 'JDG-' + String(now.getFullYear()).slice(2) + Util.pad(now.getMonth() + 1) + '-' + Util.pad(seq, 4);
  }
  function addBooking(data) {
    var list = getBookings();
    var rec = {
      id: nextId(),
      createdAt: new Date().toISOString(),
      serviceId: data.serviceId,
      serviceName: data.serviceName,
      amount: data.amount,
      name: data.name,
      phone: data.phone,
      email: data.email || '',
      date: data.date,
      time: data.time,
      mode: data.mode,
      birth: data.birth || '',
      message: data.message || '',
      txn: data.txn || '',
      payStatus: data.payStatus || 'unpaid',
      status: 'pending',
      notes: []
    };
    list.unshift(rec);
    write(K.bookings, list);
    return rec;
  }
  function updateBooking(id, patch) {
    var list = getBookings(), found = null;
    list.forEach(function (b) {
      if (b.id === id) { Object.keys(patch).forEach(function (k) { b[k] = patch[k]; }); found = b; }
    });
    write(K.bookings, list);
    return found;
  }
  function deleteBooking(id) {
    write(K.bookings, getBookings().filter(function (b) { return b.id !== id; }));
  }
  function replaceAll(list) {
    if (!Array.isArray(list)) return false;
    write(K.bookings, list);
    var maxSeq = 0;
    list.forEach(function (b) {
      var m = /-(\d{4})$/.exec(b.id || '');
      if (m) maxSeq = Math.max(maxSeq, +m[1]);
    });
    if (maxSeq > read(K.seq, 0)) write(K.seq, maxSeq);
    return true;
  }

  /* ---------- customers (grouped by phone) ---------- */
  function customers() {
    var map = {};
    getBookings().forEach(function (b) {
      var key = Util.digits(b.phone) || b.name || b.id;
      if (!map[key]) {
        map[key] = { key: key, name: b.name, phone: b.phone, email: b.email,
                     bookings: 0, spent: 0, first: b.createdAt, last: b.createdAt, services: {} };
      }
      var c = map[key];
      c.bookings++;
      if (b.payStatus === 'paid') c.spent += (+b.amount || 0);
      if (b.createdAt < c.first) c.first = b.createdAt;
      if (b.createdAt > c.last) { c.last = b.createdAt; c.name = b.name; }
      if (b.email && !c.email) c.email = b.email;
      c.services[b.serviceName] = (c.services[b.serviceName] || 0) + 1;
    });
    return Object.keys(map).map(function (k) { return map[k]; })
      .sort(function (a, b) { return a.last < b.last ? 1 : -1; });
  }

  /* ---------- visits ----------
     Counts page views from this browser. A site-wide total needs a
     server: set SITE_CONFIG.counterEndpoint (see README.md).      */
  function recordVisit() {
    var v = read(K.visits, null);
    var today = Util.isoDate(new Date());
    if (!v || typeof v !== 'object') {
      v = { total: 0, days: [], first: new Date().toISOString(), last: null };
    }
    v.total = (+v.total || 0) + 1;
    if (!Array.isArray(v.days)) v.days = [];
    if (v.days.indexOf(today) < 0) v.days.push(today);
    if (v.days.length > 400) v.days = v.days.slice(-400);
    v.last = new Date().toISOString();
    write(K.visits, v);
    return v;
  }
  function getVisits() {
    return read(K.visits, { total: 0, days: [], first: null, last: null });
  }

  /* Returns {value, shared} — shared true only when a real endpoint answered. */
  function siteVisits() {
    var local = recordVisit();
    var endpoint = global.SITE_CONFIG.counterEndpoint;
    var seed = +global.SITE_CONFIG.counterSeed || 0;
    if (!endpoint) {
      return Promise.resolve({ value: local.total + seed, shared: false });
    }
    return fetch(endpoint, { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var n = +(j && (j.value !== undefined ? j.value : j.count));
        if (!isFinite(n)) throw new Error('bad counter payload');
        return { value: n, shared: true };
      })
      .catch(function () { return { value: local.total + seed, shared: false }; });
  }

  /* ---------- export ---------- */
  function toCsv(rows) {
    var cols = ['id','createdAt','name','phone','email','serviceName','amount','date','time','mode','status','payStatus','txn','birth','message'];
    var cell = function (v) {
      var s = String(v === null || v === undefined ? '' : v);
      return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    var out = [cols.join(',')];
    rows.forEach(function (r) { out.push(cols.map(function (c) { return cell(r[c]); }).join(',')); });
    return '﻿' + out.join('\r\n');
  }

  /* ---------- admin session ---------- */
  function adminLogin(code) {
    if (String(code) === String(getSettings().passcode)) {
      try { sessionStorage.setItem(K.session, '1'); } catch (e) {}
      return true;
    }
    return false;
  }
  function adminIsIn() {
    try { return sessionStorage.getItem(K.session) === '1'; } catch (e) { return false; }
  }
  function adminOut() {
    try { sessionStorage.removeItem(K.session); } catch (e) {}
  }

  global.Util = Util;
  global.Store = {
    getBookings: getBookings, addBooking: addBooking, updateBooking: updateBooking,
    deleteBooking: deleteBooking, replaceAll: replaceAll, customers: customers,
    getSettings: getSettings, saveSettings: saveSettings,
    recordVisit: recordVisit, getVisits: getVisits, siteVisits: siteVisits,
    toCsv: toCsv, adminLogin: adminLogin, adminIsIn: adminIsIn, adminOut: adminOut
  };

  /* Resolve the host download capability if this page is published
     as an artifact; harmless everywhere else. */
  if (global.claude && typeof global.claude.use === 'function') {
    try {
      global.claude.use('downloads').then(function (d) { if (d) global.__claudeDownloads = d; }, function () {});
    } catch (e) {}
  }
})(window);
