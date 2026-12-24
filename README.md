# Ezan Vakitleri — tanıtım sitesi

Namaz vakitleri uygulamasının sitesi. Statik: sunucu ya da derleme yok.

- `index.html`: sayfa
- `style.css`, `script.js`: cam tasarım, canlı gökyüzü, bölümler arası gezinme ve ekran destesi
- `vendor/adhan.min.js`: vakit hesabı (adhan-js 4.4.6, MIT)
- `shots/`: uygulama ekran görüntüleri
- `ezanvakitleri-v6.4.2.apk`: sitedeki indirme düğmelerinin verdiği uygulama dosyası (`app/` ile aynı arayüz, paket adı `com.ezanvakitleri.app`)
- `ezanvakitleri-v6.3.apk`: önceki sürüm (paket adı `com.aura.prayer`, başka anahtarla imzalı), sitede bağlantısı yok

- `app/`: uygulamanın web sürümü (iPhone'da ana ekrana eklenir). APK'nın `assets` klasöründen alındı; üstüne gelenler: `remake.css` ve `remake.js` (yeni görünüm), `zikir.js` ve `zikir.m4a` (zikir okuyucusu, metinler ve saniyeler), `web.css`, `web.js`, `sw.js`, `manifest.json` (tarayıcı ve ana ekran), `vendor/adhan.min.js` (vakit hesabı, adhan-js 4.4.6, MIT). Bir dosya değişince `app/sw.js` içindeki `SURUM` artırılmalı, yoksa telefonlar eskisini gösterir.

## GitHub Pages

Ayarlar → Pages → Source: `Deploy from a branch` → Branch: `main`, klasör `/ (root)`.
Adres: `https://<kullanıcı>.github.io/<depo>/`

## Güncelleme

Yeni APK: dosyayı sürüm numaralı yeni bir adla ekle (eski önbellek sorun çıkarmasın), eskisini sil;
`index.html` içindeki indirme bağlantılarını ve sürüm yazılarını güncelle.

APK'nın imza anahtarı depoda tutulmaz. Her sürüm aynı anahtarla imzalanmalı, yoksa telefon güncellemeyi eskisinin üstüne kurmaz (6.4.2 yeni anahtarla imzalandı).
