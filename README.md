# Ezan Vakitleri — tanıtım sitesi

Namaz vakitleri uygulamasının sitesi. Statik: sunucu, derleme ya da bağımlılık yok.

- `index.html` — sayfa
- `style.css`, `script.js` — tasarım ve etkileşim (kütüphane kullanılmıyor)
- `surahs.json`, `surah-1.json` … `surah-114.json` — Tevhid meali verisi (114 sûre, 6.236 ayet, 396 dipnot)
- `shots/` — uygulama ekran görüntüleri
- `ezanvakitleri-v6.3.apk` — sitedeki indirme düğmelerinin verdiği uygulama dosyası

## GitHub Pages

Ayarlar → Pages → Source: `Deploy from a branch` → Branch: `main`, klasör `/ (root)`.
Adres: `https://<kullanıcı>.github.io/<depo>/`

## Güncelleme

Yeni APK: dosyayı sürüm numaralı yeni bir adla ekle (eski önbellek sorun çıkarmasın), eskisini sil;
`index.html` içindeki indirme bağlantılarını ve sürüm yazılarını güncelle.
