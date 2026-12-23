# Ezan Vakitleri — tanıtım sitesi

Namaz vakitleri uygulamasının sitesi. Statik: sunucu ya da derleme yok.

- `index.html`: sayfa
- `style.css`, `script.js`: cam tasarım, canlı gökyüzü, bölümler arası gezinme ve ekran destesi
- `vendor/adhan.min.js`: vakit hesabı (adhan-js 4.4.6, MIT)
- `shots/`: uygulama ekran görüntüleri
- `ezanvakitleri-v6.3.apk`: sitedeki indirme düğmelerinin verdiği uygulama dosyası

## GitHub Pages

Ayarlar → Pages → Source: `Deploy from a branch` → Branch: `main`, klasör `/ (root)`.
Adres: `https://<kullanıcı>.github.io/<depo>/`

## Güncelleme

Yeni APK: dosyayı sürüm numaralı yeni bir adla ekle (eski önbellek sorun çıkarmasın), eskisini sil;
`index.html` içindeki indirme bağlantılarını ve sürüm yazılarını güncelle.
