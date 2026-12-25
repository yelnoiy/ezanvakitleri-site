/* Yeni görünümün hareketli parçaları: gökyüzü, güneş/ay yayı, ayar grupları. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- Gökyüzü ---------- */
  var sky = document.querySelector('.gok'), html = '';
  for (var i = 0; i < 36; i++) html += '<i style="left:' + (i * 61.8 % 100).toFixed(1) + '%;top:' + (i * i * 7.3 % 62).toFixed(1) + '%;scale:' + (.45 + i % 4 * .2).toFixed(2) + ';--t:' + (1.8 + i % 6 * .6) + 's;--d:-' + i % 7 + 's"></i>';
  var win = function (x, y, w, h) { return '<path d="M' + x + ' ' + y + 'v' + -(h - w / 2) + 'a' + w / 2 + ' ' + w / 2 + ' 0 0 1 ' + w + ' 0v' + (h - w / 2) + 'z"/>'; };
  sky.innerHTML = html + '<svg viewBox="0 0 620 300"><path class="u" d="M0 112C70 70 150 62 220 92S360 130 430 92 560 62 620 84V300H0Z"/><path class="o" d="M0 150C90 122 170 158 260 142S430 116 520 136s70 6 100 0V300H0Z"/>' +
    '<g transform="translate(466 152)"><g class="y"><path d="M-69 0V-116L-66 -142L-63 -116V0ZM63 0V-116L66 -142L69 -116V0ZM-52 4V-32H52V4ZM-34 -32V-46H34V-32ZM-31 -45A31 29 0 0 1 31 -45ZM-52 -32A15 14 0 0 1 -22 -32ZM22 -32A15 14 0 0 1 52 -32Z"/></g>' +
    '<g class="isik">' + [-26, -14, -2, 10, 22].map(function (x) { return win(x, -35, 4, 8); }).join('') + win(-42, -14, 5, 11) + win(-28, -14, 5, 11) + win(23, -14, 5, 11) + win(37, -14, 5, 11) + win(-6, 4, 12, 20) + '</g></g>' +
    '<path class="y" d="M0 188C100 152 190 162 290 172s170-34 250-28 60 18 80 12V300H0Z"/></svg>';

  /* ---------- Yay üzerinde ilerleyen güneş ya da ay ---------- */
  var ring = $('timer-progress'), orb = $('cisim'), len = ring.getTotalLength();
  function move() {
    var off = parseFloat(ring.style.strokeDashoffset); if (isNaN(off)) off = 754;
    var p = ring.getPointAtLength(len * (1 - off / 754));
    orb.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ')');
    var on = document.querySelector('.vakit-box.active'), k = on ? on.id : '';
    var night = k === 'v-Fajr' || k === 'v-Sabah' || k === 'v-Sunrise' || k === 'v-Isha';
    $('gunes').style.display = night ? 'none' : ''; $('ay').style.display = night ? '' : 'none';
  }
  new MutationObserver(move).observe(ring, { attributes: true, attributeFilter: ['style'] });
  move();

  /* ---------- Sayfalar ---------- */
  var old = window.nav;
  window.nav = function (id, el) { document.body.classList.toggle('evde', id === 'home'); old(id, el); };
  document.body.classList.add('evde');
  window.sayfa = function (id) { window.nav(id, [].filter.call(document.querySelectorAll('.nav-item'), function (n) { return n.getAttribute('onclick').indexOf("'" + id + "'") > 0; })[0]); };
  /* Alt menüdeki damla, seçili sekmeyi tam kaplasın */
  var bar = document.querySelector('.bottom-nav'), items = [].slice.call(bar.querySelectorAll('.nav-item'));
  function pill() {
    var p = bar.querySelector('.nav-pill'), n = items.filter(function (x) { return x.classList.contains('active'); })[0]; if (!p || !n || !n.offsetWidth) return;
    p.style.setProperty('width', n.offsetWidth + 'px', 'important'); p.style.setProperty('transform', 'translateX(' + n.offsetLeft + 'px)', 'important');
  }
  new MutationObserver(function () { requestAnimationFrame(pill); }).observe(bar, { attributes: true, subtree: true, attributeFilter: ['class'] });
  addEventListener('resize', pill); addEventListener('load', function () { setTimeout(pill, 60); }); setTimeout(pill, 700);
  /* app/#zikirler gibi bağlantılar */
  function hash() { var h = location.hash.slice(1); if (/^(home|takvim|quran|zikirler|araclar|settings)$/.test(h)) window.sayfa(h); }
  addEventListener('hashchange', hash); addEventListener('load', hash);
  $('yer-btn').onclick = function () { window.sayfa('settings'); group('konum'); };

  /* ---------- Ayarlar: uzun listeyi dört gruba böl ---------- */
  var page = document.querySelector('#settings .container');
  var row = function (q) { var e = document.querySelector('#settings ' + q); return e && e.closest('.setting-row'); };
  var block = function (id) { var e = $(id); while (e && !(e.parentElement && e.parentElement.classList.contains('glass-card'))) e = e.parentElement; return e; };
  var groups = {
    ezan: ['Ezan', [row('#adhan-toggle'), row('#adhan-reciter'), row('#adhan-vol'), row('#notif-toggle'), row('.remind-seg'), row('#sound-toggle'), row('#tts-toggle'), row('#fajr-toggle'), row('.fajr-seg')]],
    gorunum: ['Görünüm', [row('#system-theme-toggle'), row('#bigtext-toggle'), row('#contrast-toggle'), row('#navlabels-toggle'), row('#accent-color')]],
    konum: ['Konum', [block('loc-title')]],
    diger: ['Diğer', [row('#lang-toggle'), row('#haptics-toggle'), block('backup-toast')]]
  };
  var theme = document.querySelector('.theme-selector-wrap').closest('.glass-card');
  var tabs = document.createElement('div'); tabs.className = 'arac-tabs'; tabs.id = 'ayar-tabs';
  var panes = {};
  Object.keys(groups).forEach(function (k) {
    var b = document.createElement('button'); b.className = 'arac-tab'; b.type = 'button'; b.textContent = groups[k][0]; b.dataset.k = k; b.onclick = function () { group(k); }; tabs.appendChild(b);
    var d = panes[k] = document.createElement('div'), card = document.createElement('div'); card.className = 'glass-card';
    if (k === 'gorunum') d.appendChild(theme);
    groups[k][1].forEach(function (r) { if (r) card.appendChild(r); });
    d.appendChild(card);
    if (k === 'diger') ['diag-card', 'about-card'].forEach(function (id) { if ($(id)) d.appendChild($(id)); });
  });
  [].slice.call(page.querySelectorAll(':scope > .glass-card')).forEach(function (c) { if (!c.querySelector('.setting-row, [id]')) c.remove(); });
  page.appendChild(tabs); Object.keys(panes).forEach(function (k) { page.appendChild(panes[k]); });
  function group(k) {
    [].forEach.call(tabs.children, function (b) { b.classList.toggle('active', b.dataset.k === k); });
    Object.keys(panes).forEach(function (x) { panes[x].hidden = x !== k; });
  }
  group('ezan');
})();

/* Uygulama açıkken okunan ezanı telefonu ters çevirerek ya da ekranı kapatarak sustur.
   Uygulama kapalıyken aynısını android/AdhanService.java yapar. */
(function () {
  'use strict';
  var down = 0, up = false;
  function playing() { var a = window.__adhanAudio; return a && !a.paused && !a.ended; }
  if (window.AuraNative) document.addEventListener('visibilitychange', function () { if (document.hidden && playing()) window.stopAdhan(); });
  addEventListener('devicemotion', function (e) {
    if (!playing()) { down = 0; up = false; return; }
    var g = e.accelerationIncludingGravity; if (!g || g.z === null) return;
    if (g.z > -4) up = true;
    if (!(g.z < -7.5 && Math.abs(g.x) < 4 && Math.abs(g.y) < 4)) { down = 0; return; }
    if (!down) down = Date.now(); else if (up && Date.now() - down > 400) { up = false; window.stopAdhan(); }
  });
})();
