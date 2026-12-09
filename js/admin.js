/* ============================================================
   admin.js — ग्राहक व्यवस्थापन
   Bookings, customers, payment settings and backups. The
   passcode is a client-side gate, not security: anything in
   localStorage is readable by whoever uses this browser.
   ============================================================ */
(function (global) {
  'use strict';

  var E = function (s) { return global.Util.esc(s); };
  var L = function () { return global.I18N.lang(); };

  var A = {
    ne: {
      title:'ग्राहक व्यवस्थापन', sub:'बुकिङ, ग्राहक र भुक्तानी विवरण',
      pass:'प्रवेश कोड', login:'प्रवेश', logout:'बाहिरिनुहोस्', wrong:'कोड मिलेन',
      loginNote:'यो सुरक्षा होइन — विवरण यही ब्राउजरमा राखिएको हुन्छ।',
      tabBookings:'बुकिङ', tabCustomers:'ग्राहक', tabSettings:'सेटिङ',
      tTotal:'कुल बुकिङ', tPending:'पर्खाइमा', tConfirmed:'पक्का', tDone:'सम्पन्न',
      tRevenue:'प्राप्त रकम', tToday:'आजका बुकिङ', tVisits:'पृष्ठ भ्रमण', tCustomers:'ग्राहक',
      search:'नाम, फोन वा नम्बरले खोज्नुहोस्', allStatus:'सबै अवस्था', allSvc:'सबै सेवा',
      thId:'नम्बर', thDate:'मिति', thName:'नाम', thPhone:'फोन', thSvc:'सेवा',
      thAmt:'रकम', thPay:'भुक्तानी', thStatus:'अवस्था', thAct:'कार्य',
      thBookings:'बुकिङ', thSpent:'तिरेको', thLast:'पछिल्लो', thFirst:'पहिलो',
      pending:'पर्खाइमा', confirmed:'पक्का', done:'सम्पन्न', cancelled:'रद्द',
      paid:'तिरिएको', unpaid:'बाँकी',
      view:'हेर्नुहोस्', del:'मेट्नुहोस्', wa:'ह्वाट्सएप', call:'फोन',
      confirmDel:'यो बुकिङ मेट्ने हो?',
      empty:'अहिलेसम्म कुनै बुकिङ छैन', emptyC:'अहिलेसम्म कुनै ग्राहक छैन',
      detail:'बुकिङ विवरण', close:'बन्द गर्नुहोस्',
      status:'अवस्था', payStatus:'भुक्तानी अवस्था', notes:'टिप्पणी',
      addNote:'टिप्पणी थप्नुहोस्', save:'सुरक्षित गर्नुहोस्', saved:'सुरक्षित भयो',
      exportCsv:'CSV निर्यात', backup:'ब्याकअप (JSON)', restore:'पुनर्स्थापना',
      restoreOk:'पुनर्स्थापना भयो', restoreBad:'फाइल मिलेन',
      setQr:'भुक्तानी QR', setQrHelp:'eSewa, Khalti वा FonePay एपबाट आफ्नो QR को तस्बिर अपलोड गर्नुहोस्। यो बुकिङ पृष्ठमा देखिन्छ।',
      upload:'QR अपलोड', removeQr:'QR हटाउनुहोस्', noQr:'अहिले कुनै QR छैन',
      setPay:'भुक्तानी विवरण', setEsewa:'eSewa ID', setEsewaName:'eSewa नाम', setKhalti:'Khalti ID',
      setBank:'बैंकको नाम', setAcct:'खाता नम्बर', setBranch:'शाखा',
      setPass:'प्रवेश कोड परिवर्तन', newPass:'नयाँ कोड', passSaved:'कोड परिवर्तन भयो',
      visitsNote:'भ्रमण गणना यही ब्राउजरको हो। साइटभरको गणनाका लागि README.md हेर्नुहोस्।',
      firstVisit:'पहिलो भ्रमण', activeDays:'सक्रिय दिन',
      birth:'जन्म विवरण', message:'सन्देश', txn:'ट्रान्स्याक्सन', mode:'तरिका', when:'समय', created:'दर्ता',
      site:'वेबसाइट'
    },
    en: {
      title:'Customer management', sub:'Bookings, customers and payment settings',
      pass:'Passcode', login:'Sign in', logout:'Sign out', wrong:'Wrong passcode',
      loginNote:'This is a gate, not security — the data sits in this browser.',
      tabBookings:'Bookings', tabCustomers:'Customers', tabSettings:'Settings',
      tTotal:'Total bookings', tPending:'Pending', tConfirmed:'Confirmed', tDone:'Completed',
      tRevenue:'Received', tToday:'Booked today', tVisits:'Page visits', tCustomers:'Customers',
      search:'Search name, phone or booking no.', allStatus:'All statuses', allSvc:'All services',
      thId:'No.', thDate:'Date', thName:'Name', thPhone:'Phone', thSvc:'Service',
      thAmt:'Amount', thPay:'Payment', thStatus:'Status', thAct:'Actions',
      thBookings:'Bookings', thSpent:'Paid', thLast:'Last', thFirst:'First',
      pending:'Pending', confirmed:'Confirmed', done:'Completed', cancelled:'Cancelled',
      paid:'Paid', unpaid:'Due',
      view:'View', del:'Delete', wa:'WhatsApp', call:'Call',
      confirmDel:'Delete this booking?',
      empty:'No bookings yet', emptyC:'No customers yet',
      detail:'Booking detail', close:'Close',
      status:'Status', payStatus:'Payment status', notes:'Notes',
      addNote:'Add a note', save:'Save', saved:'Saved',
      exportCsv:'Export CSV', backup:'Backup (JSON)', restore:'Restore',
      restoreOk:'Restored', restoreBad:'That file did not load',
      setQr:'Payment QR', setQrHelp:'Upload a picture of your eSewa, Khalti or FonePay QR. It appears on the booking page.',
      upload:'Upload QR', removeQr:'Remove QR', noQr:'No QR uploaded yet',
      setPay:'Payment details', setEsewa:'eSewa ID', setEsewaName:'eSewa name', setKhalti:'Khalti ID',
      setBank:'Bank name', setAcct:'Account number', setBranch:'Branch',
      setPass:'Change passcode', newPass:'New passcode', passSaved:'Passcode changed',
      visitsNote:'Visits are counted in this browser. See README.md for a site-wide counter.',
      firstVisit:'First visit', activeDays:'Active days',
      birth:'Birth details', message:'Message', txn:'Transaction', mode:'Mode', when:'When', created:'Created',
      site:'Website'
    }
  };
  var t = function (k) { return (A[L()] || A.ne)[k] || k; };

  var filters = { q: '', status: '', service: '' };
  var currentTab = 'bookings';

  /* ---------- gate ---------- */
  function showApp(on) {
    document.getElementById('admin-login').hidden = on;
    document.getElementById('admin-app').hidden = !on;
    if (on) renderAll();
  }

  function initLogin() {
    document.getElementById('login-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var v = document.getElementById('login-pass').value;
      if (global.Store.adminLogin(v)) { showApp(true); }
      else { global.Util.toast(t('wrong'), true); document.getElementById('login-pass').select(); }
    });
    document.getElementById('logout-btn').addEventListener('click', function () {
      global.Store.adminOut(); showApp(false);
    });
    showApp(global.Store.adminIsIn());
  }

  /* ---------- labels ---------- */
  function statusBadge(s) {
    var map = { pending:'b-pending', confirmed:'b-confirmed', done:'b-done', cancelled:'b-cancelled' };
    return '<span class="badge ' + (map[s] || 'b-pending') + '">' + E(t(s)) + '</span>';
  }
  function payBadge(s) {
    return '<span class="badge ' + (s === 'paid' ? 'b-paid' : 'b-unpaid') + '">' +
      E(s === 'paid' ? t('paid') : t('unpaid')) + '</span>';
  }
  function svcLabel(name) {
    var parts = String(name || '').split(' / ');
    return (L() === 'ne' ? parts[0] : (parts[1] || parts[0])) || '—';
  }

  /* ---------- tiles ---------- */
  function renderTiles() {
    var list = global.Store.getBookings();
    var today = global.Util.isoDate(new Date());
    var count = function (f) { return list.filter(f).length; };
    var revenue = list.filter(function (b) { return b.payStatus === 'paid'; })
                      .reduce(function (s, b) { return s + (+b.amount || 0); }, 0);
    var v = global.Store.getVisits();

    var tiles = [
      { k:'tTotal',    v: list.length,  cls:'deep' },
      { k:'tPending',  v: count(function (b) { return b.status === 'pending'; }), cls:'accent' },
      { k:'tConfirmed',v: count(function (b) { return b.status === 'confirmed'; }), cls:'' },
      { k:'tDone',     v: count(function (b) { return b.status === 'done'; }), cls:'good' },
      { k:'tRevenue',  v: global.Nep.money(revenue, L()), cls:'good', raw:true },
      { k:'tToday',    v: count(function (b) { return (b.createdAt || '').slice(0,10) === today; }), cls:'' },
      { k:'tCustomers',v: global.Store.customers().length, cls:'' },
      { k:'tVisits',   v: v.total || 0, cls:'', sub: t('activeDays') + ': ' + global.Nep.num((v.days || []).length, L()) }
    ];

    document.getElementById('tiles').innerHTML = tiles.map(function (x) {
      return '<div class="tile ' + x.cls + '"><div class="l">' + E(t(x.k)) + '</div>' +
        '<div class="v">' + E(x.raw ? x.v : global.Nep.num(x.v, L())) + '</div>' +
        (x.sub ? '<div class="s">' + E(x.sub) + '</div>' : '') + '</div>';
    }).join('');
  }

  /* ---------- bookings table ---------- */
  function visibleBookings() {
    var q = filters.q.trim().toLowerCase();
    return global.Store.getBookings().filter(function (b) {
      if (filters.status && b.status !== filters.status) return false;
      if (filters.service && b.serviceId !== filters.service) return false;
      if (!q) return true;
      return [b.id, b.name, b.phone, b.email, b.serviceName, b.txn]
        .join(' ').toLowerCase().indexOf(q) >= 0;
    });
  }

  function renderBookings() {
    var rows = visibleBookings();
    var body = document.getElementById('bk-rows');
    var empty = document.getElementById('bk-empty');
    if (!rows.length) {
      body.innerHTML = '';
      empty.hidden = false;
      empty.querySelector('p').textContent = t('empty');
      return;
    }
    empty.hidden = true;
    body.innerHTML = rows.map(function (b) {
      var d = global.Util.parseIso(b.date);
      return '<tr>' +
        '<td><strong>' + E(b.id) + '</strong></td>' +
        '<td>' + E(global.Util.shortDate(d, L())) + (b.time ? '<br><span class="hint">' + E(b.time) + '</span>' : '') + '</td>' +
        '<td>' + E(b.name) + '</td>' +
        '<td>' + E(b.phone) + '</td>' +
        '<td>' + E(svcLabel(b.serviceName)) + '</td>' +
        '<td class="num">' + E(global.Nep.money(b.amount, L())) + '</td>' +
        '<td>' + payBadge(b.payStatus) + '</td>' +
        '<td>' + statusBadge(b.status) + '</td>' +
        '<td><div class="row-actions">' +
          '<button class="mini" data-view="' + E(b.id) + '">' + E(t('view')) + '</button>' +
          '<a class="mini" href="' + E(global.Util.waLink('')) + '" target="_blank" rel="noopener" data-wa-row="' + E(b.id) + '">' + E(t('wa')) + '</a>' +
          '<a class="mini" href="tel:' + E(b.phone) + '">' + E(t('call')) + '</a>' +
          '<button class="mini danger" data-del="' + E(b.id) + '">' + E(t('del')) + '</button>' +
        '</div></td></tr>';
    }).join('');

    body.querySelectorAll('[data-view]').forEach(function (btn) {
      btn.addEventListener('click', function () { openDetail(btn.getAttribute('data-view')); });
    });
    body.querySelectorAll('[data-del]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-del');
        openConfirm(t('confirmDel') + ' (' + id + ')', function () {
          global.Store.deleteBooking(id);
          renderAll();
        });
      });
    });
    body.querySelectorAll('[data-wa-row]').forEach(function (a) {
      var b = rows.filter(function (r) { return r.id === a.getAttribute('data-wa-row'); })[0];
      if (!b) return;
      var msg = (L() === 'ne'
        ? 'नमस्ते ' + b.name + ', तपाईंको बुकिङ (' + b.id + ') को बारेमा सम्पर्क गरेको हुँ।'
        : 'Hello ' + b.name + ', I am contacting you about your booking ' + b.id + '.');
      a.href = 'https://wa.me/' + global.Util.digits(b.phone) + '?text=' + encodeURIComponent(msg);
    });
  }

  /* ---------- customers ---------- */
  function renderCustomers() {
    var list = global.Store.customers();
    var q = filters.q.trim().toLowerCase();
    if (q) {
      list = list.filter(function (c) {
        return (c.name + ' ' + c.phone + ' ' + (c.email || '')).toLowerCase().indexOf(q) >= 0;
      });
    }
    var body = document.getElementById('cs-rows');
    var empty = document.getElementById('cs-empty');
    if (!list.length) {
      body.innerHTML = ''; empty.hidden = false;
      empty.querySelector('p').textContent = t('emptyC');
      return;
    }
    empty.hidden = true;
    body.innerHTML = list.map(function (c) {
      var top = Object.keys(c.services).sort(function (a, b) { return c.services[b] - c.services[a]; })[0];
      return '<tr>' +
        '<td><strong>' + E(c.name) + '</strong>' + (c.email ? '<br><span class="hint">' + E(c.email) + '</span>' : '') + '</td>' +
        '<td>' + E(c.phone) + '</td>' +
        '<td class="num">' + E(global.Nep.num(c.bookings, L())) + '</td>' +
        '<td class="num">' + E(global.Nep.money(c.spent, L())) + '</td>' +
        '<td>' + E(svcLabel(top)) + '</td>' +
        '<td>' + E(global.Util.shortDate(new Date(c.last), L())) + '</td>' +
        '<td><div class="row-actions">' +
          '<a class="mini" href="https://wa.me/' + E(global.Util.digits(c.phone)) + '" target="_blank" rel="noopener">' + E(t('wa')) + '</a>' +
          '<a class="mini" href="tel:' + E(c.phone) + '">' + E(t('call')) + '</a>' +
        '</div></td></tr>';
    }).join('');
  }

  /* ---------- detail modal ---------- */
  function openDetail(id) {
    var b = global.Store.getBookings().filter(function (x) { return x.id === id; })[0];
    if (!b) return;
    var d = global.Util.parseIso(b.date);
    var rows = [
      [t('thName'), b.name], [t('thPhone'), b.phone],
      ['Email', b.email || '—'],
      [t('thSvc'), svcLabel(b.serviceName)],
      [t('thAmt'), global.Nep.money(b.amount, L())],
      [t('when'), global.Util.shortDate(d, L()) + (b.time ? ' · ' + b.time : '')],
      [t('mode'), b.mode],
      [t('txn'), b.txn || '—'],
      [t('birth'), b.birth || '—'],
      [t('message'), b.message || '—'],
      [t('created'), global.Util.shortDate(new Date(b.createdAt), L())]
    ];

    document.getElementById('modal-title').textContent = t('detail') + ' · ' + b.id;
    document.getElementById('modal-body').innerHTML =
      rows.map(function (r) {
        return '<div class="rr"><span>' + E(r[0]) + '</span><span>' + E(r[1]) + '</span></div>';
      }).join('') +
      '<div class="grid-2" style="margin-top:18px">' +
        '<div class="field"><label for="md-status">' + E(t('status')) + '</label>' +
        '<select id="md-status">' +
          ['pending','confirmed','done','cancelled'].map(function (s) {
            return '<option value="' + s + '"' + (b.status === s ? ' selected' : '') + '>' + E(t(s)) + '</option>';
          }).join('') +
        '</select></div>' +
        '<div class="field"><label for="md-pay">' + E(t('payStatus')) + '</label>' +
        '<select id="md-pay">' +
          '<option value="unpaid"' + (b.payStatus !== 'paid' ? ' selected' : '') + '>' + E(t('unpaid')) + '</option>' +
          '<option value="paid"' + (b.payStatus === 'paid' ? ' selected' : '') + '>' + E(t('paid')) + '</option>' +
        '</select></div>' +
      '</div>' +
      '<div class="field" style="margin-top:14px"><label for="md-note">' + E(t('addNote')) + '</label>' +
      '<textarea id="md-note"></textarea></div>' +
      (b.notes && b.notes.length
        ? '<ul style="margin-top:12px; padding-left:18px; font-size:14px; color:var(--muted)">' +
          b.notes.map(function (n) {
            return '<li>' + E(n.text) + ' <span class="hint">· ' + E(global.Util.shortDate(new Date(n.at), L())) + '</span></li>';
          }).join('') + '</ul>'
        : '') +
      '<div class="pane-actions"><span></span>' +
      '<button type="button" class="btn btn-primary" id="md-save">' + E(t('save')) + '</button></div>';

    document.getElementById('md-save').addEventListener('click', function () {
      var note = document.getElementById('md-note').value.trim();
      var notes = (b.notes || []).slice();
      if (note) notes.push({ text: note, at: new Date().toISOString() });
      global.Store.updateBooking(b.id, {
        status: document.getElementById('md-status').value,
        payStatus: document.getElementById('md-pay').value,
        notes: notes
      });
      closeModal();
      renderAll();
      global.Util.toast(t('saved'));
    });

    document.getElementById('modal').classList.add('open');
  }

  function openConfirm(text, onYes) {
    document.getElementById('modal-title').textContent = text;
    document.getElementById('modal-body').innerHTML =
      '<div class="pane-actions"><button type="button" class="btn btn-ghost" id="cf-no">' + E(t('close')) + '</button>' +
      '<button type="button" class="btn btn-primary" id="cf-yes">' + E(t('del')) + '</button></div>';
    document.getElementById('cf-no').addEventListener('click', closeModal);
    document.getElementById('cf-yes').addEventListener('click', function () { closeModal(); onYes(); });
    document.getElementById('modal').classList.add('open');
  }
  function closeModal() { document.getElementById('modal').classList.remove('open'); }

  /* ---------- settings ---------- */
  function renderSettings() {
    var s = global.Store.getSettings();
    var qrWrap = document.getElementById('set-qr-preview');
    qrWrap.innerHTML = s.qrDataUrl
      ? '<img src="' + E(s.qrDataUrl) + '" alt="QR" style="max-width:220px; border-radius:6px; border:1px solid var(--line)">'
      : '<p class="hint">' + E(t('noQr')) + '</p>';
    document.getElementById('set-remove-qr').hidden = !s.qrDataUrl;

    [['set-esewa','esewaId'],['set-esewa-name','esewaName'],['set-khalti','khaltiId'],
     ['set-bank','bankName'],['set-acct','bankAccount'],['set-branch','bankBranch']]
      .forEach(function (p) {
        var el = document.getElementById(p[0]);
        if (el) el.value = s[p[1]] || '';
      });

    var v = global.Store.getVisits();
    document.getElementById('set-visits').textContent =
      t('tVisits') + ': ' + global.Nep.num(v.total || 0, L()) +
      ' · ' + t('activeDays') + ': ' + global.Nep.num((v.days || []).length, L()) +
      (v.first ? ' · ' + t('firstVisit') + ': ' + global.Util.shortDate(new Date(v.first), L()) : '');
  }

  function initSettings() {
    document.getElementById('set-qr-file').addEventListener('change', function () {
      var file = this.files && this.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var img = new Image();
        img.onload = function () {
          var max = 600;
          var scale = Math.min(1, max / Math.max(img.width, img.height));
          var cv = document.createElement('canvas');
          cv.width = Math.round(img.width * scale);
          cv.height = Math.round(img.height * scale);
          cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
          global.Store.saveSettings({ qrDataUrl: cv.toDataURL('image/png') });
          renderSettings();
          global.Util.toast(t('saved'));
        };
        img.onerror = function () { global.Util.toast(t('restoreBad'), true); };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
      this.value = '';
    });

    document.getElementById('set-remove-qr').addEventListener('click', function () {
      global.Store.saveSettings({ qrDataUrl: '' });
      renderSettings();
    });

    document.getElementById('set-pay-form').addEventListener('submit', function (e) {
      e.preventDefault();
      global.Store.saveSettings({
        esewaId: document.getElementById('set-esewa').value.trim(),
        esewaName: document.getElementById('set-esewa-name').value.trim(),
        khaltiId: document.getElementById('set-khalti').value.trim(),
        bankName: document.getElementById('set-bank').value.trim(),
        bankAccount: document.getElementById('set-acct').value.trim(),
        bankBranch: document.getElementById('set-branch').value.trim()
      });
      global.Util.toast(t('saved'));
    });

    document.getElementById('set-pass-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var v = document.getElementById('set-pass').value.trim();
      if (v.length < 4) { global.Util.toast(t('wrong'), true); return; }
      global.Store.saveSettings({ passcode: v });
      document.getElementById('set-pass').value = '';
      global.Util.toast(t('passSaved'));
    });
  }

  /* ---------- export / import ---------- */
  function initData() {
    document.getElementById('exp-csv').addEventListener('click', function () {
      var csv = global.Store.toCsv(visibleBookings());
      global.Util.saveBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }),
        'bookings-' + global.Util.isoDate(new Date()) + '.csv');
    });
    document.getElementById('exp-json').addEventListener('click', function () {
      var data = { exportedAt: new Date().toISOString(), bookings: global.Store.getBookings(), settings: global.Store.getSettings() };
      global.Util.saveBlob(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
        'backup-' + global.Util.isoDate(new Date()) + '.json');
    });
    document.getElementById('imp-json').addEventListener('change', function () {
      var file = this.files && this.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var data = JSON.parse(reader.result);
          var list = Array.isArray(data) ? data : data.bookings;
          if (!global.Store.replaceAll(list)) throw new Error('bad');
          if (data.settings) global.Store.saveSettings(data.settings);
          renderAll();
          global.Util.toast(t('restoreOk'));
        } catch (e) { global.Util.toast(t('restoreBad'), true); }
      };
      reader.readAsText(file);
      this.value = '';
    });
  }

  /* ---------- filters & tabs ---------- */
  function initControls() {
    var q = document.getElementById('f-q');
    q.addEventListener('input', function () {
      filters.q = q.value;
      currentTab === 'customers' ? renderCustomers() : renderBookings();
    });
    document.getElementById('f-status').addEventListener('change', function () {
      filters.status = this.value; renderBookings();
    });
    document.getElementById('f-service').addEventListener('change', function () {
      filters.service = this.value; renderBookings();
    });

    document.querySelectorAll('.tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        currentTab = btn.getAttribute('data-tab');
        document.querySelectorAll('.tab').forEach(function (b) { b.classList.toggle('on', b === btn); });
        ['bookings','customers','settings'].forEach(function (name) {
          document.getElementById('panel-' + name).hidden = (name !== currentTab);
        });
        document.getElementById('filter-bar').hidden = (currentTab === 'settings');
        document.getElementById('f-status').hidden = (currentTab !== 'bookings');
        document.getElementById('f-service').hidden = (currentTab !== 'bookings');
        renderAll();
      });
    });

    document.getElementById('modal-close').addEventListener('click', closeModal);
    document.querySelector('.modal-bg').addEventListener('click', closeModal);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });
  }

  /* ---------- labels across the page ---------- */
  function renderLabels() {
    document.querySelectorAll('[data-a]').forEach(function (el) {
      el.textContent = t(el.getAttribute('data-a'));
    });
    document.querySelectorAll('[data-a-ph]').forEach(function (el) {
      el.placeholder = t(el.getAttribute('data-a-ph'));
    });
    var fs = document.getElementById('f-status');
    if (fs) {
      var keep = fs.value;
      fs.innerHTML = '<option value="">' + E(t('allStatus')) + '</option>' +
        ['pending','confirmed','done','cancelled'].map(function (s) {
          return '<option value="' + s + '">' + E(t(s)) + '</option>';
        }).join('');
      fs.value = keep;
    }
    var fv = document.getElementById('f-service');
    if (fv) {
      var keep2 = fv.value;
      fv.innerHTML = '<option value="">' + E(t('allSvc')) + '</option>' +
        global.SITE_CONFIG.services.map(function (s) {
          return '<option value="' + E(s.id) + '">' + E(L() === 'ne' ? s.ne.name : s.en.name) + '</option>';
        }).join('');
      fv.value = keep2;
    }
  }

  function renderAll() {
    renderLabels();
    renderTiles();
    if (currentTab === 'customers') renderCustomers();
    else if (currentTab === 'settings') renderSettings();
    else renderBookings();
  }

  function init() {
    global.I18N.init();
    global.I18N.apply(document);
    initLogin();
    initControls();
    initSettings();
    initData();
    document.addEventListener('langchange', function () { if (global.Store.adminIsIn()) renderAll(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window);
