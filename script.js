(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, root = document.documentElement, frame = $('canli'), app = null;
  var ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios) root.classList.add('ios'); else if (/Android/.test(navigator.userAgent)) root.classList.add('droid');

  var PAGES = [
    ['home', 'Vakitler', 'Namaz vaktin, her an yanında.', 'Sıradaki vakte ne kadar kaldığını açar açmaz görürsün. Telefondaki ekran canlı, dokunup deneyebilirsin.'],
    ['takvim', 'Takvim', 'Takvim ve kıble bir arada.', 'Ayın bütün vakitleri hicri tarihleriyle birlikte. Yan sekmede kıble pusulası ve tarih dönüştürücü.'],
    ['quran', 'Kur\'an', '114 sûre, Tevhid mealiyle.', 'Arapça metin ve Türkçe meal alt alta. Sevdiğin kâriden dinler, istediğin kelimeyi ararsın.'],
    ['zikirler', 'Zikirler', 'Sabah ve akşam zikirleri.', '26 zikir, Arapçası ve Türkçe anlamının tamamıyla. Dinlerken metin sesle birlikte ilerler.'],
    ['araclar', 'Araçlar', 'Günün takibi elinde.', 'Namaz takibi, tesbih sayacı, hatim takibi ve Esmâ-ül Hüsnâ.']
  ];
  var THEMES = { sand: ['Kandil', '#132a5a', '#ffd9a0'], ocean: ['Deniz', '#07384a', '#97e6ef'], emerald: ['Zümrüt', '#0a3626', '#f0dc9a'], rose: ['Gül', '#4a1436', '#ffbdd2'], amber: ['Çöl', '#4a2014', '#ffc585'] };
  var VARS = ['--s1', '--s2', '--s3', '--tepe1', '--tepe2', '--tepe3', '--lamba', '--ust', '--yazi'];

  /* ---------- Gökyüzü ---------- */
  var stars = ''; for (var i = 0; i < 60; i++) stars += '<b style="left:' + (i * 61.8 % 100).toFixed(1) + '%;top:' + (i * i * 7.3 % 66).toFixed(1) + '%;--t:' + (1.8 + i % 6 * .6) + 's;--d:-' + i % 7 + 's"></b>';
  $('gok').innerHTML = '<div class="kat"></div>' + stars;

  /* ---------- Bölümler: telefondaki uygulamayı da aynı sayfaya götürür ---------- */
  var dock = $('rihtim'), at = -1;
  PAGES.forEach(function (p, i) { var b = document.createElement('button'); b.type = 'button'; b.textContent = p[1]; b.onclick = function () { go(i); }; dock.appendChild(b); });
  var btns = [].slice.call(dock.querySelectorAll('button'));
  function drop() { var b = btns[at]; $('damla').style.width = b.offsetWidth + 'px'; $('damla').style.transform = 'translateX(' + b.offsetLeft + 'px)'; }
  function go(i, quiet) {
    i = Math.max(0, Math.min(PAGES.length - 1, i)); if (i === at) return;
    var dir = i > at ? 1 : -1, y = $('yazi'); at = i;
    y.firstChild.textContent = PAGES[i][2]; y.lastChild.textContent = PAGES[i][3];
    btns.forEach(function (b, n) { if (n === i) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    root.style.setProperty('--no', i); drop();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) [y.firstChild, y.lastChild].forEach(function (e, n) { e.animate([{ opacity: 0, transform: 'translateX(' + dir * 36 + 'px)', filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'none' }], { duration: 520, delay: n * 70, fill: 'backwards', easing: 'cubic-bezier(.2,.9,.3,1)' }); });
    if (!quiet) { history.replaceState(null, '', '#' + PAGES[i][0]); if (app) app.sayfa(PAGES[i][0]); }
  }
  var index = function (id) { return PAGES.findIndex(function (p) { return p[0] === id; }); };
  addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') go(at + 1); if (e.key === 'ArrowLeft') go(at - 1); });
  addEventListener('hashchange', function () { var n = index(location.hash.slice(1)); if (n >= 0) go(n); });
  var spun = 0; addEventListener('wheel', function (e) { var fresh = Date.now() - spun > 160; spun = Date.now(); if (fresh && Math.abs(e.deltaY) > 3 && !e.ctrlKey) go(at + Math.sign(e.deltaY)); }, { passive: true });
  var tx = null; addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  addEventListener('touchend', function (e) { var d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 60) go(at + (d < 0 ? 1 : -1)); }, { passive: true });

  /* ---------- Renkler: telefondaki tema bütün siteyi boyar ---------- */
  Object.keys(THEMES).forEach(function (k) {
    var b = document.createElement('button'); b.type = 'button'; b.dataset.k = k; b.setAttribute('aria-label', THEMES[k][0]); b.title = THEMES[k][0];
    b.style.setProperty('--r', 'linear-gradient(' + THEMES[k][1] + ' 50%, ' + THEMES[k][2] + ' 0)');
    b.onclick = function () { if (app) app.applyAppTheme(k, app.document.querySelector('[data-theme-id="' + k + '"]')); }; $('renkler').appendChild(b);
  });
  function paint() {
    var h = app.document.documentElement, cs = app.getComputedStyle(h), sky = $('gok').querySelector('.kat:not(.eski)'), old = sky.cloneNode();
    VARS.forEach(function (v) { old.style.setProperty(v, getComputedStyle(root).getPropertyValue(v)); });
    old.classList.add('eski'); sky.after(old); setTimeout(function () { old.remove(); }, 950);
    VARS.forEach(function (v) { root.style.setProperty(v, cs.getPropertyValue(v)); });
    var light = h.dataset.theme === 'light'; root.classList.toggle('acik', light); root.style.setProperty('--koyu', light ? 0 : 1);
    document.querySelector('meta[name=theme-color]').content = cs.getPropertyValue('--s1').trim();
    [].forEach.call($('renkler').children, function (b) { b.setAttribute('aria-pressed', b.dataset.k === h.dataset.appTheme); });
  }

  function ready() {
    try { if (!frame.contentWindow.sayfa || app) return; } catch (e) { return; }
    app = frame.contentWindow;
    if (!$('gok').querySelector('svg')) $('gok').insertAdjacentHTML('beforeend', app.document.querySelector('.gok svg').outerHTML);
    paint();
    new MutationObserver(paint).observe(app.document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-app-theme'] });
    /* Telefonun kendi menüsüne dokununca site de o bölüme geçsin */
    var nav = app.nav; app.nav = function (id, el) { nav(id, el); var n = index(id); if (n >= 0 && n !== at) { go(n, true); history.replaceState(null, '', '#' + id); } };
    if (at) app.sayfa(PAGES[at][0]);
  }
  frame.addEventListener('load', ready);

  function fit() {
    var t = document.querySelector('.telefon'), narrow = innerWidth <= 820;
    $('ekran').style.setProperty('--k', (narrow ? Math.min(.95, (innerWidth - 90) / 382) : Math.max(.3, Math.min(1, (t.clientHeight - 12) / 812))).toFixed(3)); drop();
  }
  go(Math.max(0, index(location.hash.slice(1))), true); fit();
  addEventListener('resize', fit); document.fonts.ready.then(fit); if (frame.contentDocument && frame.contentDocument.readyState === 'complete') ready();
})();
