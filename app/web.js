/* Web sürümü: APK'daki arayüzü değiştirmeden tarayıcıya ve iPhone'a uydurur. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var apk = !!window.AuraNative; /* Android uygulamasının içinde miyiz */
  var ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var inApp = /FBAN|FBAV|Instagram|Line\/|Twitter|Snapchat|TikTok/i.test(navigator.userAgent);
  var standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  var say = function (m, i) { if (typeof toast === 'function') toast(m, i); };

  /* ---------- İnternetsiz açılış ---------- */
  if (!apk && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});

  /* iPhone'da "new Notification" yok; bildirimi service worker gösterir */
  if (!apk && 'Notification' in window && 'serviceWorker' in navigator) {
    var Real = window.Notification;
    var Shim = function (title, opt) { navigator.serviceWorker.ready.then(function (r) { return r.showNotification(title, opt); }).catch(function () {}); };
    Shim.requestPermission = function () { return Real.requestPermission(); };
    Object.defineProperty(Shim, 'permission', { get: function () { return Real.permission; } });
    window.Notification = Shim;
  }

  /* iPhone sesi ancak bir dokunuşla açılmış oynatıcıdan çalar: ezan ve uyarı sesini ilk dokunuşta hazırla */
  function unlock() {
    document.removeEventListener('click', unlock, true);
    try {
      if (!adhanAudio) {
        adhanAudio = new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=');
        adhanAudio.setAttribute('playsinline', '');
        var p = adhanAudio.play(); if (p && p.catch) p.catch(function () {});
      }
      if (!chimeAudioCtx) chimeAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
      chimeAudioCtx.resume();
    } catch (e) {}
  }
  if (!apk) document.addEventListener('click', unlock, true);

  /* ---------- İnternetsiz vakit hesabı ----------
     APK'daki yedek hesap Diyanet'in temkin paylarını katmıyor, akşamı 7-8 dakika erken gösteriyordu. */
  var rough = window.computeLocalTimings;
  window.computeLocalTimings = function (lat, lon, tz, y, mo, d) {
    try {
      var t = new adhan.PrayerTimes(new adhan.Coordinates(lat, lon), new Date(y, mo - 1, d), adhan.CalculationMethod.Turkey());
      var f = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: tz || undefined });
      var out = {};
      ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].forEach(function (k) { out[k] = f.format(t[k.toLowerCase()]); });
      return out;
    } catch (e) { return rough(lat, lon, tz, y, mo, d); }
  };

  /* ---------- Ayarlar: tarayıcının yapamadıklarını gizle, kalanları doğru anlat ---------- */
  var row = function (el) { return el && el.closest('.setting-row'); };
  var hide = function (el) { if (el) el.style.display = 'none'; };
  var note = function (id, text) { var r = row($(id)), n = r && r.querySelector('div > div + div'); if (n) n.textContent = text; };
  if (apk) return; /* APK'da her şey çalışır */
  hide(row($('fajr-toggle')));
  hide(row(document.querySelector('.fajr-seg')));
  hide($('diag-card'));
  if (!navigator.vibrate) hide(row($('haptics-toggle')));
  note('notif-toggle', 'Uygulama açıkken vakit girince bildirim al');
  note('adhan-toggle', 'Uygulama açıkken vakit girince ezan okunsun');
  note('tts-toggle', 'Uygulama açıkken vakti sesli bildir ("Öğle vakti girdi")');
  var seg = row(document.querySelector('.remind-seg'));
  if (seg && seg.children[1]) seg.children[1].textContent = 'Uygulama açıkken kaç dakika önce hatırlatılsın?';
  function version() { var v = document.querySelector('.version-pill'); if (v) v.innerHTML = '<i class="fa-solid fa-star"></i> ezanvakitleri v6.4.2 · Web'; }
  version(); setTimeout(version, 1500);

  var toggle = window.toggleNotifications;
  window.toggleNotifications = function () {
    if (ios && !standalone && !('Notification' in window)) { say('Bildirim için önce ana ekrana ekle', 'fa-mobile-screen'); if (!standalone) open(); return; }
    return toggle();
  };

  /* Ana ekrandan açılınca indirme penceresi yok; yedeği paylaş menüsüyle ver */
  var backup = window.exportBackup;
  window.exportBackup = function () {
    try {
      if (ios && navigator.canShare) {
        var data = {};
        BACKUP_KEYS.forEach(function (k) { var v = localStorage.getItem(k); if (v !== null) data[k] = v; });
        var now = new Date().toISOString();
        var file = new File([JSON.stringify({ app: 'ezanvakitleri', version: '6.4.2', exportedAt: now, data: data }, null, 2)], 'ezanvakitleri-yedek-' + now.slice(0, 10) + '.json', { type: 'application/json' });
        if (navigator.canShare({ files: [file] })) { navigator.share({ files: [file] }).catch(function () {}); return; }
      }
    } catch (e) {}
    backup();
  };

  /* ---------- Ana ekrana ekle ---------- */
  if (standalone || window.top !== window) return;
  var LIMIT = 'Ezan, bildirim ve hatırlatmalar uygulama açıkken çalışır. Kapalıyken ezan okumaz.';
  var STEP = function (icon, text) { return '<li><svg viewBox="0 0 24 24" aria-hidden="true">' + icon + '</svg><div>' + text + '</div></li>'; };
  var steps = ios
    ? (inApp ? STEP('<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>', '<b>Önce Safari\'de aç.</b><small>Bu sayfa başka bir uygulamanın içinde açılmış.</small>') : '') +
      STEP('<path d="M12 15V3m0 0L8 7m4-4 4 4M7 11H5v10h14V11h-2"/>', '<b>Paylaş</b> düğmesine dokun.<small>Göremiyorsan önce ••• düğmesine dokun.</small>') +
      STEP('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/>', '<b>Ana Ekrana Ekle</b>\'yi seç.<small>Listede biraz aşağıda olabilir.</small>') +
      STEP('<path d="m5 12.5 4.5 4.5L19 7.5"/>', 'Sağ üstten <b>Ekle</b>\'ye dokun.')
    : STEP('<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>', 'Tarayıcının menüsünü aç.') +
      STEP('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/>', '<b>Ana ekrana ekle</b> ya da <b>Uygulamayı yükle</b>\'yi seç.');
  var veil = document.createElement('div');
  veil.className = 'kur-perde';
  veil.innerHTML = '<div class="kur" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="kur-ad"><div class="kur-bas"><img src="icon-180.png" alt=""><h2 id="kur-ad">Ana ekranına ekle</h2></div><ol>' + steps + '</ol><p class="kur-not">' + LIMIT + '</p><button type="button">Tamam</button></div>';
  veil.inert = true;
  document.body.appendChild(veil);
  var last = null;
  function open() { last = document.activeElement; veil.inert = false; veil.classList.add('acik'); veil.firstChild.focus({ preventScroll: true }); }
  function close() { veil.classList.remove('acik'); veil.inert = true; try { localStorage.setItem('kurGoruldu', '1'); } catch (e) {} if (last && last.focus) last.focus({ preventScroll: true }); }
  veil.addEventListener('click', function (e) { if (e.target === veil || e.target.closest('button')) close(); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && veil.classList.contains('acik')) close(); });

  var prompt = null;
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); prompt = e; });
  function install() { if (prompt) { prompt.prompt(); prompt = null; } else open(); }

  var settings = $('about-card');
  if (settings) {
    var card = document.createElement('div');
    card.className = 'glass-card kur-kart';
    card.style.marginBottom = '18px';
    card.innerHTML = '<div class="section-label"><i class="fa-solid fa-mobile-screen"></i> Ana Ekrana Ekle</div><p>Uygulama gibi tam ekran açılsın, internet yokken de çalışsın.</p><button class="backup-btn primary" type="button"><i class="fa-solid fa-plus"></i> Nasıl eklenir?</button>';
    card.querySelector('button').onclick = install;
    var page = settings.parentElement;
    page.insertBefore(card, page.firstChild);
  }
  var seen = false; try { seen = localStorage.getItem('kurGoruldu') === '1'; } catch (e) {}
  if (/[?&]ekle\b/.test(location.search)) setTimeout(open, 500);
  else if (ios && !seen) setTimeout(open, 2500);
})();
