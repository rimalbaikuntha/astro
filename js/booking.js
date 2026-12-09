/* ============================================================
   booking.js — ४ चरणको बुकिङ र QR भुक्तानी
   Step 1 service · 2 details · 3 payment · 4 confirmation.
   Bookings are stored by store.js; nothing is sent anywhere.
   ============================================================ */
(function (global) {
  'use strict';

  var T = function (k) { return global.I18N.t(k); };
  var L = function () { return global.I18N.lang(); };
  var E = function (s) { return global.Util.esc(s); };
  var money = function (n) { return global.Nep.money(n, L()); };

  var step = 1, chosen = null, lastRec = null;

  function svcById(id) {
    var list = global.SITE_CONFIG.services;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function svcName(s) { return (L() === 'ne' ? s.ne.name : s.en.name); }

  /* ---------- step 1: service picker ---------- */
  function renderPicker() {
    var wrap = document.getElementById('bk-pick');
    if (!wrap) return;
    wrap.innerHTML = global.SITE_CONFIG.services.map(function (s) {
      return '<label class="pick"><input type="radio" name="bk-service" value="' + E(s.id) + '"' +
        (chosen === s.id ? ' checked' : '') + '>' +
        '<span><strong>' + E(svcName(s)) + '</strong>' +
        '<em>' + E(money(s.price)) + '</em>' +
        '<small>' + E(global.Nep.num(s.mins, L()) + ' ' + T('svc.mins')) + '</small></span></label>';
    }).join('');
    wrap.querySelectorAll('input[name="bk-service"]').forEach(function (r) {
      r.addEventListener('change', function () { chosen = r.value; });
    });
  }

  /* ---------- step 3: payment panel ---------- */
  function renderPayment() {
    var s = svcById(chosen);
    if (!s) return;
    var st = global.Store.getSettings();

    document.getElementById('bk-amount').textContent = money(s.price);
    document.getElementById('bk-amount-2').textContent = money(s.price);

    var box = document.getElementById('bk-qr');
    if (st.qrDataUrl) {
      box.innerHTML = '<img src="' + E(st.qrDataUrl) + '" alt="' +
        E(L() === 'ne' ? 'भुक्तानी QR' : 'Payment QR') + '">';
    } else {
      box.innerHTML = '<div class="qr-ph"><strong>' + E(T('bk.qrPh')) + '</strong>' +
        E(T('bk.qrPhSub')) + '</div>';
    }

    var rows = [
      [T('bk.esewa'), st.esewaId],
      [T('bk.khalti'), st.khaltiId],
      [T('bk.bank'), st.bankName],
      [T('bk.acct'), st.bankAccount]
    ].filter(function (r) { return r[1]; });

    document.getElementById('bk-pay-rows').innerHTML = rows.map(function (r) {
      return '<div class="pay-row"><span>' + E(r[0]) + '</span>' +
        '<span class="val">' + E(r[1]) +
        '<button type="button" class="copy" data-copy="' + E(r[1]) + '">' + E(T('bk.copy')) + '</button>' +
        '</span></div>';
    }).join('');

    document.getElementById('bk-pay-rows').querySelectorAll('.copy').forEach(function (b) {
      b.addEventListener('click', function () { global.Util.copy(b.getAttribute('data-copy')); });
    });
  }

  /* ---------- validation ---------- */
  function markInvalid(field, bad) {
    var box = field.closest('.field');
    if (box) box.classList.toggle('invalid', !!bad);
  }
  function validateDetails() {
    var ok = true;
    var name = document.getElementById('bk-name');
    var phone = document.getElementById('bk-phone');
    var date = document.getElementById('bk-date');

    var nameBad = !name.value.trim();
    markInvalid(name, nameBad); if (nameBad) ok = false;

    var phoneBad = global.Util.digits(phone.value).length < 7;
    markInvalid(phone, phoneBad); if (phoneBad) ok = false;

    var d = global.Util.parseIso(date.value);
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var dateBad = !d || d < today;
    markInvalid(date, dateBad); if (dateBad) ok = false;

    if (!ok) {
      var first = document.querySelector('#bk-pane-2 .field.invalid input');
      if (first) first.focus();
    }
    return ok;
  }

  /* ---------- step movement ---------- */
  function setStep(n) {
    step = n;
    for (var i = 1; i <= 4; i++) {
      var pane = document.getElementById('bk-pane-' + i);
      var tab = document.getElementById('bk-step-' + i);
      if (pane) pane.classList.toggle('on', i === n);
      if (tab) {
        tab.classList.toggle('on', i === n);
        tab.classList.toggle('done', i < n);
        tab.setAttribute('aria-current', i === n ? 'step' : 'false');
      }
    }
    if (n === 3) renderPayment();
    var panel = document.getElementById('booking');
    if (panel) {
      var top = panel.getBoundingClientRect().top + global.scrollY - 80;
      global.scrollTo({ top: top, behavior: 'smooth' });
    }
  }

  function next() {
    if (step === 1) {
      if (!chosen) { global.Util.toast(T('msg.pickService'), true); return; }
      setStep(2);
    } else if (step === 2) {
      if (!validateDetails()) return;
      setStep(3);
    }
  }
  function back() { if (step > 1) setStep(step - 1); }

  /* ---------- confirm ---------- */
  function confirm() {
    var s = svcById(chosen);
    if (!s) { setStep(1); return; }
    var payLater = document.getElementById('bk-later').checked;
    var txn = document.getElementById('bk-txn').value.trim();

    var rec = global.Store.addBooking({
      serviceId: s.id,
      serviceName: s.ne.name + ' / ' + s.en.name,
      amount: s.price,
      name: document.getElementById('bk-name').value.trim(),
      phone: document.getElementById('bk-phone').value.trim(),
      email: document.getElementById('bk-email').value.trim(),
      date: document.getElementById('bk-date').value,
      time: document.getElementById('bk-time').value,
      mode: document.getElementById('bk-mode').value,
      birth: document.getElementById('bk-birth').value.trim(),
      message: document.getElementById('bk-msg').value.trim(),
      txn: txn,
      payStatus: (!payLater && txn) ? 'paid' : 'unpaid'
    });
    lastRec = rec;
    renderReceipt(rec);
    setStep(4);
    global.Util.toast(T('msg.saved'));
  }

  function modeLabel(v) {
    return v === 'visit' ? T('bk.modeVisit') : (v === 'wa' ? T('bk.modeWa') : T('bk.modePhone'));
  }

  function receiptLines(rec) {
    var lang = L();
    var d = global.Util.parseIso(rec.date);
    var when = (d ? global.Util.longDate(d, lang) : rec.date) + (rec.time ? ' · ' + rec.time : '');
    var sName = rec.serviceName.split(' / ')[lang === 'ne' ? 0 : 1] || rec.serviceName;
    return [
      [T('bk.rService'), sName],
      [T('bk.rName'), rec.name],
      [T('bk.rPhone'), rec.phone],
      [T('bk.rWhen'), when],
      [T('bk.rMode'), modeLabel(rec.mode)],
      [T('bk.rAmount'), money(rec.amount)],
      [T('bk.rPay'), rec.payStatus === 'paid' ? T('bk.paid') : T('bk.unpaid')]
    ].concat(rec.txn ? [[T('bk.rTxn'), rec.txn]] : []);
  }

  function renderReceipt(rec) {
    document.getElementById('bk-id').textContent = rec.id;
    document.getElementById('bk-receipt-rows').innerHTML = receiptLines(rec).map(function (r) {
      return '<div class="rr"><span>' + E(r[0]) + '</span><span>' + E(r[1]) + '</span></div>';
    }).join('');

    var text = [
      (L() === 'ne' ? 'नमस्ते! मैले वेबसाइटबाट बुकिङ गरेँ।' : 'Hello! I have booked through the website.'),
      (L() === 'ne' ? 'बुकिङ नं: ' : 'Booking no: ') + rec.id
    ].concat(receiptLines(rec).map(function (r) { return r[0] + ': ' + r[1]; })).join('\n');

    document.getElementById('bk-wa').href = global.Util.waLink(text);
    document.getElementById('bk-copy').onclick = function () { global.Util.copy(text); };
  }

  function reset() {
    chosen = null; lastRec = null;
    var f = document.getElementById('bk-form');
    if (f) f.reset();
    document.querySelectorAll('#booking .field.invalid').forEach(function (el) { el.classList.remove('invalid'); });
    renderPicker();
    setStep(1);
  }

  /* called by the service cards */
  function select(id) {
    chosen = id;
    renderPicker();
    setStep(2);
  }

  function init() {
    if (!document.getElementById('bk-pick')) return;
    renderPicker();

    var dateEl = document.getElementById('bk-date');
    dateEl.min = global.Util.isoDate(new Date());
    dateEl.value = global.Util.isoDate(new Date(Date.now() + 86400000));

    document.querySelectorAll('[data-bk-next]').forEach(function (b) { b.addEventListener('click', next); });
    document.querySelectorAll('[data-bk-back]').forEach(function (b) { b.addEventListener('click', back); });
    document.getElementById('bk-confirm').addEventListener('click', confirm);
    document.getElementById('bk-again').addEventListener('click', reset);

    document.getElementById('bk-later').addEventListener('change', function () {
      document.getElementById('bk-txn').disabled = this.checked;
      if (this.checked) document.getElementById('bk-txn').value = '';
    });

    document.addEventListener('langchange', function () {
      renderPicker();
      if (step === 3) renderPayment();
      if (step === 4 && lastRec) renderReceipt(lastRec);
    });
  }

  global.Booking = { init: init, select: select };
})(window);
