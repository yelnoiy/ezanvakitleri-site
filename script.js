(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var all = function (q, root) { return Array.prototype.slice.call((root || document).querySelectorAll(q)); };
  var root = document.documentElement;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* iPhone'da APK yerine web uygulamasını öne çıkar */
  if (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
    root.classList.add('ios');
    $('get').href = 'app/?ekle'; $('get').removeAttribute('download'); $('get').textContent = "iPhone'a ekle";
  }

  /* ---------- Cam: kenarda ışığı kıran mercek (Chromium), diğerlerinde buzlu cam ---------- */
  var chromium = !!(navigator.userAgentData && navigator.userAgentData.brands.some(function (b) { return b.brand === 'Chromium'; }));
  function refract(el, i) {
    var w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
    if (!w || !h || el.dataset.size === w + 'x' + h) return;
    el.dataset.size = w + 'x' + h;
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var g = c.getContext('2d'), img = g.createImageData(w, h), d = img.data;
    var r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2), rim = Math.min(24, h / 2.2);
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var px = x + .5 - w / 2, py = y + .5 - h / 2;
      var qx = Math.abs(px) - w / 2 + r, qy = Math.abs(py) - h / 2 + r;
      var ax = Math.max(qx, 0), ay = Math.max(qy, 0), len = Math.hypot(ax, ay);
      var depth = r - len - Math.min(Math.max(qx, qy), 0), nx = 0, ny = 0;
      if (len > 0) { nx = ax / len; ny = ay / len; } else if (qx > qy) nx = 1; else ny = 1;
      var k = clamp(1 - depth / rim, 0, 1); k = 1 - Math.sqrt(1 - k * k);
      var o = (y * w + x) * 4;
      d[o] = 128 - (px < 0 ? -nx : nx) * k * 127; d[o + 1] = 128 - (py < 0 ? -ny : ny) * k * 127; d[o + 2] = 128; d[o + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    var id = 'mercek' + i, old = $(id); if (old) old.remove();
    $('defs').insertAdjacentHTML('beforeend', '<filter id="' + id + '" x="0" y="0" width="' + w + '" height="' + h + '" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">' +
      '<feImage href="' + c.toDataURL() + '" x="0" y="0" width="' + w + '" height="' + h + '" result="m"/>' +
      '<feGaussianBlur in="SourceGraphic" stdDeviation="3" result="s"/>' +
      '<feDisplacementMap in="s" in2="m" scale="70" xChannelSelector="R" yChannelSelector="G"/></filter>');
    el.style.backdropFilter = 'url(#' + id + ') saturate(165%)';
  }
  function refractAll() { if (chromium) all('[data-lens]').forEach(refract); }

  if (!calm && matchMedia('(hover: hover)').matches) {
    var glasses = all('.glass'), queued = false;
    addEventListener('pointermove', function (e) {
      if (queued) return; queued = true;
      requestAnimationFrame(function () {
        queued = false;
        glasses.forEach(function (g) {
          var b = g.getBoundingClientRect();
          if (e.clientX < b.left - 220 || e.clientX > b.right + 220 || e.clientY < b.top - 220 || e.clientY > b.bottom + 220) return;
          g.style.setProperty('--mx', e.clientX - b.left + 'px'); g.style.setProperty('--my', e.clientY - b.top + 'px');
        });
      });
    });
  }

  /* Damla gibi esneyerek yeni yerine kayan vurgu */
  function glide(el, to) {
    var from = el._at; el._at = to;
    var css = function (b) { return { left: b.x + 'px', top: b.y + 'px', width: b.w + 'px', height: b.h + 'px' }; };
    Object.assign(el.style, css(to), { bottom: 'auto' });
    if (!from || calm || !el.animate || (from.x === to.x && from.y === to.y)) return;
    var x = Math.min(from.x, to.x), y = Math.min(from.y, to.y);
    var mid = { x: x, y: y, w: Math.max(from.x + from.w, to.x + to.w) - x, h: Math.max(from.y + from.h, to.y + to.h) - y };
    if (from.y === to.y) { mid.y += to.h * .1; mid.h *= .8; }
    var over = Object.assign({}, to, { x: to.x + Math.sign(to.x - from.x) * 5 });
    el.animate([css(from), Object.assign(css(mid), { offset: .38 }), Object.assign(css(over), { offset: .74 }), css(to)], { duration: 620, easing: 'ease-out' });
  }
  var box = function (el) { return { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight }; };

  /* ---------- Bölümler arasında gezinme ---------- */
  var panels = all('.panel'), links = all('.dock a'), current = -1;
  function go(i, silent) {
    i = clamp(i, 0, panels.length - 1);
    if (i === current) return;
    panels.forEach(function (p, n) {
      p.style.setProperty('--side', n < i ? -1 : 1);
      p.classList.toggle('on', n === i);
      p.inert = n !== i;
    });
    links.forEach(function (a, n) { if (n === i) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    glide($('lens'), box(links[i]));
    root.style.setProperty('--p', i);
    $('arc').style.opacity = i ? 0 : 1;
    root.style.setProperty('--sink', i > 1 ? '24vh' : '0px'); /* tepeler yazının arkasından çekilsin */
    current = i;
    if (!silent) history.replaceState(null, '', '#' + panels[i].id);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a) return;
    var i = panels.findIndex(function (p) { return '#' + p.id === a.getAttribute('href'); });
    if (i >= 0) { e.preventDefault(); go(i); }
  });
  addEventListener('hashchange', function () { go(fromHash(), true); });
  function fromHash() { return Math.max(0, panels.findIndex(function (p) { return '#' + p.id === location.hash; })); }

  /* ---------- Telefon destesi ---------- */
  var deck = $('deck'), phones = all('.phone'), at = 0;
  function place(pos) {
    var step = Math.min(deck.clientWidth * .5, phones[0].querySelector('img').offsetWidth * .86);
    phones.forEach(function (p, n) {
      var d = n - pos, a = Math.abs(d);
      p.style.transform = 'translateX(' + (Math.sign(d) * Math.pow(a, .85) * step) + 'px) translateZ(' + (-170 * Math.min(a, 3)) + 'px) rotateY(' + (-26 * clamp(d, -1.4, 1.4)) + 'deg)';
      p.style.opacity = clamp(2.7 - a, 0, 1);
      p.style.zIndex = 20 - Math.round(a * 2);
    });
  }
  function show(n) {
    at = clamp(n, 0, phones.length - 1);
    place(at);
    var div = document.createElement('div');
    div.innerHTML = phones[at].querySelector('figcaption').innerHTML;
    $('caption').replaceChildren(div);
    phones.forEach(function (p, i) { p.setAttribute('aria-hidden', i !== at); });
    $('prev').disabled = at === 0; $('next').disabled = at === phones.length - 1;
  }
  $('prev').onclick = function () { show(at - 1); };
  $('next').onclick = function () { show(at + 1); };

  /* Destenin sonuna gelince bir sonraki bölüme geçer */
  function step(dir) {
    if (panels[current].id === 'uygulama' && phones[at + dir]) show(at + dir); else go(current + dir);
  }
  addEventListener('keydown', function (e) {
    if (e.target.closest('select') || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') step(1);
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') step(-1);
  });
  var wheelAt = 0;
  addEventListener('wheel', function (e) {
    if (e.ctrlKey) return;
    var p = panels[current], dy = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    var room = dy > 0 ? p.scrollHeight - p.clientHeight - p.scrollTop : p.scrollTop;
    if (p.id !== 'uygulama' && room > 2) { wheelAt = Date.now(); return; }
    /* Tek bir kaydırma hareketi tek adım sayılsın */
    var fresh = Date.now() - wheelAt > 140; wheelAt = Date.now();
    if (fresh && Math.abs(dy) > 3) step(Math.sign(dy));
  }, { passive: true });

  var grab = null;
  $('stage').addEventListener('pointerdown', function (e) {
    if (e.button || e.target.closest('button, select, a, summary')) return;
    grab = { x: e.clientX, y: e.clientY, deck: panels[current].id === 'uygulama' };
  });
  addEventListener('pointermove', function (e) {
    if (!grab || !grab.deck) return;
    deck.classList.add('drag');
    place(clamp(at - (e.clientX - grab.x) / (deck.clientWidth * .5), -.35, phones.length - .65));
  });
  addEventListener('pointerup', function (e) {
    if (!grab) return;
    var dx = e.clientX - grab.x, dy = e.clientY - grab.y, wasDeck = grab.deck; grab = null;
    deck.classList.remove('drag');
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) step(dx < 0 ? 1 : -1);
    if (wasDeck) place(at);
  });
  addEventListener('pointercancel', function () { grab = null; deck.classList.remove('drag'); place(at); });

  /* ---------- Vakitler ---------- */
  var CITIES = {
    'Adana': [37.00, 35.32], 'Adıyaman': [37.76, 38.28], 'Afyonkarahisar': [38.76, 30.54], 'Ağrı': [39.72, 43.05],
    'Aksaray': [38.37, 34.03], 'Amasya': [40.65, 35.83], 'Ankara': [39.93, 32.86], 'Antalya': [36.89, 30.70],
    'Ardahan': [41.11, 42.70], 'Artvin': [41.18, 41.82], 'Aydın': [37.85, 27.85], 'Balıkesir': [39.65, 27.88],
    'Bartın': [41.64, 32.34], 'Batman': [37.88, 41.13], 'Bayburt': [40.26, 40.22], 'Bilecik': [40.14, 29.98],
    'Bingöl': [38.88, 40.50], 'Bitlis': [38.40, 42.11], 'Bolu': [40.74, 31.61], 'Burdur': [37.72, 30.29],
    'Bursa': [40.19, 29.06], 'Çanakkale': [40.15, 26.41], 'Çankırı': [40.60, 33.61], 'Çorum': [40.55, 34.95],
    'Denizli': [37.78, 29.09], 'Diyarbakır': [37.91, 40.23], 'Düzce': [40.84, 31.16], 'Edirne': [41.68, 26.56],
    'Elazığ': [38.67, 39.22], 'Erzincan': [39.75, 39.49], 'Erzurum': [39.90, 41.27], 'Eskişehir': [39.78, 30.52],
    'Gaziantep': [37.07, 37.38], 'Giresun': [40.91, 38.39], 'Gümüşhane': [40.46, 39.48], 'Hakkâri': [37.57, 43.74],
    'Hatay': [36.20, 36.16], 'Iğdır': [39.92, 44.05], 'Isparta': [37.76, 30.55], 'İstanbul': [41.01, 28.98],
    'İzmir': [38.42, 27.14], 'Kahramanmaraş': [37.58, 36.93], 'Karabük': [41.20, 32.62], 'Karaman': [37.18, 33.22],
    'Kars': [40.60, 43.10], 'Kastamonu': [41.38, 33.78], 'Kayseri': [38.73, 35.48], 'Kırıkkale': [39.85, 33.51],
    'Kırklareli': [41.73, 27.22], 'Kırşehir': [39.15, 34.17], 'Kilis': [36.72, 37.12], 'Kocaeli': [40.77, 29.94],
    'Konya': [37.87, 32.48], 'Kütahya': [39.42, 29.98], 'Malatya': [38.35, 38.31], 'Manisa': [38.61, 27.43],
    'Mardin': [37.31, 40.74], 'Mersin': [36.80, 34.63], 'Muğla': [37.22, 28.36], 'Muş': [38.73, 41.49],
    'Nevşehir': [38.62, 34.71], 'Niğde': [37.97, 34.68], 'Ordu': [40.98, 37.88], 'Osmaniye': [37.07, 36.25],
    'Rize': [41.02, 40.52], 'Sakarya': [40.77, 30.40], 'Samsun': [41.29, 36.33], 'Siirt': [37.93, 41.94],
    'Sinop': [42.03, 35.15], 'Sivas': [39.75, 37.02], 'Şanlıurfa': [37.16, 38.80], 'Şırnak': [37.52, 42.46],
    'Tekirdağ': [40.98, 27.51], 'Tokat': [40.31, 36.55], 'Trabzon': [41.00, 39.72], 'Tunceli': [39.11, 39.55],
    'Uşak': [38.68, 29.41], 'Van': [38.49, 43.38], 'Yalova': [40.65, 29.27], 'Yozgat': [39.82, 34.81],
    'Zonguldak': [41.45, 31.79]
  };
  var NAMES = { Fajr: 'İmsak', Sunrise: 'Güneş', Dhuhr: 'Öğle', Asr: 'İkindi', Maghrib: 'Akşam', Isha: 'Yatsı' };
  var KEYS = Object.keys(NAMES), DAY = 864e5, TR = 3 * 36e5; /* Türkiye bütün yıl UTC+3 */
  var select = $('city'), city = 'Konya';
  try { city = localStorage.getItem('sehir') || city; } catch (e) {}
  if (!CITIES[city]) city = 'Konya';
  Object.keys(CITIES).forEach(function (c) { select.add(new Option(c, c, false, c === city)); });

  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var midnight = function (ms) { return Math.floor((ms + TR) / DAY) * DAY - TR; };
  var hm = function (ms) { var d = new Date(ms + TR); return pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()); };
  function timesFor(start) {
    var d = new Date(start + TR), c = CITIES[city];
    var t = new adhan.PrayerTimes(new adhan.Coordinates(c[0], c[1]), new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()), adhan.CalculationMethod.Turkey());
    return KEYS.map(function (k) { return { key: k, at: t[k.toLowerCase()].getTime() }; });
  }

  /* ---------- Gökyüzü: üst, orta, ufuk, uzak tepe, orta tepe, yakın tepe, ışıklar, yıldızlar ---------- */
  var NIGHT = ['#081230', '#132a5a', '#2b4a86', '#1c3769', '#132a55', '#0a1a3c', 1, 1];
  var LOOK = {
    night: NIGHT,
    dawn: ['#1b2456', '#51508c', '#cf8580', '#4a4676', '#2f3264', '#171f4a', .9, .45],
    rise: ['#2e64a8', '#7fa3c9', '#f5c08f', '#6c86ac', '#3f6190', '#1c3d6c', .15, 0],
    noon: ['#1a5fa6', '#3b82bf', '#9fcfe6', '#5d95bd', '#33709c', '#174b77', 0, 0],
    asr: ['#25609f', '#6d9bbf', '#f0cd97', '#7d93a2', '#4c6c86', '#21476c', 0, 0],
    set: ['#2a2867', '#8a4275', '#f08a58', '#6d3d6c', '#46305f', '#221d48', .9, .2]
  };
  var keys = [], day = 0, today = [], tomorrow = [], view = 0, geo = null;
  var rgb = function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); };
  function paint(ms) {
    var i = 1; while (i < keys.length - 1 && keys[i][0] < ms) i++;
    var a = keys[i - 1], b = keys[i], t = clamp((ms - a[0]) / (b[0] - a[0]), 0, 1), A = LOOK[a[1]], B = LOOK[b[1]];
    ['--s1', '--s2', '--s3', '--far', '--mid', '--near'].forEach(function (v, n) {
      var x = rgb(A[n]), y = rgb(B[n]);
      root.style.setProperty(v, 'rgb(' + x.map(function (c, j) { return Math.round(c + (y[j] - c) * t); }) + ')');
    });
    root.style.setProperty('--lit', A[6] + (B[6] - A[6]) * t);
    root.style.setProperty('--night', A[7] + (B[7] - A[7]) * t);
    if (!geo) return;
    var up = ms >= today[1].at && ms < today[4].at, x = geo.X(ms), y = geo.Y(ms);
    $('sun').setAttribute('transform', 'translate(' + x + ' ' + y + ')');
    $('sun').style.opacity = up ? 1 : 0;
    $('moon').setAttribute('transform', 'translate(' + geo.mx(ms) + ' ' + geo.my(ms) + ')');
    $('moon').style.opacity = up ? 0 : 1;
  }
  function layout() {
    var s = $('slot').getBoundingClientRect(), stage = $('stage').getBoundingClientRect(), w = innerWidth;
    /* Bölüm geçiş animasyonundan etkilenmemek için konumu yerleşimden oku */
    var top = stage.top + $('slot').offsetTop, h = s.height ? $('slot').offsetHeight : 200;
    var horizon = top + h * .84, peak = top + Math.min(34, h * .2);
    var land = $('land'), k = Math.max(w * 1.12, 1150) / 1600;
    land.style.top = horizon - 150 * k + 'px';
    if (!today.length) return;
    var rise = today[1].at, set = today[4].at, noon = (rise + set) / 2;
    /* Yay geniş dursun: ekranın yüzde sekseni */
    var span = Math.min(w * .8, 1200) / 2;
    var X = function (ms) { return w / 2 + (ms - noon) / ((set - rise) / 2) * span; };
    var Y = function (ms) { return horizon - Math.cos(clamp((ms - noon) / (set - rise), -.8, .8) * Math.PI) * (horizon - peak); };
    var len = DAY - (set - rise), since = function (ms) { return ((ms >= set ? ms - set : ms + DAY - set) / len); };
    geo = { X: X, Y: Y,
      mx: function (ms) { return w / 2 + (since(ms) * 2 - 1) * span; },
      my: function (ms) { return horizon - Math.sin(clamp(since(ms), 0, 1) * Math.PI) * (horizon - peak); } };
    var path = '';
    for (var i = 0; i <= 60; i++) { var ms = rise + (set - rise) * i / 60; path += (i ? 'L' : 'M') + X(ms).toFixed(1) + ' ' + Y(ms).toFixed(1); }
    var marks = [today[2], today[3]].map(function (t) {
      return '<circle cx="' + X(t.at) + '" cy="' + Y(t.at) + '" r="4" fill="#fff"/>' + (w > 760 ? '<text x="' + (X(t.at) + (t.key === 'Asr' ? 12 : 0)) + '" y="' + (Y(t.at) + (t.key === 'Asr' ? -8 : 30)) + '" text-anchor="' + (t.key === 'Asr' ? 'start' : 'middle') + '">' + NAMES[t.key] + '</text>' : '');
    }).join('');
    $('arc').innerHTML = '<defs><radialGradient id="g"><stop offset="0" stop-color="#fff3cf" stop-opacity=".85"/><stop offset=".35" stop-color="#ffd58a" stop-opacity=".35"/><stop offset="1" stop-color="#ffd58a" stop-opacity="0"/></radialGradient></defs>' +
      '<path d="' + path + '" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round"/>' + marks +
      '<g id="sun"><circle class="halo" r="95" fill="url(#g)"/><circle r="21" fill="#fff6dc"/></g>' +
      '<g id="moon"><circle class="halo" r="60" fill="url(#g)" opacity=".5"/><path d="M8 -15a17 17 0 1 0 0 30 19 19 0 0 1 0 -30z" fill="#ffeccb"/></g>';
  }

  /* Gökyüzünü bir saatten diğerine akıt */
  var travel = 0, held = 0;
  function flow(to, ms, done) {
    cancelAnimationFrame(travel);
    var from = view, t0 = performance.now();
    if (calm) ms = 0;
    (function frame(t) {
      var k = ms ? clamp((t - t0) / ms, 0, 1) : 1, e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      view = from + (to - from) * e; paint(view);
      if (k < 1) travel = requestAnimationFrame(frame); else { travel = 0; if (done) done(); }
    })(t0);
  }
  function peek(t, btn) {
    clearTimeout(held);
    glide($('drop'), box(btn));
    flow(t.at + (t.key === 'Maghrib' ? -12e4 : 6e4), 1300);
    held = setTimeout(function () { held = 0; mark(); flow(Date.now(), 1300); }, 5000);
  }

  var nextKey = '';
  function mark() { var b = $('times').querySelector('.on'); if (b) glide($('drop'), box(b)); }
  function build(now) {
    day = midnight(now); today = timesFor(day); tomorrow = timesFor(day + DAY); nextKey = '';
    var t = today.map(function (x) { return x.at; }), M = 6e4;
    keys = [[day, 'night'], [t[0] - 20 * M, 'night'], [t[0] + (t[1] - t[0]) * .6, 'dawn'], [t[1] + 25 * M, 'rise'], [t[1] + (t[2] - t[1]) * .6, 'noon'], [t[2] + (t[3] - t[2]) * .4, 'noon'], [t[3] + (t[4] - t[3]) * .4, 'asr'], [t[4], 'set'], [t[4] + 25 * M, 'set'], [t[5] + 10 * M, 'night'], [day + DAY, 'night']];
    $('times').innerHTML = '<div class="drop" id="drop"></div>' + today.map(function (x) { return '<button type="button" data-k="' + x.key + '">' + NAMES[x.key] + '<b>' + hm(x.at) + '</b></button>'; }).join('');
    all('button', $('times')).forEach(function (b, i) { b.onclick = function () { peek(today[i], b); }; });
    $('date').textContent = new Date(now).toLocaleDateString('tr-TR', { timeZone: 'Europe/Istanbul', day: 'numeric', month: 'long', weekday: 'long' });
  }
  function tick() {
    var now = Date.now();
    if (midnight(now) !== day) { build(now); layout(); }
    var next = today.concat(tomorrow).filter(function (t) { return t.at > now; })[0], s = Math.ceil((next.at - now) / 1000);
    $('left').textContent = pad(Math.floor(s / 3600)) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60);
    if (next.key !== nextKey) {
      nextKey = next.key;
      $('nextName').textContent = NAMES[next.key] + ' vaktine kalan';
      all('button', $('times')).forEach(function (b) { b.classList.toggle('on', b.dataset.k === next.key); });
      if (!held) mark();
    }
    if (!travel && !held) { view = now; paint(now); }
  }
  select.onchange = function () {
    city = select.value;
    try { localStorage.setItem('sehir', city); } catch (e) {}
    clearTimeout(held); held = 0;
    build(Date.now()); layout(); tick();
  };

  /* ---------- Başlangıç ---------- */
  var stars = '';
  for (var i = 0; i < 70; i++) stars += '<i style="left:' + (i * 61.8 % 100).toFixed(1) + '%;top:' + (i * i * 7.3 % 97).toFixed(1) + '%;scale:' + (.4 + i % 5 * .18).toFixed(2) + ';--t:' + (1.6 + i % 7 * .5) + 's;--d:-' + i % 9 + 's"></i>';
  $('stars').innerHTML = stars;

  function fit() { layout(); paint(view); place(at); refractAll(); $('lens')._at = null; glide($('lens'), box(links[current])); $('drop')._at = null; mark(); }
  build(Date.now());
  show(0);
  go(fromHash(), true);
  view = Date.now();
  fit(); tick();
  /* Açılışta gökyüzü günün başından şu ana kadar akar */
  if (!calm && current === 0) { view = day; flow(Date.now(), 3200); }
  setInterval(tick, 1000);
  addEventListener('resize', fit);
  addEventListener('load', fit);
  if (document.fonts) document.fonts.ready.then(fit);
})();
