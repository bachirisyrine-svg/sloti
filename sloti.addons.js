/* sloti-addons.js — add-ons autonomes pour Sloti (aucune dépendance) */
(function () {
  'use strict';

  var FALLBACK_SALT = 'SLOTI_2026_SECRET';
  var DARK_KEY = 'sloti_theme_dark';
  var BTN_CLASS = 'btn2';

  function q(sel, root) { return (root || document).querySelector(sel); }

  /* ---------- Contexte ---------- */
  function isClientMode() {
    var badge = q('#modeBadge');
    if (badge) return /client/i.test(badge.textContent || '');
    try { return new URLSearchParams(location.search).get('mode') === 'client'; }
    catch (e) { return false; }
  }

  function shopName() {
    var el = q('#cfgName');
    if (el && el.value && el.value.trim()) return el.value;
    if (window.config && window.config.name) return window.config.name;
    el = q('input[onchange*="setCfg(\'name\'"]');      // champ nom de index.html
    if (el && el.value) return el.value;
    el = q('#client h1');                               // en-tête du commerce
    return el ? el.textContent.trim() : '';
  }

  function getBookings() {
    try {
      var v = JSON.parse(localStorage.getItem('sloti_bookings') || '[]');
      return Array.isArray(v) ? v : [];
    } catch (e) { return []; }
  }

  /* ---------- 1. Code d'activation ---------- */
  function activationCode(name) {
    if (typeof window.expectedActivationCode === 'function') {
      try { return window.expectedActivationCode(name); } catch (e) { /* fallback */ }
    }
    var s = String(name || '').trim().toLowerCase() + FALLBACK_SALT, h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
    return 'SL-' + h.toString(36).toUpperCase().padStart(6, '0').slice(-6);
  }

  function onActClick(btn) {
    var code = activationCode(shopName());
    var done = function () {
      var old = btn.dataset.label || '🔑 Code Act.';
      btn.textContent = '✓ ' + code;
      setTimeout(function () { btn.textContent = old; }, 1800);
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(done).catch(function () { window.prompt('Code d’activation :', code); });
        return;
      }
    } catch (e) { /* tombe sur prompt */ }
    window.prompt('Code d’activation :', code);
  }

  /* ---------- 2. Dark mode ---------- */
  var LIGHT = ['bg-slate-50', 'text-slate-800'], DARK = ['bg-slate-950', 'text-slate-100'];

  function isDark() { return localStorage.getItem(DARK_KEY) === 'true'; }

  function applyTheme(btn) {
    var dark = isDark(), b = document.body;
    LIGHT.concat(DARK).forEach(function (c) { b.classList.remove(c); });
    (dark ? DARK : LIGHT).forEach(function (c) { b.classList.add(c); });
    b.classList.toggle('sloti-dark', dark);
    if (btn) btn.textContent = dark ? '☀️ Light' : '🌙 Dark';
  }

  function injectStyle() {
    if (q('#sloti-addons-style')) return;
    var st = document.createElement('style');
    st.id = 'sloti-addons-style';
    st.textContent =
      '.sloti-dark .card{background:#0f172a;color:#e2e8f0}' +
      '.sloti-dark .inp,.sloti-dark .slot,.sloti-dark .btn2{background:#1e293b;color:#e2e8f0;border-color:#334155}' +
      '.sloti-dark .slot:disabled{background:#0b1220;color:#475569}' +
      '.sloti-dark .text-stone-600,.sloti-dark .text-stone-500{color:#94a3b8}' +
      '.sloti-dark .bg-amber-50,.sloti-dark .bg-stone-50{background:#1e293b}' +
      '.sloti-dark .border-stone-100,.sloti-dark .border-stone-300{border-color:#334155}' +
      '.sloti-dark .btn{background:#e2e8f0;color:#0f172a}';
    document.head.appendChild(st);
  }

  /* ---------- Boutons du header ---------- */
  var actBtn = null, themeBtn = null;

  function headerHost() {
    var sw = q('#langSw');
    if (sw && sw.parentElement) return sw.parentElement;
    var h = q('header');
    if (h) return h;
    var box = q('#sloti-addons-bar');
    if (!box) {
      box = document.createElement('div');
      box.id = 'sloti-addons-bar';
      box.style.cssText = 'position:fixed;top:8px;right:8px;z-index:40;display:flex;gap:6px';
      document.body.appendChild(box);
    }
    return box;
  }

  function makeBtn(id, label, onClick) {
    var b = document.createElement('button');
    b.type = 'button'; b.id = id; b.className = BTN_CLASS;
    b.textContent = label; b.dataset.label = label;
    b.addEventListener('click', function () { onClick(b); });
    return b;
  }

  function buildHeader() {
    var host = headerHost();
    actBtn = makeBtn('slotiActBtn', '🔑 Code Act.', onActClick);
    themeBtn = makeBtn('slotiThemeBtn', '🌙 Dark', function (b) {
      localStorage.setItem(DARK_KEY, isDark() ? 'false' : 'true');
      applyTheme(b);
    });
    host.insertBefore(themeBtn, host.firstChild);
    host.insertBefore(actBtn, host.firstChild);
    applyTheme(themeBtn);
  }

  function syncHeader() {
    if (actBtn) actBtn.style.display = isClientMode() ? 'none' : '';
  }

  /* ---------- 3. Rappels WhatsApp ---------- */
  function reminderText(b) {
    var presta = (b.lines || []).map(function (l) { return l.n; }).join(', ') || b.service || b.prestation || '';
    var when = b.date ? 'le ' + b.date + (b.time ? ' à ' + b.time : '') : '';
    return 'Bonjour ' + (b.cust || '') + ', petit rappel de votre ' +
      (b.mode === 'order' ? 'commande' : 'rendez-vous') + ' chez ' + shopName() +
      (when ? ' ' + when : '') + (presta ? ' (' + presta + ')' : '') +
      '. À très bientôt !';
  }

  function bookingIdOf(btn) {
    if (btn.dataset && btn.dataset.bookingId) return btn.dataset.bookingId;
    var m = /cancelBk\(\s*['"]([^'"]+)['"]/.exec(btn.getAttribute('onclick') || '');
    return m ? m[1] : null;
  }

  function refreshReminders() {
    var root = q('#adminBookingsList') || document;
    var btns = root.querySelectorAll('button[onclick*="cancelBk"],button[data-booking-id]');
    if (!btns.length) return;
    var list = getBookings();
    Array.prototype.forEach.call(btns, function (cancel) {
      var prev = cancel.previousElementSibling;
      if (prev && prev.classList.contains('sloti-remind-btn')) return;   // pas de doublon
      var id = bookingIdOf(cancel), b = null;
      for (var i = 0; i < list.length; i++) if (list[i].id === id) { b = list[i]; break; }
      if (!b) return;
      var a = document.createElement('a');
      a.className = 'sloti-remind-btn ' + BTN_CLASS + ' shrink-0';
      a.style.cssText = 'display:inline-block;text-decoration:none;margin-inline-end:6px';
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.href = 'https://wa.me/?text=' + encodeURIComponent(reminderText(b));
      a.textContent = '⏰ Rappel';
      cancel.parentNode.insertBefore(a, cancel);
    });
  }

  /* ---------- 4. Initialisation ---------- */
  function init() {
    injectStyle();
    buildHeader();
    syncHeader();
    refreshReminders();
    setInterval(function () { syncHeader(); refreshReminders(); }, 1500);
  }

  function start() { setTimeout(init, 150); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
