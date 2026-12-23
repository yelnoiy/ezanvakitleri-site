(function () {
  'use strict';

  /* ---------- Ekran seçici ---------- */
  var viewer = document.getElementById('viewer');
  var feats = Array.prototype.slice.call(viewer.querySelectorAll('.feat'));
  function open(feat) {
    feats.forEach(function (f) {
      f.classList.toggle('open', f === feat);
      f.querySelector('button').setAttribute('aria-expanded', f === feat);
    });
  }
  feats.forEach(function (f) {
    var h = f.querySelector('h3'), b = document.createElement('button');
    b.type = 'button';
    b.textContent = h.textContent;
    h.textContent = '';
    h.appendChild(b);
    b.addEventListener('click', function () { open(f); });
  });
  viewer.classList.add('js');
  open(feats[0]);

  /* ---------- Vakitler ---------- */
  if (!window.adhan) return;
  var CITIES = {
    'Adana': [37.00, 35.32], 'Afyonkarahisar': [38.76, 30.54], 'Ankara': [39.93, 32.86], 'Antalya': [36.89, 30.70],
    'Aydın': [37.85, 27.85], 'Balıkesir': [39.65, 27.88], 'Batman': [37.88, 41.13], 'Bursa': [40.19, 29.06],
    'Çanakkale': [40.15, 26.41], 'Çorum': [40.55, 34.95], 'Denizli': [37.78, 29.09], 'Diyarbakır': [37.91, 40.23],
    'Düzce': [40.84, 31.16], 'Edirne': [41.68, 26.56], 'Elazığ': [38.67, 39.22], 'Erzincan': [39.75, 39.49],
    'Erzurum': [39.90, 41.27], 'Eskişehir': [39.78, 30.52], 'Gaziantep': [37.07, 37.38], 'Hatay': [36.20, 36.16],
    'Isparta': [37.76, 30.55], 'İstanbul': [41.01, 28.98], 'İzmir': [38.42, 27.14], 'Kahramanmaraş': [37.58, 36.93],
    'Kars': [40.60, 43.10], 'Kastamonu': [41.38, 33.78], 'Kayseri': [38.73, 35.48], 'Kocaeli': [40.77, 29.94],
    'Konya': [37.87, 32.48], 'Kütahya': [39.42, 29.98], 'Malatya': [38.35, 38.31], 'Manisa': [38.61, 27.43],
    'Mardin': [37.31, 40.74], 'Mersin': [36.80, 34.63], 'Muğla': [37.22, 28.36], 'Ordu': [40.98, 37.88],
    'Rize': [41.02, 40.52], 'Sakarya': [40.77, 30.40], 'Samsun': [41.29, 36.33], 'Sivas': [39.75, 37.02],
    'Şanlıurfa': [37.16, 38.80], 'Tekirdağ': [40.98, 27.51], 'Tokat': [40.31, 36.55], 'Trabzon': [41.00, 39.72],
    'Van': [38.49, 43.38], 'Yozgat': [39.82, 34.81], 'Zonguldak': [41.45, 31.79]
  };
  var NAMES = { Fajr: 'İmsak', Sunrise: 'Güneş', Dhuhr: 'Öğle', Asr: 'İkindi', Maghrib: 'Akşam', Isha: 'Yatsı' };
  var KEYS = Object.keys(NAMES);
  var DAY = 864e5, TR = 3 * 36e5; /* Türkiye bütün yıl UTC+3 */
  var $ = function (id) { return document.getElementById(id); };
  var select = $('city'), sky = $('sky'), arc = $('arc');
  var city = 'Konya';
  try { city = localStorage.getItem('sehir') || city; } catch (e) {}
  if (!CITIES[city]) city = 'Konya';
  Object.keys(CITIES).forEach(function (c) { select.add(new Option(c, c, false, c === city)); });

  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  /* Türkiye saatini UTC alanlarından okuyabilmek için kaydırılmış tarih */
  var tr = function (ms) { return new Date(ms + TR); };
  var midnight = function (ms) { return Math.floor((ms + TR) / DAY) * DAY - TR; };
  var hm = function (ms) { var d = tr(ms); return pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()); };

  function timesFor(dayStart) {
    var d = tr(dayStart), c = CITIES[city];
    var t = new adhan.PrayerTimes(new adhan.Coordinates(c[0], c[1]),
      new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()), adhan.CalculationMethod.Turkey());
    return KEYS.map(function (k) { return { key: k, at: t[k.toLowerCase()].getTime() }; });
  }

  var day = 0, today = [], tomorrow = [], shown = '';

  function drawArc(now) {
    var w = arc.clientWidth, h = arc.clientHeight, horizon = h * 0.8, inset = Math.max(20, (w - 1160) / 2);
    var by = {}; today.forEach(function (t) { by[t.key] = t.at; });
    var noon = (by.Sunrise + by.Maghrib) / 2;
    var wave = function (ms) { return Math.cos((ms - noon) / DAY * 2 * Math.PI); };
    var edge = wave(by.Sunrise), scale = (horizon - 46) / (1 - edge);
    var X = function (ms) { return inset + (ms - day) / DAY * (w - 2 * inset); };
    /* Ufkun altını bastır ki gece kısmı kısa alana sığsın */
    var Y = function (ms) { var v = (wave(ms) - edge) * scale; return horizon - (v > 0 ? v : v * (h - horizon - 12) / ((1 + edge) * scale)); };
    var path = '';
    for (var i = 0; i <= 144; i++) { var ms = day + i * DAY / 144; path += (i ? 'L' : 'M') + X(ms).toFixed(1) + ' ' + Y(ms).toFixed(1); }
    var dots = today.map(function (t) {
      var below = Y(t.at) > horizon + 1;
      return '<circle cx="' + X(t.at).toFixed(1) + '" cy="' + Y(t.at).toFixed(1) + '" r="4.5" fill="' + (below || t.key === 'Sunrise' || t.key === 'Maghrib' ? '#ffd9a0' : 'var(--on)') + '"/>' +
        (w > 700 && !below ? '<text x="' + X(t.at).toFixed(1) + '" y="' + (Y(t.at) - (t.key === 'Dhuhr' ? 25 : 14)).toFixed(1) + '" text-anchor="' + (t.key === 'Sunrise' ? 'end' : t.key === 'Dhuhr' ? 'middle' : 'start') + '">' + NAMES[t.key] + '</text>' : '');
    }).join('');
    var up = now >= by.Sunrise && now < by.Maghrib;
    arc.innerHTML = '<svg viewBox="0 0 ' + w + ' ' + h + '">' +
      '<rect y="' + horizon + '" width="' + w + '" height="' + (h - horizon + 1) + '" fill="#10264a"/>' +
      '<clipPath id="u"><rect width="' + w + '" height="' + horizon + '"/></clipPath><clipPath id="d"><rect y="' + horizon + '" width="' + w + '" height="' + h + '"/></clipPath>' +
      '<path d="' + path + '" clip-path="url(#u)" fill="none" stroke="var(--on)" stroke-opacity=".6" stroke-width="2"/>' +
      '<path d="' + path + '" clip-path="url(#d)" fill="none" stroke="#7d95bf" stroke-width="2" stroke-dasharray="2 6"/>' + dots +
      '<circle cx="' + X(now).toFixed(1) + '" cy="' + Y(now).toFixed(1) + '" r="' + (up ? 17 : 9) + '" fill="' + (up ? '#fff3cf' : '#ffd9a0') + '" stroke="' + (up ? '#f2a63b' : '#10264a') + '" stroke-width="3"/></svg>';
  }

  function tick(force) {
    var now = Date.now(), start = midnight(now);
    if (start !== day || force) {
      day = start;
      today = timesFor(day);
      tomorrow = timesFor(day + DAY);
      shown = '';
      $('times').innerHTML = today.map(function (t) {
        return '<li data-k="' + t.key + '"><span>' + NAMES[t.key] + '</span><time>' + hm(t.at) + '</time></li>';
      }).join('');
      var d = new Date(now), opt = { timeZone: 'Europe/Istanbul', day: 'numeric', month: 'long', weekday: 'long' };
      $('date').textContent = d.toLocaleDateString('tr-TR', opt);
    }
    var next = today.concat(tomorrow).filter(function (t) { return t.at > now; })[0];
    var passed = today.filter(function (t) { return t.at <= now; });
    var current = passed.length ? passed[passed.length - 1].key : 'Isha';
    var s = Math.ceil((next.at - now) / 1000);
    $('nextName').textContent = NAMES[next.key] + ' vaktine kalan';
    $('left').textContent = pad(Math.floor(s / 3600)) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60);
    var minute = Math.floor(now / 6e4) + next.key;
    if (minute !== shown) {
      shown = minute;
      sky.dataset.vakit = current;
      Array.prototype.forEach.call($('times').children, function (li) { li.className = li.dataset.k === next.key ? 'on' : ''; });
      drawArc(now);
    }
  }

  select.addEventListener('change', function () {
    city = select.value;
    try { localStorage.setItem('sehir', city); } catch (e) {}
    tick(true);
  });
  window.addEventListener('resize', function () { drawArc(Date.now()); });
  tick(true);
  setInterval(tick, 1000);
})();
