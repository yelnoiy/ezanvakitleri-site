/* Uygulama içi güncelleme şeridi (yalnızca APK'da). İndirme ve kurulum: android/Updater.java */
(function () {
  'use strict';
  var N = window.AuraNative;
  if (!N || typeof N.updateState !== 'function') return;
  var bar = document.createElement('div');
  bar.className = 'guncelle'; bar.hidden = true; bar.setAttribute('role', 'status');
  bar.innerHTML = '<span></span><button type="button" class="ana">Güncelle</button><button type="button" class="kapat" aria-label="Sonra">✕</button>';
  document.body.appendChild(bar);
  var text = bar.firstChild, go = bar.children[1], hidden = false, asked = false;
  go.onclick = function () { asked = true; N.installUpdate(); };
  bar.lastChild.onclick = function () { hidden = true; bar.hidden = true; };

  var about = document.querySelector('#about-card .version-pill'), btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'backup-btn'; btn.style.margin = '0 0 12px'; btn.textContent = 'Güncellemeleri denetle';
  btn.onclick = function () { hidden = false; asked = true; N.checkUpdate(); };
  if (about) about.insertAdjacentElement('afterend', btn);

  window.guncellemeDurumu = function (d) {
    var s = d.durum, v = d.surum;
    var msg = { 'var': 'Yeni sürüm ' + v + ' çıktı', hazir: 'Yeni sürüm ' + v + ' hazır', iniyor: 'Yeni sürüm ' + v + ' iniyor…', kuruluyor: 'Güncelleme kuruluyor…', bakiliyor: 'Güncelleme aranıyor…', hata: 'Güncelleme alınamadı. İnternetini kontrol edip yeniden dene.', guncel: 'En yeni sürümü kullanıyorsun' }[s];
    var show = s === 'var' || s === 'hazir' || (asked && !!msg);
    text.textContent = msg || '';
    go.hidden = !(s === 'var' || s === 'hazir' || s === 'hata');
    go.textContent = s === 'hata' ? 'Yeniden dene' : 'Güncelle';
    bar.hidden = hidden || !show;
    if (s === 'guncel' && asked) { asked = false; setTimeout(function () { if (text.textContent === msg) bar.hidden = true; }, 3500); }
  };
  try { window.guncellemeDurumu(JSON.parse(N.updateState())); } catch (e) {}
})();
